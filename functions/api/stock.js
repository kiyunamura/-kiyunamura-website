// GET /api/stock?product_id=minshushugi-ihai
// SHOPページが SOLD OUT 表示を切り替えるための在庫照会。
import { SQL_AVAILABLE, SQL_EXPIRE_SWEEP } from '../lib/sql.mjs';

export async function onRequestGet({ request, env }) {
  if (!env.DB) return Response.json({ error: 'server_not_configured' }, { status: 500 });
  const productId = new URL(request.url).searchParams.get('product_id') ?? '';
  if (!productId) return Response.json({ error: 'product_id_required' }, { status: 400 });

  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(SQL_EXPIRE_SWEEP).bind(now).run();
  const p = await env.DB.prepare(SQL_AVAILABLE).bind(now, productId).first();
  if (!p) return Response.json({ error: 'product_not_found' }, { status: 404 });

  const soldOut = p.stock_sold >= p.stock_total;
  const heldQty = Math.max(0, p.stock_total - p.stock_sold - p.available);
  return Response.json({
    product_id: productId,
    available: Math.max(0, p.available),
    // 実際に売れたときだけ sold_out。仮押さえ中は held で区別する（決済前は完売ではない）。
    sold_out: soldOut,
    held: !soldOut && p.available <= 0 && heldQty > 0,
    held_qty: heldQty,
    price_jpy: p.price_jpy,
    shipping_jpy: p.shipping_jpy,
    // 販売開始日時（epoch秒、NULLなら即販売中）。開始前は on_sale=false。
    sale_start_at: p.sale_start_at ?? null,
    on_sale: !p.sale_start_at || now >= p.sale_start_at,
  });
}
