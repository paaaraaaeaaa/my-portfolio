// 라이트 테마면 data-src-light 주소로, 다크면 원래 src로 (외부 이미지: skillicons, streak)
function swapThemeImages(t) {
  [].slice.call(document.querySelectorAll('img[data-src-light]')).forEach(function (img) {
    if (!img.dataset.srcDark) img.dataset.srcDark = img.getAttribute('src');
    var want = t === 'light' ? img.dataset.srcLight : img.dataset.srcDark;
    if (img.getAttribute('src') !== want) img.setAttribute('src', want);
  });
}
swapThemeImages(document.documentElement.getAttribute('data-theme'));

// 테마 토글 (블로그와 같은 localStorage 키)
document.querySelector('.theme-toggle').addEventListener('click', function () {
  var t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('theme', t); } catch (e) {}
  swapThemeImages(t);
});

// 목록: 제목 검색 + 직군 칩 → 세부 역량 칩 (index에만 있음). 글의 roles를 data-roles·data-comps로 받는다
(function () {
  var search = document.querySelector('.search');
  if (!search) return;
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var rows = all('.post-row'), chips = all('.chip'), subRows = all('.subchips'), subs = all('.subchip');
  var empty = document.querySelector('.empty');
  var cat = '', comp = '';
  function apply() {
    var q = search.value.trim().toLowerCase(), shown = 0;
    rows.forEach(function (r) {
      var ok = (!cat || r.dataset.roles.indexOf('|' + cat + '|') !== -1)
        && (!comp || r.dataset.comps.indexOf('|' + cat + '/' + comp + '|') !== -1)
        && r.textContent.toLowerCase().indexOf(q) !== -1;
      r.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown > 0;
  }
  // 세부 역량 옆 숫자: 그 역량이 달린 글 수 (주 역량·역량 모두)
  subRows.forEach(function (row) {
    [].slice.call(row.querySelectorAll('.subchip')).forEach(function (b) {
      var key = '|' + row.dataset.for + '/' + b.dataset.comp + '|';
      b.querySelector('span').textContent = rows.filter(function (r) { return r.dataset.comps.indexOf(key) !== -1; }).length;
    });
  });
  search.addEventListener('input', apply);
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      cat = c.dataset.cat; comp = '';
      chips.forEach(function (x) { x.classList.toggle('is-on', x === c); });
      subRows.forEach(function (s) { s.hidden = s.dataset.for !== cat; });
      subs.forEach(function (x) { x.classList.remove('is-on'); });
      apply();
    });
  });
  subs.forEach(function (c) {
    c.addEventListener('click', function () {
      comp = c.classList.contains('is-on') ? '' : c.dataset.comp;  // 다시 누르면 해제
      subs.forEach(function (x) { x.classList.toggle('is-on', x === c && comp !== ''); });
      apply();
    });
  });
})();

// 포트폴리오 장표: PDF.js로 쪽마다 canvas에 그린다 (브라우저 PDF 툴바·다운로드 버튼 없음)
// ponytail: 처음 한 번 컨테이너 너비로 그리고, 창 크기를 바꾸면 CSS로만 늘이고 줄인다
(function () {
  var box = document.querySelector('.deck__frame[data-pdf]');
  if (!box) return;
  var CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
  box.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  new IntersectionObserver(function (es, io) {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    import(CDN + 'build/pdf.min.mjs').then(function (pdfjs) {
      pdfjs.GlobalWorkerOptions.workerSrc = CDN + 'build/pdf.worker.min.mjs';
      return pdfjs.getDocument({ url: box.dataset.pdf, cMapUrl: CDN + 'cmaps/', cMapPacked: true, standardFontDataUrl: CDN + 'standard_fonts/' }).promise;
    }).then(async function (pdf) {
      box.textContent = '';
      var w = box.clientWidth * (window.devicePixelRatio || 1);
      for (var i = 1; i <= pdf.numPages; i++) {
        var page = await pdf.getPage(i);
        var vp = page.getViewport({ scale: w / page.getViewport({ scale: 1 }).width });
        var c = document.createElement('canvas');
        c.width = vp.width; c.height = vp.height;
        c.setAttribute('aria-label', i + '쪽');
        box.appendChild(c);
        await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      }
    }).catch(function () {
      box.innerHTML = '<p class="deck__msg">장표를 불러오지 못했어요. 새로고침해 주세요.</p>';
    });
  }, { rootMargin: '400px' }).observe(box);
})();
