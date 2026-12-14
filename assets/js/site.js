// 테마 토글 (블로그와 같은 localStorage 키)
document.querySelector('.theme-toggle').addEventListener('click', function () {
  var t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('theme', t); } catch (e) {}
});

// 목록: 제목 검색 + 분류 칩 (index에만 있음)
(function () {
  var search = document.querySelector('.search');
  if (!search) return;
  var rows = [].slice.call(document.querySelectorAll('.post-row'));
  var chips = [].slice.call(document.querySelectorAll('.chip'));
  var empty = document.querySelector('.empty');
  var cat = '';
  function apply() {
    var q = search.value.trim().toLowerCase(), shown = 0;
    rows.forEach(function (r) {
      var ok = (!cat || r.dataset.cat === cat) && r.textContent.toLowerCase().indexOf(q) !== -1;
      r.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown > 0;
  }
  search.addEventListener('input', apply);
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      cat = c.dataset.cat;
      chips.forEach(function (x) { x.classList.toggle('is-on', x === c); });
      apply();
    });
  });
})();
