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
    // 포트폴리오의 그 프로젝트 첫 쪽으로 이어 준다
    var deck = d.querySelector('[data-deck]');
    if (deck) deck.addEventListener('click', function () {
      d.close();
      document.querySelector('.pv__toc [data-page="' + deck.dataset.deck + '"]').click();
      document.getElementById('deck').scrollIntoView();
    });
  });
})();

// 프로젝트 창의 실행해 보기. 한 단계 = [안내 문장, { 조각: 상태 }, { 글자 칸: 글 }, { 조각: [x, y] }]. 조각 이름은 _includes/demo-*.html의 data-n
(function () {
  var FLOWS = {
    chagok: [{
      end: ['예약 2건 저장', 'bad'], start: [{ lock: 'off' }, { lockT: '잠금 없음' }],
      steps: [
        ['A와 B가 동시에 겹침을 확인합니다.', { reqA: 'on', reqB: 'on', check: 'on' }, {}, { A: [186, 142], B: [234, 142] }],
        ['아직 저장된 예약이 없어 둘 다 통과합니다.', { save: 'on', check: '' }, {}, { A: [186, 210], B: [234, 210] }],
        ['A가 10시에 저장됩니다.', { cardA: 'on' }, { resA: '200 저장됨' }, { A: [414, 146] }],
        ['B도 같은 차량, 같은 시각에 저장됩니다.', { cardA: 'bad', cardB: 'bad', B: 'bad', save: '' }, { resB: '200 저장됨' }, { B: [322, 177] }]
      ]
    }, {
      end: ['1건 저장, 1건 거절', 'good'], start: [{}, {}],
      steps: [
        ['A가 차량 행을 먼저 잠갔습니다. B는 풀릴 때까지 기다립니다.', { reqA: 'on', reqB: 'wait', lock: 'on', B: 'wait' }, { lockT: '행 잠금: A' }, { A: [186, 74], B: [234, 74] }],
        ['잠근 채로 겹치는 예약이 없는지 확인합니다.', { check: 'on' }, {}, { A: [186, 142] }],
        ['A를 저장하고 잠금을 풉니다.', { check: '', save: 'on', cardA: 'good' }, { resA: '200 저장됨' }, { A: [414, 146] }],
        ['이제 B가 확인합니다. A의 예약이 보입니다.', { save: '', check: 'on', B: '' }, { lockT: '행 잠금: B' }, { B: [234, 142] }],
        ['B는 이유와 함께 거절됩니다. 예약표에는 한 건만 남습니다.', { check: '', lock: '', reqB: 'good' }, { lockT: '행 잠금', resB: '409 거절' }, { B: [105, 202] }]
      ]
    }],
    moneybeetle: [{
      end: ['인증이 되살아남', 'bad'], start: [{ mem: 'off', gen: 'off' }, {}],
      steps: [
        ['인증번호를 요청했습니다.', { btn: 'on', t1: 'on' }, { btnT: '요청 중' }, { head: [104, 0] }],
        ['서버가 회원을 조회하고 있습니다.', { t1: '', t2: 'on' }, {}, { head: [150, 0] }],
        ['그 사이 창을 닫아, 인증 상태를 지웠습니다.', { dlg: 'off', btn: 'off', cut: 'on' }, { btnT: '창 닫힘' }, { head: [234, 0] }],
        ['그런데 먼저 출발한 요청이 인증번호를 저장합니다.', { t2: '', t3: 'bad', code: 'bad' }, { codeV: '저장됨' }, { head: [348, 0] }],
        ['메일까지 나갑니다. 취소한 인증이 되살아났습니다.', { t4: 'bad', mail: 'bad' }, { mailV: '인증번호 메일 도착' }, { head: [439, 0] }]
      ]
    }, {
      end: ['저장도 발송도 안 함', 'good'], start: [{}, { memV: '-', genV: '0', t3T: '비교', t4T: '그만둠' }],
      steps: [
        ['요청이 시작할 때 취소 횟수 0을 기억합니다.', { btn: 'on', t1: 'on', mem: 'on' }, { btnT: '요청 중', memV: '0' }, { head: [104, 0] }],
        ['서버가 회원을 조회하고 있습니다.', { t1: '', t2: 'on' }, {}, { head: [150, 0] }],
        ['창을 닫으면 상태를 지우고 취소 횟수를 1로 올립니다.', { dlg: 'off', btn: 'off', cut: 'on', gen: 'on' }, { btnT: '창 닫힘', genV: '1' }, { head: [234, 0] }],
        ['저장하기 직전에 비교합니다. 기억한 0과 지금 1이 다릅니다.', { t2: '', t3: 'good', mem: 'wait', gen: 'wait' }, {}, { head: [348, 0] }],
        ['그 사이 취소된 것을 알고 스스로 그만둡니다.', { t4: 'good', code: 'good', mail: 'good' }, {}, { head: [439, 0] }]
      ]
    }]
  };

  [].forEach.call(document.querySelectorAll('[data-demo]'), function (box) {
    var kind = box.dataset.demo, part = {}, first = {}, mode = 0, tries = 0, timer;
    var modes = [].slice.call(box.querySelectorAll('[data-mode]')), go = box.querySelector('[data-go]'), all = box.querySelector('[data-all]');
    var msg = box.querySelector('.demo__msg'), score = box.querySelectorAll('.demo__score dd');
    [].forEach.call(box.querySelectorAll('[data-n]'), function (el) {
      part[el.dataset.n] = el;
      first[el.dataset.n] = [el.dataset.s || '', el.tagName === 'text' ? el.textContent : null, el.getAttribute('style') || ''];
    });
    function draw(states, texts, spots) {
      Object.keys(states || {}).forEach(function (k) { part[k].dataset.s = states[k]; });
      Object.keys(texts || {}).forEach(function (k) { part[k].textContent = texts[k]; });
      Object.keys(spots || {}).forEach(function (k) { part[k].style.transform = 'translate(' + spots[k][0] + 'px, ' + spots[k][1] + 'px)'; });
    }
    function finish(end) { score[mode].textContent = end[0]; score[mode].className = 'is-' + end[1]; }
    function reset() {
      clearTimeout(timer); tries = 0; go.disabled = false; if (all) all.disabled = false;
      Object.keys(part).forEach(function (k) {
        part[k].dataset.s = first[k][0]; part[k].setAttribute('style', first[k][2]);
        if (first[k][1] !== null) part[k].textContent = first[k][1];
      });
      if (kind === 'pinder') { if (mode) draw({}, { cnt: '0번', lim: '한도 10번' }); }
      else draw.apply(null, FLOWS[kind][mode].start);
      msg.textContent = '버튼을 눌러 보세요.';
    }
    function play() {
      var flow = FLOWS[kind][mode], i = 0;
      reset(); go.disabled = true;
      (function next() {
        var s = flow.steps[i++];
        msg.textContent = s[0]; draw(s[1], s[2], s[3]);
        if (i < flow.steps.length) timer = setTimeout(next, 1500);
        else { finish(flow.end); go.disabled = false; }
      })();
    }
    // p:nder: 한 번 누르면 한 번 틀린다. 15번을 채우면 다음 누름에서 처음부터 다시 센다
    function miss() {
      if (tries === 15) reset();
      var n = ++tries, stop = mode && n > 10, st = {}, tx = { pwV: '••••••', http: stop ? '429 차단' : '401 실패', say: stop ? '잠시 뒤 다시 시도' : '비밀번호가 틀림' };
      st['c' + n] = stop ? 'stop' : !mode && n > 10 ? 'bad' : 'on'; st.pw = stop ? 'off' : 'on';
      if (mode) { tx.cnt = n + '번'; part.bar.style.transform = 'scaleX(' + Math.min(n, 10) / 10 + ')'; }
      draw(st, tx);
      msg.textContent = stop ? n + '번째 시도는 한도를 넘어 429로 막습니다.' : mode ? n + '번째 오답. DB에 횟수를 적습니다.' : n + '번째 오답. 세지 않아서 또 시도할 수 있습니다.';
      if (n === 15) finish(mode ? ['11번째부터 차단', 'good'] : ['15번 모두 시도 가능', 'bad']);
    }
    function burst() {
      if (tries === 15) reset();
      go.disabled = all.disabled = true;
      (function next() {
        miss();
        if (tries < 15) timer = setTimeout(next, 220); else go.disabled = all.disabled = false;
      })();
    }
    modes.forEach(function (b, k) {
      b.addEventListener('click', function () {
        mode = k; modes.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); reset();
      });
    });
    go.addEventListener('click', kind === 'pinder' ? miss : play);
    if (all) all.addEventListener('click', burst);
    reset();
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
