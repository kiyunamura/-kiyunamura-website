// POST /api/webhook  （Stripeからの通知専用）
// - checkout.session.completed（支払い済み）→ 仮押さえを確定し stock_sold を加算
// - checkout.session.expired（離脱）→ 仮押さえを解放
// 署名検証必須。同じ通知が複数回届いても二重に減らない（冪等）。
//
// 必要な環境変数:
//   STRIPE_WEBHOOK_SECRET … whsec_...（Stripeダッシュボードでエンドポイント登録時に発行）
// 必要なバインディング: DB（D1）
import { SQL_CONFIRM, SQL_ADD_SOLD, SQL_GET_RESERVATION, SQL_RELEASE }
  from '../lib/sql.mjs';
import { verifyStripeSignature } from '../lib/stripe.mjs';

export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_WEBHOOK_SECRET || !env.DB) return new Response('not configured', { status: 500 });

  const rawBody = await request.text();
  const ok = await verifyStripeSignature(
    rawBody, request.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET,
  );
  if (!ok) return new Response('bad signature', { status: 400 });

  let event;
  try { event = JSON.parse(rawBody); } catch { return new Response('bad json', { status: 400 }); }

  const session = event?.data?.object ?? {};
  const reservationId = session.metadata?.reservation_id;
  if (!reservationId) return new Response('ok (no reservation)', { status: 200 });

  const now = Math.floor(Date.now() / 1000);

  if (event.type === 'checkout.session.completed' && session.payment_status === 'paid') {
    const r = await env.DB.prepare(SQL_GET_RESERVATION).bind(reservationId).first();
    if (r && r.status !== 'confirmed') {
      const confirmed = await env.DB.prepare(SQL_CONFIRM)
        .bind(now, reservationId, now, reservationId).run();
      if (confirmed.meta.changes) {
        await env.DB.prepare(SQL_ADD_SOLD).bind(r.qty, r.product_id).run();
      } else {
        // 期限切れの間に在庫が他へ渡っていた等の異常。返金対応が必要なのでログに残す。
        console.error('confirm_failed_needs_refund_check', reservationId, session.id);
      }
    }
    // 既に confirmed なら何もしない（重複通知への冪等対応）
  } else if (event.type === 'checkout.session.expired') {
    await env.DB.prepare(SQL_RELEASE).bind(reservationId).run();
  }

  return new Response('ok', { status: 200 });
}
