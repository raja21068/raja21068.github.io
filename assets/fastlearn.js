/* Fast AI home: search the guides, and remember which ones were opened in this browser. */
(function () {
  var links = [].slice.call(document.querySelectorAll('.fl-g'));
  if (!links.length) return;
  var KEY = 'fl:v1:opened', q = document.getElementById('fl-q'), count = document.getElementById('fl-count');
  var routes = [].slice.call(document.querySelectorAll('.fl-route'));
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
    var name = links.filter(function (a) { return a.getAttribute('href') === last; })[0].textContent;
    var l = document.getElementById('fl-last'); l.textContent = name; l.href = last;
    document.getElementById('fl-resume').href = last;
    document.getElementById('fl-done').textContent = list.length + ' of ' + links.length + ' guides opened';
    document.getElementById('fl-fill').style.width = (100 * list.length / links.length) + '%';
  }
  q.addEventListener('input', function () {
    var words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    routes.forEach(function (r) {
      var title = r.querySelector('h3').textContent.toLowerCase(), any = false, hidden = false;
      [].forEach.call(r.querySelectorAll('li'), function (li) {
        var text = li.textContent.toLowerCase() + ' ' + title;
        var hit = words.every(function (w) { return text.indexOf(w) > -1; });
        li.hidden = !hit;
        if (hit) { any = true; shown++; }
      });
      r.hidden = !any;
      var d = r.querySelector('details');
      d.open = words.length > 0;
    });
    count.textContent = !words.length ? '' : shown ? shown + (shown === 1 ? ' guide matches' : ' guides match') : 'No guide matches that. Try one word, such as slides or email.';
  });
  window.addEventListener('pageshow', cont);
  cont();
})();
