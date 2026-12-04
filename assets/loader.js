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
return fetch(path).then(function (r) {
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
var out = worksJ.works.map(function (w) {
var o = { t: w.title};
if (w.year!= null) o.y = w.year;
if (w.price!= null) o.p = w.price;
if (w.sold_out!= null) o.so = w.sold_out? 1: 0;
var d = w.description || "";
if (w.variants && w.variants.length) {
var extra = "全4色のカラーバリエーション（" + w.variants.join("／") + "）。";
d = d? d + "\n\n" + extra: extra;
}
if (d) o.d = d;
if (w.material) o.m = w.material;
if (w.size) o.s = w.size;
var imgs = [];
if (w.image_local) imgs.push(norm(w.image_local));
imgs = normAll(imgs.concat(w.images || []));
if (imgs.length) o.im = imgs;
o.src = w.sources || [];
if (w.source_url) o.u = w.source_url;
if (w.tagboat_url) o.tb = w.tagboat_url;
if (w.collaboration) { o.col = 1; if (w.collaborator) o.colby = w.collaborator;}
if (w.campfire_url) o.cf = w.campfire_url;
if (w.form) o.form = w.form;
if (w.variations) {
o.vars = w.variations.map(function (v) {
var vo = { n: v.name};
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
/* video work from works-additions.json */
(additionsJ.additions || []).forEach(function (a) {
if (!a.youtube_url) return;
var ao = {
t: a.title, y: a.year,
d: "YouTubeで公開されている映像作品。初めて作品として制作した動画作品で、2020-05-05の whereabouts online interview（アトリエ三月YouTubeチャンネル）で公開。旧名義キムラユウナ時代の作品",
m: a.medium || "ビデオ",
form: a.form || "作品",
src: ["youtube"],
yt: a.youtube_url, ytt: a.youtube_title || "", ych: a.youtube_channel || ""
};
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
var d = "コンセプトは【whereabouts_of_me】。" + (p.conceptSummary || "")
+ " " + (p.fundsUse || "")
+ " 結果は" + p.supporters + "人の支援で¥" + Number(p.amountRaised).toLocaleString("ja-JP")
+ (pct? "（" + pct + "%）": "") + "を集めて終了。経緯の詳細はnoteにまとめられています。";
out.push({
t: "【This_is_an_ex-xxxxfire】" + p.title,
y: p.year, d: d,
m: "クラウドファンディング（CAMPFIRE）",
form: p.form || "作品",
s: "2020.12.05 — 12.30",
im: imgs, src: ["campfire"], u: p.url,
ln: [["主旨の全文を読む（note）↗", p.sourceNote], ["CAMPFIRE プロジェクトページ ↗", p.url]]
});
});
return out;
}

function buildExhibitions(exJ) {
return exJ.exhibitions.map(function (e) {
var o = {
t: e.title, ty: e.type, c: CAT[e.category] || "ex",
v: e.venue || "", ci: e.city || "", y: e.year,
dt: fmtDt(e.start, e.end, e.date, e.year),
sk: sortKey(e.start, e.date, e.year)
};
if (e.category === "モデル・出演" && e.note) o.n = e.note;
if (e.display_note && e.note) o.dn = e.note;
if (e.statement) o.st = e.statement;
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
var o = { o: m.outlet, t: m.title, ty: m.type};
if (m.profile) o.pf = true;
if (m.date) o.d = m.date;
if (m.url) o.u = m.url;
if (m.topic) o.tp = m.topic;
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
var o = { y: c.year, t: c.title};
if (c.client &&!c.client_display_hidden) o.client = c.client;
if (c.animation_gif) {
o.imgs = [norm(c.animation_gif)];
o.tall = true;
o.note = "アニメーションGIF（ループ再生）";
} else {
o.imgs = normAll(c.image_urls || []);
}
o.alts = o.imgs.map(function () { return c.title;});
if (c.items) o.items = c.items;
if (c.description) o.d = c.description;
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
.map(function (e) { var o = { y: e.year, t: e.title}; if (e.kind) o.kind = e.kind; if (e.section) o.sec = e.section; return o;});
/* the data array is stored in display order, newest first (the
artist's chosen order: kiyunamura_anmn_2026.zip (Osaka) before
インターネットやめろ (Fukuoka)); no reordering here. */
return list;
}

function buildWsFlyers(dwJ) {
return ((dwJ.own_workshop_flyers || {}).workshops || [])
.slice()
.sort(function (a, b) { return a.date < b.date? 1: -1;})
.map(function (w) { return { y: Number(String(w.date).slice(0, 4)), t: w.title};});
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
var o = {
y: e.year, t: e.title,
dt: fmtDt(e.start, e.end, e.date, e.year),
vn: (e.venue || "") + (e.city? "（" + e.city + "）": "")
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
s.src = "assets/app.js";
document.body.appendChild(s);
}).catch(function (err) {
console.error("data load failed", err);
var el = document.createElement("p");
el.style.cssText = "padding:24px;font-family:sans-serif";
el.textContent = "データを読み込めませんでした。時間をおいて再読み込みしてください。";
document.body.appendChild(el);
});
})();
