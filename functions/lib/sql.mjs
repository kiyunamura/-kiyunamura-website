// 在庫SQL（Cloudflare D1 / SQLite 共通）
// Pages Functions とローカル検証スクリプトの両方から import して使う。
// 時刻はすべて epoch秒。

export const HOLD_SECONDS = 30 * 60; // 仮押さえ30分

// 販売可能数を取得する。params: [now, productId]
export const SQL_AVAILABLE = `
SELECT p.stock_total - p.stock_sold - COALESCE((
         SELECT SUM(r.qty) FROM reservations r
         WHERE r.product_id = p.id AND r.status = 'held' AND r.expires_at > ?
       ), 0) AS available,
       p.stock_total, p.stock_sold, p.price_jpy, p.shipping_jpy,
       p.stripe_price_id, p.title, p.active, p.work_id, p.sale_start_at,
       p.sale_price_jpy, p.sale_period_start_at, p.sale_period_end_at
FROM products p WHERE p.id = ?`;

// 仮押さえを作成する。在庫が足りる場合だけ INSERT される（単一文なので原子的）。
// 販売開始前（sale_start_at が未来）も INSERT されない。
// 二人が同時に押しても、片方だけが成功する。
// params: [reservationId, productId, qty, now, expiresAt, now, productId, now, qty]
// 戻り: changes=1 なら仮押さえ成功 / 0 なら在庫不足
export const SQL_RESERVE = `
INSERT INTO reservations (id, product_id, qty, status, created_at, expires_at)
SELECT ?, ?, ?, 'held', ?, ?
WHERE (SELECT p.stock_total - p.stock_sold - COALESCE((
         SELECT SUM(r.qty) FROM reservations r
         WHERE r.product_id = p.id AND r.status = 'held' AND r.expires_at > ?
       ), 0)
       FROM products p WHERE p.id = ? AND p.active = 1
         AND (p.sale_start_at IS NULL OR p.sale_start_at <= ?)) >= ?`;
// 注意: 上の ? の順序は [id, productId, qty, now, expiresAt, now, productId, now, qty]

// StripeセッションIDを仮押さえに紐付ける。params: [sessionId, reservationId]
export const SQL_ATTACH_SESSION = `
UPDATE reservations SET stripe_session_id = ?
WHERE id = ? AND status = 'held'`;

// 支払い完了で確定する（webhook用・冪等）。
// held のときだけ confirmed に変わる。期限切れ(expired)になっていても、
// 他の購入者に在庫が渡っていなければ確定を許す（決済完了が期限直後だった場合の救済）。
// params: [confirmedAt, reservationId, now, reservationId]
// 戻り: changes=1 なら今回確定した（このときだけ stock_sold を加算する）
export const SQL_CONFIRM = `
UPDATE reservations SET status = 'confirmed', confirmed_at = ?
WHERE id = ?
  AND (
    status = 'held'
    OR (status = 'expired' AND EXISTS (
          SELECT 1 FROM products p
          WHERE p.id = reservations.product_id
            AND p.stock_total - p.stock_sold - COALESCE((
                  SELECT SUM(r2.qty) FROM reservations r2
                  WHERE r2.product_id = p.id AND r2.status = 'held'
                    AND r2.expires_at > ? AND r2.id != ?
                ), 0) >= reservations.qty
        ))
  )`;

// 確定した分だけ販売済み数を増やす。params: [qty, productId]
export const SQL_ADD_SOLD = `
UPDATE products SET stock_sold = stock_sold + ? WHERE id = ?`;

// 仮押さえの取得。params: [reservationId]
export const SQL_GET_RESERVATION = `
SELECT id, product_id, qty, status, stripe_session_id, expires_at
FROM reservations WHERE id = ?`;

// 離脱（checkout.session.expired）で解放する。params: [reservationId]
export const SQL_RELEASE = `
UPDATE reservations SET status = 'released'
WHERE id = ? AND status = 'held'`;

// 期限切れ仮押さえの掃除。販売可能数の計算は期限切れを自動で除外するので、
// これは状態を整えるためのもの（各API呼び出し時に実行する想定）。
// params: [now]
export const SQL_EXPIRE_SWEEP = `
UPDATE reservations SET status = 'expired'
WHERE status = 'held' AND expires_at <= ?`;
