// GET /api/stock?product_id=minshushugi-ihai
// GET /api/stock?product_ids=a,b,c  … 一括照会（SHOP一覧57点用、2026-12-28追加）
// SHOPページが SOLD OUT 表示を切り替えるための在庫照会。
import { SQL_AVAILABLE, SQL_EXPIRE_SWEEP } from '../lib/sql.mjs';
import { saleState } from '../lib/stripe.mjs';

function shape(productId, p, now) {
  const soldOut = p.stock_sold >= p.stock_total;
  const sale = saleState(p, now);
  const heldQty = Math.max(0, p.stock_total - p.stock_sold - p.available);
  return {
    product_id: productId,
    // active=false は販売停止（貸出予約中等）。checkoutもサーバー側で拒否する
    active: !!p.active,
    available: Math.max(0, p.available),
    // 実際に売れたときだけ sold_out。仮押さえ中は held で区別する（決済前は完売ではない）。
    sold_out: soldOut,
    held: !soldOut && p.available <= 0 && heldQty > 0,
    held_qty: heldQty,
    price_jpy: p.price_jpy,
    // 値引きセール（期間内だけ sale_active=true、effective_price_jpy が実売価格）
    sale_active: sale.active,
    sale_price_jpy: sale.sale_price_jpy,
    effective_price_jpy: sale.effective_price_jpy,
    percent_off: sale.percent_off,
    sale_period_start_at: sale.sale_period_start_at,
    sale_period_end_at: sale.sale_period_end_at,
    shipping_jpy: p.shipping_jpy,
    // 販売開始日時（epoch秒、NULLなら即販売中）。開始前は on_sale=false。
    sale_start_at: p.sale_start_at ?? null,
    on_sale: !p.sale_start_at || now >= p.sale_start_at,
  };
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return Response.json({ error: 'server_not_configured' }, { status: 500 });
  const params = new URL(request.url).searchParams;
  const productId = params.get('product_id') ?? '';
  const productIds = (params.get('product_ids') ?? '')
    .split(',').map((s) => s.trim()).filter(Boolean).slice(0, 200);
  if (!productId && !productIds.length) {
    return Response.json({ error: 'product_id_required' }, { status: 400 });
  }

  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(SQL_EXPIRE_SWEEP).bind(now).run();

  if (productIds.length) {
    const products = {};
    const rows = await env.DB.batch(
      productIds.map((id) => env.DB.prepare(SQL_AVAILABLE).bind(now, id)),
    );
    rows.forEach((r, i) => {
      const p = r.results && r.results[0];
      if (p) products[productIds[i]] = shape(productIds[i], p, now);
    });
    return Response.json({ products });
  }

  const p = await env.DB.prepare(SQL_AVAILABLE).bind(now, productId).first();
  if (!p) return Response.json({ error: 'product_not_found' }, { status: 404 });
  return Response.json(shape(productId, p, now));
}
