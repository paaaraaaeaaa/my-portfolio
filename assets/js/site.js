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

// 노트북의 기술 글 창 안: 글 목록과 글만 창 안에서 열고, 나머지 링크(GitHub, 블로그 등)는 새 탭으로 보낸다
if (self !== top) document.addEventListener('click', function (e) {
  var a = e.target.closest('a[href]');
  if (a && !(a.origin === location.origin && /^\/[^/]+\/posts\//.test(a.pathname))) { a.target = '_blank'; a.rel = 'noopener'; }
});

// 그림 잠금: 끌어내기와 오른쪽 클릭 저장을 막는다. 화면 캡처까지 막지는 못한다
['dragstart', 'contextmenu'].forEach(function (n) {
  document.addEventListener(n, function (e) { if (e.target.closest && e.target.closest('img, .pv, .talk__deck')) e.preventDefault(); });
});

// 기술 글: 푼 문제(data-types "|묶음|") 하나 + 직군(data-roles "|직군|") 여러 개 + 프로젝트 + 제목 검색으로 거른다.
// 직군은 고른 것을 모두 쓴 글만 남긴다. 걸러진 글은 한 쪽에 PER개씩 쪽 넘김
(function () {
  var sec = document.querySelector('.posts-sec');   // 전체 글 페이지(/posts/)에만 있다
  if (!sec) return;
  var all = function (s, root) { return [].slice.call((root || sec).querySelectorAll(s)); };
  var rows = all('.post-row').sort(function (a, b) { return (a.dataset.pick || 99) - (b.dataset.pick || 99); }), tabs = all('.tab[data-type]'), roleBtns = all('.role--btn');
  var search = sec.querySelector('.search'), empty = sec.querySelector('.empty');
  rows.forEach(function (r) { r.parentNode.appendChild(r); });   // 대표 글이 앞
  // 처음에는 대표 글(data-pick)만 보인다. 분류·직군·프로젝트·검색을 쓰거나 더 보기를 누르면 전체에서 찾는다
  var type = null, roles = [], page = 0, PER = 8, more = sec.querySelector('.more'), count = sec.querySelector('.archive__n');
  var pager = sec.querySelector('.pager'), pbtn = all('.pager__btn');
  // 홈의 "기술 글 N편"은 /posts/?project=키 로 온다. 고른 프로젝트는 주소에도 남겨 새로고침해도 유지한다
  var projs = all('.projs__btn'), proj = new URLSearchParams(location.search).get('project') || '';
  if (!projs.some(function (b) { return b.dataset.project === proj; })) proj = '';
  search.value = new URLSearchParams(location.search).get('q') || '';   // 글 맨 위 표에서 유형·항목·태그를 누르면 ?q=값 으로 온다
  function markProj() { projs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.project === proj); }); }
  projs.forEach(function (b) {
    b.addEventListener('click', function () {
      proj = b.dataset.project; markProj(); reset();
      history.replaceState(null, '', location.pathname + (proj ? '?project=' + encodeURIComponent(proj) : ''));
    });
  });
  var has = function (el, key, v) { return el.dataset[key].indexOf('|' + v + '|') !== -1; };
  function apply() {
    var q = search.value.trim().toLowerCase();
    var base = rows.filter(function (r) { return (!proj || r.dataset.project === proj) && (r.querySelector('.post-row__title').textContent + ' ' + r.dataset.keys).toLowerCase().indexOf(q) !== -1; });
    var withRoles = function (list, rs) { return list.filter(function (r) { return rs.every(function (x) { return has(r, 'roles', x); }); }); };
    var withType = function (list, t) { return t ? list.filter(function (r) { return has(r, 'types', t); }) : list; };
    var picks = type === null && !roles.length && !proj && !q;
    var pool = withRoles(base, roles), hits = picks ? rows.filter(function (r) { return r.dataset.pick; }) : withType(pool, type), per = picks ? hits.length : PER;
    more.hidden = !picks; count.textContent = (picks ? '대표 ' : '') + hits.length + '편';
    tabs.forEach(function (t) {
      t.setAttribute('aria-pressed', !picks && t.dataset.type === (type || ''));
      t.querySelector('b').textContent = withType(pool, t.dataset.type).length;
    });
    // 더 고르면 0편이 되는 직군은 누를 수 없게 한다
    roleBtns.forEach(function (b) {
      var on = roles.indexOf(b.dataset.role) !== -1;
      b.setAttribute('aria-pressed', on);
      b.disabled = !on && !withRoles(withType(pool, type), [b.dataset.role]).length;
    });
    var pages = Math.max(1, Math.ceil(hits.length / per));
    page = Math.min(page, pages - 1);
    rows.forEach(function (r) {
      var i = hits.indexOf(r);
      r.hidden = i < page * per || i >= (page + 1) * per;
    });
    if (rows.length) empty.hidden = hits.length > 0;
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
  tabs.forEach(function (t) { t.addEventListener('click', function () { type = t.dataset.type; reset(); }); });
  roleBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var i = roles.indexOf(b.dataset.role);
      if (i === -1) roles.push(b.dataset.role); else roles.splice(i, 1);
      reset();
    });
  });
  search.addEventListener('input', reset);
  more.addEventListener('click', function () { type = ''; reset(); sec.scrollIntoView({ block: 'start' }); });
  sec.querySelector('.narrow').open = !!proj;   // 프로젝트를 고른 채로 오면 무엇으로 걸렀는지 보이게 펼친다
  markProj(); apply();

  // 푼 문제 ↔ 역량 보기. 고른 기준은 주소(?by=skill&role=직군)에 남기고, 글의 역량 링크는 #역량 자리로 바로 온다
  var gos = all('.views button'), views = all('.view'), sTabs = all('.tab[data-skillrole]'), panels = all('.skills');
  function skill(role) {
    sTabs.forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.skillrole === role); });
    panels.forEach(function (p) { p.hidden = p.dataset.skills !== role; });
  }
  function view(by, role, write) {
    gos.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.go === by); });
    views.forEach(function (v) { v.hidden = v.dataset.view !== by; });
    count.hidden = by === 'skill';
    if (by === 'skill') skill(role);
    if (write) history.replaceState(null, '', location.pathname + (by === 'skill' ? '?by=skill&role=' + encodeURIComponent(role) : proj ? '?project=' + encodeURIComponent(proj) : ''));
  }
  var q = new URLSearchParams(location.search), at = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  var first = q.get('role');
  if (!panels.some(function (p) { return p.dataset.skills === first; })) first = '백엔드 역량';
  var target = at && at.closest('.skills');
  if (target) first = target.dataset.skills;
  gos.forEach(function (b) { b.addEventListener('click', function () { view(b.dataset.go, first, true); }); });
  sTabs.forEach(function (t) { t.addEventListener('click', function () { first = t.dataset.skillrole; view('skill', first, true); }); });
  if (target || q.get('by') === 'skill') view('skill', first);
  if (target) at.scrollIntoView();
})();

// 글 본문: 소제목 역할의 짧은 항목 표시, 오른쪽 목차, mermaid 그림
(function () {
  var body = document.querySelector('.article__body'), toc = document.querySelector('.toc');
  if (!body) return;
  [].forEach.call(body.querySelectorAll('li > ul'), function (ul) {
    var own = ul.previousSibling ? ul.parentNode.textContent.slice(0, -ul.textContent.length).trim() : '';
    if (own && own.length <= 30 && !/[.다]$/.test(own.replace(/입니다$/, ''))) ul.parentNode.classList.add('label');
  });
  var heads = [].slice.call(body.querySelectorAll('h2[id]'));
  var links = heads.map(function (h) {
    var a = document.createElement('a');
    a.href = '#' + h.id; a.textContent = h.textContent;
    return toc.appendChild(a);
  });
  function here() {
    var k = 0;
    heads.forEach(function (h, n) { if (h.getBoundingClientRect().top < 140) k = n; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = heads.length - 1;
    links.forEach(function (a, n) { if (n === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  if (heads.length) { addEventListener('scroll', here, { passive: true }); here(); }

  // mermaid 색은 토큰에서 읽고, 테마가 바뀌면 다시 그린다
  var figs = [].map.call(body.querySelectorAll('.language-mermaid code, code.language-mermaid'), function (code) {
    var div = document.createElement('div'), old = code.closest('div.language-mermaid') || code.closest('pre');
    div.className = 'mermaid';
    var fig = { el: div, src: code.textContent };
    if (window.mermaid) old.replaceWith(div);
    return fig;
  });
  if (!figs.length || !window.mermaid) return;
  function draw() {
    var css = getComputedStyle(document.documentElement), v = function (n) { return css.getPropertyValue(n).trim(); };
    mermaid.initialize({ startOnLoad: false, theme: 'base', fontFamily: v('--font-sans'), themeVariables: { background: v('--c-bg'), primaryColor: v('--c-surface'), primaryTextColor: v('--c-text'), primaryBorderColor: v('--c-line-strong'), lineColor: v('--c-text-3'), secondaryColor: v('--c-surface-2'), tertiaryColor: v('--c-bg'), clusterBkg: v('--c-bg'), clusterBorder: v('--c-line-strong'), edgeLabelBackground: v('--c-bg') } });
    figs.forEach(function (f, n) { mermaid.render('fig' + n, f.src).then(function (r) { f.el.innerHTML = r.svg; }, function () { f.el.textContent = f.src; }); });
  }
  document.fonts.ready.then(draw);
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
})();

// 포트폴리오 창: 미리 만들어 둔 쪽 그림을 바꿔 끼운다. 목차·쪽 목록·화살표 키·밀기로 넘기고, 확대·전체 화면은 크게 보기 창(dialog)
(function () {
  var pv = document.querySelector('.pv');
  if (!pv) return;
  var $ = function (s) { return pv.querySelector(s); }, allOf = function (s) { return [].slice.call(pv.querySelectorAll(s)); };
  var main = $('.pv__main'), screenBox = $('.pv__screen'), zoom = $('.pv__zoom'), zoomImg = $('.pv__zoomimg'), view = $('.pv__zoomview');
  var chapters = allOf('.pv__ch'), toc = allOf('.pv__ch > button'), subs = allOf('.pv__subs button'), strip = $('.pv__thumbs'), thumbs = allOf('.pv__thumbs button'), n = Number(main.dataset.pages), first = main.getAttribute('src'), i = 0, SCALES = [1, 1.5, 2, 3], zi = 0;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function src(k) { return first.replace('p01.', 'p' + ('0' + (k + 1)).slice(-2) + '.'); }
  // k쪽 그림을 받아 둔다. 다 받은 뒤에 바꿔 끼워야 빈 칸이 번쩍이지 않는다. 실패해도 넘어가고, 그때는 브라우저가 다시 받는다
  function load(k) { var m = new Image(); m.src = src(k); return m.decode().catch(function () {}); }
  function mark(list, on) { list.forEach(function (b) { if (b === on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
  function show(k) {
    if (k < 0 || k >= n || k === i) return;
    var dir = k > i ? 1 : -1;
    i = k;
    allOf('.pv__cur').forEach(function (c) { c.textContent = k + 1; });
    allOf('[data-step="-1"]').forEach(function (b) { b.disabled = k === 0; });
    allOf('[data-step="1"]').forEach(function (b) { b.disabled = k === n - 1; });
    // 목차: 시작 쪽이 지금 쪽보다 크지 않은 마지막 항목
    function upto(list) { return list.filter(function (b) { return b.dataset.page <= k + 1; }).pop(); }
    var now = upto(toc), sub = upto(subs);
    mark(toc, now);
    chapters.forEach(function (c) { c.classList.toggle('is-on', c.contains(now)); });
    mark(subs, sub && now.parentNode.contains(sub) ? sub : null);
    now.parentNode.style.setProperty('--at', (k + 2 - now.dataset.page) / now.parentNode.dataset.count);
    follow();
    load(k).then(function () {
      if (i !== k) return;
      main.src = src(k);
      if (zoom.open) drawZoom();
      if (!calm) main.animate([{ opacity: 0, transform: 'translateX(' + dir * 5 + '%)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
      if (k + 1 < n) load(k + 1);
    });
  }

  // 크게 보기 아래 쪽 목록: 지금 쪽을 표시하고 가운데로 데려온다. 세로 휠은 가로로 바꾼다
  function follow() {
    mark(thumbs, thumbs[i]);
    if (zoom.open) strip.scrollTo({ left: thumbs[i].offsetLeft - (strip.clientWidth - thumbs[i].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  strip.addEventListener('wheel', function (e) {
    if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    strip.scrollLeft += e.deltaY; e.preventDefault();
  }, { passive: false });

  // 크게 보기: 100% = 창에 맞춤, 그 위는 창 너비의 배수. 창 안에서 스크롤로 옮겨 본다
  function drawZoom() {
    var s = SCALES[zi];
    zoomImg.src = src(i);
    zoomImg.style.width = s > 1 ? s * 100 + '%' : '';
    view.classList.toggle('is-zoomed', s > 1);
    $('.pv__zv').textContent = s * 100 + '%';
    $('[data-z="-1"]').disabled = zi === 0;
    $('[data-z="1"]').disabled = zi === SCALES.length - 1;
  }
  function setZoom(d) { zi = Math.max(0, Math.min(SCALES.length - 1, zi + d)); drawZoom(); }
  pv.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.step) show(i + Number(d.step));
    else if (d.page) show(d.page - 1);
    else if (d.z) setZoom(Number(d.z));
    else if (d.open === 'zoom') { zi = 0; zoom.showModal(); drawZoom(); follow(); }
    else if (d.open === 'full') {
      // dialog 자체는 전체 화면이 될 수 없어서(명세) 안쪽 상자를 올린다. 막히면 크게 보기 창으로 남는다
      if (document.fullscreenElement) document.exitFullscreen();
      else if (d.open && $('.pv__zoombox').requestFullscreen) $('.pv__zoombox').requestFullscreen().catch(function () {});
    } else if (b.classList.contains('pv__close')) zoom.close();
  });
  zoom.addEventListener('close', function () { if (document.fullscreenElement) document.exitFullscreen(); });
  zoom.addEventListener('click', function (e) { if (e.target === zoom) zoom.close(); });
  document.addEventListener('fullscreenchange', function () { $('[data-open="full"]').textContent = document.fullscreenElement ? '전체 화면 끝' : '전체 화면'; });

  // 휴대폰: 쪽 그림을 옆으로 밀면 넘어간다
  var tx = 0, ty = 0;
  screenBox.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  screenBox.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) show(i + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // ←→: 쪽 그림이 화면 가운데쯤 보일 때, 입력창에 쓰는 중이 아닐 때. 다른 창(상세 창)이 떠 있으면 넘기지 않는다
  function inView() { var r = screenBox.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; }
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var other = document.querySelector('dialog[open]');
    if (other && other !== zoom) return;
    var k = { ArrowRight: i + 1, ArrowLeft: i - 1, PageDown: i + 1, PageUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (k !== undefined && (zoom.open || (/^Arrow/.test(e.key) && inView()))) { show(k); e.preventDefault(); }
    if (zoom.open && (e.key === '+' || e.key === '=')) { setZoom(1); e.preventDefault(); }
    if (zoom.open && e.key === '-') { setZoom(-1); e.preventDefault(); }
  });
})();
