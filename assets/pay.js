/* 텍스토피아 결제 연결 — pay.aurcean.com 호스팅 결제창 (aurcean-pay/docs/INTEGRATION.md 3·8·9장)
   - 금액은 결제 서버가 정합니다. 여기서는 sku만 넘기고, 화면 가격은 GET /v1/products 로 받아 씁니다.
   - FALLBACK 은 API를 못 불렀을 때만 보이는 표시용 값(대표 확정가, 2026-12-09)입니다. 결제 금액과는 무관합니다. */
(function () {
  var PAY = 'https://pay.aurcean.com';
  var SITE = 'textopia';
  var RETURN = 'https://textopia.world/thanks.html';
  // 권별 sku = textopia-vol-<책슬러그>. 책슬러그는 권 번호(1·2·3)
  var ITEMS = {
    set:  { sku: 'textopia-set',   name: '텍스토피아 전 3권 세트 (EPUB)', fallback: 9900 },
    vol1: { sku: 'textopia-vol-1', name: '텍스토피아 1권 — 수선되지 않는 운명 (EPUB)', fallback: 4500 },
    vol2: { sku: 'textopia-vol-2', name: '텍스토피아 2권 — 아이언 스티치의 그림자 (EPUB)', fallback: 4500 },
    vol3: { sku: 'textopia-vol-3', name: '텍스토피아 3권 — 마지막 한 땀 (EPUB)', fallback: 4500 }
  };
  var FALLBACK = {};
  Object.keys(ITEMS).forEach(function (k) { FALLBACK[ITEMS[k].sku] = ITEMS[k].fallback; });

  function won(n) {
    var lang = window.txPayLang || (document.documentElement.lang || 'ko').slice(0, 2);
    return lang === 'ko' ? Number(n).toLocaleString('ko-KR') + '원' : Number(n).toLocaleString('en-US') + ' KRW';
  }
  function checkoutUrl(sku) {
    return PAY + '/checkout?site=' + SITE + '&sku=' + encodeURIComponent(sku) + '&return=' + encodeURIComponent(RETURN);
  }
  var _p = null;
  // 결과: { ok:true, map:{sku:product} } 또는 { ok:false } (네트워크 오류 등)
  function products() {
    if (!_p) {
      _p = fetch(PAY + '/v1/products?site=' + SITE)
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.ok || !Array.isArray(j.products)) return { ok: false };
          var map = {};
          j.products.forEach(function (p) { map[p.sku] = p; });
          return { ok: true, map: map };
        })
        .catch(function () { return { ok: false }; });
    }
    return _p;
  }
  // [data-sku] 가격 표시, [data-buy-sku] 판매 중이 아니면 버튼 잠금
  function paint(root) {
    root = root || document;
    root.querySelectorAll('[data-sku]').forEach(function (el) {
      var f = FALLBACK[el.getAttribute('data-sku')];
      if (f && !el.textContent.trim()) el.textContent = won(f);
    });
    return products().then(function (res) {
      if (!res.ok) return res;
      root.querySelectorAll('[data-sku]').forEach(function (el) {
        var p = res.map[el.getAttribute('data-sku')];
        if (p) el.textContent = won(p.price_direct);
      });
      root.querySelectorAll('[data-list-sku]').forEach(function (el) {
        var p = res.map[el.getAttribute('data-list-sku')];
        if (p && p.price_list && p.price_list > p.price_direct) el.textContent = won(p.price_list);
      });
      root.querySelectorAll('[data-buy-sku]').forEach(function (el) {
        if (res.map[el.getAttribute('data-buy-sku')]) return;
        el.classList.add('is-soldout');
        el.setAttribute('aria-disabled', 'true');
        el.removeAttribute('href');
        el.style.opacity = '.55'; el.style.pointerEvents = 'none';
        var lbl = el.querySelector('[data-buy-label]') || el;
        lbl.textContent = (window.txPayLang || (document.documentElement.lang || 'ko').slice(0, 2)) === 'ko' ? '판매 준비 중' : 'Coming soon';
      });
      return res;
    });
  }

  window.txPay = { PAY: PAY, SITE: SITE, ITEMS: ITEMS, won: won, checkoutUrl: checkoutUrl, products: products, paint: paint };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { if (!window.txPayManual) paint(); });
  else if (!window.txPayManual) paint();
})();
