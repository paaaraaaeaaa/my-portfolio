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

// 기술 글: 직군 탭. "전체"면 사이드바 없이 글만, 직군을 고르면 그 직군의 세부 역량 목록이 왼쪽에 나온다.
// 글은 data-roles "|직군|", data-comps "|직군/역량|". 걸러진 글은 한 쪽에 PER개씩 쪽 넘김
(function () {
  var sec = document.querySelector('.posts-sec');   // 전체 글 페이지(/posts/)에만 있다
  if (!sec) return;
  var all = function (s, root) { return [].slice.call((root || sec).querySelectorAll(s)); };
  var rows = all('.post-row'), tabs = all('.tab'), navs = all('.areas');
  var body = sec.querySelector('.posts-sec__body'), search = sec.querySelector('.search'), empty = sec.querySelector('.empty');
  var role = '', comp = '', page = 0, PER = 3;
  var pager = sec.querySelector('.pager'), pbtn = all('.pager__btn');
  // 홈 프로젝트 카드의 "기술 글 N편"은 /posts/?project=키 로 온다: only = 행을 받아 참/거짓, 탭·역량·검색과 함께 걸린다
  var only = null, onlyBox = sec.querySelector('.only');
  function setOnly(fn, label) {
    only = fn; onlyBox.hidden = !fn; onlyBox.querySelector('.only__label').textContent = label || '';
    role = ''; comp = ''; search.value = '';
    tabs.forEach(function (x, i) { x.classList.toggle('is-on', i === 0); x.setAttribute('aria-selected', i === 0); });
    page = 0; apply();
  }
  onlyBox.querySelector('.only__clear').addEventListener('click', function () {
    setOnly(null);
    history.replaceState(null, '', location.pathname);   // 주소의 ?project= 도 지운다
  });
  var has = function (el, key, v) { return el.dataset[key].indexOf('|' + v + '|') !== -1; };
  function apply() {
    var q = search.value.trim().toLowerCase(), shown = 0;
    var pool = rows.filter(function (r) { return (!only || only(r)) && (!role || has(r, 'roles', role)) && r.textContent.toLowerCase().indexOf(q) !== -1; });
    navs.forEach(function (nav) {
      nav.hidden = nav.dataset.for !== role;
      if (nav.hidden) return;
      all('.area', nav).forEach(function (b) {
        var c = b.dataset.comp;
        var cnt = c ? pool.filter(function (r) { return has(r, 'comps', role + '/' + c); }).length : pool.length;
        b.querySelector('b').textContent = cnt;
        b.classList.toggle('is-empty', cnt === 0);
        b.classList.toggle('is-on', c === comp);
      });
    });
    body.classList.toggle('has-side', !!role);
    var hits = pool.filter(function (r) { return !comp || has(r, 'comps', role + '/' + comp); });
    var pages = Math.max(1, Math.ceil(hits.length / PER));
    page = Math.min(page, pages - 1);
    rows.forEach(function (r) {
      var i = hits.indexOf(r);
      r.hidden = i < page * PER || i >= (page + 1) * PER;
    });
    shown = hits.length;
    if (rows.length) empty.hidden = shown > 0;
    pager.hidden = pages < 2;
    pager.querySelector('.pager__cur').textContent = page + 1;
    pager.querySelector('.pager__total').textContent = pages;
    pbtn[0].disabled = page === 0;
    pbtn[1].disabled = page >= pages - 1;
  }
  function reset() { page = 0; apply(); }
  pbtn.forEach(function (b) {
    b.addEventListener('click', function () {
      page += +b.dataset.step; apply();
      sec.scrollIntoView({ block: 'start' });
    });
  });
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      role = t.dataset.role; comp = '';
      tabs.forEach(function (x) { x.classList.toggle('is-on', x === t); x.setAttribute('aria-selected', x === t); });
      reset();
    });
  });
  all('.area').forEach(function (b) { b.addEventListener('click', function () { comp = b.dataset.comp; reset(); }); });
  search.addEventListener('input', reset);
  var proj = new URLSearchParams(location.search).get('project');
  if (proj) setOnly(function (r) { return r.dataset.project === proj; }, proj + ' 기술 글'); else apply();
})();

// 포트폴리오 장표: 발표자 모드. PDF.js로 쪽을 canvas에 그린다. 확대·전체 화면은 크게 보기 창(dialog), 다운로드는 그냥 링크
// ponytail: 쪽 그림은 처음 무대 너비로 한 번만 그리고, 창 크기를 바꾸면 CSS로만 늘이고 줄인다
(function () {
  var pv = document.querySelector('.pv[data-pdf]');
  if (!pv) return;
  var CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
  var $ = function (s) { return pv.querySelector(s); };
  var main = $('.pv__main'), next = $('.pv__next'), nextCv = next.querySelector('canvas'), note = $('.pv__note'),
      thumbs = $('.pv__thumbs'), zoom = $('.pv__zoom'), zoomCv = $('.pv__zoomcv');
  var allOf = function (s) { return [].slice.call(pv.querySelectorAll(s)); };
  var view = $('.pv__zoomview'), zv = $('.pv__zv'), SCALES = [1, 1.5, 2, 3], zi = 0;
  var smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  var pdf, pages = [], notes = [], i = 0, n = 0, width = 0, ready = false;
  // 홈에는 첫 쪽 미리보기만. "전체 보기"를 누르면 뷰어가 든 창(dlg)이 열리고, 그때 처음으로 쪽 목록을 만든다
  var dlg = pv.closest('.deck__dlg'), shot = document.querySelector('.deck__shot canvas'), msg = document.querySelector('.deck__msg');
  var openers = [].slice.call(document.querySelectorAll('[data-open-deck]'));
  pv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // k쪽을 너비 w로 dst canvas에 그린다
  function draw(k, w, dst) {
    return pdf.getPage(k + 1).then(function (page) {
      var vp = page.getViewport({ scale: w / page.getViewport({ scale: 1 }).width });
      dst.width = vp.width; dst.height = vp.height;
      return page.render({ canvasContext: dst.getContext('2d'), viewport: vp }).promise.then(function () { return dst; });
    });
  }
  // 큰 쪽 그림은 본 쪽만 한 번 만들어 둔다 (오프스크린 canvas)
  function render(k) {
    if (!pages[k]) pages[k] = draw(k, width, document.createElement('canvas'));
    return pages[k];
  }
  // 노트: 그 쪽에서 글자가 가장 큰 줄(쪽 제목)만 그대로 옮긴다. 본문은 그림 속 글자와 섞여서 쓰지 않는다
  function noteOf(k) {
    if (!notes[k]) notes[k] = pdf.getPage(k + 1).then(function (page) { return page.getTextContent(); }).then(function (tc) {
      var items = tc.items.filter(function (t) { return t.str.trim(); });
      if (!items.length) return '';
      var max = Math.max.apply(null, items.map(function (t) { return Math.abs(t.transform[3]); }));
      return items.filter(function (t) { return Math.abs(t.transform[3]) >= max * 0.95; }).map(function (t) { return t.str.trim(); }).join(' ');
    });
    return notes[k];
  }
  function paint(dst, src) {
    dst.width = src.width; dst.height = src.height;
    dst.getContext('2d').drawImage(src, 0, 0);
  }
  function show(k) {
    if (k < 0 || k >= n) return;
    i = k;
    allOf('.pv__cur').forEach(function (c) { c.textContent = k + 1; });
    allOf('.pv__btn[data-step="-1"]').forEach(function (b) { b.disabled = k === 0; });
    allOf('.pv__btn[data-step="1"]').forEach(function (b) { b.disabled = k === n - 1; });
    if (zoom.open) drawZoom(k);
    next.hidden = k === n - 1;
    [].forEach.call(thumbs.children, function (t, j) { t.classList.toggle('is-on', j === k); if (j === k) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    // 고른 쪽 그림이 목록 밖이면 목록만 옆으로 넘겨 가운데로 (페이지는 움직이지 않는다)
    var on = thumbs.children[k];
    // 목록이 position: relative라 offsetLeft는 목록 안 위치. 연달아 넘겨도 목표가 절대값이라 어긋나지 않는다
    if (on && thumbs.scrollWidth > thumbs.clientWidth) {
      if (on.offsetLeft < thumbs.scrollLeft || on.offsetLeft + on.offsetWidth > thumbs.scrollLeft + thumbs.clientWidth) {
        thumbs.scrollTo({ left: on.offsetLeft - (thumbs.clientWidth - on.offsetWidth) / 2, behavior: smooth });
      }
    } else if (on && !zoom.open && pv.contains(document.activeElement)) {
      // 넓은 화면: 쪽 목록이 오른쪽 세로 칸. 장표를 조작하는 중에만, 고른 쪽이 화면 밖이면 페이지를 그만큼만 움직인다(장표는 sticky라 그대로)
      var r = on.getBoundingClientRect();
      if (r.top < 56 || r.bottom > innerHeight) on.scrollIntoView({ block: 'nearest' });
    }
    main.classList.add('is-fading');
    Promise.all([render(k), new Promise(function (r) { setTimeout(r, 120); })]).then(function (r) {
      if (i !== k) return;
      paint(main, r[0]);
      main.classList.remove('is-fading');
    });
    if (k + 1 < n) render(k + 1).then(function (c) { if (i === k) paint(nextCv, c); });
    noteOf(k).then(function (t) { if (i === k) note.textContent = t || (k + 1) + '쪽'; });
  }

  // 큰 그림 누르면 크게 보기: 화면 너비에 맞춰 새로 그린다 (Esc·닫기·바깥 누르면 닫힘)
  // 확대: 100% = 창에 맞춤, 그 위는 창 너비의 배수로 새로 그리고 창 안에서 스크롤로 옮겨 본다
  function drawZoom(k) {
    var s = SCALES[zi], vw = view.clientWidth || window.innerWidth;
    var w = Math.min(vw * s, 4000) * (window.devicePixelRatio || 1);
    zv.textContent = Math.round(s * 100) + '%';
    allOf('[data-z="-1"]').forEach(function (b) { b.disabled = zi === 0; });
    allOf('[data-z="1"]').forEach(function (b) { b.disabled = zi === SCALES.length - 1; });
    view.classList.toggle('is-zoomed', s > 1);
    zoomCv.style.width = s > 1 ? vw * s + 'px' : '';
    draw(k, w, document.createElement('canvas')).then(function (c) { if (i === k && zoom.open) paint(zoomCv, c); });
  }
  function openZoom(full) {
    if (!n) return;
    if (!zoom.open) { zi = 0; zoom.showModal(); }
    // dialog 자체는 전체 화면이 될 수 없어서(명세) 안쪽 상자를 전체 화면으로 올린다. 막히면 크게 보기 창으로 남는다
    var box = $('.pv__zoombox');
    if (full && box.requestFullscreen && !document.fullscreenElement) box.requestFullscreen().catch(function () {});
    drawZoom(i);
  }
  function setZoom(d) { zi = Math.max(0, Math.min(SCALES.length - 1, zi + d)); drawZoom(i); }
  $('.pv__zoomin').addEventListener('click', function () { openZoom(false); });
  allOf('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.open === 'full' && document.fullscreenElement) { document.exitFullscreen(); return; }
      openZoom(b.dataset.open === 'full');
    });
  });
  allOf('[data-z]').forEach(function (b) { b.addEventListener('click', function () { setZoom(Number(b.dataset.z)); }); });
  $('.pv__close').addEventListener('click', function () { zoom.close(); });
  zoom.addEventListener('close', function () { if (document.fullscreenElement) document.exitFullscreen(); });
  zoom.addEventListener('click', function (e) { if (e.target === zoom) zoom.close(); });
  // 전체 화면에 들어가고 나오면 창 크기가 바뀌므로 다시 그린다. 버튼 글자도 바꾼다
  document.addEventListener('fullscreenchange', function () {
    var f = !!document.fullscreenElement;
    allOf('.pv__zoombar [data-open="full"]').forEach(function (b) { b.textContent = f ? '전체 화면 끝' : '전체 화면'; });
    if (zoom.open) drawZoom(i);
  });

  pv.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]');
    if (b) show(i + Number(b.dataset.step));
    var t = e.target.closest('.pv__thumb');
    if (t) show(Number(t.dataset.i));
  });
  // ←→: 장표가 화면에 보일 때, 입력창에 쓰는 중이 아닐 때
  document.addEventListener('keydown', function (e) {
    if (!dlg.open || !n || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var k = { ArrowRight: i + 1, ArrowLeft: i - 1, PageDown: i + 1, PageUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (k !== undefined && (zoom.open || /^Arrow/.test(e.key) || pv.contains(document.activeElement))) { show(k); e.preventDefault(); }
    if (zoom.open && (e.key === '+' || e.key === '=')) { setZoom(1); e.preventDefault(); }
    if (zoom.open && e.key === '-') { setZoom(-1); e.preventDefault(); }
  });

  function openDeck() {
    if (!n) return;
    dlg.showModal();
    if (ready) return;
    ready = true;
    width = main.parentNode.clientWidth * (window.devicePixelRatio || 1);
    for (var k = 0; k < n; k++) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pv__thumb'; b.dataset.i = k;
      b.setAttribute('aria-label', (k + 1) + '쪽');
      b.appendChild(document.createElement('canvas'));
      thumbs.appendChild(b);
    }
    show(0);
    // 쪽 목록 그림은 뒤에서 차례로 채운다
    (async function () { for (var j = 0; j < n; j++) await draw(j, 240, thumbs.children[j].firstChild); })();
  }
  openers.forEach(function (b) { b.addEventListener('click', openDeck); });
  dlg.querySelector('.deck__close').addEventListener('click', function () { dlg.close(); });

  var started = false;
  new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting || started) return;
    started = true;
    import(CDN + 'build/pdf.min.mjs').then(function (pdfjs) {
      pdfjs.GlobalWorkerOptions.workerSrc = CDN + 'build/pdf.worker.min.mjs';
      return pdfjs.getDocument({ url: pv.dataset.pdf, cMapUrl: CDN + 'cmaps/', cMapPacked: true, standardFontDataUrl: CDN + 'standard_fonts/' }).promise;
    }).then(function (doc) {
      pdf = doc;
      return draw(0, shot.parentNode.clientWidth * (window.devicePixelRatio || 1), shot).then(function () {
        n = doc.numPages;
        allOf('.pv__total').forEach(function (t) { t.textContent = n; });
        document.querySelector('.deck__n').textContent = '전체 ' + n + '쪽.';
        msg.remove();
        allOf('.pv__tools [data-open]').forEach(function (b) { b.disabled = false; });
        openers.forEach(function (b) { b.disabled = false; });
      });
    }).catch(fail);
    // 파일이 없을 때 PDF.js가 실패를 늦게(10초 넘게) 알리는 경우가 있어, 20초 안에 못 열면 먼저 안내한다. 늦게라도 열리면 안내는 지워진다
    setTimeout(function () { if (!n) fail(); }, 20000);
  }, { rootMargin: '400px' }).observe(document.querySelector('.deck__frame'));

  // 실패 안내: 불러오는 중 문구를 바꾸고, 같은 파일을 직접 받을 수 있게 링크를 둔다
  function fail() {
      if (n || !msg.isConnected || msg.classList.contains('pv__msg--error')) return;
      var m = msg;
      m.className = 'deck__msg pv__msg--error';
      m.setAttribute('role', 'alert');
      m.innerHTML = '<span>장표를 불러오지 못했어요.<br>새로고침하거나 PDF를 내려받아 보세요.</span>';
      var a = document.createElement('a');
      a.href = pv.dataset.pdf; a.download = '김예린_포트폴리오.pdf'; a.textContent = 'PDF 다운로드';
      m.appendChild(a);
  }
})();
