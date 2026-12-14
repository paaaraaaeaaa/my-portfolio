// 테마 토글 (블로그와 같은 localStorage 키)
document.querySelector('.theme-toggle').addEventListener('click', function () {
  var t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('theme', t); } catch (e) {}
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
