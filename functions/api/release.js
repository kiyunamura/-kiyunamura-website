// POST /api/release  { reservation_id }
// Stripe決済画面からキャンセルで戻ってきた本人が、自分の仮押さえを早めに解くためのAPI。
// reservation_id（UUID）を知っている場合だけ解ける。確定済み（confirmed）は解けない。
import { SQL_RELEASE } from '../lib/sql.mjs';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return Response.json({ error: 'server_not_configured' }, { status: 500 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: 'bad_json' }, { status: 400 }); }
  const reservationId = String(body.reservation_id ?? '');
  if (!reservationId) return Response.json({ error: 'reservation_id_required' }, { status: 400 });
  const r = await env.DB.prepare(SQL_RELEASE).bind(reservationId).run();
  return Response.json({ released: !!r.meta.changes });
}
