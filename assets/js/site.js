// 테마 토글 (블로그와 같은 localStorage 키)
document.querySelector('.theme-toggle').addEventListener('click', function () {
  var t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('theme', t); } catch (e) {}
});

// 목록: 제목 검색 + 직군 칩 → 세부 역량 칩 (index에만 있음)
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
      var ok = (!cat || r.dataset.cat === cat) && (!comp || r.dataset.comp === comp) && r.textContent.toLowerCase().indexOf(q) !== -1;
      r.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown > 0;
  }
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
