#!/usr/bin/env python3
"""Generate independent work pages, the work-request page and sitemap.xml.

Outputs:
  work/<id>.html      Canonical work page. A full copy of index.html
                      (same look, same app) with that work's own
                      title/description/canonical/OGP/VisualArtwork
                      JSON-LD in the head and a static rendering of
                      the work detail inside #workDetail, so crawlers
                      that do not run JS still read the work itself.
                      Served at /work/<id> with NO redirect; app.js
                      routes from the pathname and re-renders the
                      detail in place.
  share/work/<id>.html  Legacy share URL. Small page whose canonical
                      points at /work/<id> and which forwards there.
  contact-work.html   Work-request page (/contact-work): same app
                      copy with its own title/description/canonical/
                      OGP, home view active and the form already in
                      work mode. No redirect.
  index.html          A <noscript> list of /work/<id> links is kept
                      between the SEO-WORKS-LINKS markers in the
                      works archive, so the archive is crawlable
                      without JS. (JS visitors get the usual cards,
                      which are also real /work/<id> links.)
  sitemap.xml         Top + SHOP + /contact-work + every visible
                      canonical /work/<id>. No redirecting URLs.

Run after adding/changing works (or after editing index.html, so the
copies pick the change up), then push the changed files:
    python3 scripts/generate-share-pages.py

Data sources (same merge as assets/loader.js buildWorks):
  data/works.json (hidden entries skipped), data/works-additions.json,
  data/projects.json. Work IDs are permanent; never renumber.
Stale work/share pages for works that no longer exist are removed.
"""
import datetime
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://kiyunamura.com"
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
CONTACT_TITLE = "お仕事のご依頼 | 南村杞憂 公式サイト"
CONTACT_DESC = ("南村杞憂へのお仕事のご依頼。展示への出展依頼、グラフィックデザイン、"
                "プロダクトデザイン・製作、店舗備品・グッズの企画・監修、企業との共創・広告企画、"
                "一点物のオーダーメイド製作など。料金の目安・ご依頼の流れ・問い合わせフォームを掲載しています。")
LINKS_START = "<!--SEO-WORKS-LINKS-START-->"
LINKS_END = "<!--SEO-WORKS-LINKS-END-->"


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
                "material": w.get("material"), "size": w.get("size"),
                "price": w.get("price"), "price_label": w.get("price_label"),
                "hide_status": bool(w.get("hide_status")),
                "sold_out": w.get("sold_out"), "form": w.get("form"),
                "loan_reserved": bool(w.get("loan_reserved")),
                "desc_raw": w.get("description"),
                "image": main_image(w),
                "shop_url": w.get("shop_url"),
            })
    with open(os.path.join(ROOT, "data/works-additions.json"), encoding="utf-8") as f:
        for a in json.load(f)["additions"]:
            works.append({
                "id": a["id"], "title": a["title"], "year": a.get("year"),
                "material": a.get("material") or a.get("medium"), "size": a.get("size"),
                "price": None, "price_label": None, "hide_status": False,
                "sold_out": a.get("sold_out"), "form": a.get("form") or "作品",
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
                "price": None, "price_label": None, "hide_status": False,
                "sold_out": None, "form": p.get("form") or "作品",
                "desc_raw": p.get("conceptSummary"),
                "image": imgs[0] if imgs else None,
            })
    return works


def e(s):
    return html.escape(str(s), quote=True)


def work_meta(w):
    ov = OVERRIDES.get(w["id"], {})
    desc = ov.get("desc") or build_desc(w) or GENERIC_DESC
    image = ov.get("image") or w["image"] or "data/hero-scene.jpg"
    if not image.startswith("http"):
        image = f"{BASE}/{image}"
    return {
        "url": f"{BASE}/work/{w['id']}",
        "title": f"{w['title']} | 南村杞憂 公式サイト",
        "desc": desc,
        "image": image,
    }


def visual_artwork_ld(w, meta):
    ld = {
        "@context": "https://schema.org",
        "@type": "VisualArtwork",
        "name": w["title"],
        "creator": CREATOR,
        "description": meta["desc"],
        "image": meta["image"],
        "url": meta["url"],
    }
    if w.get("year"):
        ld["dateCreated"] = str(w["year"])
    if (w.get("material") or "").strip():
        ld["artMedium"] = w["material"].strip()
    if w.get("price") is not None:
        offer = {"@type": "Offer", "price": w["price"],
                 "priceCurrency": "JPY", "url": meta["url"]}
        if w.get("loan_reserved"):
            pass  # 貸出予約中は販売中として出さない
        elif w.get("sold_out") is True:
            offer["availability"] = "https://schema.org/SoldOut"
        elif w.get("sold_out") is False:
            offer["availability"] = "https://schema.org/InStock"
        ld["offers"] = offer
    return ld


def replace_once(page, pattern, repl, what):
    page2, n = re.subn(pattern, lambda m: repl, page, count=1)
    if n != 1:
        sys.exit(f"template: expected exactly one {what}, found {n}; aborting")
    return page2


def set_head(page, title, desc, url, image, og_type="website"):
    """Point the copied page's head metadata at itself."""
    page = replace_once(page, r"<title>.*?</title>",
                        f"<title>{e(title)}</title>", "<title>")
    page = replace_once(page, r'<meta name="description" content="[^"]*" />',
                        f'<meta name="description" content="{e(desc)}" />',
                        "meta description")
    page = replace_once(page, r'<link rel="canonical" href="[^"]*" />',
                        f'<link rel="canonical" href="{e(url)}" />', "canonical")
    for prop, val in [("og:type", og_type), ("og:title", title),
                      ("og:description", desc), ("og:url", url),
                      ("og:image", image)]:
        page = replace_once(
            page, rf'<meta property="{prop}" content="[^"]*" />',
            f'<meta property="{prop}" content="{e(val)}" />', prop)
    for name, val in [("twitter:title", title), ("twitter:description", desc),
                      ("twitter:image", image)]:
        page = replace_once(
            page, rf'<meta name="{name}" content="[^"]*" />',
            f'<meta name="{name}" content="{e(val)}" />', name)
    return page


def drop_ld(page, types):
    """Remove JSON-LD blocks of the given @types (they describe the top
    page, not this one). The Person block is kept."""
    def keep(m):
        return "" if any(f'"@type": "{t}"' in m.group(0) or
                         f'"@type":"{t}"' in m.group(0) for t in types) else m.group(0)
    return re.sub(r'<script type="application/ld\+json">.*?</script>\n?',
                  keep, page, flags=re.S)


def add_ld(page, ld):
    block = ('<script type="application/ld+json">\n'
             + json.dumps(ld, ensure_ascii=False, indent=1).replace("</", "<\\/")
             + "\n</script>\n")
    return replace_once(page, r"</head>", block + "</head>", "</head>")


def static_detail(w, meta):
    """Static rendering of the detail view, using the same classes the
    JS renderer uses, so the pre-JS / no-JS page looks like the detail
    page. app.js replaces #workDetail's contents once data loads."""
    if w["image"]:
        img = meta["image"]
        alt = f"{w['title']} の作品写真"
        ph = f'<div><div class="dt-ph"><img src="{e(img)}" alt="{e(alt)}"></div></div>'
    else:
        ph = ('<div class="dt-ph"><div class="txtph">'
              '<span class="mono" style="font-size:12px;color:var(--ink-dim)">PHOTO IN PREPARATION</span>'
              '<span class="nophoto-badge">写真準備中</span><br><br>'
              f'<span style="font-family:var(--font-display);font-size:24px;line-height:1.55">{e(w["title"])}</span>'
              '</div></div>')
    spec = [f"<tr><th>YEAR</th><td>{e(w['year']) if w.get('year') else '年不明'}</td></tr>"]
    if w.get("form"):
        spec.append(f"<tr><th>FORM</th><td>{e(w['form'])}</td></tr>")
    if (w.get("material") or "").strip():
        spec.append(f"<tr><th>MATERIAL</th><td>{e(w['material'].strip())}</td></tr>")
    if w.get("size"):
        spec.append(f"<tr><th>SIZE</th><td>{e(w['size'])}</td></tr>")
    if w.get("price_label"):
        spec.append(f"<tr><th>PRICE</th><td>{e(w['price_label'])}</td></tr>")
    elif w.get("price") is not None:
        spec.append(f"<tr><th>PRICE</th><td>¥{w['price']:,}</td></tr>")
    if not w.get("hide_status"):
        if w.get("loan_reserved"):
            status = "貸出予約中"
        elif w.get("price_label"):
            status = e(w["price_label"])
        elif w.get("sold_out") is True:
            status = '<span class="sold-tag">SOLD OUT</span>'
        elif w.get("sold_out") is False:
            status = "販売中"
        else:
            status = "―"
        spec.append(f"<tr><th>STATUS</th><td>{status}</td></tr>")
    raw = (w.get("desc_raw") or "").replace("\\n", "\n").strip()
    if raw:
        desc_html = "".join(
            '<p class="dt-desc">' + e(b.strip()).replace("\n", "<br>") + "</p>"
            for b in re.split(r"\n\s*\n", raw) if b.strip())
    else:
        desc_html = '<p class="dt-desc" style="color:var(--ink-dim)">説明文は未登録です。</p>'
    year = w["year"] if w.get("year") else "年不明"
    return (
        '<article class="dt-grid">' + ph
        + '<div class="dt-body">'
        + f'<div class="yr">No.{w["id"]} / {e(year)}</div>'
        + f'<h1 style="margin:4px 0 6px;font-family:var(--font-display);font-size:clamp(22px,3vw,30px);font-weight:400;line-height:1.45;word-break:break-all;letter-spacing:.02em">{e(w["title"])}</h1>' 
        + '<table class="spec">' + "".join(spec) + "</table>"
        + desc_html
        + '<p class="dt-refs">南村杞憂（なむらきゆう、Kiyu Namura）の作品です。'
        + f'<a href="{BASE}/#/works">作品アーカイブ</a>／'
        + f'<a href="{BASE}/contact-work">お仕事のご依頼</a>／'
        + f'<a href="{BASE}/">南村杞憂 公式サイト</a></p>'
        + "</div></article>"
    )


def static_pager(works, idx):
    prev = works[idx - 1] if idx > 0 else None
    nxt = works[idx + 1] if idx + 1 < len(works) else None
    left = (f'<a href="/work/{prev["id"]}"><span class="mono">← PREV</span>{e(prev["title"])}</a>'
            if prev else '<a class="off" aria-hidden="true"></a>')
    right = (f'<a class="nx" href="/work/{nxt["id"]}"><span class="mono">NEXT →</span>{e(nxt["title"])}</a>'
             if nxt else '<a class="off" aria-hidden="true"></a>')
    return left + right


def work_page(template, works, idx):
    w = works[idx]
    meta = work_meta(w)
    page = set_head(template, meta["title"], meta["desc"], meta["url"],
                    meta["image"], og_type="article")
    page = drop_ld(page, ["ProfilePage", "FAQPage"])
    page = add_ld(page, visual_artwork_ld(w, meta))
    page = replace_once(page, r'<div class="view" id="view-work">',
                        '<div class="view active" id="view-work">', "view-work")
    page = replace_once(page, r'<div id="workDetail"></div>',
                        '<div id="workDetail">' + static_detail(w, meta) + "</div>",
                        "#workDetail")
    page = replace_once(
        page, r'<nav class="pager" id="workPager" aria-label="前後の作品"></nav>',
        '<nav class="pager" id="workPager" aria-label="前後の作品">'
        + static_pager(works, idx) + "</nav>", "#workPager")
    return page


def share_page(w):
    meta = work_meta(w)
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>{e(meta['title'])}</title>
<meta name="description" content="{e(meta['desc'])}" />
<link rel="canonical" href="{e(meta['url'])}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="南村杞憂 公式サイト" />
<meta property="og:title" content="{e(meta['title'])}" />
<meta property="og:description" content="{e(meta['desc'])}" />
<meta property="og:url" content="{e(meta['url'])}" />
<meta property="og:image" content="{e(meta['image'])}" />
<meta property="og:locale" content="ja_JP" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{e(meta['title'])}" />
<meta name="twitter:description" content="{e(meta['desc'])}" />
<meta name="twitter:image" content="{e(meta['image'])}" />
<meta http-equiv="refresh" content="0; url=/work/{w['id']}" />
<script>location.replace({json.dumps("/work/"+str(w["id"]))});</script>
</head>
<body>
<p><a href="/work/{w['id']}">{e(meta['title'])}</a></p>
</body>
</html>
"""


def contact_page(template):
    url = f"{BASE}/contact-work"
    page = set_head(template, CONTACT_TITLE, CONTACT_DESC, url,
                    f"{BASE}/data/hero-scene.jpg", og_type="website")
    page = drop_ld(page, ["ProfilePage"])
    page = add_ld(page, {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        "name": CONTACT_TITLE,
        "description": CONTACT_DESC,
        "url": url,
        "about": CREATOR,
    })
    page = replace_once(page, r'<div class="view" id="view-home">',
                        '<div class="view active" id="view-home">', "view-home")
    # Form already in work mode before JS runs (and usable without JS).
    page = replace_once(page, r'<div class="work-fields" id="workFields" hidden>',
                        '<div class="work-fields" id="workFields">', "#workFields")
    page = replace_once(
        page, r'<button type="button" id="toggleNormal" class="active" aria-pressed="true">',
        '<button type="button" id="toggleNormal" aria-pressed="false">', "#toggleNormal")
    page = replace_once(
        page, r'<button type="button" id="toggleWork" aria-pressed="false">',
        '<button type="button" id="toggleWork" class="active" aria-pressed="true">',
        "#toggleWork")
    page = replace_once(page, r'id="contactSubject" value="[^"]*"',
                        'id="contactSubject" value="【お仕事のご依頼】公式サイトから"',
                        "#contactSubject")
    page = replace_once(page, r'id="contactFormType" value="[^"]*"',
                        'id="contactFormType" value="お仕事のご依頼"',
                        "#contactFormType")
    # The only disabled inputs in the template are the work-mode fields.
    page = page.replace(" disabled>", ">")
    return page


def noscript_links(works):
    items = "".join(
        f'<li><a href="/work/{w["id"]}">{e(w["title"])}'
        + (f'（{e(w["year"])}）' if w.get("year") else "") + "</a></li>"
        for w in works)
    return ('<noscript><nav aria-label="作品一覧"><ul>' + items
            + "</ul></nav></noscript>")


def write_sitemap(works):
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
    entries = [(f"{BASE}/", "weekly", "1.0"),
               (f"{BASE}/contact-work", "monthly", "0.8"),
               (f"{BASE}/shop/", "weekly", "0.8")]
    # SHOP商品ページは works.json の shop_url から拾う（2026-12-28、販売中作品の全点追加）
    entries += [(f"{BASE}/shop/{w['id']}/", "weekly", "0.7")
                for w in sorted(works, key=lambda x: x["id"])
                if w.get("shop_url")]
    entries.append((f"{BASE}/shop/tip/", "monthly", "0.5"))
    entries += [(f"{BASE}/work/{w['id']}", "monthly", "0.6")
                for w in sorted(works, key=lambda x: x["id"])]
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, freq, prio in entries:
        lines += ["  <url>", f"    <loc>{loc}</loc>",
                  f"    <lastmod>{today}</lastmod>",
                  f"    <changefreq>{freq}</changefreq>",
                  f"    <priority>{prio}</priority>", "  </url>"]
    lines.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    return len(entries)


def main():
    works = collect_works()
    ids = [w["id"] for w in works]
    if len(ids) != len(set(ids)):
        sys.exit("duplicate work ids; aborting")

    index_path = os.path.join(ROOT, "index.html")
    with open(index_path, encoding="utf-8") as f:
        index = f.read()
    if '<base href="/" />' not in index:
        sys.exit('index.html lost <base href="/" />; aborting')
    if LINKS_START not in index or LINKS_END not in index:
        sys.exit("index.html lost the SEO-WORKS-LINKS markers; aborting")
    filled = re.sub(re.escape(LINKS_START) + r".*?" + re.escape(LINKS_END),
                    lambda m: LINKS_START + noscript_links(works) + LINKS_END,
                    index, count=1, flags=re.S)
    if filled != index:
        with open(index_path, "w", encoding="utf-8") as f:
            f.write(filled)
        print("index.html: noscript work links updated")
    # Copies do not carry the 285-link noscript list (each work page
    # links prev/next instead); it lives only on the top/archive page.
    template = re.sub(re.escape(LINKS_START) + r".*?" + re.escape(LINKS_END),
                      "", filled, count=1, flags=re.S)

    keep = {f"{w['id']}.html" for w in works}
    removed = 0
    for sub, make in [("work", lambda i: work_page(template, works, i)),
                      (os.path.join("share", "work"),
                       lambda i: share_page(works[i]))]:
        out_dir = os.path.join(ROOT, sub)
        os.makedirs(out_dir, exist_ok=True)
        for i, w in enumerate(works):
            with open(os.path.join(out_dir, f"{w['id']}.html"), "w",
                      encoding="utf-8") as f:
                f.write(make(i))
        for name in os.listdir(out_dir):
            if name.endswith(".html") and name not in keep:
                os.remove(os.path.join(out_dir, name))
                removed += 1
    with open(os.path.join(ROOT, "contact-work.html"), "w", encoding="utf-8") as f:
        f.write(contact_page(template))
    print(f"work pages: {len(works)} independent + {len(works)} share, "
          f"{removed} stale removed; contact-work.html written")
    print(f"sitemap.xml: {write_sitemap(works)} urls written")


if __name__ == "__main__":
    main()
