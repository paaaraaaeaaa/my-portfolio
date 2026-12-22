// 홈 노트북: 도크 아이콘을 누르면 창이 뜨고 다시 누르면 닫힌다. 창은 끌어서 옮기고, x나 Esc로 닫는다. 노트북이 보일 때는 실제 키보드 1~6으로도 열고 닫고, 누른 키가 그림 키보드에서도 눌린다
(function () {
  var lt = document.querySelector('.lt'), area = lt.querySelector('.desk__area');
  var icons = [].slice.call(lt.querySelectorAll('[data-app]')), wins = [].slice.call(lt.querySelectorAll('.win'));
  var appName = lt.querySelector('.desk__app'), time = lt.querySelector('.desk__time'), seen = false, top = 1;
  var small = matchMedia('(max-width: 800px)');

  function iconOf(w) { return icons.filter(function (b) { return 'app-' + b.dataset.app === w.id; })[0]; }
  function front() { return wins.filter(function (w) { return !w.hidden; }).sort(function (a, b) { return b.style.zIndex - a.style.zIndex; })[0]; }
  function sync() {
    var f = front();
    appName.textContent = f ? f.dataset.name : '바탕화면';
    wins.forEach(function (w) { iconOf(w).setAttribute('aria-expanded', !w.hidden); });
  }
  function raise(w) { if (front() !== w || !w.style.zIndex) w.style.zIndex = ++top; sync(); }
  function open(w) {
    if (small.matches) wins.forEach(function (o) { if (o !== w) o.hidden = true; });
    w.hidden = false; raise(w); w.focus({ preventScroll: true });
  }
  function close(w) { w.hidden = true; sync(); iconOf(w).focus({ preventScroll: true }); }

  // 떠 있으면 닫는다. 다른 창에 제목이 가려져 안 보이는 창은 닫지 않고 앞으로 올린다
  function toggle(w) {
    var r = w.querySelector('.win__bar span').getBoundingClientRect();
    if (!w.hidden && (front() === w || w.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)))) close(w);
    else open(w);
  }

  icons.forEach(function (b) { b.addEventListener('click', function () { toggle(document.getElementById('app-' + b.dataset.app)); }); });
  wins.forEach(function (w) {
    var bar = w.querySelector('.win__bar'), from = null;
    w.addEventListener('pointerdown', function () { raise(w); });
    w.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(w); });
    w.querySelector('.win__x').addEventListener('click', function () { close(w); });
    bar.addEventListener('pointerdown', function (e) {
      if (small.matches || e.button || e.target.closest('button')) return;
      from = { x: e.clientX - w.offsetLeft, y: e.clientY - w.offsetTop };
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', function (e) {
      if (!from) return;
      // 제목 줄이 화면 밖으로 사라지지 않게 가둔다. 위치는 %라 노트북 크기가 바뀌어도 따라간다
      var x = Math.min(Math.max(e.clientX - from.x, 80 - w.offsetWidth), area.clientWidth - 80);
      var y = Math.min(Math.max(e.clientY - from.y, 0), area.clientHeight - bar.offsetHeight);
      w.style.left = x / area.clientWidth * 100 + '%'; w.style.top = y / area.clientHeight * 100 + '%';
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { bar.addEventListener(n, function () { from = null; }); });
  });
  // 기술 글 창: 글을 읽는 중에만 목록 버튼이 켜지고, 새 탭 링크는 지금 보는 글을 따라간다. 테마도 함께 바꾼다
  var web = document.getElementById('app-6'), frame = web.querySelector('iframe'), back = web.querySelector('.web__back'), fresh = web.querySelector('.web__new'), list = fresh.href;
  frame.addEventListener('load', function () {
    var at = frame.contentWindow.location;
    if (at.protocol === 'about:') return;
    fresh.href = at.href; back.disabled = at.pathname === new URL(list).pathname;
  });
  back.addEventListener('click', function () { frame.contentWindow.location.href = list; });
  new MutationObserver(function () {
    frame.contentDocument.documentElement.setAttribute('data-theme', document.documentElement.getAttribute('data-theme'));
    if (frame.contentWindow.swapThemeImages) frame.contentWindow.swapThemeImages(document.documentElement.getAttribute('data-theme'));
  }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  // 글 안을 누르면 이쪽에는 클릭이 오지 않으므로, 포커스가 넘어간 것을 보고 창을 앞으로 올린다
  window.addEventListener('blur', function () { if (document.activeElement === frame) raise(web); });

  // 첫 화면: 넓으면 차곡 화면 위에 소개 창을 겹쳐 둔다. 휴대폰은 소개 창 하나만
  if (!small.matches) document.getElementById('app-2').hidden = false;
  raise(document.getElementById('app-1'));

  // 동시 예약 시뮬레이션. 먼저 잠금을 얻은 쪽만 저장되고, 기다린 쪽은 겹침으로 거절된다(순서는 매번 무작위)
  var svg = lt.querySelector('.flow__svg'), go = lt.querySelector('.race__go'), msg = lt.querySelector('.race__msg');
  var box = svg.querySelectorAll('.flow__base rect'), ok = svg.querySelector('.flow__ok'), no = svg.querySelector('.flow__no');
  var okT = svg.querySelector('.flow__oktxt'), noT = svg.querySelector('.flow__notxt'), busy = false, sent = 0;
  var ends = [[ok, okT, okT.nextElementSibling], [no, noT, noT.nextElementSibling]];
  function dim(k, on) { ends[k].forEach(function (el) { el.classList.toggle('off', on); }); }
  function run() {
    if (busy) return;
    busy = true; go.disabled = true; sent++;
    var win = Math.random() < .5 ? 0 : 1, W = 'AB'[win], L = 'AB'[1 - win];
    [].forEach.call(box, function (r) { r.classList.remove('lit', 'wait'); });
    dim(0, true); dim(1, true);
    okT.textContent = W + ' · 200'; noT.textContent = L + ' · 409';
    var steps = [
      function () { box[0].classList.add('lit'); box[1].classList.add('lit'); msg.textContent = 'A와 B가 동시에 도착했습니다.'; },
      function () { box[1 - win].classList.replace('lit', 'wait'); box[3].classList.add('lit'); msg.textContent = W + '가 차량을 먼저 잠갔습니다. ' + L + '는 기다립니다.'; },
      function () { box[4].classList.add('lit'); },
      function () { box[5].classList.add('lit'); },
      function () { box[6].classList.add('lit'); dim(0, false); msg.textContent = W + '의 예약을 저장했습니다.'; },
      function () { dim(1, false); msg.textContent = sent + '번 보내 ' + sent + '번 모두 1건만 저장됐습니다. ' + L + '는 겹쳐서 거절.'; busy = false; go.disabled = false; }
    ];
    steps.forEach(function (f, k) { setTimeout(f, k * 650); });
  }
  go.addEventListener('click', run);

  function tick() { time.textContent = new Date().toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' }); }
  tick(); setInterval(tick, 15000);

  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; }).observe(lt);
  var CODES = { Escape: 'esc', Backspace: 'del', Tab: 'tab', CapsLock: 'caps', Enter: 'enter', Space: 'space', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Comma: ',', Period: '.', Slash: '/', ArrowLeft: '←', ArrowRight: '→' };
  function key(e) {
    var k = CODES[e.code] || e.code.replace(/^(Key|Digit)/, '').replace(/^(Shift|Control|Alt|Meta).*/, function (_, m) { return { Shift: 'shift', Control: 'ctrl', Alt: 'alt', Meta: 'cmd' }[m]; }).toLowerCase();
    return [].filter.call(lt.querySelectorAll('kbd'), function (b) { return b.dataset.k === k; });
  }
  document.addEventListener('keydown', function (e) {
    if (!seen || !e.code || document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    key(e).forEach(function (b) { b.classList.add('is-down'); });
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    var d = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
    if (d && !e.repeat) toggle(document.getElementById('app-' + d[1]));
  });
  // 떼는 순간을 놓칠 수 있어서(창 전환) 모두 올린다
  function up() { [].forEach.call(lt.querySelectorAll('.is-down'), function (b) { b.classList.remove('is-down'); }); }
  document.addEventListener('keyup', up); window.addEventListener('blur', up);
})();

// 프로젝트 상세 창(dialog)
(function () {
  [].forEach.call(document.querySelectorAll('[data-sheet]'), function (b) {
    b.addEventListener('click', function () { document.getElementById(b.dataset.sheet).showModal(); });
  });
  [].forEach.call(document.querySelectorAll('.sheet'), function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.sheet__x')) d.close(); });   // 바깥이나 닫기
  });
})();

// 발표 자료: 쪽 그림 줄을 옆으로 넘긴다. 버튼·화살표 키는 쪽 번호를 바로 바꾸고, 손으로 밀면 멈춘 뒤 스크롤 위치에서 읽는다
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('.talk'), function (talk) {
    var tabs = [].slice.call(talk.querySelectorAll('[data-talk]'));
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (o) { o.setAttribute('aria-pressed', o === t); document.getElementById('deck-' + o.dataset.talk).hidden = o !== t; });
      });
    });
    [].forEach.call(talk.querySelectorAll('.talk__deck'), function (deck) {
      var strip = deck.querySelector('.talk__strip'), n = strip.children.length, cur = 0;
      var num = deck.querySelector('.talk__pager b'), prev = deck.querySelector('[data-move="-1"]'), next = deck.querySelector('[data-move="1"]'), full = deck.querySelector('[data-full]');
      var wait;
      function paint(k) { cur = k; num.textContent = k + 1; prev.disabled = k === 0; next.disabled = k === n - 1; }
      function go(k, jump) { paint(Math.max(0, Math.min(n - 1, k))); strip.scrollTo({ left: cur * strip.clientWidth, behavior: calm || jump ? 'auto' : 'smooth' }); }
      strip.addEventListener('scroll', function () {
        clearTimeout(wait);
        wait = setTimeout(function () { if (strip.clientWidth) paint(Math.round(strip.scrollLeft / strip.clientWidth)); }, 150);
      }, { passive: true });
      // 전체 화면으로 너비가 바뀌어도 보던 쪽에 머문다
      new ResizeObserver(function () { go(cur, true); }).observe(strip);
      deck.addEventListener('click', function (e) {
        var d = (e.target.closest('button') || { dataset: {} }).dataset;
        if (d.move) go(cur + Number(d.move));
        else if (d.go) go(d.go - 1, true);
      });
      deck.addEventListener('keydown', function (e) {
        var k = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (k) { e.preventDefault(); go(cur + k); }
      });
      if (!deck.requestFullscreen) full.hidden = true;
      else full.addEventListener('click', function () { if (document.fullscreenElement) document.exitFullscreen(); else deck.requestFullscreen().catch(function () {}); });
    });
  });
})();

// 상단바: 첫 화면(노트북)을 지나면 나오고, 화면 가운데에 걸린 구역의 메뉴를 눌린 모양으로 표시한다
(function () {
  var links = {}, bar = document.querySelector('.bar');
  document.querySelectorAll('.bar__nav [data-sec]').forEach(function (a) { links[a.dataset.sec] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.target.className === 'intro') bar.classList.toggle('is-on', !e.isIntersecting);
      else if (e.isIntersecting) links[e.target.id].setAttribute('aria-current', 'true');
      else links[e.target.id].removeAttribute('aria-current');
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  io.observe(document.querySelector('.intro'));
  Object.keys(links).forEach(function (id) { io.observe(document.getElementById(id)); });
})();

// 기술 글 창: 왼쪽에서 고른 묶음의 글만 보인다
(function () {
  var nb = document.querySelector('.nb'), all = nb.querySelector('.nb__all a');
  nb.querySelector('.nb__side').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    nb.querySelectorAll('.nb__side button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    nb.querySelectorAll('.nb__main ul').forEach(function (u) { u.hidden = u.dataset.list !== b.dataset.list; });
    var n = b.querySelector('b'), name = b.firstChild.textContent;
    all.href = all.pathname + (n ? '?type=' + encodeURIComponent(name) : '');
    all.textContent = (n ? name + ' ' + n.textContent : '기술 글 ' + all.dataset.all) + '편 모두 보기';
  });
})();
