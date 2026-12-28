// Stripe連携の純粋関数（ネットワークなし・ローカル検証可能）
// 秘密鍵はここには書かない。Functions側で env.STRIPE_SECRET_KEY を渡す。

// 送料（地域別）: ヤマト宅急便・関西発の実費（公式運賃表、税込）。小物は300円。
const R = (a,b,c,d,oki,hok) => ({
  kansai_chugoku_shikoku_hokuriku_chubu: a,
  kanto_shinetsu_kyushu: b,
  south_tohoku: c,
  north_tohoku: d,
  okinawa: oki,
  hokkaido: hok,
});
export const SHIPPING_BY_SIZE = {
  80: R(1230, 1350, 1480, 1610, 2070, 2200),
  100: R(1530, 1650, 1790, 1920, 2710, 2510),
  120: R(1850, 1970, 2110, 2240, 3360, 2830),
  140: R(2190, 2310, 2450, 2580, 4030, 3170),
  160: R(2510, 2630, 2770, 2900, 4680, 3490),
};
export const SHIPPING_80 = SHIPPING_BY_SIZE[80];
// 大型作品のサイズ区分（work_id → 宅急便サイズ。梱包込みで判定、2026-12-28）
export const SHIPPING_SIZE_BY_WORK = {
  '270': 100, '238': 100, '264': 100,
  '237': 120,
  '134': 140, '177': 140, '173': 140,
  '139': 160, '217': 160, '8': 160,
};
export function shippingForRegion(region, size = 80) {
  const table = SHIPPING_BY_SIZE[size] || SHIPPING_80;
  const v = table[region];
  if (!v) throw new Error('unknown shipping region: ' + region);
  return v;
}


// 値引きセール判定（2026-12-28追加）。sale_start_at は「販売開始日時」なので、
// セール期間は sale_period_start_at / sale_period_end_at（epoch秒）で持つ。
// セール価格が通常価格未満で、期間内（開始・終了どちらかNULLなら無期限側）なら有効。
export function saleState(product, now) {
  const regular = product.price_jpy;
  const salePrice = product.sale_price_jpy;
  const startsAt = product.sale_period_start_at ?? null;
  const endsAt = product.sale_period_end_at ?? null;
  const active = Number.isInteger(salePrice) && salePrice > 0 && salePrice < regular
    && (!startsAt || now >= startsAt) && (!endsAt || now < endsAt);
  return {
    active,
    regular_price_jpy: regular,
    sale_price_jpy: active ? salePrice : null,
    effective_price_jpy: active ? salePrice : regular,
    percent_off: active ? Math.round((1 - salePrice / regular) * 100) : null,
    sale_period_start_at: startsAt,
    sale_period_end_at: endsAt,
  };
}

// Checkoutセッション作成パラメータ（application/x-www-form-urlencoded 用の平坦なキー）
// 送料は固定額レートとして付け、配送先住所（日本国内）を収集する。
export function buildCheckoutParams({ priceId, qty = 1, shippingJpy = 300,
                                      reservationId, productTitle, variant,
                                      successUrl, cancelUrl, expiresAt,
                                      noShipping = false, salePriceJpy = null }) {
  // セール中は既存price（通常価格）を使わず、セール価格でprice_dataを動的に作る。
  const lineItem = salePriceJpy
    ? {
        'line_items[0][price_data][currency]': 'jpy',
        'line_items[0][price_data][unit_amount]': String(salePriceJpy),
        'line_items[0][price_data][product_data][name]':
          (productTitle || '商品') + (variant ? ' ' + variant : ''),
      }
    : { 'line_items[0][price]': priceId };
  return {
    mode: 'payment',
    ...lineItem,
    'line_items[0][quantity]': String(qty),
    // tip等の物が届かない商品は住所収集・送料なし
    ...(noShipping ? {} : {
    'shipping_address_collection[allowed_countries][0]': 'JP',
    'shipping_options[0][shipping_rate_data][type]': 'fixed_amount',
    'shipping_options[0][shipping_rate_data][fixed_amount][amount]': String(shippingJpy),
    'shipping_options[0][shipping_rate_data][fixed_amount][currency]': 'jpy',
    'shipping_options[0][shipping_rate_data][display_name]': '送料',
    }),
    // webhookで仮押さえを特定するためのメタデータ
    'metadata[reservation_id]': reservationId,
    'payment_intent_data[metadata][reservation_id]': reservationId,
    ...(productTitle ? { 'metadata[product_title]': productTitle,
                         'payment_intent_data[metadata][product_title]': productTitle } : {}),
    ...(salePriceJpy ? { 'metadata[sale_price_jpy]': String(salePriceJpy),
                         'payment_intent_data[metadata][sale_price_jpy]': String(salePriceJpy) } : {}),
    ...(variant ? { 'metadata[variant]': variant,
                    'payment_intent_data[metadata][variant]': variant,
                    'custom_text[submit][message]': 'ご注文の種類: ' + variant } : {}),
    success_url: successUrl,
    cancel_url: cancelUrl,
    // Stripeの仕様: expires_at は現在から30分〜24時間の範囲
    expires_at: String(expiresAt),
    locale: 'ja',
  };
}

// Stripe-Signature ヘッダ（t=...,v1=...）の検証。
// 署名対象は `${t}.${rawBody}` の HMAC-SHA256。
// Cloudflare Workers / Node 20+ の Web Crypto で動く。
export async function verifyStripeSignature(rawBody, signatureHeader, secret,
                                            { nowSec, toleranceSec = 300 } = {}) {
  if (!signatureHeader || !secret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(',').map((kv) => {
      const i = kv.indexOf('=');
      return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()];
    }),
  );
  const t = Number(parts.t);
  const v1 = parts.v1;
  if (!Number.isFinite(t) || !v1) return false;
  const now = nowSec ?? Math.floor(Date.now() / 1000);
  if (Math.abs(now - t) > toleranceSec) return false;

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${t}.${rawBody}`));
  const expected = [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, '0')).join('');

  // 定数時間比較
  if (expected.length !== v1.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ v1.charCodeAt(i);
  return diff === 0;
}
