/* loader.js — production data loader for the Kiyu Namura official site.
Fetches the structured data in data/*.json (the source of truth),
adapts it to the shape the renderer in assets/app.js expects,
exposes it as window.__D, then loads assets/app.js.
Presentation-only curation that has no field in the JSON data
(hero picks, per-image captions for exhibition visuals, dialog kind
labels) is kept in CURATION below. */
(function () {
"use strict";

var CURATION = {"HOME_PICKS":["バグった位牌_dots_01","4℃のネックレス_2.0","位牌_BSoD_ja","くぁwせdrftgyふじこlp","脆弱性厄除守","マウスカーソル_mini_shaker_01","インターネットの墓標","OFFLINE Mirror"],"EX_VISUAL_KIND":{"MEET CULTURE in OSAKA 2026":"EVENT","MELLOTH ロゴ刺繍Tシャツ ノベルティステッカーキャンペーン":"CAMPAIGN / MODEL","dope girl":"GROUP EXHIBITION","メシベノ解剖学":"GROUP EXHIBITION","テレパシー英会話教室":"DUO EXHIBITION","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」第1回":"WORKSHOP","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.2 異素材本（アクリル製ZINE）":"WORKSHOP","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.3":"WORKSHOP","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.04":"WORKSHOP","HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.5":"WORKSHOP","短歌のアクキーワークショップ":"WORKSHOP","アクリル短歌会":"WORKSHOP"},"EX_VISUAL_PHOTOS":{"インターネット葬 東京巡回展":true,"短歌のアクキーワークショップ":true,"アクリル短歌会":true,"KOGEI Art Fair Kanazawa 2025":true,"KOBE ART MARCHÉ 2026":true,"OSAKA ART MARKET":true},"EX_VISUAL_KV_COUNT":{"インターネット葬 東京巡回展":2},"EX_VISUAL_FALLBACK":{"assets/sou-tokyo-tour-visual.gif":"data/sou-tokyo-tour-visual-still.jpg"},"EX_VISUAL_NOTES":{"メシベノ解剖学":{"0":"DM画像（自作デザイン）"},"問題のある私たち":{"0":"DM画像（自作デザイン）"},"赤信号の真ん中で":{"0":"フライヤー（自作デザイン）"},"dope girl":{"0":"DM画像。下部に「は ま や トモミキシ 共同主催グループ展」の表記"},"HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」第1回":{"0":"フライヤー（自作デザイン）"},"HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.2 異素材本（アクリル製ZINE）":{"0":"フライヤー（自作デザイン）"},"HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.3":{"0":"フライヤー（自作デザイン）"},"HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.04":{"0":"フライヤー（自作デザイン）"},"HONJO FACTOR×南村杞憂 ワークショップ「ここでなにつくる？」No.5":{"0":"フライヤー（自作デザイン）"},"短歌のアクキーワークショップ":{"0":"告知ビジュアル","1":"短歌のアクキーの写真（ビジュアルは自作デザインではない）","2":"短歌のアクキーの写真（ビジュアルは自作デザインではない）","3":"当日の様子 — 短歌レクチャーを見る参加者","4":"当日の様子 — レクチャーのオープニングスライドと講師の指","5":"当日の様子 — 会場とプロジェクター、講師の指","6":"当日の様子 — 出来上がっていく短歌のアクキー","7":"当日の様子 — 参加者が作った短歌のアクキー","8":"当日の様子 — 参加者が作った短歌のアクキー（会場で撮影）","9":"当日の様子 — ゆとりちゃんのコーヒー出店"},"アクリル短歌会":{"0":"告知画像（ビジュアルは自作デザインではない）","1":"当日の様子 — 短歌レクチャーのスライド"},"kiyunamura_ngy.zip":{"1":"変形DMの実物 — レーザーカットで作ったフォルダ（ファイル）型の自作DM（内側に情報面カード）"},"kiyunamura_tksm.zip":{"2":"変形DMの実物 — レーザーカットで作ったフォルダ（ファイル）型の自作DM（裏面が情報面）"},"自発的対称性びりびり":{"1":"箔押しDMの実物 — 直筆サインをホログラム箔押しした自作DM","2":"箔押しDMの実物 — 直筆サインをホログラム箔押しした自作DM","3":"来場者が受け取った箔押しDM（来場者撮影）","4":"来場者が受け取った箔押しDM（来場者撮影）"},"第42回全国オンライン乱痴気外来爆破ツアー":{"3":"箔押しDMの実物 — オーロラホログラムを箔押しした自作DM（1点もの）","2":"展示作品の写真 — 会場で展示されたアクリル作品"},"Nudge Nudge":{"0":"レシート風DMの実物 — 自作の箔押しDM","1":"展示風景 — 会場の壁面に設置したネオンサインの作品","2":"展示風景 — 会場・iiieの店内","3":"展示風景 — カウンターに並ぶマウスカーソルの作品","4":"当日の様子 — 記念撮影用のステッキと本人","5":"物販の様子 — テーブルに並ぶグッズ","6":"コラボフード — 青い米の丼とミニサラダ","7":"コラボフード — 青いおにぎり","8":"コラボフード — 青いドーナツ","9":"コラボフード — 頓知気たこやき","10":"コラボフード — 青い米のまかない"},"ちくわ大明神":{"1":"DM裏面 — 裏面のデザインはカフェギャラリーきのねのまことさんによる。"},"インターネット・キッチュ":{"0":"DM表面（自作デザイン）","1":"DM裏面 — 裏面のデザインはカフェギャラリーきのねのまことさんによる。","2":"DMの実物 — トレーシングペーパーに印刷した表面と情報面のカードを組み合わせたDM（トレーシングペーパーの発案はカフェギャラリーきのねのまことさん）"},"インターネット葬":{"1":"コメントノートの実物 — 実物のハガキやレシートをクリップで束ねたもので、来場者が好きなところに書けるように会場に置かれていた感想ノート。デザインで作った模倣品ではなく実物で、作品ではない","2":"圧着ハガキ型ステートメント（ステートメント本体と「投げ銭販売」の案内ラベル） — 二つ折りの圧着ハガキ状になっていて、真ん中をめくると中の解説が読める。投げ銭は会場内設置の投げ銭入れへ","3":"展示風景 — 「インターネット葬」のネオンサインと、透明な作品が並ぶ壁面","4":"展示風景 — 会場全体","5":"展示風景 — 透明な作品が並ぶ壁面と棚","6":"当日の様子 — プチプチを持ち上げる様子","7":"展示風景 — 照明を落とした会場","8":"展示風景 — ネオンサインと棚の作品","9":"当日の様子 — プチプチの袋に入る様子","10":"展示作品の写真 — 吊り下げられた透明な作品","11":"当日の様子 — 窓際の壁面でプチプチを整える様子","12":"展示風景 — 会場全体"},"インターネット葬 東京巡回展":{"0":"公式キービジュアル（グリッチアニメーション／GIF）","1":"公式キービジュアルの代表フレーム（静止画）","2":"作品写真 — 東京巡回展で発表した新作のぬいぐるみ作品","3":"展示風景・作品写真 — 会場・前衛喫茶マチモの店内","4":"展示風景・作品写真 — 会場・前衛喫茶マチモの店内"},"インターネット葬2.0":{"0":"公式キービジュアル — アトリエ三月公式Instagramのグリッド投稿（6タイル）を再合成した横長ビジュアル","1":"展示風景 — アトリエ三月の会場","2":"展示作品の写真 — 設営中の様子"},"kiyunamura_tky.zip":{"0":"公式キービジュアル","1":"展示風景 — 愛と狂気のマーケットのブース"},"kiyunamura_nnymak.tmp":{"0":"公式キービジュアル","1":"告知投稿の画像","2":"会場風景 — ののやまあきの店内で作品とグッズが並ぶ棚","3":"開催日カレンダー — 9月の開催日（7・13・20・28日）と時間（13:00〜19:00）"},"MELLOTH ロゴ刺繍Tシャツ ノベルティステッカーキャンペーン":{"0":"着用写真 — MELLOTHロゴ刺繍Tシャツ（ブラック）","1":"キャンペーン告知画像 — MILOLI描きおろしのPRモデル6名の着用イメージイラスト（ホログラムステッカー）。左端が南村杞憂のイラスト（カラー：ブラック）"},"シールドコイル探査日誌":{"2":"会場・ギニョールの外観"},"kiyunamura_osk.zip":{"2":"コラボメニュー（青いカレー）の実物写真"},"kiyunamura_yrgkt.zip":{"1":"会場風景"},"kiyunamura_ytr.zip":{"1":"会場風景","2":"展示作品の写真"},"kiyunamura_kyt.zip":{"1":"展示風景 — 作品が並ぶテーブル","2":"展示作品の写真"},"AFAF2024":{"0":"ブースの様子 — アトリエ三月のブース（E210）","1":"展示作品の写真 — 会場の壁面"},"tagboat Art Fair 2024":{"0":"展示風景 — ブースの壁面","1":"展示作品の写真"},"KOBE ART MARCHÉ 2024":{"0":"告知投稿の画像 — 907号室の展示作品（ストーリーズのスクリーンショット）","1":"展示風景 — 907号室の洗面スペースを使った展示","2":"物販の様子 — テーブルに並ぶグッズ","3":"展示風景 — 907号室の会場","4":"展示風景 — 907号室の会場"},"KOBE ART MARCHÉ 2025":{"0":"展示風景 — ホテルの一室（732号室）を使った展示","1":"展示作品の写真 — 《冬毛のパソコン》","2":"展示作品の写真"},"tagboat Art Fair 2025":{"0":"展示風景 — ブースの壁面","1":"展示作品の写真 — ブルースクリーンの作品"},"KOGEI Art Fair Kanazawa 2025":{"0":"展示風景 — アトリエ三月の部屋（512号室）の展示"},"Tokyo Contemporary / tagboat":{"0":"展示風景 — 会場の壁面","1":"展示作品の写真 — 壁面の作品","2":"ブースの様子 — グッズ販売のテーブル","3":"展示作品の写真 — カーソルの作品"},"KOBE ART MARCHÉ 2026":{"0":"会場入口のKOBE ART MARCHÉの看板前で作品を手にする様子","1":"展示風景 — 750号室の洗面スペースを使った展示","2":"展示作品の写真 — フォルダの立体","3":"展示作品の写真 — エラーダイアログの作品","4":"会場入口の看板前で《エラーで表示されない位牌》を手にする様子"},"メタセコイア・キョウマチボリ・アートフェア2023":{"0":"公式ポスター（本人の作品が使われている）","1":"当日の様子 — 3つの賞の賞状の前で","2":"当日の様子 — 徳光健治賞の賞状を持って","3":"当日の様子 — 展示作品の前で賞状を持って","4":"当日の様子 — 賞状を持って","5":"展示作品の写真 — カーソルとエラーダイアログの作品、《名称未設定フォルダ》","6":"展示作品の写真 — エラーダイアログの作品","7":"展示風景 — 会場全体"},"404チャイナ展":{"0":"公式キービジュアル — DMカードにも使われたイラスト","1":"展示風景 — 本人のブース全体","2":"ブースの様子 — 物販テーブル","3":"展示作品の写真 — ネオンサインの作品","4":"展示作品の写真 — コラボ作品"},"Tangled Dimensions（下村悠天、南村杞憂、ももえ）":{"0":"公式フライヤー","1":"出品作品の写真"},"Plastics（手島領、南村杞憂、フルフォード素馨）":{"0":"公式フライヤー","1":"出品作品の写真"},"リミナル（南村杞憂 + 中山大成）":{"0":"公式フライヤー"},"ザ・画廊9":{"0":"フライヤー（表面）","1":"フライヤー（裏面）"},"電脳EXHIBITION -Pixel.Art.-":{"0":"展示風景 — 奈良 蔦屋書店の会場","1":"展示作品の写真 — ショーケース内の作品"},"デザインフェスタvol.60":{"0":"ブースの様子（西館 L-135）","1":"ブースの様子","2":"ブースの様子 — ネオンサインと物販"},"デザインフェスタvol.61":{"0":"合同出展ブース「迷光夜市」の様子","1":"ブースの様子"},"norm Art & Design Festival 2022":{"0":"公式ビジュアル","1":"展示風景 — W大阪の客室に展示した《Internet Explorerの位牌》","2":"展示風景 — 鏡面の客室を使った展示","3":"当日の様子 — 最終日の会場で","4":"公式招待状を持つ様子"},"Whereabouts Art fair \"Many Many\"":{"0":"フライヤー（表面）","1":"ポストカード（裏面）"},"熱視線 vol.3":{"0":"公式フライヤー","1":"出展者紹介カード（招待参加）"},"熱視線":{"0":"公式フライヤー","1":"会場配置図"},"404 Not found":{"0":"公式キービジュアル","1":"展示作品の写真 — 会場の壁に掛かったコラボ作品","2":"会場で制作したコラボパスケース"},"OSAKA ART MARKET":{"0":"展示風景 — ブースの壁面"},"テレパシー英会話教室":{"0":"DM表面（自作デザイン）","1":"DM裏面 — 会場（DESIGN FESTA GALLERY原宿 WEST 2-C）の地図と開催情報（自作デザイン）"},"第3回ゆるゆる美術館 ─現代アーティストがやって来る ヤァ!ヤァ!ヤァ!─":{"0":"公式キービジュアル","1":"当日の様子 — 出演者4人（会場の個展展示の前で）"},"杞憂夜会（2019年10月）":{"0":"告知ビジュアル — メイド姿の写真（2019/10/11）","1":"当日の様子 — カウンターで差し入れのチョコレートを手にする様子"},"杞憂夜会（2019年11月）":{"0":"告知ビジュアル — 「2かいめ。」と題したフライヤー（2019/11/15）"},"杞憂夜会（2019年12月）":{"0":"告知ビジュアル — 差し入れの納豆を食べる写真（2019/12/27）"},"杞憂夜会（2020年1月）":{"0":"告知ビジュアル（2020/1/31）"},"杞憂夜会（2020年2月）":{"0":"告知ビジュアル — ゲストの床下重工と写ったフライヤー（2020/2/14）"},"杞憂夜会（2020年3月）":{"0":"告知ビジュアル（2020/3/20）","1":"当日の様子 — ビリヤニとパエリアの食べ比べ（手前はエビデンサック）"}}};

/* CC cover caption curation (short display notes; the long provenance
notes stay in work-history.json). Keyed by issue. */
var CC_NOTES = {
"Vol.15": "表紙＋裏表紙の見開き全体図",
"Vol.14": "表紙に自分の作品写真を使用",
"vol.10": "レシート柄",
"vol.8": "vaporwave風",
"vol.7": "表紙イラスト・デザイン担当",
"Vol.6.5": "夏コミ発行"
};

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
var m = String(dateStr).match(/(\d{4})\.(\d{2})(?:\.(\d{2}))?/);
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
