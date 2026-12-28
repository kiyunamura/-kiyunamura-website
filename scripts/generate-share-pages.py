#!/usr/bin/env python3
"""Generate per-work OGP pages and sitemap.xml.

OGP pages: work/<id>.html and share/work/<id>.html.
sitemap.xml: top page + canonical /work/<id> for every visible work
(hidden works excluded), lastmod = generation date.

The site itself is a hash-routed SPA (#/work/<id>), so every shared
link used to show the same og:image. Each generated page carries the
work's own og:title / og:description / og:image for crawlers, then
redirects human visitors to the real detail page (/#/work/<id>),
where app.js rewrites the address bar back to /work/<id> so a copied
URL keeps the per-work thumbnail. share/work/<id> is kept working
for links already pasted; its canonical points at /work/<id>.

Run after adding/changing works, then push the changed files:
    python3 scripts/generate-share-pages.py

Data sources (same merge as assets/loader.js buildWorks):
  data/works.json (hidden entries skipped), data/works-additions.json,
  data/projects.json. Work IDs are permanent; never renumber.
Stale share pages for works that no longer exist are removed.
"""
import datetime
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://kiyunamura.com"
OUT_DIRS = [os.path.join(ROOT, "work"), os.path.join(ROOT, "share", "work")]
# Hand-adjusted OGP for works whose generated desc/image were tuned by hand
# (short description / dedicated OG image). Keep in sync with work/<id>.html.
OVERRIDES = {
    292: {"desc": "議員定数削減に反対して作った、透明アクリルの位牌。",
          "image": "data/minshushugi-ihai-1.jpg"},
    293: {"desc": "「HOTELインターネット」のルームキー。403号室 Forbidden／417号室 Expectation Failed／503号室 Service Unavailable。全室お一人様でご利用いただけます。",
          "image": "data/hotel-internet-og.jpg"},
}
GENERIC_DESC = "現代美術家・南村杞憂（なむらきゆう）の作品。公式サイトの作品アーカイブに掲載しています。"
CREATOR = {"@type": "Person", "name": "南村杞憂", "alternateName": "Kiyu Namura",
           "url": BASE + "/"}


def norm(u):
    # Mirror loader.js norm(): local images live under data/.
    if not u:
        return u
    if isinstance(u, dict):
        u = u.get("file") or u.get("url") or ""
    if not u:
        return u
    if re.match(r"https?://", u):
        return u
    return "data/" + str(u).split("/")[-1]


def main_image(entry):
    imgs = []
    if entry.get("image_local"):
        imgs.append(norm(entry["image_local"]))
    imgs += [norm(x) for x in entry.get("images") or []]
    seen, out = set(), []
    for u in imgs:
        if u and u not in seen:
            seen.add(u)
            out.append(u)
    return out[0] if out else None


def clean_desc(text, limit=140):
    if not text:
        return ""
    # Drop leading 素材：/サイズ： spec lines; material is added separately.
    lines = [ln.strip() for ln in str(text).replace("\\n", "\n").split("\n")]
    while lines and re.match(r"^(素材|サイズ)\s*[:：]", lines[0]):
        lines.pop(0)
    text = re.sub(r"\s+", " ", " ".join(lines)).strip()
    if len(text) > limit:
        text = text[:limit - 1].rstrip() + "…"
    return text


def build_desc(w):
    """Factual meta/OG description: title, year, material, then description."""
    title, year, material = w["title"], w.get("year"), (w.get("material") or "").strip()
    head = f"南村杞憂の作品《{title}》({year})。" if year else f"南村杞憂の作品《{title}》。"
    if material:
        head += f"素材：{material}。"
    body = clean_desc(w.get("desc_raw"), limit=max(40, 170 - len(head)))
    return head + body if body else head


def collect_works():
    works = []
    with open(os.path.join(ROOT, "data/works.json"), encoding="utf-8") as f:
        for w in json.load(f)["works"]:
            if w.get("hidden"):
                continue
            works.append({
                "id": w["id"], "title": w["title"], "year": w.get("year"),
                "material": w.get("material"), "size": w.get("size"), "price": w.get("price"),
                "sold_out": w.get("sold_out"),
                "desc_raw": w.get("description"),
                "image": main_image(w),
            })
    with open(os.path.join(ROOT, "data/works-additions.json"), encoding="utf-8") as f:
        for a in json.load(f)["additions"]:
            works.append({
                "id": a["id"], "title": a["title"], "year": a.get("year"),
                "material": a.get("material") or a.get("medium"), "size": a.get("size"),
                "price": None, "sold_out": None,
                "desc_raw": a.get("description"),
                "image": main_image(a),
            })
    with open(os.path.join(ROOT, "data/projects.json"), encoding="utf-8") as f:
        for p in json.load(f)["projects"]:
            imgs = [norm(x) for x in p.get("images") or []]
            imgs.sort(key=lambda x: 0 if "work-campfire-poster" in x else 1)
            works.append({
                "id": p["id"],
                "title": "【This_is_an_ex-xxxxfire】" + p["title"],
                "year": p.get("year"), "material": p.get("type"), "size": None,
                "price": None, "sold_out": None,
                "desc_raw": p.get("conceptSummary"),
                "image": imgs[0] if imgs else None,
            })
    return works



def static_body(w, desc, image, target):
    """JS-free readable work info inside <noscript>; display/redirect unchanged."""
    e = lambda s: html.escape(str(s), quote=True)
    rows = []
    if w.get("year"):
        rows.append(f"<dt>制作年</dt><dd>{e(w['year'])}年</dd>")
    if (w.get("material") or "").strip():
        rows.append(f"<dt>素材</dt><dd>{e(w['material'].strip())}</dd>")
    if (w.get("size") or "").strip() if isinstance(w.get("size"), str) else w.get("size"):
        rows.append(f"<dt>サイズ</dt><dd>{e(w['size'])}</dd>")
    if w.get("price") is not None:
        price = f"¥{w['price']:,}" if isinstance(w["price"], (int, float)) else str(w["price"])
        if w.get("sold_out") is True:
            price += "（売約済み）"
        rows.append(f"<dt>価格</dt><dd>{e(price)}</dd>")
    raw = (w.get("desc_raw") or "").replace("\\n", "\n").strip()
    paras = []
    if raw:
        for block in re.split(r"\n\s*\n", raw):
            block = block.strip()
            if block:
                paras.append("<p>" + e(block).replace("\n", "<br />") + "</p>")
    elif desc:
        paras.append(f"<p>{e(desc)}</p>")
    alt = f"南村杞憂《{w['title']}》"
    if w.get("year"):
        alt += f"（{w['year']}）"
    parts = [
        "<article>",
        f"<h1>{e(w['title'])}</h1>",
        "<p>南村杞憂（なむらきゆう、Kiyu Namura）の作品です。</p>",
        f'<p><img src="{e(image)}" alt="{e(alt)}" /></p>',
    ]
    if rows:
        parts.append("<dl>" + "".join(rows) + "</dl>")
    parts += paras
    parts.append(f'<p><a href="{e(target)}">作品ページを見る</a>／<a href="{BASE}/">南村杞憂 公式サイト</a></p>')
    parts.append("</article>")
    return "\n".join(parts)


def page_html(w):
    wid = w["id"]
    # Cloudflare Pages canonicalizes .html to the extensionless URL (308)
    share_url = f"{BASE}/work/{wid}"
    target = f"{BASE}/#/work/{wid}"
    title = f"{w['title']} | 南村杞憂 公式サイト"
    ov = OVERRIDES.get(wid, {})
    desc = ov.get("desc") or build_desc(w) or GENERIC_DESC
    image = ov.get("image") or w["image"] or "data/hero-scene.jpg"
    if not image.startswith("http"):
        image = f"{BASE}/{image}"
    e = lambda s: html.escape(s, quote=True)
    ld = {
        "@context": "https://schema.org",
        "@type": "VisualArtwork",
        "name": w["title"],
        "creator": CREATOR,
        "description": desc,
        "image": image,
        "url": share_url,
    }
    if w.get("year"):
        ld["dateCreated"] = str(w["year"])
    if (w.get("material") or "").strip():
        ld["artMedium"] = w["material"].strip()
    if w.get("price") is not None:
        offer = {"@type": "Offer", "price": w["price"],
                 "priceCurrency": "JPY", "url": share_url}
        if w.get("sold_out") is True:
            offer["availability"] = "https://schema.org/SoldOut"
        elif w.get("sold_out") is False:
            offer["availability"] = "https://schema.org/InStock"
        ld["offers"] = offer
    ld_json = json.dumps(ld, ensure_ascii=False, indent=1).replace("</", "<\\/")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}" />
<link rel="canonical" href="{e(share_url)}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="南村杞憂 公式サイト" />
<meta property="og:title" content="{e(title)}" />
<meta property="og:description" content="{e(desc)}" />
<meta property="og:url" content="{e(share_url)}" />
<meta property="og:image" content="{e(image)}" />
<meta property="og:locale" content="ja_JP" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{e(title)}" />
<meta name="twitter:description" content="{e(desc)}" />
<meta name="twitter:image" content="{e(image)}" />
<script type="application/ld+json">
{ld_json}
</script>
<meta http-equiv="refresh" content="0; url={e(target)}" />
<script>location.replace({json.dumps(target)});</script>
</head>
<body>
<p><a href="{e(target)}">{e(w['title'])} | 南村杞憂 公式サイト</a></p>
<noscript>
{static_body(w, desc, image, target)}
</noscript>
</body>
</html>
"""


def write_sitemap(works):
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        "  <url>",
        f"    <loc>{BASE}/</loc>",
        f"    <lastmod>{today}</lastmod>",
        "    <changefreq>weekly</changefreq>",
        "    <priority>1.0</priority>",
        "  </url>",
    ]
    for loc, freq, prio in [
        (f"{BASE}/shop/", "weekly", "0.8"),
        (f"{BASE}/shop/271/", "weekly", "0.7"),
        (f"{BASE}/shop/272/", "weekly", "0.7"),
        (f"{BASE}/shop/273/", "weekly", "0.7"),
        (f"{BASE}/shop/274/", "weekly", "0.7"),
        (f"{BASE}/shop/292/", "weekly", "0.7"),
        (f"{BASE}/shop/293/", "weekly", "0.7"),
        (f"{BASE}/shop/tip/", "monthly", "0.5"),
        (f"{BASE}/contact-work", "monthly", "0.8"),
    ]:
        lines += [
            "  <url>",
            f"    <loc>{loc}</loc>",
            f"    <lastmod>{today}</lastmod>",
            f"    <changefreq>{freq}</changefreq>",
            f"    <priority>{prio}</priority>",
            "  </url>",
        ]
    for w in sorted(works, key=lambda x: x["id"]):
        lines += [
            "  <url>",
            f"    <loc>{BASE}/work/{w['id']}</loc>",
            f"    <lastmod>{today}</lastmod>",
            "    <changefreq>monthly</changefreq>",
            "    <priority>0.6</priority>",
            "  </url>",
        ]
    lines.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    return len(works) + 1 + 9


def main():
    works = collect_works()
    ids = [w["id"] for w in works]
    if len(ids) != len(set(ids)):
        sys.exit("duplicate work ids; aborting")
    keep = {f"{w['id']}.html" for w in works}
    removed = 0
    for out_dir in OUT_DIRS:
        os.makedirs(out_dir, exist_ok=True)
        for w in works:
            with open(os.path.join(out_dir, f"{w['id']}.html"), "w", encoding="utf-8") as f:
                f.write(page_html(w))
        for name in os.listdir(out_dir):
            if name.endswith(".html") and name not in keep:
                os.remove(os.path.join(out_dir, name))
                removed += 1
    print(f"work/share pages: {len(works)} works x {len(OUT_DIRS)} dirs written, {removed} stale removed")
    print(f"sitemap.xml: {write_sitemap(works)} urls written")


if __name__ == "__main__":
    main()
