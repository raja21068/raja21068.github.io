// Tabs and search for tools.html. Without this script every group is shown.
(function () {
  'use strict';
  var groups = [].slice.call(document.querySelectorAll('.tl-group'));
  var tabs = [].slice.call(document.querySelectorAll('.tl-tabs button'));
  var q = document.getElementById('tl-q'), none = document.getElementById('tl-none');
  function groupFromHash() {
    var id = location.hash.slice(1), target = document.getElementById(id);
    var group = target && target.closest('.tl-group');
    return group ? group.id : id;
  }
  var tab = groupFromHash();
  if (!groups.some(function (g) { return g.id === tab; })) tab = groups[0].id;
  function show() {
    var words = q.value.trim().toLowerCase(), found = 0;
    groups.forEach(function (g) {
      var name = g.querySelector('h2').textContent.toLowerCase(), n = 0;
      [].forEach.call(g.querySelectorAll('li'), function (li) {
        li.hidden = !!words && (li.textContent + ' ' + name).toLowerCase().indexOf(words) < 0;
        if (!li.hidden) n++;
      });
      g.hidden = words ? !n : g.id !== tab;
      found += n;
    });
    tabs.forEach(function (b) { b.setAttribute('aria-pressed', String(!words && b.dataset.tab === tab)); });
    none.hidden = !(words && !found);
  }
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      tab = b.dataset.tab; q.value = '';
      history.replaceState(null, '', '#' + tab);
      show();
    });
  });
  function routeGroup() {
    var group = groupFromHash(), target = document.getElementById(location.hash.slice(1));
    if (groups.some(function(g){return g.id===group;})) { tab=group; q.value=''; show(); }
    if(target && target.closest('.tl-group')) requestAnimationFrame(function(){target.scrollIntoView({block:'start'});});
  }
  q.addEventListener('input', show);
  window.addEventListener('hashchange', routeGroup);
  show(); routeGroup();
})();
