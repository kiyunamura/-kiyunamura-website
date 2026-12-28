// Stripe連携の純粋関数（ネットワークなし・ローカル検証可能）
// 秘密鍵はここには書かない。Functions側で env.STRIPE_SECRET_KEY を渡す。

// 送料（地域別）: ヤマト宅急便80サイズ・関西発の実費。小物は300円。
export const SHIPPING_80 = {
  kansai_chugoku_shikoku_hokuriku_chubu: 1230,
  kanto_shinetsu_kyushu: 1350,
  south_tohoku: 1480,
  north_tohoku: 1610,
  okinawa: 2070,
  hokkaido: 2200,
};
export function shippingForRegion(region) {
  const v = SHIPPING_80[region];
  if (!v) throw new Error('unknown shipping region: ' + region);
  return v;
}

// Checkoutセッション作成パラメータ（application/x-www-form-urlencoded 用の平坦なキー）
// 送料は固定額レートとして付け、配送先住所（日本国内）を収集する。
export function buildCheckoutParams({ priceId, qty = 1, shippingJpy = 300,
                                      reservationId, productTitle, variant,
                                      successUrl, cancelUrl, expiresAt,
                                      noShipping = false }) {
  return {
    mode: 'payment',
    'line_items[0][price]': priceId,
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
