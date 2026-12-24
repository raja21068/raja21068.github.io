/* Fast AI home: search the guides, and remember which ones were opened in this browser. */
(function () {
  var links = [].slice.call(document.querySelectorAll('.fl-g'));
  if (!links.length) return;
  var KEY = 'fl:v1:opened', q = document.getElementById('fl-q'), count = document.getElementById('fl-count');
  var routes = [].slice.call(document.querySelectorAll('.fl-cat'));
  function opened() { try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  links.forEach(function (a) {
    a.addEventListener('click', function () {
      var href = a.getAttribute('href'), list = opened().filter(function (x) { return x !== href; });
      list.push(href);
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    });
  });
  function cont() {
    var list = opened().filter(function (h) { return links.some(function (a) { return a.getAttribute('href') === h; }); });
    var box = document.getElementById('fl-cont');
    box.hidden = !list.length;
    if (!list.length) return;
    var last = list[list.length - 1];
    var name = links.filter(function (a) { return a.getAttribute('href') === last; })[0].querySelector('b').textContent;
    var l = document.getElementById('fl-last'); l.textContent = name; l.href = last;
    document.getElementById('fl-resume').href = last;
    document.getElementById('fl-done').textContent = list.length + ' of ' + links.length + ' guides opened';
    document.getElementById('fl-fill').style.width = (100 * list.length / links.length) + '%';
  }
  var tabs = [].slice.call(document.querySelectorAll('.fl-tabs button')), cat = '';
  function filter() {
    var words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    routes.forEach(function (r) {
      var title = r.querySelector('h3').textContent.toLowerCase(), any = false;
      [].forEach.call(r.querySelectorAll('li'), function (li) {
        var a=li.querySelector('a'), alias=a ? (a.getAttribute('href')||'').replace(/[-.]/g,' ') : '';
        if(a&&a.getAttribute('href')==='ai-slides.html')alias+=' ppt powerpoint presentation';
        var text = li.textContent.toLowerCase() + ' ' + title + ' ' + alias;
        var hit = words.every(function (w) { return text.indexOf(w) > -1; });
        li.hidden = !hit;
        if (hit) { any = true; }
      });
      r.hidden = !any || (!words.length && cat !== '' && r.dataset.cat !== cat);
      if (!r.hidden) shown += r.querySelectorAll('li:not([hidden])').length;
    });
    count.textContent = !words.length ? (cat ? shown + ' guides in this path' : '') : shown ? shown + (shown === 1 ? ' guide matches' : ' guides match') : 'No guide matches that. Try one word, such as slides or email.';
  }
  function pick(k) {
    cat = k;
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.cat === k)); });
    filter();
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { q.value = ''; pick(t.dataset.cat); if(t.dataset.cat){var section=routes.find(function(r){return r.dataset.cat===t.dataset.cat;});if(section)section.scrollIntoView({block:'start'});} }); });
  q.addEventListener('input', function () { pick(''); });
  function routeHash(){var id=location.hash.slice(1),section=routes.find(function(r){return r.id===id;});if(section){q.value='';pick('');requestAnimationFrame(function(){section.scrollIntoView({block:'start'});});}}
  window.addEventListener('hashchange',routeHash);window.addEventListener('pageshow',function(){cont();routeHash();});
  cont();routeHash();
})();
