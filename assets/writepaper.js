/* One step at a time, three tabs and a progress summary. Without this script the page shows everything. */
(function () {
  var stages = [].slice.call(document.querySelectorAll('.wo-step[data-n]')); if (!stages.length) return;
  var tabs = [].slice.call(document.querySelectorAll('.wp-tabs a')), rail = [].slice.call(document.querySelectorAll('.wp-rail a'));
  var panels = ['steps', 'samples', 'progress'].map(function (id) { return document.getElementById(id); });
  var KEY = 'wp-step-v1', current = 1;
  try { current = Math.min(stages.length, Math.max(1, parseInt(localStorage.getItem(KEY), 10) || 1)); } catch (e) {}
  document.documentElement.classList.add('wp-on');

  function tab(id) {
    panels.forEach(function (p) { p.hidden = p.id !== id; if (!p.hidden) [].forEach.call(p.querySelectorAll('.reveal'), function (r) { r.classList.add('in'); }); });
    tabs.forEach(function (t) { if (t.dataset.tab === id) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    if (id === 'progress') summary();
  }
  function show(n) {
    current = n;
    stages.forEach(function (s) { s.hidden = +s.dataset.n !== n; if (!s.hidden) s.classList.add('in'); });
    rail.forEach(function (a) { if (+a.dataset.n === n) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    try { localStorage.setItem(KEY, n); } catch (e) {}
  }
  function summary() {
    var list = document.getElementById('wp-summary'); list.textContent = '';
    stages.forEach(function (s) {
      var boxes = [].slice.call(s.querySelectorAll('.wo-chk input'));
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + s.id; a.textContent = s.querySelector('h3').textContent;
      li.appendChild(a);
      li.appendChild(document.createTextNode(' ' + boxes.filter(function (b) { return b.checked; }).length + ' of ' + boxes.length));
      list.appendChild(li);
    });
  }
  function marks() { rail.forEach(function (a) { var s = stages[+a.dataset.n - 1]; a.classList.toggle('done', ![].some.call(s.querySelectorAll('.wo-chk input'), function (b) { return !b.checked; })); }); }
  function route(scroll) {
    var id = location.hash.slice(1), m = /^stage-(\d+)$/.exec(id);
    if (m && +m[1] >= 1 && +m[1] <= stages.length) { tab('steps'); show(+m[1]); }
    else if (id === 'samples' || id === 'progress') tab(id);
    else { tab('steps'); show(current); }
    if (scroll && id) document.querySelector('.wp-tabs').scrollIntoView();
  }
  stages.forEach(function (s) {
    var n = +s.dataset.n, prev = s.querySelector('.wp-prev'), next = s.querySelector('.wp-next');
    prev.hidden = n === 1; next.hidden = n === stages.length;
    prev.addEventListener('click', function () { location.hash = 'stage-' + (n - 1); });
    next.addEventListener('click', function () { location.hash = 'stage-' + (n + 1); });
  });
  document.addEventListener('change', marks);
  document.getElementById('woReset').addEventListener('click', marks);
  window.addEventListener('hashchange', function () { route(true); });
  route(false); marks();
})();
