/* SHOP共通JS（2026-12-28、販売中作品の全点追加で共通化）。
   一覧（shop/index.html）と新規商品ページ（shop/<作品ID>/）で使う。
   既存商品ページ（271-274,292,293,tip）はインラインJSのまま。
   在庫はD1（/api/stock 一括照会）、決済はStripe Checkout（/api/checkout）。
   購入ボタン→確認枠→「決済へ進む」で30分仮押さえ、という既存の流れを踏襲。 */
(function () {
"use strict";
var ITEMS = window.SHOP_ITEMS || [];
var MAIN = window.SHOP_MAIN || null;
function $(id) { return document.getElementById(id); }
function yen(p) { return "¥" + Number(p).toLocaleString("ja-JP"); }
function stockLabel(n) { return n <= 1 ? '1点のみ' : (n <= 3 ? '残りわずか' : '在庫あり'); }
function notOnSale(ts) { return !!ts && Date.now() < ts * 1000; }
function saleStartLabel(ts) {
  if (!ts) return '';
  var parts = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ts * 1000));
  var m = {}; parts.forEach(function (x) { m[x.type] = x.value; });
  return m.month + '月' + m.day + '日 ' + m.hour + ':' + m.minute + ' 販売開始';
}

/* 値引きセール表示: 通常価格（取り消し線）＋セール価格＋SALE（％OFFは出さない、うるさくしない） */
function priceHtml(regular, sale) {
  if (sale && sale.active) {
    return '<span class="reg">' + yen(regular) + '</span>' + yen(sale.price)
      + '<span class="sale-tag">SALE</span>';
  }
  return yen(regular);
}
function saleOf(list) {
  var act = list.filter(function (x) { return x.sale_active; });
  if (!act.length) return null;
  return { active: true, price: Math.min.apply(null, act.map(function (x) { return x.sale_price_jpy; })) };
}

var state = 'available'; // available | held | soldout | loan（メイン商品、loan=貸出予約中で販売停止）
var mainAvailable = 1;
var mainSaleStartAt = null;
var mainSale = null; // {active, price} セール中のみ

function statusText() {
  if (state === 'loan') return '貸出予約中';
  if (notOnSale(mainSaleStartAt)) return saleStartLabel(mainSaleStartAt);
  return state === 'soldout' ? '完売' : (state === 'held' ? '購入手続き中' : stockLabel(mainAvailable));
}
function itemCard(it) {
  var sold = it.state === 'soldout', held = it.state === 'held';
  var st = it.tip ? '運営サポート'
    : (notOnSale(it.saleStartAt) ? saleStartLabel(it.saleStartAt)
    : (sold ? '完売' : (held ? '購入手続き中' : stockLabel(it.available))));
  var el = document.createElement('button');
  el.type = 'button'; el.className = 'mitem';
  el.setAttribute('aria-label', it.t + ' の詳細を開く');
  el.addEventListener('click', function () { location.href = it.href; });
  el.innerHTML = '<span class="ph has-photo">' + (sold ? '<span class="soldband">SOLD OUT</span>' : (held ? '<span class="soldband">購入手続き中</span>' : ''))
    + '<img src="' + it.photo + '" alt="' + it.t.replace(/"/g, '&quot;') + '" loading="lazy"></span>'
    + '<h4>' + it.t + '</h4><div class="price">' + (it.priceLabel || priceHtml(it.p, it.sale)) + '</div><div class="st">' + st + '</div>';
  return el;
}
function renderGrid() {
  var box = $('itemGrid');
  if (!box) return;
  box.innerHTML = '';
  ITEMS.forEach(function (it) { box.appendChild(itemCard(it)); });
}
function renderDetail() {
  if (!MAIN) return;
  var priceEl = document.querySelector('.priceline .price.big');
  if (priceEl) priceEl.innerHTML = priceHtml(MAIN.price, mainSale);
  var sn = $('shipNote');
  if (sn) sn.textContent = sn.textContent.replace(/合計 ¥[\d,]+/, '合計 ' + yen(effPrice() + shippingAmount()));
  var ds = $('detailStatus');
  if (ds) ds.textContent = statusText();
  var ph = $('detailPh');
  if (ph) {
    var band = ph.querySelector('.soldband');
    var bandText = state === 'soldout' ? 'SOLD OUT' : (state === 'held' ? '購入手続き中' : (state === 'loan' ? '貸出予約中' : ''));
    if (bandText && !band) ph.insertAdjacentHTML('afterbegin', '<span class="soldband">' + bandText + '</span>');
    else if (bandText && band) band.textContent = bandText;
    else if (!bandText && band) band.remove();
  }
  var buy = $('buyBtn');
  if (!buy) return;
  var pre = notOnSale(mainSaleStartAt);
  if (state !== 'available' || pre) { var c = $('buyConfirm'); if (c) c.hidden = true; buy.hidden = false; }
  buy.disabled = state !== 'available' || pre;
  buy.textContent = state === 'loan' ? '貸出予約中'
    : (pre ? saleStartLabel(mainSaleStartAt)
    : (state === 'soldout' ? 'SOLD OUT' : (state === 'held' ? '購入手続き中' : '購入する')));
}
function render() {
  var cnt = document.querySelector('.shophead .cnt');
  if (cnt && ITEMS.length) cnt.textContent = ITEMS.length + '点';
  renderGrid(); renderDetail();
}

/* 在庫を一括照会して一覧カードと詳細表示へ反映 */
function refreshStock() {
  var ids = [];
  ITEMS.forEach(function (it) {
    (it.pids || (it.pid ? [it.pid] : [])).forEach(function (id) { ids.push(id); });
  });
  if (MAIN && ids.indexOf(MAIN.pid) < 0) ids.push(MAIN.pid);
  if (!ids.length) return Promise.resolve();
  return fetch('/api/stock?product_ids=' + ids.join(','))
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var map = (d && d.products) || {};
      ITEMS.forEach(function (it) {
        var list = (it.pids || (it.pid ? [it.pid] : [])).map(function (id) { return map[id]; }).filter(Boolean);
        if (!list.length) return;
        it.available = list.reduce(function (s, x) { return s + Math.max(0, x.available); }, 0);
        it.state = list.every(function (x) { return x.sold_out; }) ? 'soldout'
          : (it.available <= 0 && list.some(function (x) { return x.held; }) ? 'held' : 'available');
        it.sale = saleOf(list);
        var future = list.filter(function (x) { return notOnSale(x.sale_start_at); });
        it.saleStartAt = (future.length === list.length)
          ? Math.min.apply(null, future.map(function (x) { return x.sale_start_at; })) : null;
      });
      if (MAIN && map[MAIN.pid]) {
        var m = map[MAIN.pid];
        state = m.active === false ? 'loan' : (m.sold_out ? 'soldout' : (m.held ? 'held' : 'available'));
        mainAvailable = Math.max(0, m.available);
        mainSaleStartAt = m.sale_start_at || null;
        mainSale = m.sale_active ? { active: true, price: m.sale_price_jpy } : null;
      }
      render();
    })
    .catch(function () {});
}

function shippingAmount() {
  if (MAIN.shipping === 'region') {
    var sel = $('shipRegion');
    return Number(sel.options[sel.selectedIndex].getAttribute('data-amount'));
  }
  return Number(MAIN.shipping);
}
function effPrice() { return mainSale ? mainSale.price : MAIN.price; }
function confirmText() {
  var s = shippingAmount();
  var regionName = '';
  if (MAIN.shipping === 'region') {
    var sel = $('shipRegion');
    regionName = '／' + sel.options[sel.selectedIndex].text.split(' ¥')[0];
  }
  return MAIN.title + '\n合計 ' + yen(effPrice() + s) + '（税込・送料 ' + yen(s) + regionName + '）\n「決済へ進む」を押すと、30分間在庫を押さえてStripeの決済ページへ移動します。';
}

if (MAIN) {
  $('buyBtn').addEventListener('click', function () {
    if (state !== 'available' || notOnSale(mainSaleStartAt)) return;
    var t = $('buyConfirmText');
    t.style.whiteSpace = 'pre-line';
    t.textContent = confirmText();
    $('buyConfirm').hidden = false;
    $('buyBtn').hidden = true;
    $('buyGoBtn').focus();
  });
  $('buyStopBtn').addEventListener('click', function () {
    $('buyConfirm').hidden = true;
    $('buyBtn').hidden = false;
  });
  $('buyGoBtn').addEventListener('click', async function () {
    if (state !== 'available' || notOnSale(mainSaleStartAt)) return;
    var buy = $('buyGoBtn'); buy.disabled = true; buy.textContent = '決済ページへ移動中…';
    try {
      var body = { product_id: MAIN.pid, qty: 1 };
      if (MAIN.shipping === 'region') body.region = $('shipRegion').value;
      var res = await fetch('/api/checkout', { method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body) });
      var data = await res.json().catch(function () { return {}; });
      if (res.ok && data.url) {
        try { sessionStorage.setItem('shop_reservation_id', data.reservation_id || ''); } catch (e) {}
        location.href = data.url; return;
      }
      if (res.status === 409) {
        if (data.error === 'not_on_sale') {
          mainSaleStartAt = data.sale_start_at || mainSaleStartAt;
          render();
          $('buyNote').textContent = saleStartLabel(mainSaleStartAt) + 'です。販売開始までお待ちください。';
          buy.disabled = false; buy.textContent = '決済へ進む';
          return;
        }
        state = (data.error === 'sold_out' || data.sold_out) ? 'soldout' : 'held';
        render();
        if (state === 'held') $('buyNote').textContent = '現在、他の方が購入手続き中です。決済が完了しなければ在庫は戻ります。少し時間をおいて再度ご確認ください。';
        return;
      }
      $('buyNote').textContent = '決済ページを開けませんでした（' + (data.error || res.status) + '）。時間をおいて再度お試しください。';
    } catch (e) {
      $('buyNote').textContent = '通信エラーが発生しました。時間をおいて再度お試しください。';
    }
    buy.disabled = false; buy.textContent = '決済へ進む';
  });
  var shipSel = $('shipRegion');
  if (shipSel) shipSel.addEventListener('change', function () {
    var s = shippingAmount();
    var name = shipSel.options[shipSel.selectedIndex].text.split(' ¥')[0];
    $('shipNote').textContent = '税込／送料 ' + yen(s) + '（' + name + '）／合計 ' + yen(effPrice() + s);
    if (!$('buyConfirm').hidden) $('buyConfirmText').textContent = confirmText();
  });
  /* 詳細写真サムネイル切替（切らず全体表示） */
  document.querySelectorAll('#detailThumbs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $('detailImg').src = b.getAttribute('data-src');
      document.querySelectorAll('#detailThumbs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    });
  });
}

/* Stripe決済画面からキャンセルで戻ってきたら、自分の仮押さえを早めに解く */
(function () {
  var params = new URLSearchParams(location.search);
  var rid = '';
  try { rid = sessionStorage.getItem('shop_reservation_id') || ''; } catch (e) {}
  if (params.get('cancel') === '1' && rid) {
    try { sessionStorage.removeItem('shop_reservation_id'); } catch (e) {}
    fetch('/api/release', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ reservation_id: rid }) })
      .then(function () { refreshStock(); })
      .catch(function () { refreshStock(); });
  } else {
    if (params.get('thanks') === '1') {
      try { sessionStorage.removeItem('shop_reservation_id'); } catch (e) {}
      if (MAIN) $('buyNote').textContent = 'ご注文ありがとうございました。決済が完了しました。発送まで今しばらくお待ちください。';
    }
    refreshStock();
  }
  if (params.get('tokusho') === 'open') $('tokusho').open = true;
})();

/* ヘッダーのメニュー開閉（公式サイトと同じ挙動） */
$('menuBtn').addEventListener('click', function () {
  var open = $('siteHead').classList.toggle('nav-open');
  this.setAttribute('aria-expanded', open ? 'true' : 'false');
  this.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
});

render();
})();
