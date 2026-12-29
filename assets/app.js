
(function(){
  "use strict";
  var SHOP = "https://kiyunamura.thebase.in/";

  /* ===== Works archive v2: BASE + tagboat + portfolio + CAMPFIRE integrated (321 works, 2026-12-03)
     + 《n本分の喪失》 (2020, video / YouTube) from works-additions.json, + CAMPFIRE project record = 323 works.
     + 10 works from アトリエ三月通販 (sangatsu) = 333 works at first.
     2026-12-03 corrections (works.json now 325 entries; this array holds 327
     including the 2 page records above, and the displayed total follows
     works.json = 325):
     - the 3 【委託】 items (岡本健作／床下重工 consignment goods) are NOT her
       works: removed here, listed under CLIENT WORK as 図面柄グッズ制作.
     - sangatsu 404 color entries (mute-blue / glass-color) merged into
       《エラーで表示されない位牌(404 Not Found)》 (4 color variations).
     - 「Internet Explorerの位牌」(portfolio) + 「Internet Explorerの位牌1.0」
       (tagboat) merged into one entry, confirmed photo data/work-ie-ihai.jpg.
     - 「16220-2575141式透過機関銃」(CAMPFIRE return) merged into 《透過機関銃》,
       CAMPFIRE provenance kept in its description.
     The sangatsu works now carry confirmed photos (data/work-sangatsu-*.jpg,
     2026-12-03); the merged 404 entry shows 2 of the 4 colors (mute-blue /
     glass-color). 《透過銃 whereabouts_of_me形式》 has since received its
     photo too (see the consolidation note below), so every visible work
     now carries a confirmed photo.
     Fields: t title / y year / p price(JPY) / so sold_out(1|0, absent=unknown) / d description /
     m material / s size / im images / src sources / u source_url / tb tagboat_url / cf campfire_url.
     Works with no confirmed photo carry no `im` and render as 写真準備中;
     their unconfirmed photo_candidates are deliberately NOT included.
     2026-12-03: 《whereabouts_of_me》 got its confirmed poster photo
     (data/work-campfire-poster.jpg), and the CAMPFIRE project entry
     【This_is_an_ex-xxxxfire】 carries data/campfire-main.jpg and
     data/campfire-keyvisual.jpg in addition to data/camp-whereabouts.jpg.
     2026-12-03 additions (works.json now 332 entries; this array holds 334
     including the 2 page records, and the displayed total follows
     works.json = 332):
     - 2 early works sourced from her X posts: 《あわせ鏡：Tinderで会った男の
       顔写真から作成したモーフィング》 (2020) and 《Tinderで会った男に買って
       もらった本とその記録》 (2019-2020, year filed as 2020). Both were shown
       at Art Fest P.A.D.『SS ATELIER』 (2020-02-18〜21, COOL JAPAN PARK OSAKA
       SSホール), now also in EXHIBITIONS_ALL (142 records). Photos were
       registered later the same day (see the consolidation note below),
       so they no longer render as 写真準備中.
     - 5 collaboration works (からんころん ×3, More and More ARTY, monad),
       plus the 2 existing 1:09 works, carry col:1 / colby and show a
       コラボレーション tag on cards and detail pages; the archive has a
       種別：コラボレーション filter (arcKind).
     2026-12-03 consolidation (works.json now 263 entries incl. 2 hidden;
     this array holds 265 including the 2 page records; displayed total =
     260 works + 2 records):
     - the 70 《Internet Debris_[Unit_404]》 1点ものパスケース entries are
       merged into ONE entry carrying vars[70] (name / photos / price /
       sold-out / BASE url per variation); its detail page renders the
       full variation grid below the main detail.
     - photos registered: 《あわせ鏡》 ×3 (data/work-awase-kagami-1.jpg,
       work-awase-kagami-2.jpg, work-awase-kagami-pad.jpg),
       《Tinderで会った男に買ってもらった本とその記録》 ×1
       (data/work-tinder-books-pad.jpg — the Art Fest P.A.D. venue scene,
       the same photo as 《あわせ鏡》's 3rd), 《透過銃 whereabouts_of_me形式》
       ×1 (data/work-touka-ju-whereabouts.jpg). ===== */
  var WORKS_ALL = window.__D.WORKS_ALL;
  /* Work IDs are permanent and come from the data (see loader.js
     buildWorks): oldest work = No.1, newest = largest number, and
     adding a work never renumbers existing ones, so #/work/<id>
     URLs stay put. New works should carry id = current max + 1 in
     their JSON file; the loop below only backfills max+1 (in array
     order) for any entry that is missing an id. */
  (function(){
    var maxId = 0;
    WORKS_ALL.forEach(function(w){ var n = parseInt(w.id, 10); if (n > maxId) maxId = n; });
    WORKS_ALL.forEach(function(w){ if (!w.id) w.id = String(++maxId); });
  })();
  /* hidden works (hidden:1 — data kept in the array above, e.g. 《少女解体新書》
     シリーズ and the monad candle-night installation, both set hidden
     2026-12-03) are removed from every surface: archive list / detail /
     collab filter / search / home picks / hero random pools / counts. */
  WORKS_ALL = WORKS_ALL.filter(function(w){ return !w.hidden; });

  /* hero photos: two different works with photos, picked at random on every
     page load. Works without `im` (写真準備中) are never picked, and
     consignment items (【委託】 — not her works) are excluded by a guard
     filter on top of their removal from WORKS_ALL. The slots
     draw from separate pools, classified by each image's real aspect ratio
     (preloaded off-screen): the MAIN slot only takes landscape-to-square
     photos (w/h >= 0.95), so a tall portrait can never tower over the
     mobile collage; the SUB slot takes anything else and is displayed
     small with a height cap. On desktop both slots simply show the pair.
     If classification cannot finish (slow / failed loads), the first two
     shuffled works are used as before. The static HTML photos stay as the
     fallback if this does not run at all. */
  (function(){
    var pool=WORKS_ALL.filter(function(w){ return w.im && w.im.length && w.t.indexOf("【委託】")!==0; });
    if(pool.length<2) return;
    /* COVER PHOTO — RANDOM 1 OF 2 (decided 2026-12-03): the magazine
       cover's ground is ONE of the artist's two chosen photos, picked
       at random on every page load: the landscape exhibition scene
       (data/hero-scene.jpg, the static default below) or the portrait
       close-up of ポップアップ_win (data/hero-popup-win.jpg). Only
       the winner is shown — there is no second, melted-in photo any
       more. The .cover-alt class on the hero lets the cover CSS centre
       the crop on the portrait photo and hide the annotations that
       were placed for the scene photo's empty zones.
       Everything below in this IIFE is the retired random picker. */
    (function(){
      var mi=document.getElementById("heroMainImg");
      if(!mi||Math.random()<0.5) return;
      mi.src="data/hero-popup-win.jpg";
      mi.alt=window.__t ? window.__t("work_alt_popup") : "ポップアップ_win「Hello World」の接写写真";
      var fig=mi.parentNode;
      if(fig){
        fig.setAttribute("data-win","hero-popup-win.jpg");
        fig.setAttribute("aria-label",window.__t ? window.__t("fig_aria_popup") : "ポップアップ_winの接写写真");
      }
      var mc=document.getElementById("heroMainCap");
      if(mc) mc.textContent=window.__tr ? window.__tr("ポップアップ_win「Hello World」") : "ポップアップ_win「Hello World」";
      var ta=document.getElementById("heroTagA");
      if(ta) ta.textContent=window.__tr ? window.__tr("ポップアップ_win「Hello World」") : "ポップアップ_win「Hello World」";
      var hero=document.querySelector(".hero");
      if(hero) hero.classList.add("cover-alt");
    })();
    return;
    function label(w){ return w.t+(w.y ? " ("+w.y+")" : ""); }
    /* portrait photos get .is-portrait on their figure so CSS can sit them
       smaller next to the other photo (no cropping, size only) */
    function fitHero(img){
      if(!img) return;
      var fig=img.parentNode;
      fig.classList.remove("is-portrait");
      function apply(){ if(img.naturalWidth) fig.classList.toggle("is-portrait", img.naturalHeight>img.naturalWidth); }
      img.addEventListener("load",apply);
      if(img.complete) apply();
    }
    function assign(a,b){
      var mi=document.getElementById("heroMainImg"), si=document.getElementById("heroSubImg");
      if(mi){ mi.src=a.im[0]; mi.alt=label(a)+" の作品写真"; }
      if(si){ si.src=b.im[0]; si.alt=label(b)+" の作品写真"; }
      fitHero(mi); fitHero(si);
      var mc=document.getElementById("heroMainCap"), sc=document.getElementById("heroSubCap");
      if(mc) mc.textContent=label(a);
      if(sc) sc.textContent=label(b);
      var ta=document.getElementById("heroTagA"), tb=document.getElementById("heroTagB"), tc=document.getElementById("heroTagC");
      if(ta) ta.textContent=label(a);
      if(tb) tb.innerHTML=esc(label(b))+(b.s ? "<br>"+esc(b.s) : "");
      if(tc){
        if(a.m){ tc.textContent=a.m; tc.style.display=""; }
        else{ tc.style.display="none"; }
      }
      /* 3rd / 4th picks (grid & strip layouts): the next distinct works in
         the same shuffled order, so they are random on every load too */
      var extras=[];
      for(var n=0;n<order.length&&extras.length<2;n++){ if(order[n]!==a&&order[n]!==b) extras.push(order[n]); }
      var x1=document.getElementById("heroX1Img"), x2=document.getElementById("heroX2Img");
      if(x1&&extras[0]){ x1.src=extras[0].im[0]; x1.alt=label(extras[0])+" の作品写真"; }
      if(x2&&extras[1]){ x2.src=extras[1].im[0]; x2.alt=label(extras[1])+" の作品写真"; }
      var c1=document.getElementById("heroX1Cap"), c2=document.getElementById("heroX2Cap");
      if(c1&&extras[0]) c1.textContent=label(extras[0]);
      if(c2&&extras[1]) c2.textContent=label(extras[1]);
    }
    /* shuffled candidate order */
    var order=pool.slice();
    for(var i=order.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=order[i]; order[i]=order[j]; order[j]=t; }
    var done=false, mainW=null, subW=null, checked=0;
    var MAXCHECK=18;
    function finish(a,b){ if(done) return; done=true; assign(a,b); }
    function probe(k){
      if(done) return;
      if(k>=order.length || checked>=MAXCHECK){
        /* out of candidates: pair whatever was found, else first two */
        if(mainW && !subW){ for(var n=0;n<order.length;n++){ if(order[n]!==mainW){ subW=order[n]; break; } } }
        if(mainW && subW) finish(mainW,subW);
        else finish(order[0],order[1]);
        return;
      }
      var w=order[k]; checked++;
      var pre=new Image();
      var settled=false;
      var timer=setTimeout(function(){ if(settled) return; settled=true; probe(k+1); },2200);
      pre.onload=function(){
        if(settled) return; settled=true; clearTimeout(timer);
        if(done) return;
        var ratio=pre.naturalHeight? pre.naturalWidth/pre.naturalHeight : 1;
        if(!mainW && ratio>=0.95){ mainW=w; }
        else if(!subW && w!==mainW){ subW=w; }
        if(mainW && subW) finish(mainW,subW);
        else probe(k+1);
      };
      pre.onerror=function(){ if(settled) return; settled=true; clearTimeout(timer); probe(k+1); };
      pre.src=w.im[0];
    }
    probe(0);
  })();

  /* hero photo layout candidates A-D: the switcher only changes the hero's
     data-layout attribute (in-memory, this session only); colors, theme and
     the random photo picks are untouched */
  (function(){
    var hero=document.querySelector(".hero");
    if(!hero) return;
    var heroRight=hero.querySelector(".hero-right");
    /* L film layout: the 4 figures are moved into a looping track (with
       clones for a seamless loop) only while film is selected */
    var filmTrack=null;
    function buildFilm(){
      if(filmTrack||!heroRight) return;
      var figs=[hero.querySelector(".fig-main"),hero.querySelector(".fig-sub"),hero.querySelector(".fig-x1"),hero.querySelector(".fig-x2")].filter(Boolean);
      if(!figs.length) return;
      filmTrack=document.createElement("div");
      filmTrack.className="film-track";
      figs.forEach(function(f){ filmTrack.appendChild(f); });
      figs.forEach(function(f){
        var c=f.cloneNode(true);
        c.classList.add("fig-clone");
        c.removeAttribute("id");
        c.setAttribute("aria-hidden","true");
        var im=c.querySelector("img"); if(im) im.removeAttribute("id");
        var cp=c.querySelector("figcaption"); if(cp) cp.removeAttribute("id");
        filmTrack.appendChild(c);
      });
      heroRight.appendChild(filmTrack);
    }
    function teardownFilm(){
      if(!filmTrack) return;
      var badge=hero.querySelector(".hero-badge-mobile"), tagC=document.getElementById("heroTagC");
      var m=filmTrack.querySelector(".fig-main:not(.fig-clone)");
      var rest=[filmTrack.querySelector(".fig-sub:not(.fig-clone)"),filmTrack.querySelector(".fig-x1:not(.fig-clone)"),filmTrack.querySelector(".fig-x2:not(.fig-clone)")];
      if(m&&badge) badge.parentNode.insertBefore(m,badge);
      rest.forEach(function(f){ if(f&&tagC) tagC.parentNode.insertBefore(f,tagC); });
      filmTrack.remove();
      filmTrack=null;
    }
    /* (announcement ticker inside the hero was removed — announcements are in the marquee below the hero) */
    /* S-W layouts read their photos from the hero picker's current picks
       (the four hero figures), so they always show the same random works
       as every other layout */
    function heroPicks(){
      var out=[];
      [["heroMainImg","heroMainCap"],["heroSubImg","heroSubCap"],["heroX1Img","heroX1Cap"],["heroX2Img","heroX2Cap"]].forEach(function(p){
        var im=document.getElementById(p[0]), cp=document.getElementById(p[1]);
        if(im&&im.getAttribute("src")) out.push({src:im.getAttribute("src"), cap:cp?cp.textContent:"", alt:im.alt||""});
      });
      return out;
    }
    /* S index: title list (the 4 picks + 2 more works with photos);
       hover / tap / focus moves the photo in the one fixed preview frame */
    var idxTimer=null;
    function setIdx(works,i,instant){
      var img=document.getElementById("idxImg"), cap=document.getElementById("idxCap");
      document.querySelectorAll(".idx-row").forEach(function(r,j){ r.classList.toggle("on", j===i); });
      if(!img||!works[i]) return;
      function swap(){ img.src=works[i].src; img.alt=works[i].alt; if(cap) cap.textContent=works[i].cap; img.style.opacity="1"; }
      if(instant){ swap(); return; }
      img.style.opacity="0";
      if(idxTimer) clearTimeout(idxTimer);
      idxTimer=setTimeout(swap,170);
    }
    function buildIndex(){
      var list=document.getElementById("idxList");
      if(!list) return;
      var works=heroPicks();
      if(typeof WORKS_ALL!=="undefined"){
        for(var i=0;i<WORKS_ALL.length&&works.length<6;i++){
          var w=WORKS_ALL[i];
          if(w.im&&w.im.length&&w.t.indexOf("【委託】")!==0&&!works.some(function(x){ return x.src===w.im[0]; }))
            works.push({src:w.im[0], cap:DT(w)+(w.y?" ("+w.y+")":""), alt:Tf("work_photo_of", {t: DT(w)})});
        }
      }
      list.innerHTML="";
      works.forEach(function(w,i){
        var b=document.createElement("button");
        b.type="button"; b.className="idx-row"+(i===0?" on":"");
        b.innerHTML='<span class="no">'+("0"+(i+1)).slice(-2)+'</span><span class="tt">'+esc(w.cap)+'</span>';
        function go(){ setIdx(works,i,false); }
        b.addEventListener("mouseenter",go);
        b.addEventListener("click",go);
        b.addEventListener("focus",go);
        list.appendChild(b);
      });
      setIdx(works,0,true);
    }
    /* V typowin: the window shows the current main pick */
    function syncTypo(){
      var ti=document.getElementById("typoImg"), tc=document.getElementById("typoCap");
      var mi=document.getElementById("heroMainImg"), mc=document.getElementById("heroMainCap");
      if(ti&&mi){ ti.src=mi.getAttribute("src"); ti.alt=mi.alt||""; }
      if(tc&&mc) tc.textContent=mc.textContent;
    }
    /* U single: keep the label in sync with the main pick */
    function syncSingle(){
      var ul=document.getElementById("uLabel"), mc=document.getElementById("heroMainCap");
      if(ul&&mc) ul.textContent="RANDOM PICK — "+mc.textContent;
    }
    /* W full: sticky stage cross-fades through the picks as the tall
       track scrolls past */
    var wPicks=[];
    function buildFull(){
      var track=document.getElementById("wTrack");
      if(!track) return;
      wPicks=heroPicks();
      if(!wPicks.length) return;
      track.querySelectorAll(".w-img").forEach(function(im,i){
        var p=wPicks[Math.min(i,wPicks.length-1)];
        im.src=p.src; im.alt=i===0?(p.alt||T("photo_generic")):"";
      });
      updFull();
    }
    function updFull(){
      if(hero.getAttribute("data-layout")!=="full"||!wPicks.length) return;
      var track=document.getElementById("wTrack");
      if(!track) return;
      var r=track.getBoundingClientRect();
      var total=track.offsetHeight-window.innerHeight;
      var p=total>0?Math.min(1,Math.max(0,-r.top/total)):0;
      var idx=Math.min(wPicks.length-1, Math.floor(p*wPicks.length));
      track.querySelectorAll(".w-img").forEach(function(im,i){ im.classList.toggle("on", i===idx); });
      var cap=document.getElementById("wCap");
      if(cap) cap.textContent=wPicks[idx].cap;
      var dots=document.getElementById("wDots");
      if(dots) Array.prototype.forEach.call(dots.children,function(d,i){ d.classList.toggle("on", i===idx); });
    }
    window.addEventListener("scroll",function(){ updFull(); },{passive:true});
    /* candidate comparison panels: the selected layout rendered at PC
       width and smartphone width, side by side, from the same picks.
       Each layout maps to an arrangement archetype per device, mirroring
       how its real CSS behaves at that width. */
    var PV_PC={cover:"wide",fixed:"row",collage:"overlap",grid:"grid",wide:"wide",strip:"col",hstrip:"row",minimal:"center",overlap:"overlap",duo:"row",trio:"row",scatter:"overlap",slideshow:"wide",film:"row",desktop:"overlap",desktop2:"overlap",polaroid:"overlap",polaroid2:"overlap",magazine:"wide",type:"center",index:"list",split:"col",single:"big",typowin:"big",full:"wide",specimen:"specimen"};
    var PV_PH={cover:"wide",fixed:"col",collage:"stack",grid:"grid",wide:"wide",strip:"col",hstrip:"row",minimal:"center",overlap:"stack",duo:"row",trio:"row",scatter:"stack",slideshow:"wide",film:"row",desktop:"stack",desktop2:"stack",polaroid:"stack",polaroid2:"stack",magazine:"wide",type:"center",index:"listv",split:"col",single:"big",typowin:"big",full:"wide",specimen:"specimen"};
    var PV_N={fixed:2,duo:2,trio:3,hstrip:4,film:4};
    function pvFigs(picks,n){
      return picks.slice(0,n).map(function(p,i){
        return '<figure class="pv-f'+(i+1)+'"><img src="'+p.src+'" alt="'+esc(p.alt||"")+'" loading="lazy"><figcaption>'+esc(p.cap)+'</figcaption></figure>';
      }).join("");
    }
    function pvFill(stage,arch,layout,picks){
      if(!stage) return;
      stage.setAttribute("data-arch",arch);
      if(arch==="list"||arch==="listv"){
        var rows=picks.map(function(p,i){ return '<span>'+("0"+(i+1)).slice(-2)+"　"+esc(p.cap)+'</span>'; }).join("");
        stage.innerHTML='<div class="pv-list">'+rows+'</div>'+(picks.length?pvFigs(picks,1):"");
        return;
      }
      var n = layout==="fixed"?2 : arch==="grid"||arch==="specimen"?4 : arch==="overlap"||arch==="stack"||arch==="col"?3 : arch==="row"?(PV_N[layout]||4) : 1;
      stage.innerHTML=pvFigs(picks,n);
    }
    function buildPv(layout,label){
      var picks=heroPicks();
      if(!picks.length) return;
      var nameEl=document.getElementById("pvLayoutName");
      if(nameEl&&label) nameEl.textContent=label;
      pvFill(document.getElementById("pvPcStage"),PV_PC[layout]||"overlap",layout,picks);
      pvFill(document.getElementById("pvPhoneStage"),PV_PH[layout]||"stack",layout,picks);
    }
    var pvBox=document.getElementById("pvCompare");
    document.querySelectorAll("[data-pvmode]").forEach(function(b){
      b.addEventListener("click",function(){
        document.querySelectorAll("[data-pvmode]").forEach(function(x){ x.setAttribute("aria-pressed","false"); });
        b.setAttribute("aria-pressed","true");
        if(pvBox) pvBox.setAttribute("data-mode",b.getAttribute("data-pvmode"));
      });
    });
    buildPv("cover","決定 雑誌の表紙");
    var btns=document.querySelectorAll("[data-herolayout]");
    btns.forEach(function(b){
      b.addEventListener("click",function(){
        btns.forEach(function(x){ x.setAttribute("aria-pressed","false"); });
        b.setAttribute("aria-pressed","true");
        var layout=b.getAttribute("data-herolayout");
        if(layout==="film") buildFilm(); else teardownFilm();
        if(layout==="index") buildIndex();
        if(layout==="typowin") syncTypo();
        if(layout==="single") syncSingle();
        if(layout==="full") buildFull();
        hero.setAttribute("data-layout",layout);
        buildPv(layout,b.textContent.trim());
        if(pvBox){
          var y=pvBox.getBoundingClientRect().top+window.scrollY-64;
          window.scrollTo(0,Math.max(0,y));
        }else{
          window.scrollTo(0,0);
        }
      });
    });
    /* U single: the shuffle button swaps in another random work */
    var uBtn=document.getElementById("uShuffle");
    if(uBtn) uBtn.addEventListener("click",function(){
      if(typeof WORKS_ALL==="undefined") return;
      var pool=WORKS_ALL.filter(function(w){ return w.im&&w.im.length&&w.t.indexOf("【委託】")!==0; });
      if(!pool.length) return;
      var w=pool[Math.floor(Math.random()*pool.length)];
      var lab=DT(w)+(w.y?" ("+w.y+")":"");
      var mi=document.getElementById("heroMainImg"), mc=document.getElementById("heroMainCap"), ta=document.getElementById("heroTagA");
      if(mi){ mi.src=w.im[0]; mi.alt=Tf("work_photo_of", {t: DT(w)}); }
      if(mc) mc.textContent=lab;
      if(ta) ta.textContent=lab;
      syncSingle();
    });
    /* M-kai (desktop2): tapping a window focuses it like a real window
       manager - it comes to the front and its title bar / taskbar tab
       take the active ink styling */
    var winZ=10;
    if(heroRight){
      heroRight.addEventListener("pointerdown",function(e){
        if(hero.getAttribute("data-layout")!=="desktop2") return;
        var f=e.target.closest?e.target.closest(".fig-main,.fig-sub,.fig-x1"):null;
        if(!f||f.classList.contains("fig-clone")) return;
        winZ++;
        f.style.zIndex=winZ;
        heroRight.querySelectorAll(".fig-main,.fig-sub,.fig-x1").forEach(function(x){ x.classList.toggle("is-active",x===f); });
        var tabs=heroRight.querySelectorAll(".wt-tab");
        var idx=["fig-main","fig-sub","fig-x1"].findIndex(function(c){ return f.classList.contains(c); });
        tabs.forEach(function(t,i){ t.classList.toggle("is-active",i===idx); });
      });
    }
  })();

  /* (The home page's 直近5件 is derived from EXHIBITIONS_ALL below — the
     true latest 5 by start date. The old hand-picked solo-only EXHIBITIONS
     list was removed because it was not actually the most recent 5.) */

  var EXHIBITIONS_ALL = window.__D.EXHIBITIONS_ALL;

  var MEDIA = window.__D.MEDIA;

  function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}

  /* i18n (2026-12-04): window.__t(key) / window.__tr(jaString) come from
     assets/i18n.js. The loader already baked the current language into
     the td / d / m / v / ci / st / dn / tp display fields; the Japanese
     original stays in t (the key for EX_VISUALS etc.). DT(x) is the
     display title for a data object; DTitle(jaTitle) maps a bare
     Japanese title (flyer keys, viral work links) to its display form. */
  var LANG = window.__LANG || "ja";
  function T(key){ return window.__t ? window.__t(key) : key; }
  function Tf(key, vals){
    var s = T(key);
    Object.keys(vals || {}).forEach(function(k){ s = s.split("{" + k + "}").join(String(vals[k])); });
    return s;
  }
  function DT(x){ return (x && (x.td || x.t)) || ""; }
  var TD = {};
  WORKS_ALL.forEach(function(w){ TD[w.t] = DT(w); });
  EXHIBITIONS_ALL.forEach(function(x){ TD[x.t] = DT(x); });
  (window.__D.OWN_FLYERS || []).forEach(function(o){ TD[o.t] = o.td || o.t; });
  (window.__D.WS_FLYERS || []).forEach(function(o){ TD[o.t] = o.td || o.t; });
  function DTitle(t){ return TD[t] || t; }
  function typeLabel(ty){
    if(!ty) return ty;
    var k = "extype_" + (ty === "バーイベント（主催）" ? "バーイベント主催" : ty);
    var v = T(k);
    return v === k ? ty : v;
  }
  function formLabel(f){
    if(!f) return f;
    var k = "form_" + f, v = T(k);
    return v === k ? f : v;
  }
  function mdTypeLabel(ty){
    var k = "type_" + ty, v = T(k);
    return v === k ? ty : v;
  }
  function colbyLabel(name){
    if(name === "からんころん") return T("collab_by_karankoron");
    return name;
  }

  /* marquee below the hero: announcements (not work titles), built
     from the exhibition data — the current show (cur) plus the next
     two upcoming shows after it. This band is the announcement
     marquee; there is no announcement ticker inside the hero. */
  (function(){
    var parts=[];
    if(typeof EXHIBITIONS_ALL!=="undefined"&&EXHIBITIONS_ALL.length){
      var curs=EXHIBITIONS_ALL.filter(function(x){ return x.cur; })
        .sort(function(a,b){ return a.sk<b.sk?-1:(a.sk>b.sk?1:0); });
      var threshold=curs.length?curs[curs.length-1].sk:"0000-00-00";
      var today=new Date(), todaySk=today.getFullYear()+"-"+("0"+(today.getMonth()+1)).slice(-2)+"-"+("0"+today.getDate()).slice(-2);
      if(todaySk>threshold) threshold=todaySk;
      var ups=EXHIBITIONS_ALL.filter(function(x){ return !x.cur&&x.sk>threshold; })
        .sort(function(a,b){ return a.sk<b.sk?-1:(a.sk>b.sk?1:0); }).slice(0,2);
      curs.forEach(function(cur){ parts.push(T("marquee_now")+"『"+DT(cur)+"』："+cur.dt+" ／ "+cur.v+(cur.ci?"（"+cur.ci+"）":"")); });
      ups.forEach(function(x){ parts.push(T("marquee_next")+"『"+DT(x)+"』："+x.dt+" ／ "+x.v+(x.ci?"（"+x.ci+"）":"")); });
    }
    if(!parts.length) parts.push(T("marquee_next")+"『Goodbye, World!』：2027.01.08 — 01.19 ／ "+T("src_sangatsu"));
    var seq = parts.map(function(n){return "<span>"+esc(n)+" <b>●</b></span>";}).join("");
    document.getElementById("marqueeTrack").innerHTML = seq + seq;
  })();

  /* awards: pre-2021 entries stay in the data but are hidden by default;
     the toggle expands / collapses them in place */
  (function(){
    var btn=document.getElementById("awardsToggle");
    if(!btn) return;
    btn.addEventListener("click",function(){
      var open=btn.getAttribute("aria-expanded")==="true";
      document.querySelectorAll("#awardsList .award-old, #awardsList .award-detail").forEach(function(li){ li.hidden=open; });
      btn.setAttribute("aria-expanded",String(!open));
      btn.textContent = open ? T("awards_open") : T("awards_close");
    });
  })();

  /* works v2 helpers */
  function yen(p){ return "¥" + Number(p).toLocaleString("ja-JP"); }
  function srcLabel(s){
    return {base:"BASE", tagboat:"tagboat", campfire:"CAMPFIRE", portfolio:"PORTFOLIO", youtube:"YouTube", sangatsu:T("src_sangatsu"), artas:"Artas Gallery", suzuri:"SUZURI", x:"X"}[s] || s;
  }
  function srcList(w){ return (w.src||[]).map(srcLabel).join(" / "); }
  function yearLabel(w){ return w.y ? String(w.y) : T("year_unknown"); }

  /* NEW badge: shown for one month from the work's sort_date
     (the date it was released / first appeared), then gone. */
  function isNewWork(w){
    if(!w.sd) return false;
    var m=String(w.sd).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(!m) return false;
    var released=new Date(+m[1],+m[2]-1,+m[3]);
    var today=new Date(); today.setHours(0,0,0,0);
    var cutoff=new Date(today); cutoff.setMonth(cutoff.getMonth()-1);
    return released>=cutoff && released<=today;
  }
  function newBadge(w){ return isNewWork(w)?'<span class="new">NEW</span>':''; }

  /* works: card factory (click = open the work's detail page) */
  function workCard(w,opts){
    /* Real link to the canonical /work/<id> page (crawlable, and
       ctrl/cmd-click opens a new tab); a plain click is intercepted
       by the router below and keeps the in-app transition. */
    var card=document.createElement("a");
    card.href="/work/"+w.id;
    card.className="work";
    card.setAttribute("aria-label", Tf("work_open_aria", {t: DT(w)}));
    var head;
    if(w.im && w.im.length){
      head='<span class="ph"><img src="'+w.im[0]+'" alt="'+esc(Tf("work_photo_of", {t: DT(w)}))+'" loading="lazy" decoding="async">'
        +newBadge(w)
        +(w.so===1?'<span class="sold">SOLD OUT</span>':'')
        +'</span>';
    }else{
      head='<span class="ph pending"><span class="pending-in"><span class="pending-tt">'+esc(T("photo_prep"))+'</span>'
        +'<span class="mono">NO PHOTO — IMAGE IN PREPARATION</span></span>'
        +newBadge(w)
        +(w.so===1?'<span class="sold">SOLD OUT</span>':'')
        +'</span>';
    }
    var meta=(opts&&opts.recent&&w.sd)
      ? '<b>'+esc(String(w.sd).replace(/-/g,"."))+'</b>'
      : (w.col?'<span class="coltag">'+esc(T("collab"))+(w.colby?' × '+esc(colbyLabel(w.colby)):'')+'</span><br>':'')
      +((opts&&opts.recent&&w.sd)?'':'<b>'+yearLabel(w)+'</b>'+(w.form?' <span class="formtag">'+esc(formLabel(w.form))+'</span>':'')
      +(w.pl?'<br>'+esc(w.pl):(w.p!=null?'<br>'+yen(w.p)+(w.loan?T("on_loan_reserved"):(w.so===1?'（SOLD OUT）':(w.so===0?T("on_sale"):''))):(w.loan?'<br>'+esc(T("status_loan_reserved")):'')))
      +(w.m?'<br>'+esc(w.m):'')
      +(w.vars&&w.vars.length?'<br>'+Tf("vars_meta", {n: w.vars.length}):''));
    card.innerHTML=head+'<span class="cap"><h3>'+esc(DT(w))+'</h3><span class="meta">'+meta+'</span></span>';
    return card;
  }

  /* home: selected works excerpt (curated 8 from the v2 archive) */
  var HOME_PICKS=window.__D.HOME_PICKS;
  var homeGrid=document.getElementById("worksGrid");
  var picked=[];
  HOME_PICKS.forEach(function(f){
    for(var i=0;i<WORKS_ALL.length;i++){
      if(WORKS_ALL[i].t.indexOf(f)>=0 && WORKS_ALL[i].im){ picked.push(WORKS_ALL[i]); break; }
    }
  });
  if(picked.length<8){
    WORKS_ALL.forEach(function(w){ if(picked.length<8 && w.im && picked.indexOf(w)<0) picked.push(w); });
  }
  picked.slice(0,8).forEach(function(w){ homeGrid.appendChild(workCard(w)); });

  /* INFO: recent works, newest first by sort_date (ties: larger id first) */
  var recentGrid=document.getElementById("recentGrid");
  if(recentGrid){
    WORKS_ALL.filter(function(w){ return !!w.sd; })
      .sort(function(a,b){
        if(a.sd!==b.sd) return a.sd<b.sd?1:-1;
        return (parseInt(b.id,10)||0)-(parseInt(a.id,10)||0);
      })
      .slice(0,4)
      .forEach(function(w){ recentGrid.appendChild(workCard(w,{recent:true})); });
  }

  /* archive page: year + form + kind filters + search + full grid (263 entries) */
  var curYear="all", curForm="all", curSale="all", curKind="all", curQuery="";
  var yearSel=document.getElementById("arcYear");
  var formSel=document.getElementById("arcForm");
  var saleSel=document.getElementById("arcSale");
  var kindSel=document.getElementById("arcKind");
  var arcGrid=document.getElementById("arcGrid");
  var arcCount=document.getElementById("arcCount");
  var arcEmpty=document.getElementById("arcEmpty");
  function renderArc(){
    var list=WORKS_ALL.filter(function(w){
      var okY = curYear==="all" || (curYear==="unknown" ? !w.y : String(w.y)===curYear);
      var okF = curForm==="all" || w.form===curForm;
      var okS = curSale==="all" || (curSale==="sale" ? w.so===0 : curSale==="sold" ? w.so===1 : curSale==="loan" ? !!w.loan : w.pl==="応相談");
      var okK = curKind==="all" || (curKind==="collab" && !!w.col);
      var okQ = !curQuery || (w.t+" "+DT(w)+" "+(w.m||"")+" "+(w.s||"")+" "+(w.colby||"")+" "+yearLabel(w)+" "+(w.form||"")+" "+(w.vars?w.vars.map(function(v){return v.n+" "+(v.nj||"");}).join(" "):"")).toLowerCase().indexOf(curQuery)>=0;
      return okY&&okF&&okS&&okK&&okQ;
    });
    /* default order (2026-12-20): newest first by each work's
       sort_date (data/*.json) — the best-estimate date the work
       appeared, mostly its first X post (sort_date_basis records the
       evidence: x_first_curated / tweet_url / x_title_first /
       known_release, or base_id_estimate / id_estimate where no post
       was found). New works should set sort_date (and basis) when
       added; entries without one fall back to their year. Numbered
       series (_01/_02, prototype01/02, 2.0 ...) stay together as one
       block (scored by their newest member) with the larger number
       first. */
    function seriesOf(t){
      var s=String(t||"").replace(/[《》]/g,"").replace(/\.(cur|png|jpg)$/i,"");
      /* ネオひらがな series: main work + prototype_01..05 + free font
         stay together as one block positioned by the main work's date,
         ordered main -> prototype_05..01 -> font */
      var neo=s.match(/^ネオひらがな(?:_prototype_(\d+))?$/);
      if(neo) return {base:"ネオひらがな",num:neo[1]?parseFloat(neo[1]):100};
      if(s.indexOf("ネオひらがな")>=0) return {base:"ネオひらがな",num:0};
      var m=s.match(/^(.*?)(?:_?prototype_?|_x|_|\s)?(\d+(?:\.\d+)?)$/);
      if(!m||!m[1]) return {base:s,num:null};
      return {base:m[1].replace(/[_\s]+$/,""),num:parseFloat(m[2])};
    }
    function sortDate(w){
      return w.sd || (w.y ? String(w.y)+"-07-01" : "0000-01-01");
    }
    var groupDate={};
    WORKS_ALL.forEach(function(w){
      var k=(w.y||"unknown")+"|"+seriesOf(w.t).base;
      var d=sortDate(w);
      if(groupDate[k]==null||d>groupDate[k]) groupDate[k]=d;
    });
    /* ネオひらがな block sits at the main work's date, not the newest prototype */
    WORKS_ALL.forEach(function(w){
      if(w.t==="ネオひらがな") groupDate[(w.y||"unknown")+"|ネオひらがな"]=sortDate(w);
    });
    list.sort(function(a,b){
      var sa=seriesOf(a.t), sb=seriesOf(b.t);
      var ga=groupDate[(a.y||"unknown")+"|"+sa.base]||sortDate(a);
      var gb=groupDate[(b.y||"unknown")+"|"+sb.base]||sortDate(b);
      if(gb!==ga) return gb<ga?-1:1;
      if(sa.base===sb.base && a.y===b.y){
        var na=sa.num==null?-1:sa.num, nb=sb.num==null?-1:sb.num;
        if(nb!==na) return nb-na;
      }
      var da=sortDate(a), db=sortDate(b);
      if(db!==da) return db<da?-1:1;
      return (parseInt(b.id,10)||0)-(parseInt(a.id,10)||0);
    });
    var frag=document.createDocumentFragment();
    list.forEach(function(w){ frag.appendChild(workCard(w)); });
    arcGrid.innerHTML="";
    arcGrid.appendChild(frag);
    arcCount.textContent = list.length===WORKS_ALL.length
      ? Tf("count_works", {n: list.length})
      : Tf("count_works_of", {n: list.length, m: WORKS_ALL.length});
    arcEmpty.style.display=list.length?"none":"block";
  }
  if(yearSel) yearSel.addEventListener("change",function(e){ curYear=e.target.value; renderArc(); });
  if(formSel) formSel.addEventListener("change",function(e){ curForm=e.target.value; renderArc(); });
  if(saleSel) saleSel.addEventListener("change",function(e){ curSale=e.target.value; renderArc(); });
  if(kindSel) kindSel.addEventListener("change",function(e){ curKind=e.target.value; renderArc(); });
  document.getElementById("arcSearch").addEventListener("input",function(e){
    curQuery=e.target.value.trim().toLowerCase(); renderArc();
  });
  renderArc();

  /* solo exhibition flyers / key visuals (all 22 solo shows; collected in
     exhibition-visuals.json, images self-hosted under data/) — plus the
     MEET CULTURE in OSAKA 2026 event flyer (user-provided, see
     EX_VISUAL_KIND). Each value is
     an ARRAY in the data's order — 表面／キービジュアル → 裏面・情報面 →
     その他 — and the FIRST image is always the main visual; later images are
     additional (back side / DM photo / menu / venue). Exact-title lookup.
     kiyunamura_tky.zip's key visual (the all-over pattern of work photos
     on graph paper) was provided by the artist on 2026-12-03.
     インターネット葬 東京巡回展 leads with its animated key visual
     (glitch GIF + its still frame), followed by exhibition / work
     photos from the venue — the photos are flagged via EX_VISUAL_PHOTOS
     and never labelled as a flyer.
     (yrgkt: the co-held ゆるゆる美術館 banner is excluded.) */
  var EX_VISUALS=window.__D.EX_VISUALS;
  /* non-solo entries in EX_VISUALS: dialog / aria wording kind per title
     (default is SOLO EXHIBITION for the solo-show flyers) */
  var EX_VISUAL_KIND=window.__D.EX_VISUAL_KIND;
  /* titles whose EX_VISUALS images are exhibition / work photos taken
     at the venue, NOT a flyer / key visual — dialog, thumb and solo-grid
     wording switches to PHOTO for these */
  var EX_VISUAL_PHOTOS=window.__D.EX_VISUAL_PHOTOS;
  /* for a PHOTOS title, how many leading images are actually the key
     visual (the rest are venue photos): 東京巡回展 = GIF + still frame */
  var EX_VISUAL_KV_COUNT=window.__D.EX_VISUAL_KV_COUNT;
  /* heavy animated visuals: still-frame fallback used when the GIF
     fails to load, or does not finish loading in the dialog */
  var EX_VISUAL_FALLBACK=window.__D.EX_VISUAL_FALLBACK;
  function armVisualFallback(img){
    if(!img) return;
    img.addEventListener("error",function(){
      var f=EX_VISUAL_FALLBACK[img.getAttribute("src")];
      if(f && img.getAttribute("src")!==f) img.src=f;
    });
  }
  /* per-image notes shown in the flyer dialog: the handmade DMs whose
     real-object photos sit among the visuals — the folder-shaped
     laser-cut DMs of ngy.zip / tksm.zip (she cuts them herself with a
     laser cutter), the foil-stamped DM of
     自発的対称性びりびり (label-seal-style DM, her handwritten
     signature pressed in holographic foil, one by one), the
     foil-stamped DMs of 乱痴気外来爆破ツアー (2021) and Nudge Nudge
     (2023, receipt-style), and the pressure-sealed postcard statement
     of インターネット葬 (2020, distributed by donation). Note: the
     first statement photo of インターネット葬 actually shows the
     venue's comment notebook (感想ノート) in a utility-bill
     ("スマ電") notice design — it is NOT a work, and its dialog
     note says so (artist correction, 2026-12-03) */
  var EX_VISUAL_NOTES=window.__D.EX_VISUAL_NOTES;
  /* per-exhibition statement texts (exhibitions.json `statement`, via
     loader's st field): shown in the flyer/detail dialog under a
     「ステートメント」 heading when the exhibition has one */
  var EX_STATEMENTS={};
  EXHIBITIONS_ALL.forEach(function(x){ if(x.st) EX_STATEMENTS[x.t]=x.st; });
  /* per-exhibition display notes (exhibitions.json `note` + `display_note: true`,
     via loader's dn field): a short factual note shown in the flyer/detail
     dialog. Only entries flagged display_note surface their note; the other
     entries' notes are internal records and stay off the page. */
  var EX_NOTES={};
  EXHIBITIONS_ALL.forEach(function(x){ if(x.dn) EX_NOTES[x.t]=x.dn; });
  /* per-exhibition detail URL (exhibitions.json `url`, via loader's u
     field): shown as a 「詳細 ↗」 link in the flyer/detail dialog and
     in the list rows, only for entries that carry one. */
  var EX_URLS={};
  EXHIBITIONS_ALL.forEach(function(x){ if(x.u) EX_URLS[x.t]=x.u; });
  /* GRAPHIC (GD-01) design-only image subsets + their dialog notes
     (built in loader.js from exhibition-visuals.json graphic_images):
     venue scenes / work photos stay in the exhibition history only */
  var GD_VISUALS=window.__D.GD_VISUALS||{};
  var GD_VISUAL_NOTES=window.__D.GD_VISUAL_NOTES||{};
  function exImgs(title){ return EX_VISUALS[title]||[]; }
  function exMain(title){ var a=EX_VISUALS[title]; return a&&a.length?a[0]:null; }
  function gdImgs(title){ var a=GD_VISUALS[title]; return (a&&a.length)?a:exImgs(title); }
  var flyerDlg=document.getElementById("flyerDlg");
  function openFlyer(title, sub, imgs, start, kindLabel, notesMap, galHead){
    if(typeof imgs==="string") imgs=[imgs];
    if(!imgs || !imgs.length) return;
    var effNotes=notesMap||EX_VISUAL_NOTES[title]||{};
    var imgEl=document.getElementById("flyerDlgImg");
    var kindEl=document.getElementById("flyerDlgKind");
    var thumbsEl=document.getElementById("flyerThumbs");
    function show(i){
      var isPhoto=!!EX_VISUAL_PHOTOS[title];
      var kvCount=EX_VISUAL_KV_COUNT[title]||0;
      var isKv=isPhoto && i<kvCount;
      var fb=EX_VISUAL_FALLBACK[imgs[i]];
      clearTimeout(show._t);
      imgEl.onerror=fb?function(){ imgEl.onerror=null; imgEl.src=fb; }:null;
      imgEl.onload=function(){ clearTimeout(show._t); };
      imgEl.src=imgs[i];
      if(fb){
        show._t=setTimeout(function(){
          if(!imgEl.complete || !imgEl.naturalWidth){ imgEl.onerror=null; imgEl.src=fb; }
        },6000);
      }
      imgEl.alt=((kindLabel||EX_VISUAL_KIND[title])?"「"+DTitle(title)+"」":T("ex_solo_prefix")+"「"+DTitle(title)+"」")+((isPhoto&&!isKv)?T("alt_photo"):(isKv?T("alt_kv"):T("alt_visual")))+(i+1)+" / "+imgs.length;
      kindEl.textContent=(kindLabel||EX_VISUAL_KIND[title]||"SOLO EXHIBITION")+" — "+(isKv
        ? "KEY VISUAL "+(i+1)+" / "+imgs.length+(i===0?T("kv_aria"):T("still_aria"))
        : (isPhoto
        ? "PHOTO "+(i+1)+" / "+imgs.length+T("photo_aria_suffix")
        : (imgs.length>1
        ? "IMAGE "+(i+1)+" / "+imgs.length
        : (kindLabel ? "COVER IMAGE" : "FLYER / KEY VISUAL"))));
      var noteEl=document.getElementById("flyerDlgNote");
      var note=effNotes?effNotes[i]:null;
      if(noteEl){ noteEl.textContent=note||""; noteEl.style.display=note?"":"none"; }
      thumbsEl.querySelectorAll(".dt-thumb").forEach(function(b,j){ b.classList.toggle("on", j===i); });
      var galGridSync=document.getElementById("flyerGalleryGrid");
      if(galGridSync) galGridSync.querySelectorAll(".fg-item").forEach(function(b){ b.classList.toggle("on", Number(b.dataset.idx)===i); });
    }
    thumbsEl.innerHTML="";
    if(imgs.length>1){
      imgs.forEach(function(u,i){
        var b=document.createElement("button");
        b.type="button"; b.className="dt-thumb";
        b.setAttribute("aria-label",Tf("thumb_aria", {i: i+1}));
        b.innerHTML='<img src="'+u+'" alt="" loading="lazy">';
        armVisualFallback(b.querySelector("img"));
        b.addEventListener("click",function(){ show(i); });
        thumbsEl.appendChild(b);
      });
      thumbsEl.style.display="";
    }else{
      thumbsEl.style.display="none";
    }
    /* venue & details gallery: every visual after the key visual(s) —
       venue / installation scenes, real DM objects, the statement,
       the menu, back sides — as a captioned grid under the main viewer.
       For 東京巡回展 the gallery starts after its 2 key-visual frames
       (GIF + still), so only the venue photos are listed. */
    var galSec=document.getElementById("flyerGallery");
    var galGrid=document.getElementById("flyerGalleryGrid");
    var fgTitleEl=flyerDlg.querySelector("#flyerGallery .fg-title");
    if(fgTitleEl) fgTitleEl.innerHTML = galHead || ('<span class="mono">'+esc(LANG === "en" ? "GALLERY" : T("dlg_gallery_head"))+'</span>VENUE &amp; DETAILS');
    var gStart=EX_VISUAL_KV_COUNT[title]||1;
    if(galGrid) galGrid.innerHTML="";
    if(galSec && galGrid && imgs.length>gStart){
      for(var gi=gStart; gi<imgs.length; gi++){
        (function(idx){
          var note=effNotes[idx];
          var b=document.createElement("button");
          b.type="button"; b.className="fg-item"; b.dataset.idx=idx;
          b.setAttribute("aria-label",Tf("gallery_aria", {i: idx+1, n: imgs.length}));
          b.innerHTML='<img src="'+imgs[idx]+'" alt="" loading="lazy">'+(note?'<span class="fg-cap">'+esc(note)+'</span>':'');
          armVisualFallback(b.querySelector("img"));
          b.addEventListener("click",function(){
            show(idx);
            var phEl=flyerDlg.querySelector(".flyer-ph");
            if(phEl) phEl.scrollIntoView({block:"nearest"});
          });
          galGrid.appendChild(b);
        })(gi);
      }
      galSec.style.display="";
    }else if(galSec){ galSec.style.display="none"; }
    document.getElementById("flyerDlgTitle").textContent=DTitle(title);
    document.getElementById("flyerDlgSub").textContent=sub;
    /* statement section: full text, only when this exhibition has one */
    var stmtSec=document.getElementById("flyerStmt");
    var stmtBody=document.getElementById("flyerStmtBody");
    if(stmtSec&&stmtBody){
      var stmt=EX_STATEMENTS[title];
      if(stmt){
        stmtBody.innerHTML=stmt.split(/\n\n+/).map(function(p){ return "<p>"+esc(p)+"</p>"; }).join("");
        stmtSec.style.display="";
      }else{
        stmtBody.innerHTML="";
        stmtSec.style.display="none";
      }
    }
    /* display note: short factual note, only for exhibitions flagged
       display_note in exhibitions.json (EX_NOTES) */
    var exNoteEl=document.getElementById("flyerExNote");
    if(exNoteEl){
      var exNote=EX_NOTES[title];
      if(exNote){
        exNoteEl.textContent=exNote;
        exNoteEl.style.display="";
      }else{
        exNoteEl.textContent="";
        exNoteEl.style.display="none";
      }
    }
    /* detail link: only for exhibitions carrying a `url` in
       exhibitions.json (EX_URLS) */
    var exLinkEl=document.getElementById("flyerExLink");
    if(exLinkEl){
      var exLink=EX_URLS[title];
      if(exLink){
        var exLinkA=exLinkEl.querySelector("a");
        exLinkA.href=exLink;
        exLinkA.textContent=T("ex_detail_link");
        exLinkEl.style.display="";
      }else{
        exLinkEl.style.display="none";
      }
    }
    show(start||0);
    if(flyerDlg.showModal) flyerDlg.showModal();
  }
  document.getElementById("flyerDlgClose").addEventListener("click",function(){ flyerDlg.close(); });
  flyerDlg.addEventListener("click",function(e){ if(e.target===flyerDlg) flyerDlg.close(); });
  /* CLIENT WORK: every photo in the job cards opens the same enlarge
     dialog (flyerDlg / openFlyer), grouped per card in DOM order.
     notesMap is {} so no per-photo captions appear.
     (22 job entries as of 2026-12-05, incl. the kabuto 'Sorabikari',
     the Suika Namiichi acrylic poems, the kuua clear-pink ihai, and
     the poolside sanatorium neon sign.) */
  (function(){
    var jobsView=document.getElementById("view-jobs");
    if(!jobsView) return;
    jobsView.querySelectorAll("article.job, article.job-card").forEach(function(card){
      var imgs=Array.prototype.slice.call(card.querySelectorAll(".job-ph > img, .job-ph-row img, img.job-card-ph, .consign figure img"));
      if(!imgs.length) return;
      var h3=card.querySelector("h3");
      var title=h3?h3.textContent.trim():"CLIENT WORK";
      var topSpans=card.querySelectorAll(".job-top span");
      var yrEl=card.querySelector(".yr"), roleEl=card.querySelector(".role");
      var sub="";
      if(topSpans.length>=2) sub=topSpans[0].textContent.trim()+"／"+topSpans[1].textContent.trim();
      else if(yrEl) sub=yrEl.textContent.trim()+(roleEl?"／"+roleEl.textContent.trim():"");
      var srcs=imgs.map(function(im){ return im.getAttribute("src"); });
      imgs.forEach(function(im,i){
        im.classList.add("zoomable");
        im.setAttribute("role","button");
        im.setAttribute("tabindex","0");
        im.setAttribute("aria-label", srcs.length>1 ? Tf("job_photo_aria2", {title: title, i: i+1, n: srcs.length}) : Tf("job_photo_aria1", {title: title}));
        function open(){ openFlyer(title, sub, srcs, i, "CLIENT WORK", {}, '<span class="mono">'+esc(LANG === "en" ? "GALLERY" : T("dlg_photos_head"))+'</span>PHOTOS'); }
        im.addEventListener("click",open);
        im.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); open(); } });
      });
    });
  })();
  /* CLIENT WORK: category filter chips above the jobs list. The static
     job articles / cards carry data-category attributes; categories are
     by deliverable (店舗備品のデザイン・製作 / グッズの企画・監修・制作協力 /
     プロダクトデザイン・製作 / 一点物のオーダーメイド製作 / 美術協力 / 編集・装丁監修),
     aligned with the work-request form classification. The GRAPHIC guidance card and the
     WRITINGS (寄稿) section below carry no data-category and are never
     filtered. No per-category counts (totals-only display rule). */
  var jobFEl=document.getElementById("jobFilters");
  function jobCatLabel(cat){
    var k="jobcat_"+cat, v=T(k);
    return v===k?cat:v;
  }
  if(jobFEl){
    ["all","店舗備品のデザイン・製作","グッズの企画・監修・制作協力","プロダクトデザイン・製作","一点物のオーダーメイド製作","美術協力","編集・装丁監修"].forEach(function(cat,i){
      var b=document.createElement("button");
      b.type="button";
      b.textContent=cat==="all"?T("all_label"):jobCatLabel(cat);
      b.dataset.cat=cat;
      b.setAttribute("aria-pressed", i===0?"true":"false");
      b.addEventListener("click",function(){
        jobFEl.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed","false");});
        b.setAttribute("aria-pressed","true");
        document.querySelectorAll("#view-jobs [data-category]").forEach(function(el){
          el.style.display=(cat==="all"||el.getAttribute("data-category")===cat)?"":"none";
        });
      });
      jobFEl.appendChild(b);
    });
  }
  /* NOW section: 年末展2026 logo (user-supplied 2026-12-14) for the current show.
     Sub lines are composed from the exhibition data so they localize. */
  function exSub(x){ return x ? x.dt+"／"+(x.v||"")+(x.ci?"（"+x.ci+"）":"") : ""; }
  var curEx=null;
  EXHIBITIONS_ALL.forEach(function(x){
    if(x.t==="アトリエ三月年末展2026") curEx=x;
  });
  var nowSub=exSub(curEx) || "2026.12.11 — 12.27／アトリエ三月（大阪）";
  var nowFlyerBtn=document.getElementById("nowFlyerBtn");
  if(nowFlyerBtn) nowFlyerBtn.addEventListener("click",function(){ openFlyer("アトリエ三月年末展2026", nowSub, exImgs("アトリエ三月年末展2026"), 0); });
  function exThumb(title, sub){
    var b=document.createElement("button");
    b.type="button"; b.className="ex-thumb";
    b.setAttribute("aria-label",(EX_VISUAL_KIND[title]?"「"+DTitle(title)+"」":T("ex_solo_prefix")+"「"+DTitle(title)+"」")+(EX_VISUAL_KV_COUNT[title]?T("ex_thumb_kv"):(EX_VISUAL_PHOTOS[title]?T("ex_thumb_photo"):T("ex_thumb_flyer"))));
    b.innerHTML='<img src="'+exMain(title)+'" alt="" loading="lazy">';
    armVisualFallback(b.querySelector("img"));
    b.addEventListener("click",function(){ openFlyer(title, sub, exImgs(title), 0); });
    return b;
  }

  /* exhibitions: home excerpt (recent 5) + full list page */
  function exRow(x){
    var li=document.createElement("li");
    if(x.now) li.className="now-row";
    var hasFlyer=!!EX_VISUALS[x.tt];
    var place = x.vn ? '― '+esc(x.vn)+(x.city?'（'+x.city+'）':'') : (x.city?'― '+esc(x.city):'');
    li.innerHTML='<span class="yr">'+x.yr+'</span><span class="dt">'+x.dt+'</span>'
      +'<span class="tt'+(hasFlyer?" tt-flex":"")+'">'
      +(hasFlyer?'<span class="ex-thumb-slot"></span>':"")
      +'<span>'+esc(x.ttd || x.tt)+(place?' <span class="vn">'+place+'</span>':'')+(x.u?' <a class="ex-link" href="'+x.u+'" target="_blank" rel="noopener">'+esc(T("ex_detail_link"))+'</a>':'')+'</span></span>'
      +'<span class="tp">'+x.tp+'</span>';
    if(hasFlyer) li.querySelector(".ex-thumb-slot").replaceWith(exThumb(x.tt, x.dt+"／"+(x.vn||"")+(x.city?"（"+x.city+"）":"")));
    return li;
  }
  /* home excerpt: the TRUE 5 most recent records, derived from the full
     archive (EXHIBITIONS_ALL) sorted by start date (sk), newest first —
     2026-12-19 MEET CULTURE in OSAKA 2026 → 2026-12-11
     アトリエ三月年末展2026 (開催中) → 2026-11-26 kiyunamura_anmn_2026.zip →
     2026-11-07 インターネットやめろ → 2026-10-02 Tokyo Contemporary / tagboat */
  var el=document.getElementById("exList");
  EXHIBITIONS_ALL.slice().sort(function(a,b){ return a.sk<b.sk?1:(a.sk>b.sk?-1:0); }).slice(0,5).forEach(function(x){
    el.appendChild(exRow({yr:String(x.y), dt:x.dt, tt:x.t, ttd:DT(x), vn:x.v, city:x.ci, u:x.u, tp:x.cur?T("tag_now"):typeLabel(x.ty), now:!!x.cur}));
  });

  /* exhibitions page: full archive (141 records), grouped by year, newest first */
  var exCat="all", exQuery="";
  var exYearsEl=document.getElementById("exYears");
  var exCountEl=document.getElementById("exCount");
  var exEmptyEl=document.getElementById("exEmpty");
  var exSorted=EXHIBITIONS_ALL.slice().sort(function(a,b){
    if(b.y!==a.y) return b.y-a.y;
    return a.sk<b.sk?1:(a.sk>b.sk?-1:0);
  });
  function exFullRow(x){
    var li=document.createElement("li");
    if(x.cur) li.className="now-row";
    var place = x.v ? esc(x.v)+(x.ci?"（"+esc(x.ci)+"）":"") : (x.ci?esc(x.ci):"");
    var hasFlyer=!!EX_VISUALS[x.t];
    li.innerHTML='<span class="dt">'+esc(x.dt)+'</span>'
      +'<span class="tt'+(hasFlyer?" tt-flex":"")+'">'
      +(hasFlyer?'<span class="ex-thumb-slot"></span>':"")
      +'<span>'+esc(DT(x))+(place?' <span class="vn">― '+place+'</span>':'')+(x.u?' <a class="ex-link" href="'+x.u+'" target="_blank" rel="noopener">'+esc(T("ex_detail_link"))+'</a>':'')+'</span></span>'
      +(x.cur?'<span class="tp">'+esc(T("tag_now"))+'</span>':'<span class="tp'+(x.c==="talk"||x.c==="ws"?" talk":"")+'">'+esc(typeLabel(x.ty))+'</span>')
      +(x.n?'<span class="ex-note">'+esc(x.n)+'</span>':'');
    if(hasFlyer) li.querySelector(".ex-thumb-slot").replaceWith(exThumb(x.t, x.dt+"／"+(x.v||"")+(x.ci?"（"+x.ci+"）":"")));
    return li;
  }
  function renderExFull(){
    var list=exSorted.filter(function(x){
      var okC = exCat==="all"||x.c===exCat;
      var okQ = !exQuery || (x.t+" "+DT(x)+" "+x.v+" "+(x.vj||"")+" "+x.ci+" "+(x.cij||"")+" "+x.ty+" "+x.y+" "+(x.n||"")).toLowerCase().indexOf(exQuery)>=0;
      return okC&&okQ;
    });
    exYearsEl.innerHTML="";
    var years=[], byYear={};
    list.forEach(function(x){ if(!byYear[x.y]){byYear[x.y]=[];years.push(x.y);} byYear[x.y].push(x); });
    years.forEach(function(y){
      var head=document.createElement("div");
      head.className="ex-year-head"; head.id="exy-"+y;
      head.innerHTML='<span class="y">'+y+'</span><span class="ln"></span><span class="c">'+byYear[y].length+' RECORDS</span>';
      exYearsEl.appendChild(head);
      var ul=document.createElement("ul");
      ul.className="ex-list full";
      byYear[y].forEach(function(x){ ul.appendChild(exFullRow(x)); });
      exYearsEl.appendChild(ul);
    });
    exCountEl.textContent=Tf("count_items_of", {n: list.length, m: EXHIBITIONS_ALL.length});
    exEmptyEl.style.display=list.length?"none":"block";
  }
  document.querySelectorAll("#exFilters button").forEach(function(b){
    b.addEventListener("click",function(){
      document.querySelectorAll("#exFilters button").forEach(function(x){x.setAttribute("aria-pressed","false");});
      b.setAttribute("aria-pressed","true");
      exCat=b.dataset.excat; renderExFull();
    });
  });
  document.getElementById("exSearch").addEventListener("input",function(e){
    exQuery=e.target.value.trim().toLowerCase(); renderExFull();
  });
  var jumpEl=document.getElementById("exYrJump");
  [2027,2026,2025,2024,2023,2022,2021,2020,2019,2018,2017,2016,2015].forEach(function(y){
    var b=document.createElement("button");
    b.type="button"; b.textContent=y;
    b.setAttribute("aria-label", Tf("jump_ex", {y: y}));
    b.addEventListener("click",function(){
      var t=document.getElementById("exy-"+y);
      if(t) t.scrollIntoView();
    });
    jumpEl.appendChild(b);
  });
  renderExFull();

  /* media page: full coverage list (89 records — media.json (91 records)
     minus the 2 omit:true records: ガジェット通信 2021-07-14, which was not
     her own coverage, and the となりのカインズさん author page, dropped
     2026-12-04 at her word), grouped by year, newest first. Types are MECE
     by medium — Web / YouTube / テレビ / ラジオ / ポッドキャスト / 新聞 / 雑誌 /
     書籍 / その他 (reclassified 2026-12-04, with 新聞 split out from Web
     later the same day; the interview/article nature of an item is
     carried in its title/topic instead). The OIL by 美術手帖 artist-profile
     entry (undated) is typed その他 and lists as a normal entry in the
     「日付なし」 group (the old profile:true end-group was removed
     2026-12-04). */
  var mdType="all", mdGenre="all", mdQuery="";
  var mdGFEl=document.getElementById("mdGenreFilters");
  ["all","作家紹介・出演","作品紹介","展示紹介","その他"].forEach(function(g,i){
    var n=g==="all"?MEDIA.length:MEDIA.filter(function(x){return x.cat===g;}).length;
    var b=document.createElement("button");
    b.type="button"; b.textContent=(g==="all"?T("all_label"):T("genre_"+g))+" ("+n+")"; b.dataset.genre=g;
    b.setAttribute("aria-pressed", i===0?"true":"false");
    b.addEventListener("click",function(){
      mdGFEl.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed","false");});
      b.setAttribute("aria-pressed","true");
      mdGenre=g; renderMedia();
    });
    mdGFEl.appendChild(b);
  });
  var mdYearsEl=document.getElementById("mdYears");
  var mdCountEl=document.getElementById("mdCount");
  var mdEmptyEl=document.getElementById("mdEmpty");
  var mdFEl=document.getElementById("mdFilters");
  ["all","Web","YouTube","テレビ","ラジオ／ポッドキャスト","新聞","雑誌","書籍","その他"].forEach(function(ty,i){
    var b=document.createElement("button");
    b.type="button"; b.textContent=ty==="all"?T("all_label"):mdTypeLabel(ty); b.dataset.ty=ty;
    b.setAttribute("aria-pressed", i===0?"true":"false");
    b.addEventListener("click",function(){
      mdFEl.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed","false");});
      b.setAttribute("aria-pressed","true");
      mdType=ty; renderMedia();
    });
    mdFEl.appendChild(b);
  });
  var mdSorted=MEDIA.slice().sort(function(a,b){
    var da=a.d||"", db=b.d||"";
    if(da!==db) return da<db?1:-1;
    return 0;
  });
  function mdIsProfile(x){ return !!x.pf; }
  function mdRow(x){
    var li=document.createElement("li");
    var isProfile = mdIsProfile(x);
    var title = x.t || x.tp || T("media_untitled");
    var dateDisp = x.d? x.d.replace(/-/g,".") : "";
    var main = '<span class="outlet">'+esc(x.o)+(x.pr?' <span class="pr-label">'+esc(T("press_release_label"))+'</span>':'')+'</span>';
    if(x.ls && x.ls.length){
      main += '<span class="tt">'+esc(title)+'</span> '+x.ls.map(function(l){return '<a class="tt" href="'+l.url+'" target="_blank" rel="noopener">'+esc(l.label)+' ↗</a>';}).join('／');
    }else if(x.u){
      main += '<a class="tt" href="'+x.u+'" target="_blank" rel="noopener">'+esc(title)+' ↗</a>';
    }else{
      main += '<span class="tt">'+esc(title)+'</span>';
    }
    if(x.t && x.tp) main += '<span class="topic"> ― '+esc(x.tp)+'</span>';
    if(x.th){
      li.className="has-thumb"+(isProfile?" is-profile":"");
      var thumb = '<span class="md-thumb zoomable" role="button" tabindex="0" aria-label="'+esc(Tf("media_thumb_aria", {o: x.o}))+'"><img src="'+x.th+'" alt="'+esc(Tf("media_thumb_alt", {o: x.o}))+'" loading="lazy"></span>';
      if(isProfile){
        li.innerHTML=thumb+'<span class="md-main">'+main+'</span><span class="tp">'+esc(mdTypeLabel(x.ty))+'</span>';
      }else{
        li.innerHTML=thumb+'<span class="md-main"><span class="dt-in">'+dateDisp+'</span>'+main+'</span><span class="tp">'+esc(mdTypeLabel(x.ty))+'</span>';
      }
      /* click / Enter / Space opens the shared enlarge dialog (notesMap={} → no captions) */
      var mdThumbEl=li.querySelector(".md-thumb");
      var mdSub=(dateDisp?dateDisp+"／":"")+(x.o||"")+"／"+(x.ty||"");
      var mdImgs=(x.imgs&&x.imgs.length)? x.imgs : [x.th];
      function openMd(){ openFlyer(title, mdSub, mdImgs, 0, "MEDIA", {}); }
      mdThumbEl.addEventListener("click",openMd);
      mdThumbEl.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openMd(); } });
    }else if(isProfile){
      li.className="is-profile";
      li.innerHTML='<span>'+main+'</span><span class="tp">'+esc(mdTypeLabel(x.ty))+'</span>';
    }else{
      li.innerHTML='<span class="dt">'+dateDisp+'</span><span>'+main+'</span><span class="tp">'+esc(mdTypeLabel(x.ty))+'</span>';
    }
    return li;
  }
  function renderMedia(){
    var list=mdSorted.filter(function(x){
      var okT = mdType==="all"||x.ty===mdType;
      var okG = mdGenre==="all"||x.cat===mdGenre;
      var okQ = !mdQuery || ((x.o||"")+" "+(x.t||"")+" "+(x.tp||"")+" "+x.ty).toLowerCase().indexOf(mdQuery)>=0;
      return okT&&okG&&okQ;
    });
    mdYearsEl.innerHTML="";
    var dated=list.filter(function(x){ return !mdIsProfile(x); });
    var profiles=list.filter(function(x){ return mdIsProfile(x); });
    var years=[], byYear={};
    dated.forEach(function(x){
      var y = x.d? x.d.slice(0,4) : T("no_date");
      if(!byYear[y]){byYear[y]=[];years.push(y);} byYear[y].push(x);
    });
    years.forEach(function(y){
      var head=document.createElement("div");
      head.className="ex-year-head"; head.id="mdy-"+y;
      head.innerHTML='<span class="y">'+y+'</span><span class="ln"></span><span class="c">'+byYear[y].length+' RECORDS</span>';
      mdYearsEl.appendChild(head);
      var ul=document.createElement("ul");
      ul.className="md-list";
      byYear[y].forEach(function(x){ ul.appendChild(mdRow(x)); });
      mdYearsEl.appendChild(ul);
    });
    if(profiles.length){
      var pHead=document.createElement("div");
      pHead.className="ex-year-head md-profile-head"; pHead.id="mdy-profile";
      pHead.innerHTML='<span class="y">'+esc(T("media_profile_head"))+'</span><span class="en">PROFILE / AUTHOR</span><span class="ln"></span><span class="c">'+profiles.length+' RECORDS</span>';
      mdYearsEl.appendChild(pHead);
      var pUl=document.createElement("ul");
      pUl.className="md-list md-profile-list";
      profiles.forEach(function(x){ pUl.appendChild(mdRow(x)); });
      mdYearsEl.appendChild(pUl);
    }
    mdCountEl.textContent=Tf("count_items_of", {n: list.length, m: MEDIA.length});
    mdEmptyEl.style.display=list.length?"none":"block";
  }
  document.getElementById("mdSearch").addEventListener("input",function(e){
    mdQuery=e.target.value.trim().toLowerCase(); renderMedia();
  });
  var mdJumpEl=document.getElementById("mdYrJump");
  ["2026","2025","2024","2023","2022","2021","2020","2019","2018"].forEach(function(y){
    var b=document.createElement("button");
    b.type="button"; b.textContent=y;
    b.setAttribute("aria-label", Tf("jump_md", {y: y}));
    b.addEventListener("click",function(){
      var t=document.getElementById("mdy-"+y);
      if(t) t.scrollIntoView();
    });
    mdJumpEl.appendChild(b);
  });
  renderMedia();

  /* work page: circle crash magazine covers, newest first (2026 Vol.15 → 2018) */
  var CC_COVERS=window.__D.CC_COVERS;
  /* the covers render on the standalone GRAPHIC page only
     (ccCoversGraphic); CLIENT WORK no longer lists them */
  [document.getElementById("ccCoversGraphic")].forEach(function(ccEl){
    if(!ccEl) return;
    CC_COVERS.forEach(function(c){
      var f=document.createElement("figure");
      f.className="cover"+(c.wide?" wide":"");
      var altTxt=T("cover_title_prefix")+" "+c.y+(LANG === "ja" ? "年 " : " ")+(c.issue||"")+(LANG === "ja" ? "の表紙" : "")+(c.wide?T("cover_spread"):"");
      f.innerHTML=(c.img
        ? '<button type="button" class="stage cover-open" aria-label="'+esc(altTxt)+'"><img src="'+c.img+'" alt="'+esc(altTxt)+'" loading="lazy"></button>'
        : '<div class="stage"><span class="nophoto">'+c.y+'<br><small>'+esc(T("cover_none"))+'</small></span></div>')
        +'<figcaption><b>'+c.y+'</b>'+(c.issue?' '+esc(c.issue):'')+(c.note?'<span>'+esc(c.note)+'</span>':'')+(c.img?'<span class="chint">'+esc(T("click_enlarge"))+'</span>':'')+'</figcaption>';
      if(c.img){
        /* same enlarge dialog as the GD-01 flyers (openFlyer / flyerDlg);
           the cover's short note is registered so the dialog shows it */
        var dlgTitle=T("cover_title_prefix")+" "+(c.issue||"");
        if(c.note) EX_VISUAL_NOTES[dlgTitle]={"0":c.note};
        f.querySelector(".cover-open").addEventListener("click",function(){
          openFlyer(dlgTitle, Tf("cover_sub", {y: c.y}), [c.img], 0, "MAGAZINE COVER");
        });
      }
      ccEl.appendChild(f);
    });
  });

  /* graphic design (standalone GRAPHIC page): commissioned DM / flyer
     design, from data/design-work.json (2026-12-03). Images self-hosted
     under data/dw-* (crowdfunding goods under data/cf-goods-*).
     The Swimmy 2023 key visual is NOT listed: the artist's design
     credit for it is unconfirmed (design_credit_confirmed: false).
     Two entries are listed with the client's name withheld at the
     artist's request (client_display_hidden: true in the data): the
     2020 crowdfunding goods and the 2026 「平和憲法を守る0419」
     flyer — both carry no client line at all (the generic stand-ins
     市民グループの集会 / グループ展主催者 were also dropped at the
     artist's request, 2026-12-03). The flyer's design credit is
     confirmed by the artist (2026-12-03); only the name is withheld.
     (The 2018 「赤信号の真ん中で」 DM was removed from the
     commissions section (GD-05; GD-04 until 2026-12-05) at the
     artist's request, 2026-12-04; it remains in GD-01's group
     subsection, since she exhibited in it.) */
  var DESIGN_COMMISSIONS=window.__D.DESIGN_COMMISSIONS;
  var gdEl=document.getElementById("gdCommissions");
  if(gdEl){
    DESIGN_COMMISSIONS.forEach(function(c){
      var card=document.createElement("article");
      card.className="gd-card";
      var thumbs="";
      if(c.imgs.length>1){
        thumbs='<div class="gd-thumbs" role="group" aria-label="画像を拡大表示">'
          +c.imgs.map(function(u,i){ return '<button type="button" class="'+(i===0?"on":"")+'" data-i="'+i+'" aria-label="'+esc(Tf("job_photo_aria2", {title: c.t, i: i+1, n: c.imgs.length}))+'"><img src="'+u+'" alt="" loading="lazy"></button>'; }).join("")
          +'</div>';
      }
      var stageHtml = c.imgs.length
        ? '<div class="gd-stage'+(c.tall?' tall':'')+'"><img src="'+c.imgs[0]+'" alt="'+esc(c.alts[0])+'" loading="lazy"></div>'
        : '<div class="gd-stage"><span class="gd-nophoto">'+(c.y?c.y:"")+'<br><small>'+esc(T("no_photo"))+'</small></span></div>';
      card.innerHTML=stageHtml
        +thumbs
        +'<div class="gd-body"><span class="yr">'+(c.y?c.y:T("gd_year_unknown"))+'</span><h5>'+esc(c.t)+'</h5>'
        +(c.client?'<p class="client">'+esc(c.client)+'</p>':"")
        +'<p class="desc">'+esc(c.d)+'</p>'
        +(c.items?'<div class="items"><span class="items-h">'+esc(T("gd_items_head"))+'</span><ul>'+c.items.map(function(it){ return '<li>'+esc(it)+'</li>'; }).join("")+'</ul></div>':"")
        +(c.note?'<p class="note">'+esc(c.note)+'</p>':"")+'</div>';
      if(c.imgs.length){
        /* every image in the card (stage + thumbnails) opens the shared
           enlarge dialog (openFlyer / flyerDlg) with the entry's full
           image set, starting at the clicked image — the same pattern
           as Client Work and GD-02 (artist request, 2026-12-05: the
           GD-05 images were not clickable). notesMap is {} so no
           per-photo captions appear. */
        var gdSub=c.y? Tf("flyer_sub_nk", {y: c.y}) : "";
        var gdGalHead='<span class="mono">'+esc(LANG === "en" ? "GALLERY" : T("dlg_photos_head"))+'</span>PHOTOS';
        function openGd(i){ openFlyer(c.t, gdSub, c.imgs, i, "COMMISSIONED DESIGN", {}, gdGalHead); }
        var stageImg=card.querySelector(".gd-stage img");
        if(stageImg){
          stageImg.classList.add("zoomable");
          stageImg.setAttribute("role","button");
          stageImg.setAttribute("tabindex","0");
          stageImg.setAttribute("aria-label", c.imgs.length>1 ? Tf("job_photo_aria2", {title: c.t, i: 1, n: c.imgs.length}) : Tf("job_photo_aria1", {title: c.t}));
          stageImg.addEventListener("click",function(){ openGd(0); });
          stageImg.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openGd(0); } });
        }
        card.querySelectorAll(".gd-thumbs button").forEach(function(b){
          b.addEventListener("click",function(){ openGd(Number(b.getAttribute("data-i"))); });
        });
      }
      gdEl.appendChild(card);
    });
  }

  /* graphic design: own exhibition flyers — all self-designed; images are
     the existing exhibition visuals (EX_VISUALS), newest first. Titles
     with a graphic_images subset in exhibition-visuals.json show design
     images only here; venue scenes / work photos are exhibition-history
     material and stay in the EX_VISUALS gallery (artist, 2026-12-03).
     「ローカルディスク(D:)」(2025) is NOT listed: its DM was not designed
     by the artist (design_credit: not_by_artist in design-work.json,
     confirmed by the artist 2026-12-03). Its visuals stay in EX_VISUALS
     for the exhibition history only. GD-01 is split into subsections
     (artist, 2026-12-03): solo shows go to #gdOwnFlyersSolo, group /
     two-person shows (section: "group" in design-work.json) go to
     #gdOwnFlyersGroup. Her own business cards (section: "meishi",
     added 2026-12-05) were first placed between the two subsections,
     then moved the same day into their own section GD-02
     (#gdBusinessCards) directly after GD-01. */
  var OWN_FLYERS=window.__D.OWN_FLYERS;
  var ownSoloEl=document.getElementById("gdOwnFlyersSolo");
  var ownGroupEl=document.getElementById("gdOwnFlyersGroup");
  var ownCardsEl=document.getElementById("gdBusinessCards");
  if(ownSoloEl&&ownGroupEl){
    OWN_FLYERS.forEach(function(o){
      if(o.sec==="meishi"){
        /* her own business cards (section: "meishi" in design-work.json,
           added 2026-12-05 at the artist's request; first placed between
           the solo and group DM subsections, then moved the same day
           into their own section GD-02, rendered into #gdBusinessCards):
           the images live on the entries themselves, not in the
           exhibition visuals. One entry per design, titled by year
           ("2019年制作" / "2020年制作" — split 2026-12-05 after the
           artist pointed out they are different cards), plus the
           current card ("現行", no year — its photo has no EXIF date);
           no separate year line is rendered (the title already carries
           the year; artist decision 2026-12-05), just one plain
           material line (material fields, artist-confirmed 2026-12-05),
           and the notes map is {} so no captions appear. The same
           localized material is also passed as the dialog sub line so
           it shows in the enlarge dialog too (artist request
           2026-12-05). */
        if(!ownCardsEl || !o.imgs || !o.imgs.length) return;
        var mb=document.createElement("button");
        mb.type="button"; mb.className="gd-flyer";
        mb.setAttribute("aria-label", o.td || o.t);
        mb.innerHTML='<span class="stage"><img src="'+o.imgs[0]+'" alt="'+esc(o.td || o.t)+'" loading="lazy"></span>'
          +'<span class="cap"><span class="tt">'+esc(o.td || o.t)+'</span>'
          +(o.mt? '<span class="mat">'+esc(o.mt)+'</span>': "")+'</span>';
        mb.addEventListener("click",function(){ openFlyer(o.td || o.t, o.mt || "", o.imgs, 0, "BUSINESS CARDS", {}, '<span class="mono">'+esc(LANG === "en" ? "GALLERY" : T("dlg_photos_head"))+'</span>PHOTOS'); });
        ownCardsEl.appendChild(mb);
        return;
      }
      if(!exMain(o.t)) return;
      var b=document.createElement("button");
      b.type="button"; b.className="gd-flyer";
      var kindLbl=o.kind? o.kind: T("flyer_default_kind");
      b.setAttribute("aria-label",Tf("flyer_aria", {t: o.td || o.t, kind: kindLbl}));
      b.innerHTML='<span class="stage"><img src="'+exMain(o.t)+'" alt="'+esc(LANG === "ja" ? "「"+o.t+"」の"+kindLbl : (o.td || o.t)+" — "+kindLbl)+'" loading="lazy"></span>'
        +'<span class="cap"><b>'+o.y+'</b><span class="tt">'+esc(o.td || o.t)+'</span>'
        +(o.kind? '<span class="kind">'+esc(o.kind)+'</span>': "")+'</span>';
      b.addEventListener("click",function(){ openFlyer(o.t, o.cr? Tf("flyer_sub_credit", {y: o.y, credit: o.cr}) : (o.kind? Tf("flyer_sub", {y: o.y, kind: o.kind}) : Tf("flyer_sub_nk", {y: o.y})), gdImgs(o.t), 0, null, GD_VISUAL_NOTES[o.t]); });
      (o.sec==="group"? ownGroupEl: ownSoloEl).appendChild(b);
    });
  }
  /* graphic design: own workshop flyers — the HONJO FACTOR workshop
     series 「ここでなにつくる？」 flyers / announcement visuals, all
     self-designed (design-work.json: own_workshop_flyers). Images are
     the same files registered in EX_VISUALS for the exhibition
     history's WS records. The two tanka workshops' visuals are NOT
     self-designed, so they are not listed here. */
  var WS_FLYERS=window.__D.WS_FLYERS;
  var wsEl=document.getElementById("gdWsFlyers");
  if(wsEl){
    WS_FLYERS.forEach(function(o){
      if(!exMain(o.t)) return;
      var b=document.createElement("button");
      b.type="button"; b.className="gd-flyer";
      b.setAttribute("aria-label",Tf("flyer_aria", {t: o.td || o.t, kind: T("flyer_default_kind")}));
      b.innerHTML='<span class="stage"><img src="'+exMain(o.t)+'" alt="'+esc(LANG === "ja" ? "「"+o.t+"」のフライヤー" : (o.td || o.t)+" — "+T("flyer_default_kind"))+'" loading="lazy"></span>'
        +'<span class="cap"><b>'+o.y+'</b><span class="tt">'+esc(o.td || o.t)+'</span></span>';
      b.addEventListener("click",function(){ openFlyer(o.t, Tf("ws_sub", {y: o.y}), exImgs(o.t), 0); });
      wsEl.appendChild(b);
    });
  }
  /* exhibitions page: solo exhibition key visuals — flyer image (EX_VISUALS)
     where one is confirmed, title tile where not */
  var SOLO_VISUALS=window.__D.SOLO_VISUALS;
  var kvEl=document.getElementById("soloVisuals");
  SOLO_VISUALS.forEach(function(s,i){
    var imgs=exImgs(s.t);
    var img=imgs.length?imgs[0]:null;
    if(img){
      var d=document.createElement("button");
      d.type="button";
      d.className="kv photo";
      var isPhoto=!!EX_VISUAL_PHOTOS[s.t];
      var hasKv=!!EX_VISUAL_KV_COUNT[s.t];
      d.setAttribute("aria-label",T("ex_solo_prefix")+"「"+(s.td || s.t)+"」"+(hasKv?T("ex_thumb_kv"):(isPhoto?T("ex_thumb_photo"):T("ex_thumb_flyer"))));
      d.innerHTML='<img src="'+img+'" alt="'+esc(T("ex_solo_prefix"))+'「'+esc(s.td || s.t)+'」'+(hasKv?T("solo_alt_gif"):(isPhoto?T("solo_alt_photo"):T("solo_alt_flyer")))+'" loading="lazy"><span class="in"><span class="ky">SOLO / '+s.y+(s.tag?" — "+esc(s.tag === "開催中" ? T("tag_now") : T("tag_first_solo")):"")+'</span><h4>'+esc(s.td || s.t)+'</h4><span class="kvn">'+s.dt+'<br>'+esc(s.vn)+'</span><span class="flyer-hint">'+(hasKv?T("kv_hint_gif"):(isPhoto?T("kv_hint_photo"):"FLYER"))+' — '+(imgs.length>1?Tf("kv_hint_count", {n: imgs.length}):"")+esc(T("click_enlarge"))+'</span></span>';
      armVisualFallback(d.querySelector("img"));
      d.addEventListener("click",function(){ openFlyer(s.t, s.dt+"／"+s.vn, imgs, 0); });
      kvEl.appendChild(d);
    }else{
      var t=document.createElement("div");
      t.className="kv c"+(i%4);
      t.innerHTML='<span class="ky">SOLO / '+s.y+(s.tag?" — "+esc(s.tag === "開催中" ? T("tag_now") : T("tag_first_solo")):"")+'</span><h4>'+esc(s.td || s.t)+'</h4><span class="kvn">'+s.dt+'<br>'+esc(s.vn)+'</span>';
      kvEl.appendChild(t);
    }
  });

  /* work detail page (each work has its own URL: #/work/<id>) */
  function renderDetail(id){
    var idx=-1;
    WORKS_ALL.forEach(function(w,i){ if(w.id===String(id)) idx=i; });
    if(idx<0){ go("#/works"); return; }
    var w=WORKS_ALL[idx];
    var ph;
    if(w.im && w.im.length && !((w.src||[]).indexOf("youtube")>=0 && w.yt)){
      var thumbs = w.im.length>1
        ? '<div class="dt-thumbs">'+w.im.map(function(u,i){ return '<button type="button" class="dt-thumb'+(i===0?" on":"")+'" data-src="'+u+'" aria-label="'+esc(Tf("thumb_aria", {i: i+1}))+'"><img src="'+u+'" alt="" loading="lazy"></button>'; }).join("")+'</div>'
        : '';
      ph='<div><div class="dt-ph"><img id="dtMainImg" src="'+w.im[0]+'" alt="'+esc(Tf("work_photo_of", {t: DT(w)}))+'"></div>'+thumbs+'</div>';
    }else if((w.src||[]).indexOf("youtube")>=0){
      var ytId="";
      if(w.yt){ var ymm=w.yt.match(/(?:youtu\.be\/|[?&]v=)([A-Za-z0-9_-]{11})/); if(ymm) ytId=ymm[1]; }
      if(ytId){
        ph='<div><div class="dt-ph"><div class="dt-video"><iframe src="https://www.youtube-nocookie.com/embed/'+ytId+'" title="'+esc(w.ytt||DT(w))+'" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div></div><p class="mono" style="font-size:12px;color:var(--ink-dim);margin-top:10px">'+esc(Tf("video_note_embed", {ch: w.ych || ""}))+'</p></div>';
      }else{
        ph='<div class="dt-ph"><div class="txtph"><span class="mono" style="font-size:12px;color:var(--ink-dim)">'+esc(T("video_note_link"))+'</span><br><br><span style="font-family:var(--font-display);font-size:24px;line-height:1.55">'+esc(DT(w))+'</span><br><br><span class="mono" style="font-size:12px;color:var(--ink-dim)">'+esc(T("video_note_body"))+'</span></div></div>';
      }
    }else{
      ph='<div class="dt-ph"><div class="txtph"><span class="mono" style="font-size:12px;color:var(--ink-dim)">'+esc(T("prep_head"))+'</span><span class="nophoto-badge">'+esc(T("prep_badge"))+'</span><br><br><span style="font-family:var(--font-display);font-size:24px;line-height:1.55">'+esc(DT(w))+'</span><br><br><span class="mono" style="font-size:12px;color:var(--ink-dim)">'+esc(T("prep_body"))+'</span></div></div>';
    }
    var status = w.loan ? esc(T("status_loan_reserved")) : (w.pl ? esc(w.pl) : (w.so===1 ? '<span class="sold-tag">SOLD OUT</span>' : (w.so===0 ? esc(T("status_on_sale")) : "―")));
    var spec = '<tr><th>YEAR</th><td>'+yearLabel(w)+'</td></tr>'
      +(w.form?'<tr><th>FORM</th><td>'+esc(formLabel(w.form))+'</td></tr>':'')
      +(w.m?'<tr><th>MATERIAL</th><td>'+esc(w.m)+'</td></tr>':'')
      +(w.s?'<tr><th>SIZE</th><td>'+esc(w.s)+'</td></tr>':'')
      +(w.pl?'<tr><th>PRICE</th><td>'+esc(w.pl)+'</td></tr>':(w.p!=null?'<tr><th>PRICE</th><td>'+yen(w.p)+'</td></tr>':''))
      +(w.hs?'':'<tr><th>STATUS</th><td>'+status+'</td></tr>')
      +(w.col?'<tr><th>COLLAB</th><td>'+esc(T("collab"))+(w.colby?'（× '+esc(colbyLabel(w.colby))+'）':'')+'</td></tr>':'');
    var actions="";
    if(w.yt){
      actions+='<a class="btn primary" href="'+w.yt+'" target="_blank" rel="noopener">'+esc(T("btn_youtube"))+'</a>';
    }
    if(w.ln){
      w.ln.forEach(function(l,i){ var ext = l[1].charAt(0)!=="/"; actions+='<a class="btn'+((i===0 && l[2]!==0)?' primary':'')+'" href="'+l[1]+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+esc(l[0])+'</a>'; });
    }
    if(w.so===0){
      if(w.u && (w.src||[]).indexOf("base")>=0) actions+='<a class="btn primary" href="'+w.u+'" target="_blank" rel="noopener">'+esc(T("btn_base"))+'</a>';
      if(w.u && (w.src||[]).indexOf("sangatsu")>=0) actions+='<a class="btn primary" href="'+w.u+'" target="_blank" rel="noopener">'+esc(T("btn_sangatsu"))+'</a>';
      if(w.u && (w.src||[]).indexOf("artas")>=0) actions+='<a class="btn primary" href="'+w.u+'" target="_blank" rel="noopener">'+esc(T("btn_artas"))+'</a>';
      if(w.u && (w.src||[]).indexOf("suzuri")>=0) actions+='<a class="btn primary" href="'+w.u+'" target="_blank" rel="noopener">'+esc(T("btn_suzuri"))+'</a>';
      if(w.tb) actions+='<a class="btn" href="'+w.tb+'" target="_blank" rel="noopener">'+esc(T("btn_tagboat"))+'</a>';
      else if(w.u && (w.src||[]).indexOf("tagboat")>=0) actions+='<a class="btn primary" href="'+w.u+'" target="_blank" rel="noopener">'+esc(T("btn_tagboat"))+'</a>';
      if(w.cf) actions+='<a class="btn" href="'+w.cf+'" target="_blank" rel="noopener">'+esc(T("btn_campfire"))+'</a>';
    }
    if(w.tw){
      var tws = Array.isArray(w.tw) ? w.tw : [w.tw];
      tws.forEach(function(u,i){
        var label = tws.length>1 ? Tf("tweet_related_n", {n: i+1}) : T("tweet_original");
        actions+='<a class="btn" href="'+u+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
      });
    }
    if(w.ar && w.ar.length){
      w.ar.forEach(function(a,i){
        var label = w.ar.length>1 ? Tf("article_related_n", {n: i+1}) : T("article_related");
        actions+='<a class="btn" href="'+a.url+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
      });
    }
    var refs=[];
    if(w.u && w.so!==0 && !w.ln) refs.push('<a href="'+w.u+'" target="_blank" rel="noopener">'+esc((w.src||[])[0]==="campfire" ? T("ref_campfire") : (w.src||[])[0]==="x" ? T("ref_x") : Tf("ref_product", {src: srcLabel((w.src||[""])[0])}))+' ↗</a>');
    if(w.tb && w.so!==0) refs.push('<a href="'+w.tb+'" target="_blank" rel="noopener">'+esc(T("ref_tagboat"))+'</a>');
    if(w.cf && w.so!==0) refs.push('<a href="'+w.cf+'" target="_blank" rel="noopener">'+esc(T("ref_campfire_done"))+'</a>');
    if(w.yt && w.ytt) refs.push('<span>YouTube: '+esc(w.ytt)+'（'+esc(w.ych||"")+'）</span>');
    var refHtml = refs.length ? '<p class="dt-refs">'+refs.join("　／　")+'</p>' : '';
    var relHtml="";
    if(w.rel && w.rel.length){
      var relLinks=[];
      w.rel.forEach(function(rt){
        for(var i=0;i<WORKS_ALL.length;i++){ if(WORKS_ALL[i].t===rt){ relLinks.push('<a href="/work/'+WORKS_ALL[i].id+'">'+esc(DT(WORKS_ALL[i]))+' →</a>'); break; } }
      });
      if(relLinks.length) relHtml='<p class="dt-refs">'+esc(T("related_works"))+'： '+relLinks.join("　／　")+'</p>';
    }
    var descHtml = w.d ? '<p class="dt-desc">'+esc(w.d)+'</p>' : '<p class="dt-desc" style="color:var(--ink-dim)">'+esc(T("desc_none"))+'</p>';
    var varsHtml = "";
    if(w.vars && w.vars.length){
      varsHtml = '<section class="var-sec"><h3 class="var-title"><span class="mono">'+esc(Tf("var_title", {n: w.vars.length}))+'</span>VARIATIONS — ALL '+w.vars.length+'</h3>'
        +'<p class="var-note">'+esc(T("var_note"))+'</p>'
        +'<div class="var-grid">'+w.vars.map(function(v){
          return '<a class="var-item" href="'+v.u+'" target="_blank" rel="noopener"><span class="var-ph"><img src="'+v.im[0]+'" alt="'+esc(Tf("var_alt", {name: v.n}))+'" loading="lazy">'+(v.so===1?'<span class="sold">SOLD OUT</span>':'')+'</span><span class="var-name">'+esc(v.n)+'</span><span class="var-meta">'+yen(v.p)+(v.im.length>1?Tf("var_photos", {n: v.im.length}):'')+'</span></a>';
        }).join("")+'</div></section>';
    }
    document.getElementById("workDetail").innerHTML =
      '<div class="dt-grid">'+ph
      +'<div class="dt-body"><div class="yr">No.'+w.id+' / '+yearLabel(w)+'</div><h2>'+esc(DT(w))+'</h2>'
      +'<table class="spec">'+spec+'</table>'+descHtml
      +'<div class="dt-actions">'+actions+'<button type="button" class="btn" id="shareCopyBtn">'+esc(T("share_copy"))+'</button><a class="btn" href="#/works">'+esc(T("back_to_works"))+'</a></div>'+refHtml+relHtml+'</div></div>'+varsHtml;
    var shareBtn=document.getElementById("shareCopyBtn");
    if(shareBtn){
      shareBtn.addEventListener("click",function(){
        /* /work/<id> is a static page carrying this work's own OGP
           image; the hash URL (#/work/<id>) does not */
        var url="https://kiyunamura.com/work/"+w.id;
        function done(){ shareBtn.textContent=T("share_copied"); setTimeout(function(){ shareBtn.textContent=T("share_copy"); },2000); }
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(url).then(done,function(){ window.prompt(T("share_copy"),url); });
        }else{ window.prompt(T("share_copy"),url); }
      });
    }
    var mainImg=document.getElementById("dtMainImg");
    if(mainImg){
      document.querySelectorAll(".dt-thumb").forEach(function(b){
        b.addEventListener("click",function(){
          mainImg.src=b.dataset.src;
          document.querySelectorAll(".dt-thumb").forEach(function(x){x.classList.remove("on");});
          b.classList.add("on");
        });
      });
    }
    var prev=WORKS_ALL[idx-1], next=WORKS_ALL[idx+1];
    document.getElementById("workPager").innerHTML =
      (prev? '<a href="/work/'+prev.id+'"><span class="mono">← PREV</span>'+esc(DT(prev))+'</a>' : '<a class="off" aria-hidden="true"></a>')
      +(next? '<a class="nx" href="/work/'+next.id+'"><span class="mono">NEXT →</span>'+esc(DT(next))+'</a>' : '<a class="off" aria-hidden="true"></a>');
    document.title = DT(w)+T("work_title_suffix");
  }

  /* viral posts: 39 of the artist's own X posts from the X archive export
     (viral-tweets.json; rebuilt 2026-12-05) — a pickup centred on work posts
     (29 work posts + 10 text posts), merged in descending order of likes.
     Photos are the posts' attached images. Counts are the values recorded
     in the archive export.
     Fields: d date / t text / f likes / r reposts / u post URL / im photo /
     w related work title (exact match in WORKS_ALL) / c category. */
  var VIRAL = window.__D.VIRAL;
  (function(){
    var list=document.getElementById("viralList");
    if(!list) return;
    function fmt(n){ return Number(n).toLocaleString("ja-JP"); }
    function workId(title){
      for(var i=0;i<WORKS_ALL.length;i++){ if(WORKS_ALL[i].t===title) return WORKS_ALL[i].id; }
      return null;
    }
    VIRAL.forEach(function(p,i){
      var card=document.createElement("article");
      card.className="viral-card"+(p.im?"":" no-ph");
      var text=p.t.replace(/\s*https:\/\/t\.co\/\S+/g,"").trim();
      var ph=p.im?'<div class="v-ph"><img src="'+p.im+'" alt="'+esc(text.slice(0,40))+' の投稿写真" loading="lazy" decoding="async"></div>':"";
      var wid=p.w?workId(p.w):null;
      var links='<a class="btn" href="'+p.u+'" target="_blank" rel="noopener">'+esc(T("viral_on_x"))+'</a>'
        +(wid?'<a class="btn primary" href="/work/'+wid+'">'+esc(T("viral_related"))+esc(DTitle(p.w))+' →</a>':"");
      card.innerHTML=ph+'<div class="viral-body">'
        +'<div class="viral-top"><span>'+p.d+'</span><span class="viral-cat">'+esc(p.c === "作品" ? T("cat_work") : p.c === "テキスト" ? T("cat_text") : p.c)+'</span></div>'
        +'<p class="viral-text">'+esc(text)+'</p>'
        +'<div class="viral-stats"><span>'+esc(T("viral_likes"))+'<b>'+fmt(p.f)+'</b></span><span>'+esc(T("viral_reposts"))+'<b>'+fmt(p.r)+'</b></span></div>'
        +'<div class="viral-links">'+links+'</div></div>';
      list.appendChild(card);
    });
  })();

  /* router: hybrid structure — top stays one page, archives are separate pages */
  var VIEWS=["view-home","view-works","view-exhibitions","view-jobs","view-graphic","view-media","view-viral","view-work"];
  function showView(id){
    VIEWS.forEach(function(v){ document.getElementById(v).classList.toggle("active", v===id); });
    /* iOS Safari may never start loading loading="lazy" images that
       sat inside a display:none view (the artist reported photos not
       appearing on her phone, 2026-12-03). Once a view is active, its
       near-viewport lazy images are promoted to eager; images further
       down keep lazy loading, which works normally once the view is
       visible. Runs in rAF so route()'s scrollTo has settled. */
    var act=document.getElementById(id);
    if(act && window.requestAnimationFrame){
      requestAnimationFrame(function(){
        var lim=window.innerHeight*2.5;
        act.querySelectorAll('img[loading="lazy"]').forEach(function(im){
          var r=im.getBoundingClientRect();
          if(r.top<lim && r.bottom>-100) im.loading="eager";
        });
      });
    }
  }
  function route(h){
    if(typeof h!=="string") h=location.hash||"";
    if(h.indexOf("#/work/")===0){ showView("view-work"); renderDetail(h.slice(7)); window.scrollTo(0,0); return; }
    document.title=T("site_title");
    if(h==="#/works"){ showView("view-works"); window.scrollTo(0,0); return; }
    if(h==="#/exhibitions"){ showView("view-exhibitions"); window.scrollTo(0,0); return; }
    if(h==="#/client-work"){ showView("view-jobs"); window.scrollTo(0,0); return; }
    if(h==="#/graphic"){ showView("view-graphic"); window.scrollTo(0,0); return; }
    if(h==="#/media"){ showView("view-media"); window.scrollTo(0,0); return; }
    if(h==="#/viral"){ showView("view-viral"); window.scrollTo(0,0); return; }
    /* Dedicated work-request page (/contact-work, a static page with
       its own title/canonical; #contact-work is the in-app route to
       it): home view, CONTACT section, form in work mode. Plain
       #contact opens the same section in normal mode. setMode lives
       in the contact-form block below, which runs after this
       router's first pass, so on initial load that block applies
       the mode from the URL itself; here we only call it when it
       already exists (later navigations). */
    if(h==="#contact-work"||h==="#contact"){
      if(h==="#contact-work") document.title=T("contact_work_title");
      showView("view-home");
      if(window.__setContactMode) window.__setContactMode(h==="#contact-work");
      var tc=document.getElementById("contact");
      if(tc){ setTimeout(function(){ tc.scrollIntoView(); },30); return; }
    }
    /* in-page anchors whose target lives inside a view (e.g. the
       GRAPHIC section index chips, #gd-01…#gd-05): show that view and
       scroll to the target instead of falling back to the home view. */
    if(h && h!=="#top"){
      var t0=null; try{ t0=document.querySelector(h); }catch(e){}
      var vw0=(t0 && t0.closest) ? t0.closest(".view") : null;
      if(vw0){ showView(vw0.id); setTimeout(function(){ t0.scrollIntoView(); },30); return; }
    }
    showView("view-home");
    if(h && h!=="#top"){
      var t=null; try{ t=document.querySelector(h); }catch(e){}
      if(t){ setTimeout(function(){ t.scrollIntoView(); },30); return; }
    }
    window.scrollTo(0,0);
  }
  /* Work detail URLs: /work/<id> is a static page carrying that
     work's own title/OGP/body, and /contact-work is the static
     work-request page; both render this same app at that URL with
     no redirect. In-app routing still uses the hash forms
     (#/work/<id>, #contact-work), which keep working for old
     links. go() pushes the canonical path for those pages;
     arriving via a hash link rewrites that history entry in place
     (replaceState), so Back does not bounce through the hash form
     and closing the detail returns to the previous path. */
  function workIdOf(hash){
    var m=/^#\/work\/([0-9]+)$/.exec(hash||"");
    return m?m[1]:null;
  }
  function urlForHash(hash){
    var wid=workIdOf(hash);
    if(wid) return "/work/"+wid;
    if(hash==="#contact-work") return "/contact-work";
    var base=/^(\/work\/[0-9]+|\/contact-work\/?)$/.test(location.pathname)?"/":location.pathname;
    return base+hash;
  }
  function syncUrl(hash,replace){
    var url=urlForHash(hash);
    if(location.pathname+location.hash===url) return;
    try{ history[replace?"replaceState":"pushState"](null,"",url); }
    catch(e){ if(!replace){ try{ history.replaceState(null,"",url); }catch(e2){} } }
  }
  function routeFromLocation(replace){
    var m=/^\/work\/([0-9]+)\/?$/.exec(location.pathname);
    var hash=location.hash||"";
    if(!hash && m) hash="#/work/"+m[1];
    else if(!hash && /^\/contact-work\/?$/.test(location.pathname)) hash="#contact-work";
    route(hash);
    if(replace) syncUrl(hash,true);
  }
  /* Traversing history can fire both popstate and hashchange for the
     same move; route once, from popstate, and swallow the paired
     hashchange (cleared on the next tick so a later manual hash
     edit to the same value still routes). */
  var suppressHash=null;
  window.addEventListener("popstate",function(){
    suppressHash=location.hash||"";
    setTimeout(function(){ suppressHash=null; },0);
    routeFromLocation(false);
  });
  window.addEventListener("hashchange",function(){
    if(suppressHash!==null && (location.hash||"")===suppressHash) return;
    routeFromLocation(true);
  });
  routeFromLocation(true);

  /* Tab/page navigation must be fully self-contained: the view switch
     happens in memory, from the hash the user actually clicked, and
     never reads location.hash back. The previous version switched via
     route() re-reading location.hash after a pushState / location.hash
     attempt — in the desktop (embedded) shell both URL writes can be
     refused or cancelled by the host's navigation guard, so route()
     re-read the OLD hash and re-showed the current page: the tabs
     looked dead on PC while the same taps worked on a phone (whose
     webview lets the fragment change through). Now go() routes FIRST
     with the explicit target, and only afterwards tries to sync the
     URL (pushState, then replaceState) as a best-effort nicety for
     back/forward and deep links; if the host refuses, the page the
     user asked for is already on screen. The click handler runs in
     the capture phase so no inner handler can swallow the click
     before it reaches the router. */
  function go(hash){
    route(hash);
    syncUrl(hash,false);
  }
  document.addEventListener("click",function(e){
    var a=(e.target&&e.target.closest)?e.target.closest('a[href^="#"],a[href^="/work/"],a[href^="/contact-work"],a.brand[href="/"]'):null;
    if(!a) return;
    var href=a.getAttribute("href");
    if(!href||href==="#") return;
    /* Let the browser handle new-tab/window clicks and downloads;
       those load the static /work/<id> or /contact-work page. */
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0) return;
    if(a.target && a.target!=="_self") return;
    var wm=/^\/work\/([0-9]+)\/?$/.exec(href);
    if(wm) href="#/work/"+wm[1];
    else if(href==="/contact-work") href="#contact-work";
    e.preventDefault();
    if(href==="/"){
      /* Brand logo: href="/" so every page links to the top page for
         crawlers; in-app it just shows the home view at the top and
         normalizes the URL to / without a reload. */
      route("#top");
      if(location.pathname+location.hash!=="/"){
        try{ history.pushState(null,"","/"); }catch(err){}
      }
      return;
    }
    go(href);
  },true);

  /* mobile menu (hamburger) */
  var menuBtn=document.getElementById("menuBtn");
  var siteHead=document.getElementById("siteHead");
  function closeMenu(){
    siteHead.classList.remove("nav-open");
    menuBtn.setAttribute("aria-expanded","false");
    menuBtn.setAttribute("aria-label",T("menu_open"));
  }
  menuBtn.addEventListener("click",function(){
    var open=siteHead.classList.toggle("nav-open");
    menuBtn.setAttribute("aria-expanded",open?"true":"false");
    menuBtn.setAttribute("aria-label",open?T("menu_close"):T("menu_open"));
  });
  document.getElementById("mainNav").addEventListener("click",function(e){
    if(e.target.closest("a")) closeMenu();
  });
  window.addEventListener("resize",function(){
    if(window.innerWidth>700) closeMenu();
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape" && siteHead.classList.contains("nav-open")){ closeMenu(); menuBtn.focus(); }
  });

  /* clock (viewer local time) */
  var ck=document.getElementById("clock");
  function tick(){
    var d=new Date(), p=function(n){return String(n).padStart(2,"0");};
    ck.textContent=p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())+" JST";
  }
  tick(); setInterval(tick,1000);
})();

/* contact form: submit to /api/contact via fetch and swap to the
   completion message in-page (no page transition). If the access key
   is still the placeholder, or the request fails, an error note is
   shown and the form stays usable. */
(function(){
  var form=document.getElementById("contactForm");
  if(!form) return;
  var status=document.getElementById("contactStatus");
  var done=document.getElementById("contactDone");
  var btn=document.getElementById("contactSubmit");
  var tNormal=document.getElementById("toggleNormal");
  var tWork=document.getElementById("toggleWork");
  var workFields=document.getElementById("workFields");
  var subject=document.getElementById("contactSubject");
  var formType=document.getElementById("contactFormType");
  function setMode(work){
    if(!workFields) return;
    workFields.hidden=!work;
    workFields.querySelectorAll("input").forEach(function(el){ el.disabled=!work; });
    if(tNormal){ tNormal.classList.toggle("active",!work); tNormal.setAttribute("aria-pressed",String(!work)); }
    if(tWork){ tWork.classList.toggle("active",work); tWork.setAttribute("aria-pressed",String(work)); }
    if(subject) subject.value=work?"【お仕事のご依頼】公式サイトから":"【お問い合わせ】公式サイトから";
    if(formType) formType.value=work?"お仕事のご依頼":"通常のお問い合わせ";
  }
  /* Let the router switch modes on #contact / #contact-work
     navigation, and apply the mode for the initial page load
     (the router's first pass ran before this block). */
  window.__setContactMode=setMode;
  if(location.hash==="#contact-work"||/^\/contact-work\/?$/.test(location.pathname)) setMode(true);
  if(tNormal) tNormal.addEventListener("click",function(){ setMode(false); });
  if(tWork) tWork.addEventListener("click",function(){ setMode(true); });
  /* CTA buttons on CLIENT WORK / GRAPHIC pages open the work form */
  document.querySelectorAll("[data-work-cta]").forEach(function(a){
    a.addEventListener("click",function(){ setMode(true); });
  });
  form.addEventListener("submit",function(e){
    e.preventDefault();
    status.textContent=window.__t ? window.__t("form_sending") : "送信中…";
    btn.disabled=true;
    fetch("/api/contact",{method:"POST",body:new FormData(form)})
      .then(function(r){ return r.json(); })
      .then(function(d){
        if(d && d.success){
          form.hidden=true;
          done.hidden=false;
          done.focus();
        }else{
          throw new Error("web3forms rejected the submission");
        }
      })
      .catch(function(){
        status.textContent=window.__t ? window.__t("form_error") : "送信できませんでした。お手数ですが、InstagramのDMからご連絡ください。";
        btn.disabled=false;
      });
  });
})();


/* LINKS: copy search ID */
document.querySelectorAll('.links-id .copy-btn').forEach(function(b){
  b.addEventListener('click',function(){
    function done(){b.textContent='COPIED';setTimeout(function(){b.textContent='COPY'},1600)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(b.dataset.copy).then(done,done)}
    else{var ta=document.createElement('textarea');ta.value=b.dataset.copy;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}document.body.removeChild(ta);done()}
  });
});
