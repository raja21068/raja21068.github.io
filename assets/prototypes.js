/* Homepage research prototypes: choose a project on the left, see it on the right. Without JavaScript every project is shown. */
(function () {
  var box = document.getElementById('rp'); if (!box) return;
  var list = box.querySelector('.rp-list'), tabs = [].slice.call(box.querySelectorAll('.rp-tab')), panels = [].slice.call(box.querySelectorAll('.rp-panel'));
  function show(n, focus) {
    tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; panels[i].hidden = i !== n; });
    /* on phones the names are one row to swipe: keep the chosen name in view, without moving the page */
    list.scrollLeft = tabs[n].offsetLeft - list.offsetLeft - 18;
    if (focus) tabs[n].focus({ preventScroll: true });
  }
  list.setAttribute('role', 'tablist'); box.classList.add('rp-on');
  tabs.forEach(function (t, i) {
    t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', panels[i].id); panels[i].setAttribute('role', 'tabpanel'); panels[i].setAttribute('aria-labelledby', t.id);
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) {
      var k = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return; e.preventDefault(); show((k + tabs.length) % tabs.length, true);
    });
  });
  show(0);
}());
