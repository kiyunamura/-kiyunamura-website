// 問い合わせフォームのメール文面・入力検証（Pages Function と
// ローカル検証スクリプトの両方から import して使う純粋関数）。

export const OWNER_EMAIL = 'kiyunamura@gmail.com';
export const AUTORESPONSE_SUBJECT = 'お問い合わせを受け付けました｜南村杞憂公式サイト';
export const ALLOWED_SUBJECTS = new Set([
  '【お問い合わせ】公式サイトから',
  '【お仕事のご依頼】公式サイトから',
]);

const EMAIL_RE = /^[^\s@<>()[\]\\.,;:\x22]+(\.[^\s@<>()[\]\\.,;:\x22]+)*@[^\s@<>()[\]\\.,;:\x22]+(\.[^\s@<>()[\]\\.,;:\x22]+)+$/;

export function isValidEmail(email) {
  return typeof email === 'string'
    && email.length >= 3 && email.length <= 254
    && EMAIL_RE.test(email);
}

// 改行・制御文字を除いて1行化（件名・差出人名への注入防止）
export function oneLine(value, max = 100) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function cleanText(value, max = 5000) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);
}

// フォーム入力を検証・正規化する。問題があれば { error } を返す。
export function parseSubmission(fields) {
  const get = (k) => (fields && fields[k] != null ? String(fields[k]) : '');
  // honeypot: 人間には見えないチェックボックス。入っていたら bot 扱い
  if (get('botcheck')) return { honeypot: true };

  const name = oneLine(get('name'), 100);
  const email = oneLine(get('email'), 254).toLowerCase();
  const message = cleanText(get('message'), 5000);
  if (!name) return { error: 'name_required' };
  if (!isValidEmail(email)) return { error: 'email_invalid' };
  if (!message) return { error: 'message_required' };

  const subjectRaw = oneLine(get('subject'), 100);
  const subject = ALLOWED_SUBJECTS.has(subjectRaw)
    ? subjectRaw
    : '【お問い合わせ】公式サイトから';
  const formType = subject.includes('お仕事') ? 'お仕事のご依頼' : '通常のお問い合わせ';

  return {
    submission: {
      name,
      email,
      message,
      subject,
      formType,
      company: oneLine(get('company'), 200),
      budget: oneLine(get('budget'), 100),
      budgetAmount: oneLine(get('budget_amount'), 200),
      deadline: oneLine(get('deadline'), 200),
      referenceUrl: oneLine(get('reference_url'), 500),
    },
  };
}

function detailLines(s, messageMax) {
  const lines = [
    `お名前: ${s.name}`,
    `メールアドレス: ${s.email}`,
  ];
  if (s.company) lines.push(`会社名・団体名: ${s.company}`);
  if (s.budget) lines.push(`ご予算: ${s.budget}`);
  if (s.budgetAmount) lines.push(`金額・上限など: ${s.budgetAmount}`);
  if (s.deadline) lines.push(`ご希望の納期: ${s.deadline}`);
  if (s.referenceUrl) lines.push(`参考資料URL: ${s.referenceUrl}`);
  lines.push('', 'お問い合わせ内容:', s.message.slice(0, messageMax));
  if (s.message.length > messageMax) lines.push('（以下省略）');
  return lines;
}

// 本人宛て通知メール
export function ownerMail(s) {
  return {
    subject: s.subject,
    text: [
      '公式サイトの問い合わせフォームから送信がありました。',
      '',
      `フォームの種類: ${s.formType}`,
      ...detailLines(s, 5000),
      '',
      'このメールに返信すると、送信者へ直接届きます。',
    ].join('\n'),
  };
}

// 送信者宛て自動返信メール。
// 悪用（他人のアドレスへ自由文を送りつける踏み台）対策として、
// 控えの本文は800文字までに切り詰める。
export function autoresponseMail(s) {
  return {
    subject: AUTORESPONSE_SUBJECT,
    text: [
      `${s.name} 様`,
      '',
      'お問い合わせありがとうございます。',
      '南村杞憂公式サイトの問い合わせフォームから、以下の内容を受け付けました。',
      '内容を確認のうえ、ご入力いただいたメールアドレスへ返信いたします。',
      '返信まで数日かかる場合がございますが、ご了承ください。',
      '',
      'なお、SNSのダイレクトメッセージではご連絡を見落とす恐れがあるため、',
      '追加のご連絡もこのメールへの返信でお願い申し上げます。',
      '',
      '──────────',
      '受付内容の控え',
      '──────────',
      `フォームの種類: ${s.formType}`,
      ...detailLines(s, 800),
      '──────────',
      '',
      '※このメールは自動送信です。心当たりがない場合は破棄してください。',
      '',
      '南村杞憂',
      '公式サイト: https://kiyunamura.com/',
    ].join('\n'),
  };
}
