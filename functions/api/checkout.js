// POST /api/checkout  { product_id, qty? }
// 1) 在庫を30分仮押さえ（足りなければ 409 SOLD OUT）
// 2) Stripe Checkoutセッションを作成（送料固定・住所収集）
// 3) セッションURLを返す。フロントはそこへ遷移する。
//
// 必要な環境変数（Cloudflare Pages の Settings > Environment variables）:
//   STRIPE_SECRET_KEY  … sk_test_...（テスト）/ sk_live_...（本番）
//   SITE_ORIGIN        … 例 https://kiyunamura.com
// 必要なバインディング:
//   DB                 … D1データベース
import { HOLD_SECONDS, SQL_AVAILABLE, SQL_RESERVE, SQL_ATTACH_SESSION,
         SQL_RELEASE, SQL_EXPIRE_SWEEP } from '../lib/sql.mjs';
import { buildCheckoutParams, shippingForRegion, SHIPPING_SIZE_BY_WORK, saleState } from '../lib/stripe.mjs';

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status, headers: { 'content-type': 'application/json; charset=utf-8' },
  });

export async function onRequestPost({ request, env }) {
  const secretKey = env.STRIPE_SECRET_KEY_2 || env.STRIPE_SECRET_KEY;
  if (!secretKey || !env.DB) return json({ error: 'server_not_configured' }, 500);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const productId = String(body.product_id ?? '');
  const qty = Math.max(1, Math.min(10, Number(body.qty ?? 1) | 0));
  if (!productId) return json({ error: 'product_id_required' }, 400);
  const variant = String(body.variant ?? '').slice(0, 100);

  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(SQL_EXPIRE_SWEEP).bind(now).run();

  const product = await env.DB.prepare(SQL_AVAILABLE).bind(now, productId).first();
  if (!product || !product.active) return json({ error: 'product_not_found' }, 404);
  // 販売開始前は仮押さえを作らず拒否する
  if (product.sale_start_at && now < product.sale_start_at) {
    return json({ error: 'not_on_sale', sale_start_at: product.sale_start_at }, 409);
  }
  if (!product.stripe_price_id) return json({ error: 'price_not_configured' }, 500);
  // 送料: region指定があれば地域別（作品サイズ区分）、無ければ商品ごとの一律送料（小物300円等）
  let shippingJpy = product.shipping_jpy;
  if (body.region) {
    try { shippingJpy = shippingForRegion(String(body.region), SHIPPING_SIZE_BY_WORK[String(product.work_id)] || 80); }
    catch { return json({ error: 'region_required' }, 400); }
  }

  // 仮押さえ（在庫が足りる場合だけ入る単一SQL。同時購入でも片方だけ成功）
  const reservationId = crypto.randomUUID();
  const expiresAt = now + HOLD_SECONDS;
  const reserved = await env.DB.prepare(SQL_RESERVE)
    .bind(reservationId, productId, qty, now, expiresAt, now, productId, now, qty).run();
  if (!reserved.meta.changes) {
    const soldOut = product.stock_sold >= product.stock_total;
    return json({ error: soldOut ? 'sold_out' : 'held', sold_out: soldOut, held: !soldOut }, 409);
  }

  // 値引きセール中はセール価格で決済（サーバー側で期間判定、表示と一致させる）
  const sale = saleState(product, now);
  const origin = env.SITE_ORIGIN || new URL(request.url).origin;
  const params = buildCheckoutParams({
    priceId: product.stripe_price_id,
    qty,
    shippingJpy,
    noShipping: product.work_id === 'tip',
    salePriceJpy: sale.active ? sale.sale_price_jpy : null,
    reservationId,
    productTitle: product.title,
    variant: variant || undefined,
    successUrl: `${origin}/shop/${product.work_id || '292'}/?thanks=1&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${origin}/shop/${product.work_id || '292'}/?cancel=1`,
    // Stripeは30分未満の期限を受け付けないため、仮押さえ期限+60秒の余裕を持たせる。
    // 期限直後に支払いが完了した場合は webhook 側の救済条件で確定できる。
    expiresAt: expiresAt + 60,
  });

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${secretKey}`,
      'content-type': 'application/x-www-form-urlencoded',
      'idempotency-key': reservationId,
    },
    body: new URLSearchParams(params),
  });
  const session = await res.json().catch(() => null);
  if (!res.ok || !session?.url) {
    // セッションが作れなかったら仮押さえを戻す
    await env.DB.prepare(SQL_RELEASE).bind(reservationId).run();
    return json({ error: 'stripe_error', detail: session?.error?.message ?? res.status }, 502);
  }

  await env.DB.prepare(SQL_ATTACH_SESSION).bind(session.id, reservationId).run();
  return json({ url: session.url, reservation_id: reservationId, expires_at: expiresAt });
}
