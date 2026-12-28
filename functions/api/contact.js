// POST /api/contact  （問い合わせフォーム送信）
//
// 送信経路:
//   1) RESEND_API_KEY が設定されていれば Resend（無料枠 3,000通/月）で
//      ①本人宛て通知 ②送信者宛て自動返信 の2通を送る。
//      差出人は CONTACT_FROM（既定 contact@kiyunamura.com。
//      Resend で kiyunamura.com のドメイン認証が必要）。
//   2) キーが無い／Resend送信に失敗した場合は、従来の Web3Forms へ
//      サーバー側から転送して本人宛て通知だけは確実に届ける
//      （この経路では自動返信は送られない）。
//
// スパム対策: honeypot、入力検証、D1 による送信回数制限
// （同一IP 5回/時、同一メールアドレス 3回/時。IP・メールは
// SHA-256 ハッシュのみ保存し、24時間で削除）。
//
// 必要な環境変数（Cloudflare Pages > Settings > Environment variables）:
//   RESEND_API_KEY      … Resend の Sending access キー（自動返信に必須）
//   CONTACT_FROM        … 任意。例 "南村杞憂公式サイト <contact@kiyunamura.com>"
//   CONTACT_TO          … 任意。本人宛て通知の宛先（既定 kiyunamura@gmail.com）
//   WEB3FORMS_ACCESS_KEY… 任意。フォールバック用（既定はフォーム掲載の公開キー）
import {
  OWNER_EMAIL, parseSubmission, ownerMail, autoresponseMail,
} from '../lib/contact-mail.mjs';

// フォームHTMLに掲載済みの公開キー（秘密情報ではない）
const WEB3FORMS_PUBLIC_KEY = '57a30769-8596-495d-8ee8-3a37366adb16';
const ALLOWED_HOSTS = new Set(['kiyunamura.com', 'www.kiyunamura.com', 'kiyunamura.pages.dev']);

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status, headers: { 'content-type': 'application/json; charset=utf-8' },
  });

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// D1 が使える場合だけ回数制限をかける（使えなくても送信自体は止めない）
async function rateLimited(env, ip, email) {
  if (!env.DB) return false;
  try {
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS contact_rate (
         key TEXT NOT NULL, ts INTEGER NOT NULL)`,
    ).run();
    await env.DB.prepare('DELETE FROM contact_rate WHERE ts < ?').bind(now - 86400).run();
    const ipKey = 'ip:' + await sha256Hex(ip || 'unknown');
    const mailKey = 'mail:' + await sha256Hex(email);
    const count = async (key) => {
      const row = await env.DB.prepare(
        'SELECT COUNT(*) AS n FROM contact_rate WHERE key = ? AND ts > ?',
      ).bind(key, now - 3600).first();
      return row ? row.n : 0;
    };
    if (await count(ipKey) >= 5 || await count(mailKey) >= 3) return true;
    await env.DB.batch([
      env.DB.prepare('INSERT INTO contact_rate (key, ts) VALUES (?, ?)').bind(ipKey, now),
      env.DB.prepare('INSERT INTO contact_rate (key, ts) VALUES (?, ?)').bind(mailKey, now),
    ]);
    return false;
  } catch {
    return false;
  }
}

async function sendViaResend(env, { to, replyTo, subject, text }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM || '南村杞憂公式サイト <contact@kiyunamura.com>',
      to: [to],
      reply_to: replyTo,
      subject,
      text,
    }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}`);
  return res.json().catch(() => ({}));
}

// 従来経路（Web3Forms）へ転送。本人宛て通知のみで自動返信は無い。
async function sendViaWeb3Forms(env, s) {
  const form = new FormData();
  form.set('access_key', env.WEB3FORMS_ACCESS_KEY || WEB3FORMS_PUBLIC_KEY);
  form.set('subject', s.subject);
  form.set('form_type', s.formType);
  form.set('name', s.name);
  form.set('email', s.email);
  if (s.company) form.set('company', s.company);
  if (s.budget) form.set('budget', s.budget);
  if (s.budgetAmount) form.set('budget_amount', s.budgetAmount);
  if (s.deadline) form.set('deadline', s.deadline);
  if (s.referenceUrl) form.set('reference_url', s.referenceUrl);
  form.set('message', s.message);
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    body: form,
    headers: { origin: 'https://kiyunamura.com', referer: 'https://kiyunamura.com/' },
  });
  const text = await res.text().catch(() => '');
  let data = null;
  try { data = JSON.parse(text); } catch { /* 非JSON応答 */ }
  if (!res.ok || !data || !data.success) {
    throw new Error(`web3forms ${res.status}: ${text.slice(0, 120)}`);
  }
}

export async function onRequestPost(context) {
  try {
    return await handlePost(context);
  } catch (e) {
    return json({ error: 'internal', detail: String(e && e.message || e).slice(0, 200) }, 500);
  }
}

async function handlePost({ request, env }) {
  // 自サイト以外からの直接POSTを弾く（Origin が無い場合は通す）
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (!ALLOWED_HOSTS.has(new URL(origin).hostname)) return json({ error: 'forbidden' }, 403);
    } catch { return json({ error: 'forbidden' }, 403); }
  }

  let fields = {};
  const contentType = request.headers.get('content-type') || '';
  try {
    if (contentType.includes('application/json')) {
      fields = await request.json();
    } else {
      const form = await request.formData();
      for (const [k, v] of form.entries()) if (typeof v === 'string') fields[k] = v;
    }
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  const parsed = parseSubmission(fields);
  if (parsed.honeypot) return json({ success: true }); // bot には成功したふり
  if (parsed.error) return json({ error: parsed.error }, 400);
  const s = parsed.submission;

  const ip = request.headers.get('cf-connecting-ip') || '';
  if (await rateLimited(env, ip, s.email)) return json({ error: 'rate_limited' }, 429);

  const ownerTo = env.CONTACT_TO || OWNER_EMAIL;

  if (env.RESEND_API_KEY) {
    try {
      const mail = ownerMail(s);
      await sendViaResend(env, { to: ownerTo, replyTo: s.email, ...mail });
      // 本人宛てが届いた時点で受付成立。自動返信の失敗で送信を
      // 失敗扱いにしない（再送されると通知が重複するため）。
      let autoresponse = false;
      try {
        const auto = autoresponseMail(s);
        await sendViaResend(env, { to: s.email, replyTo: ownerTo, ...auto });
        autoresponse = true;
      } catch { /* 自動返信のみ失敗 */ }
      return json({ success: true, autoresponse });
    } catch {
      // Resend 側の障害・未認証時は従来経路へフォールバック
    }
  }

  try {
    await sendViaWeb3Forms(env, s);
    return json({ success: true, autoresponse: false });
  } catch (e) {
    return json({ error: 'send_failed', detail: String(e && e.message || e).slice(0, 200) }, 500);
  }
}
