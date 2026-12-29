/* loader.js — production data loader for the Kiyu Namura official site.
Fetches the structured data in data/*.json (the source of truth),
adapts it to the shape the renderer in assets/app.js expects,
exposes it as window.__D, then loads assets/app.js.
Presentation-only curation that has no field in the JSON data
(hero picks, per-image captions for exhibition visuals, dialog kind
labels) is kept in CURATION below. */
(function () {
"use strict";

var CURATION = {"HOME_PICKS":["バグった位牌_dots_01","4℃のネックレス_2.0","位牌_BSoD_ja","くぁwせdrftgyふじこlp","脆弱性厄除守","マウスカーソル_mini_shaker_01","インターネットの墓標","OFFLINE Mirror"],"EX_VISUAL_KIND":{"MEET CULTURE in OSAKA 2026":"EVENT","MELLOTH ロゴ刺繍Tシャツ ノベルティステッカーキャンペーン":"CAMPAIGN / MODEL","dope girl":"GROUP EXHIBITION","メシベノ解剖学":"GROUP EXHIBITION","テレパシー英会話教室":"DUO EXHIBITION","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」第1回":"WORKSHOP","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.2 異素材本（アクリル製ZINE）":"WORKSHOP","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.3":"WORKSHOP","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.04":"WORKSHOP","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.5":"WORKSHOP","短歌のアクキーワークショップ":"WORKSHOP","アクリル短歌会":"WORKSHOP"},"EX_VISUAL_PHOTOS":{"インターネット葬 東京巡回展":true,"短歌のアクキーワークショップ":true,"アクリル短歌会":true,"KOGEI Art Fair Kanazawa 2025":true,"KOBE ART MARCHÉ 2026":true,"OSAKA ART MARKET":true},"EX_VISUAL_KV_COUNT":{"インターネット葬 東京巡回展":2},"EX_VISUAL_FALLBACK":{"assets/sou-tokyo-tour-visual.gif":"data/sou-tokyo-tour-visual-still.jpg"},"EX_VISUAL_NOTES":{}};

/* CC cover caption curation (short display notes; the long provenance
notes stay in work-history.json). Keyed by issue. */
var CC_NOTES = {};

function norm(u) {
if (!u) return u;
if (typeof u === "object") u = u.file || u.url || "";
if (!u) return u;
if (/^https?:\/\//.test(u)) return u;
return "data/" + String(u).split("/").pop();
}
function normAll(arr) {
var out = [], seen = {};
(arr || []).forEach(function (u) {
var n = norm(u);
if (n &&!seen[n]) { seen[n] = 1; out.push(n);}
});
return out;
}
function fetchJson(path) {
return fetch(path, {cache: "no-cache"}).then(function (r) {
if (!r.ok) throw new Error(path + ": " + r.status);
return r.json();
});
}
function fmtDt(start, end, dateStr, year) {
function f(d) { return d? d.replace(/-/g, "."): "";}
if (start && end) {
if (start === end) return f(start);
var a = f(start), b = f(end);
if (a.slice(0, 4) === b.slice(0, 4)) b = b.slice(5);
return a + " — " + b;
}
if (start) return f(start);
if (dateStr) return String(dateStr).replace(/\s*-\s*/, " — ");
return String(year || "");
}
function sortKey(start, dateStr, year) {
if (start) return start;
if (dateStr) {
var m = String(dateStr).match(/(\d{4})[.\-](\d{2})(?:[.\-](\d{2}))?/);
if (m) return m[1] + "-" + m[2] + "-" + (m[3] || "01");
}
return (year || "0000") + "-01-01";
}

var CAT = { "展示": "ex", "イベント出展": "event", "トーク・講義": "talk", "WS": "ws", "モデル・出演": "appearance"};

function buildWorks(worksJ, additionsJ, projectsJ) {
/* Permanent work IDs (2026-12-10): every entry in works.json /
works-additions.json / projects.json carries a numeric "id" that is
its public number — detail URL #/work/<id> and the "No.<id>" label.
IDs were assigned oldest-first (2018 = 1 … mutchingsite = 281) and
must NEVER change or be reused, so existing URLs do not shift when
works are added. When adding a new work, give it id = current max + 1
in its JSON file (app.js only auto-assigns max+1 as a fallback for
entries missing an id). */
var out = worksJ.works.map(function (w) {
var o = { t: w.title, td: LZ(w.title, w.title_en, w.title_zh)};
if (w.id!= null) o.id = String(w.id);
if (w.year!= null) o.y = w.year;
if (w.sort_date) o.sd = w.sort_date;
if (w.price!= null) o.p = w.price;
if (w.price_label) o.pl = LZ(w.price_label, w.price_label_en, w.price_label_zh);
if (w.hide_status) o.hs = 1;
/* loan_reserved: 貸出予約中。販売中・SOLD OUTのどちらにも入れず、購入リンクも出さない */
if (w.loan_reserved) o.loan = 1;
else if (w.sold_out!= null) o.so = w.sold_out? 1: 0;
var d = LZ(w.description || "", w.description_en, w.description_zh);
if (w.variants && w.variants.length) {
var vlist = LZ(w.variants.join("／"),
(w.variants_en || w.variants).join("／"),
(w.variants_zh || w.variants).join("／"));
var extra = LTf("colors_desc", { n: w.variants.length, list: vlist});
d = d? d + "\n\n" + extra: extra;
}
if (d) o.d = d;
if (w.material) o.m = LZ(w.material, w.material_en, w.material_zh);
if (w.size) o.s = LZ(w.size, w.size_en, w.size_zh);
var imgs = [];
if (w.image_local) imgs.push(norm(w.image_local));
imgs = normAll(imgs.concat(w.images || []));
if (imgs.length) o.im = imgs;
o.src = w.sources || [];
if (w.source_url && !w.loan_reserved) o.u = w.source_url;
if (w.tagboat_url && !w.loan_reserved) o.tb = w.tagboat_url;
if (w.collaboration) { o.col = 1; if (w.collaborator) o.colby = w.collaborator;}
if (w.campfire_url) o.cf = w.campfire_url;
if (w.note_url) { o.ln = o.ln || []; o.ln.push([LT("note_read"), w.note_url, 0]); }
if (w.site_url) { o.ln = o.ln || []; o.ln.push([LT("site_view"), w.site_url, 1]); }
if (w.order_url && !w.loan_reserved) { o.ln = o.ln || []; o.ln.push([LT("btn_order"), w.order_url, 1]); }
if (w.shop_url && !w.loan_reserved) { o.ln = o.ln || []; o.ln.push([LZ("SHOPで購入する", "Buy in the SHOP", "在SHOP购买"), w.shop_url, 1]); }
if (w.order_links && !w.loan_reserved) { o.ln = o.ln || []; w.order_links.forEach(function(l){ o.ln.push([LZ(l.label, l.label_en, l.label_zh), l.url, 1]); }); }
if (w.tweet_urls && w.tweet_urls.length) o.tw = w.tweet_urls; else if (w.tweet_url) o.tw = w.tweet_url;
if (w.article_urls && w.article_urls.length) o.ar = w.article_urls;
if (w.related) o.rel = w.related;
if (w.form) o.form = w.form;
if (w.variations) {
o.vars = w.variations.map(function (v) {
var vo = { n: LZ(v.name, v.name_en, v.name_zh), nj: v.name};
var vim = normAll(v.images || []);
if (vim.length) vo.im = vim;
if (v.price!= null) vo.p = v.price;
vo.so = v.sold_out? 1: 0;
if (v.source_url) vo.u = v.source_url;
return vo;
});
}
if (w.hidden) o.hidden = 1;
return o;
});
/* works-additions.json: video works (youtube_url) and general additions */
(additionsJ.additions || []).forEach(function (a) {
var ao;
if (a.youtube_url) {
ao = {
t: a.title, td: LZ(a.title, a.title_en, a.title_zh), y: a.year, sd: a.sort_date,
d: LZ(a.description || LT("add_desc"), a.description_en, a.description_zh),
m: LZ(a.medium || "ビデオ", a.medium_en, a.medium_zh),
form: a.form || "作品",
src: ["youtube"],
yt: a.youtube_url, ytt: a.youtube_title || "", ych: a.youtube_channel || ""
};
} else {
ao = {
t: a.title, td: LZ(a.title, a.title_en, a.title_zh), y: a.year, sd: a.sort_date,
d: LZ(a.description || "", a.description_en, a.description_zh),
m: LZ(a.material || "", a.material_en, a.material_zh),
form: a.form || "作品",
src: a.sources || []
};
if (a.size) ao.s = LZ(a.size, a.size_en, a.size_zh);
if (a.source_url) ao.u = a.source_url;
if (a.sold_out != null) ao.so = a.sold_out ? 1 : 0;
if (a.download_url || a.donation_url) { ao.ln = []; if (a.download_url) ao.ln.push([LT("font_download"), a.download_url]); if (a.donation_url) ao.ln.push([LT("font_donate"), a.donation_url]); }
}
if (a.related) ao.rel = a.related;
if (a.tweet_urls && a.tweet_urls.length) ao.tw = a.tweet_urls; else if (a.tweet_url) ao.tw = a.tweet_url;
if (a.article_urls && a.article_urls.length) ao.ar = a.article_urls;
if (a.id!= null) ao.id = String(a.id);
var aimgs = [];
if (a.image_local) aimgs.push(norm(a.image_local));
aimgs = normAll(aimgs.concat(a.images || []));
if (aimgs.length) ao.im = aimgs;
out.push(ao);
});
/* CAMPFIRE project record from projects.json */
(projectsJ.projects || []).forEach(function (p) {
var imgs = normAll(p.images || []);
/* poster photo first, as in the prototype */
imgs.sort(function (a, b) {
return (a.indexOf("work-campfire-poster") < 0? 1: 0) - (b.indexOf("work-campfire-poster") < 0? 1: 0);
});
var pct = p.targetAmount? Math.round(p.amountRaised / p.targetAmount * 100): null;
var d = LTf("cf_desc", {
concept: LZ(p.conceptSummary || "", p.conceptSummary_en, p.conceptSummary_zh),
funds: LZ(p.fundsUse || "", p.fundsUse_en, p.fundsUse_zh),
n: p.supporters,
amt: Number(p.amountRaised).toLocaleString("ja-JP"),
pct: pct? LTf("cf_pct", { p: pct}): ""
});
out.push({
id: p.id!= null? String(p.id): undefined,
t: "【This_is_an_ex-xxxxfire】" + p.title,
td: "【This_is_an_ex-xxxxfire】" + LZ(p.title, p.title_en, p.title_zh),
y: p.year, sd: p.sort_date, d: d,
m: LT("cf_material"),
form: p.form || "作品",
s: "2020.12.05 — 12.30",
im: imgs, src: ["campfire"], u: p.url, tw: (p.tweet_urls && p.tweet_urls.length) ? p.tweet_urls : (p.tweet_url || undefined), ar: (p.article_urls && p.article_urls.length) ? p.article_urls : undefined,
ln: [[LT("cf_link_note"), p.sourceNote], [LT("cf_link_page"), p.url]]
});
});
return out;
}

function buildExhibitions(exJ) {
return exJ.exhibitions.map(function (e) {
var o = {
t: e.title, td: LZ(e.title, e.title_en, e.title_zh), ty: e.type, c: CAT[e.category] || "ex",
v: LZ(e.venue || "", e.venue_en, e.venue_zh), vj: e.venue || "",
ci: LZ(e.city || "", e.city_en, e.city_zh), cij: e.city || "", y: e.year,
dt: fmtDt(e.start, e.end, e.date, e.year),
sk: sortKey(e.start, e.date, e.year)
};
if (e.category === "モデル・出演" && e.note) o.n = LZ(e.note, e.note_en, e.note_zh);
if (e.display_note && e.note) o.dn = LZ(e.note, e.note_en, e.note_zh);
if (e.statement) o.st = LZ(e.statement, e.statement_en, e.statement_zh);
if (e.url) o.u = e.url;
if (e.current) o.cur = 1;
return o;
});
}

/* Dialog kind label derived from the exhibition's type in
exhibitions.json, so a non-solo exhibition can never fall through
to the renderer's SOLO EXHIBITION default. Solo shows (type starts
with 個展) get no entry and keep that default. Any other type maps
to a neutral English label; the catch-all is EVENT, never SOLO.
CURATION.EX_VISUAL_KIND stays as a per-title override for special
cases (dope girl, the MELLOTH campaign, the MEET CULTURE flyer). */
function kindFromType(ty) {
if (!ty) return null;
if (ty.indexOf("個展") === 0) return null;
if (ty.indexOf("グループ展") >= 0) return "GROUP EXHIBITION";
if (ty.indexOf("2人展") >= 0) return "DUO EXHIBITION";
if (ty.indexOf("3人展") >= 0) return "TRIO EXHIBITION";
if (ty.indexOf("アートフェア") >= 0) return "ART FAIR";
if (ty.indexOf("ワークショップ") >= 0) return "WORKSHOP";
if (ty.indexOf("トーク") >= 0) return "TALK EVENT";
if (ty.indexOf("講義") >= 0) return "LECTURE";
if (ty.indexOf("モデル") >= 0) return "MODEL";
if (ty.indexOf("公募展") >= 0) return "OPEN CALL EXHIBITION";
if (ty.indexOf("即売") >= 0) return "SALES EVENT";
if (ty.indexOf("催事展") >= 0) return "SALES EXHIBITION";
if (ty.indexOf("委託販売") >= 0) return "CONSIGNMENT SALES";
if (ty.indexOf("同人イベント") >= 0) return "DOUJIN EVENT";
if (ty.indexOf("ポップアップ") >= 0) return "POP-UP";
return "EVENT";
}
function buildVisualKind(exJ) {
var K = {};
(exJ.exhibitions || []).forEach(function (e) {
var k = kindFromType(e.type);
if (k) K[e.title] = k;
});
Object.keys(CURATION.EX_VISUAL_KIND).forEach(function (t) {
K[t] = CURATION.EX_VISUAL_KIND[t];
});
return K;
}

/* i18n (2026-12-04): assets/i18n.js loads in <head> before this file and
exposes window.__LANG ("ja" | "en" | "zh") and window.__t(key) for the
app-string dictionary. The loader bakes the CURRENT language's text into
the display fields (td / d / m / s / v / ci / st / dn / n / tp) while the
original Japanese stays in the key fields (t for works/exhibitions —
EX_VISUALS and friends are keyed by the Japanese title). Switching
language stores the choice and reloads, so only one language is ever
baked at a time. Missing translations fall back to Japanese. */
var LANG = window.__LANG || "ja";
function LZ(ja, en, zh) {
return LANG === "en" ? (en || ja) : LANG === "zh" ? (zh || ja) : ja;
}
function LT(key) { return window.__t ? window.__t(key) : key; }
function LTf(key, vals) {
var s = LT(key);
Object.keys(vals || {}).forEach(function (k) { s = s.split("{" + k + "}").join(String(vals[k])); });
return s;
}

var GD_VISUALS = {};
var GD_VISUAL_NOTES = {};
function buildVisuals(visJ, exJ, dwJ) {
var V = {};
(visJ || []).forEach(function (v) {
var imgs = normAll(v.images || (v.visual_url? [v.visual_url]: []));
if (imgs.length) V[v.title] = imgs;
/* GRAPHIC (GD-01) shows design images only: exhibition-visuals.json
   graphic_images lists the design subset (flyer front/back, key
   visual, photos of the physical DM). Venue scenes, photos of works
   on display and other exhibition-archive images stay in the
   exhibition history gallery only (artist request, 2026-12-03).
   Dialog notes are remapped to the subset indices. */
if (v.graphic_images && v.graphic_images.length) {
var g = normAll(v.graphic_images);
if (g.length) {
GD_VISUALS[v.title] = g;
var en = CURATION.EX_VISUAL_NOTES[v.title] || {};
var rn = {};
g.forEach(function (gu, gi) {
var oi = imgs.indexOf(gu);
if (oi >= 0 && en[oi]) rn[gi] = en[oi];
});
if (Object.keys(rn).length) GD_VISUAL_NOTES[v.title] = rn;
}
}
});
(exJ.exhibitions || []).forEach(function (e) {
if (e.images && e.images.length &&!V[e.title]) V[e.title] = normAll(e.images);
});
/* workshop flyer aliases: design-work uses the short titles */
((dwJ.own_workshop_flyers || {}).workshops || []).forEach(function (w) {
if (w.image) V[w.title] = [norm(w.image)];
});
return V;
}

function buildMedia(mediaJ) {
return mediaJ.filter(function (m) { return!m.omit;}).map(function (m) {
var o = { o: m.outlet, t: LZ(m.title, m.title_en, m.title_zh), ty: m.type, cat: m.category || "その他"};
if (m.profile) o.pf = true;
if (m.press_release) o.pr = true;
if (m.date) o.d = m.date;
if (m.url) o.u = m.url;
if (m.urls) o.ls = m.urls;
if (m.topic) o.tp = LZ(m.topic, m.topic_en, m.topic_zh);
if (m.thumbnail_url) o.th = norm(m.thumbnail_url);
if (m.images) o.imgs = normAll(m.images);
return o;
});
}

function buildViral(vtJ) {
return vtJ.posts.map(function (p) {
var o = { d: p.date, t: p.text, f: p.favorite_count, r: p.retweet_count, u: p.url, c: p.category};
if (p.media_url) o.im = norm(p.media_url);
if (p.work_title) o.w = p.work_title;
return o;
});
}

function buildCommissions(dwJ) {
return (dwJ.commissions || [])
.filter(function (c) { return c.design_credit_confirmed!== false;})
.map(function (c) {
var o = { y: c.year, t: LZ(c.title, c.title_en, c.title_zh)};
if (c.client &&!c.client_display_hidden) o.client = c.client;
if (c.animation_gif) {
o.imgs = [norm(c.animation_gif)];
o.tall = true;
o.note = LT("gif_note");
} else {
o.imgs = normAll(c.image_urls || []);
}
o.alts = o.imgs.map(function () { return o.t;});
if (c.items) o.items = LZ(c.items, c.items_en, c.items_zh);
if (c.description) o.d = LZ(c.description, c.description_en, c.description_zh);
return o;
});
}

function buildCovers(whJ) {
var entry = (whJ.work_history || []).filter(function (w) { return w.covers;})[0];
if (!entry) return [];
var out = entry.covers.map(function (c) {
var o = { y: c.year, issue: c.issue};
if (c.issue === "Vol.15") {
o.img = "data/job-cc-2026-spread.jpg";
o.wide = true;
} else if (c.photo_url && /^https?:\/\//.test(c.photo_url)) {
o.img = c.photo_url;
}
o.note = CC_NOTES[c.issue] || "";
return o;
});
/* display order: newest first (2026 Vol.15 → 2018 Vol.6.5), as the
artist expects (confirmed 2026-12-03). work-history.json keeps its
own archival order, so the descending sort lives here: year desc,
then volume number desc (vol.7 before Vol.6.5 within 2018). */
function vol(issue) {
var m = String(issue || "").match(/[\d.]+/);
return m ? parseFloat(m[0]) : 0;
}
out.sort(function (a, b) {
return (b.y - a.y) || (vol(b.issue) - vol(a.issue));
});
return out;
}

function buildOwnFlyers(dwJ) {
var list = ((dwJ.own_exhibition_flyers || {}).exhibitions || [])
.filter(function (e) { return e.design_credit!== "not_by_artist";})
.map(function (e) { var o = { y: e.year, t: e.title, td: LZ(e.title, e.title_en, e.title_zh)}; if (e.kind) o.kind = LZ(e.kind, e.kind_en, e.kind_zh); if (e.material) o.mt = LZ(e.material, e.material_en, e.material_zh); if (e.credit) o.cr = LZ(e.credit, e.credit_en, e.credit_zh); if (e.section) o.sec = e.section; if (e.images) o.imgs = e.images; return o;});
/* the data array is stored in display order, newest first (the
artist's chosen order: kiyunamura_anmn_2026.zip (Osaka) before
インターネットやめろ (Fukuoka)); no reordering here. */
return list;
}

function buildWsFlyers(dwJ) {
return ((dwJ.own_workshop_flyers || {}).workshops || [])
.slice()
.sort(function (a, b) { return a.date < b.date? 1: -1;})
.map(function (w) { return { y: Number(String(w.date).slice(0, 4)), t: w.title, td: LZ(w.title, w.title_en, w.title_zh)};});
}

function buildSoloVisuals(exJ, visuals) {
var solos = exJ.exhibitions.filter(function (e) {
return e.type && e.type.indexOf("個展") === 0 && visuals[e.title];
});
solos.sort(function (a, b) {
var ka = sortKey(a.start, a.date, a.year), kb = sortKey(b.start, b.date, b.year);
return ka < kb? 1: -1;
});
return solos.map(function (e, i) {
var vn = LZ(e.venue || "", e.venue_en, e.venue_zh), ci = LZ(e.city || "", e.city_en, e.city_zh);
var o = {
y: e.year, t: e.title, td: LZ(e.title, e.title_en, e.title_zh),
dt: fmtDt(e.start, e.end, e.date, e.year),
vn: vn + (ci? "（" + ci + "）": "")
};
if (e.current) o.tag = "開催中";
else if (i === solos.length - 1) o.tag = "初個展";
return o;
});
}

Promise.all([
fetchJson("data/works.json"),
fetchJson("data/works-additions.json"),
fetchJson("data/projects.json"),
fetchJson("data/exhibitions.json"),
fetchJson("data/exhibition-visuals.json"),
fetchJson("data/media.json"),
fetchJson("data/viral-tweets.json"),
fetchJson("data/design-work.json"),
fetchJson("data/work-history.json")
]).then(function (res) {
var worksJ = res[0], additionsJ = res[1], projectsJ = res[2], exJ = res[3],
visJ = res[4], mediaJ = res[5], vtJ = res[6], dwJ = res[7], whJ = res[8];
var visuals = buildVisuals(visJ, exJ, dwJ);
window.__D = {
WORKS_ALL: buildWorks(worksJ, additionsJ, projectsJ),
EXHIBITIONS_ALL: buildExhibitions(exJ),
EX_VISUALS: visuals,
GD_VISUALS: GD_VISUALS,
GD_VISUAL_NOTES: GD_VISUAL_NOTES,
EX_VISUAL_KIND: buildVisualKind(exJ),
EX_VISUAL_PHOTOS: CURATION.EX_VISUAL_PHOTOS,
EX_VISUAL_KV_COUNT: CURATION.EX_VISUAL_KV_COUNT,
EX_VISUAL_FALLBACK: CURATION.EX_VISUAL_FALLBACK,
EX_VISUAL_NOTES: CURATION.EX_VISUAL_NOTES,
HOME_PICKS: CURATION.HOME_PICKS,
MEDIA: buildMedia(mediaJ),
VIRAL: buildViral(vtJ),
DESIGN_COMMISSIONS: buildCommissions(dwJ),
CC_COVERS: buildCovers(whJ),
OWN_FLYERS: buildOwnFlyers(dwJ),
WS_FLYERS: buildWsFlyers(dwJ),
SOLO_VISUALS: buildSoloVisuals(exJ, visuals)
};
var s = document.createElement("script");
s.src = "assets/app.js?v=20261229loan";
document.body.appendChild(s);
}).catch(function (err) {
console.error("data load failed", err);
var el = document.createElement("p");
el.style.cssText = "padding:24px;font-family:sans-serif";
el.textContent = LT("loader_error");
document.body.appendChild(el);
});
})();
