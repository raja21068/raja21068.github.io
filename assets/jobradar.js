/* Job match demo: a plain word-overlap score between a CV and a job ad, worked out in the browser.
   It is far cruder than a real applicant tracker or an AI, but it shows the idea. Nothing is sent anywhere. */
(function (root) {
  'use strict';
  var STOP = ('the and for with you your our are will from that this have has not but who can all any per its was were been being into out over under more most such than then them they their these those what when where which while about also very just may might must should would could able ability strong skills skill experience experienced years year required preferred including include includes work working works team teams role position job looking join company candidate candidates responsibilities requirements plus good great etc new use used using make help support within across both each other well one two three based need needs needed want wanted growing like get gets') .split(' ');
  var SHORT = { ai: 1, ml: 1, bi: 1, qa: 1, ui: 1, ux: 1, hr: 1, r: 1, c: 1, js: 1, it: 0 };
  var stopSet = {}; STOP.forEach(function (w) { stopSet[w] = 1; });
  function stem(w) {
    if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 6 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 5 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 4 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function terms(text) {
    var seen = {}, out = [];
    String(text).toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').split(' ').forEach(function (w) {
      if (!w || /^\d+$/.test(w)) return;
      if (w.length < 3 && !SHORT[w]) return;
      if (stopSet[w]) return;
      var s = stem(w); if (stopSet[s] || seen[s]) return; seen[s] = 1; out.push({ s: s, w: w });
    });
    return out;
  }
  function score(cv, ad) {
    var have = {}; terms(cv).forEach(function (t) { have[t.s] = 1; });
    var want = terms(ad), hit = [], miss = [];
    want.forEach(function (t) { (have[t.s] ? hit : miss).push(t.w); });
    var ratio = want.length ? hit.length / want.length : 0;
    var stars = ratio >= .5 ? 5 : ratio >= .38 ? 4 : ratio >= .26 ? 3 : ratio >= .14 ? 2 : 1;
    return { ratio: ratio, stars: stars, hit: hit, miss: miss, total: want.length };
  }
  root.JR = { score: score, terms: terms };
  if (typeof module !== 'undefined') module.exports = root.JR;

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('jr-go')) return;
  var VERDICT = ['', 'Skip it', 'Probably skip', 'Maybe, if you want it', 'Apply', 'Apply first'];
  function chip(t, cls) { var s = document.createElement('span'); s.className = 'jr-chip ' + cls; s.textContent = t; return s; }
  function run() {
    var cv = $('jr-cv').value, box = $('jr-out'), ads = [].slice.call(document.querySelectorAll('.jr-ad'));
    var rows = ads.map(function (a) { var ad = a.querySelector('textarea').value, t = (ad.split(/[\n.]/)[0] || 'Job').trim().slice(0, 60); return { t: t, r: score(cv, ad) }; });
    rows.sort(function (a, b) { return b.r.ratio - a.r.ratio; });
    box.textContent = '';
    rows.forEach(function (x, i) {
      var c = document.createElement('div'); c.className = 'jr-res s' + x.r.stars;
      var h = document.createElement('div'); h.className = 'jr-rh';
      var n = document.createElement('b'); n.textContent = (i + 1) + '. ' + x.t; h.appendChild(n);
      var st = document.createElement('span'); st.className = 'jr-stars'; st.setAttribute('aria-label', x.r.stars + ' out of 5'); st.textContent = '\u2605'.repeat(x.r.stars) + '\u2606'.repeat(5 - x.r.stars); h.appendChild(st);
      c.appendChild(h);
      var p = document.createElement('p'); p.className = 'jr-v'; p.textContent = VERDICT[x.r.stars] + ': ' + x.r.hit.length + ' of ' + x.r.total + ' words in the ad appear in your CV.'; c.appendChild(p);
      var a = document.createElement('div'); a.className = 'jr-chips'; var l1 = document.createElement('small'); l1.textContent = 'Already in your CV'; a.appendChild(l1);
      x.r.hit.slice(0, 14).forEach(function (w) { a.appendChild(chip(w, 'ok')); }); if (!x.r.hit.length) a.appendChild(chip('nothing yet', 'no')); c.appendChild(a);
      var b = document.createElement('div'); b.className = 'jr-chips'; var l2 = document.createElement('small'); l2.textContent = 'In the ad, not in your CV (add a word only if it is true)'; b.appendChild(l2);
      x.r.miss.slice(0, 14).forEach(function (w) { b.appendChild(chip(w, 'no')); }); if (!x.r.miss.length) b.appendChild(chip('none', 'ok')); c.appendChild(b);
      box.appendChild(c);
    });
    box.hidden = false; $('jr-note').hidden = false;
  }
  $('jr-go').addEventListener('click', run);
  $('jr-reset').addEventListener('click', function () { [].forEach.call(document.querySelectorAll('[data-jr-default]'), function (t) { t.value = t.getAttribute('data-jr-default'); }); $('jr-out').textContent = ''; $('jr-out').hidden = true; $('jr-note').hidden = true; });
})(typeof window !== 'undefined' ? window : this);
