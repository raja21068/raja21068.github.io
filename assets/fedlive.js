/* Live federated-learning toy: 7 simulated hospitals train one logistic-regression model on synthetic data.
   Everything is computed in the browser. Click a hospital to make it send label-flipped updates. */
(function () {
  var root = document.getElementById('fedlive'); if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg', N = 7, R = 20, PER = 60, EPOCHS = 5, LR = 0.5;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var r = rng(11);
  function gauss() { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var base = [], i, k;
  for (i = 0; i < N; i++) { var rows = []; for (k = 0; k < PER; k++) rows.push({ y: k % 2, n1: gauss(), n2: gauss() }); base.push({ sx: r() * 2 - 1, sy: r() * 2 - 1, rows: rows }); }
  var test = []; for (k = 0; k < 400; k++) test.push({ y: k % 2, x1: (k % 2 ? 1 : -1) + gauss(), x2: (k % 2 ? 1 : -1) + gauss() });
  var S = { poisoned: {}, robust: false, het: 0.7, playing: false, shown: 0, t0: 0, raf: 0, started: false };
  var sim = {};
  function sig(z) { return 1 / (1 + Math.exp(-z)); }
  function clients() { return base.map(function (c) { return c.rows.map(function (d) { var m = d.y ? 1 : -1; return { y: d.y, x1: m + d.n1 + c.sx * S.het * 1.6, x2: m + d.n2 + c.sy * S.het * 1.6 }; }); }); }
  function local(w, data, flip) {
    var a = w.slice(), n = data.length;
    for (var e = 0; e < EPOCHS; e++) { var g0 = 0, g1 = 0, g2 = 0;
      for (var j = 0; j < n; j++) { var d = data[j], y = flip ? 1 - d.y : d.y, er = sig(a[0] + a[1] * d.x1 + a[2] * d.x2) - y; g0 += er; g1 += er * d.x1; g2 += er * d.x2; }
      a[0] -= LR * g0 / n; a[1] -= LR * g1 / n; a[2] -= LR * g2 / n; }
    return a;
  }
  function median(v) { var s = v.slice().sort(function (a, b) { return a - b; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function acc(w) { var ok = 0; for (var j = 0; j < test.length; j++) { var d = test[j]; if ((sig(w[0] + w[1] * d.x1 + w[2] * d.x2) > 0.5 ? 1 : 0) === d.y) ok++; } return ok / test.length; }
  function run(robust) {
    var data = clients(), w = [0, 0, 0], out = [acc(w)];
    for (var t = 0; t < R; t++) {
      var ups = data.map(function (d, c) { return local(w, d, !!S.poisoned[c]); });
      w = [0, 1, 2].map(function (p) { var col = ups.map(function (u) { return u[p]; }); return robust ? median(col) : col.reduce(function (a, b) { return a + b; }, 0) / N; });
      out.push(acc(w));
    }
    return out;
  }
  function recompute() { sim.mean = run(false); sim.med = run(true); }
  /* ---------- drawing ---------- */
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var q in a) e.setAttribute(q, a[q]); if (p) p.appendChild(e); return e; }
  var net = $('fl-net-svg'), ch = $('fl-chart-svg'), cx = 210, cy = 165, rad = 122, nodes = [], packets = [], server;
  function buildNet() {
    net.innerHTML = '';
    for (var c = 0; c < N; c++) { var ang = -Math.PI / 2 + c * 2 * Math.PI / N; el('line', { x1: cx, y1: cy, x2: cx + rad * Math.cos(ang), y2: cy + rad * Math.sin(ang), stroke: '#1D1F1E', 'stroke-opacity': .25, 'stroke-width': 1.5 }, net); }
    server = el('g', {}, net); el('circle', { cx: cx, cy: cy, r: 40, fill: '#1D1F1E' }, server);
    el('text', { x: cx, y: cy - 2, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 700 }, server).textContent = 'Server';
    el('text', { x: cx, y: cy + 13, 'text-anchor': 'middle', fill: '#fff', 'font-size': 10, opacity: .8 }, server).textContent = 'combines';
    for (c = 0; c < N; c++) {
      (function (c) {
        var a = -Math.PI / 2 + c * 2 * Math.PI / N, x = cx + rad * Math.cos(a), y = cy + rad * Math.sin(a);
        var g = el('g', { role: 'button', tabindex: 0, 'aria-pressed': 'false', 'aria-label': 'Hospital ' + (c + 1) + ': click to make it send bad updates', style: 'cursor:pointer' }, net);
        var circ = el('circle', { cx: x, cy: y, r: 25, fill: '#FBF8F0', stroke: '#1D1F1E', 'stroke-width': 2.2 }, g);
        el('path', { d: 'M' + (x - 7) + ' ' + (y + 7) + 'h14v-12h-5v-4h-4v4h-5z', fill: 'none', stroke: '#1D1F1E', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, g);
        var lab = el('text', { x: x, y: y + 40, 'text-anchor': 'middle', 'font-size': 11, fill: '#555' }, g); lab.textContent = 'H' + (c + 1);
        function tog() { S.poisoned[c] = !S.poisoned[c]; if (!S.poisoned[c]) delete S.poisoned[c]; changed(); }
        g.addEventListener('click', tog); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
        nodes.push({ g: g, circ: circ, x: x, y: y, lab: lab });
      })(c);
    }
    packets = nodes.map(function () { return el('circle', { r: 5, cx: -20, cy: -20, fill: '#1D1F1E' }, net); });
  }
  function styleNodes() {
    var n = 0; nodes.forEach(function (o, c) { var p = !!S.poisoned[c]; n += p ? 1 : 0; o.circ.setAttribute('fill', p ? '#C8372B' : '#FBF8F0'); o.circ.setAttribute('stroke', p ? '#8f2018' : '#1D1F1E'); o.g.setAttribute('aria-pressed', p); o.lab.textContent = p ? 'H' + (c + 1) + ' bad' : 'H' + (c + 1); o.lab.setAttribute('fill', p ? '#C8372B' : '#555'); });
    return n;
  }
  var CW = 420, CH = 250, L = 38, T = 14, Rt = 12, B = 30;
  function X(t) { return L + t / R * (CW - L - Rt); } function Y(a) { return T + (1 - (a - .3) / .7) * (CH - T - B); }
  function path(arr, upto) { var d = ''; for (var t = 0; t <= upto; t++) d += (t ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(arr[t]).toFixed(1); return d; }
  var lineCur, lineAlt, dotCur;
  function buildChart() {
    ch.innerHTML = '';
    [.4, .6, .8, 1].forEach(function (v) { el('line', { x1: L, x2: CW - Rt, y1: Y(v), y2: Y(v), stroke: '#1D1F1E', 'stroke-opacity': .1 }, ch); el('text', { x: L - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 10, fill: '#666' }, ch).textContent = Math.round(v * 100) + '%'; });
    el('text', { x: (L + CW - Rt) / 2, y: CH - 6, 'text-anchor': 'middle', 'font-size': 10, fill: '#666' }, ch).textContent = 'Training round';
    el('line', { x1: L, x2: CW - Rt, y1: Y(.5), y2: Y(.5), stroke: '#C8372B', 'stroke-opacity': .35, 'stroke-dasharray': '2 4' }, ch);
    lineAlt = el('path', { fill: 'none', stroke: '#8a8577', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, ch);
    lineCur = el('path', { fill: 'none', stroke: '#1D1F1E', 'stroke-width': 3, 'stroke-linejoin': 'round' }, ch);
    dotCur = el('circle', { r: 5, fill: '#C8372B' }, ch);
  }
  function cur() { return S.robust ? sim.med : sim.mean; } function alt() { return S.robust ? sim.mean : sim.med; }
  function pct(v) { return Math.round(v * 100) + '%'; }
  function drawChart() {
    var c = cur(), a = alt(), s = Math.min(S.shown, R);
    lineCur.setAttribute('d', path(c, s)); lineAlt.setAttribute('d', path(a, s));
    dotCur.setAttribute('cx', X(s)); dotCur.setAttribute('cy', Y(c[s]));
    $('fl-acc').textContent = pct(c[s]); $('fl-round').textContent = s + ' / ' + R;
  }
  function readout() {
    var n = Object.keys(S.poisoned).length, c = cur(), a = alt(), name = S.robust ? 'Median' : 'Average', other = S.robust ? 'average' : 'median';
    var msg;
    if (n === 0) msg = 'No hospital is attacking. After ' + R + ' rounds the shared model reaches ' + pct(c[R]) + ' accuracy on a held-out synthetic test set, and no hospital ever sent its data.';
    else msg = n + ' of ' + N + ' hospitals send bad updates. ' + name + ' combining ends at ' + pct(c[R]) + '; the ' + other + ' rule would end at ' + pct(a[R]) + '.';
    $('fl-read').textContent = msg;
  }
  /* ---------- game layer: goal, result, score ---------- */
  var G = { best: 0, broke: false, done: false };
  function game() {
    var n = Object.keys(S.poisoned).length, c = cur(), a = alt(), box = $('fl-game'); if (!box) return;
    var t, cls = '';
    if (n === 0) { t = '<b>Mission:</b> break the shared AI. Click hospitals to make them send bad updates. Goal: push its accuracy below 60%.'; }
    else if (!G.done) { t = '<b>' + n + ' hospital' + (n > 1 ? 's' : '') + ' attacking&hellip;</b> watch the chart.'; }
    else if (!S.robust) {
      if (c[R] < .6) { cls = 'bad'; t = '<b>You broke it.</b> With ' + n + ' bad hospital' + (n > 1 ? 's' : '') + ' the average rule fell to ' + pct(c[R]) + '. ' + (sim.med[R] >= .8 ? 'Now tick <b>Defend with the median</b> and see if it recovers.' : 'Even the median rule cannot save it here (try it): a vote fails once bad hospitals are about half or more.'); if (!G.best || n < G.best) G.best = n; G.broke = true; }
      else { t = '<b>Still standing</b> at ' + pct(c[R]) + '. ' + n + ' attacker' + (n > 1 ? 's are' : ' is') + ' not enough. Click more hospitals.'; }
    } else {
      if (c[R] >= .8) { cls = 'good'; t = '<b>Defended.</b> The median rule kept accuracy at ' + pct(c[R]) + ' against ' + n + ' bad hospital' + (n > 1 ? 's' : '') + '; the average rule would have ended at ' + pct(a[R]) + '.'; }
      else { cls = 'bad'; t = 'The median fell to ' + pct(c[R]) + ' too. With ' + n + ' of ' + N + ' hospitals bad, no vote can fix it: this defence only works while most hospitals are honest. Try fewer attackers.'; }
    }
    box.className = 'fl-game ' + cls; box.innerHTML = t;
    var sc = $('fl-score'); if (sc) sc.textContent = G.best ? 'Fewest attackers that broke the average rule: ' + G.best + ' of ' + N : '';
  }
  /* ---------- animation ---------- */
  var DUR = 950;
  function stop() { S.playing = false; cancelAnimationFrame(S.raf); packets.forEach(function (p) { p.setAttribute('cx', -20); }); $('fl-play').textContent = S.shown >= R ? 'Replay' : 'Play'; }
  function frame(now) {
    if (!S.playing) return;
    var el0 = now - S.t0, ph = el0 / DUR, target = Math.floor(ph);
    if (target >= R) { S.shown = R; drawChart(); stop(); readout(); G.done = true; game(); return; }
    var f = ph - target;
    if (S.shown !== target + (f > .5 ? 1 : 0)) { S.shown = target + (f > .5 ? 1 : 0); drawChart(); }
    nodes.forEach(function (o, c) {
      var out = f < .45, p = out ? f / .45 : f > .55 ? 1 - (f - .55) / .45 : 0, e = p * p * (3 - 2 * p);
      var pk = packets[c]; pk.setAttribute('fill', S.poisoned[c] && out ? '#C8372B' : '#1D1F1E');
      if (f >= .45 && f <= .55) { pk.setAttribute('cx', cx); pk.setAttribute('cy', cy); }
      else { pk.setAttribute('cx', o.x + (cx - o.x) * e); pk.setAttribute('cy', o.y + (cy - o.y) * e); }
    });
    S.raf = requestAnimationFrame(frame);
  }
  function play() {
    if (reduce) { S.shown = R; drawChart(); readout(); stop(); G.done = true; game(); return; }
    if (S.shown >= R) S.shown = 0;
    S.playing = true; $('fl-play').textContent = 'Pause'; S.t0 = performance.now() - S.shown * DUR; S.raf = requestAnimationFrame(frame);
  }
  function changed() { var n = styleNodes(); S.hinted = true; var hn = nodes[2]; if (hn) hn.g.classList.remove('fl-hint'); G.done = false; recompute(); stop(); S.shown = 0; drawChart(); readout(); game(); $('fl-poison').textContent = n ? 'Clear attackers' : 'Poison 3 hospitals'; play(); }
  $('fl-play').addEventListener('click', function () { if (S.playing) stop(); else play(); });
  $('fl-poison').addEventListener('click', function () { if (Object.keys(S.poisoned).length) S.poisoned = {}; else S.poisoned = { 1: true, 3: true, 5: true }; changed(); });
  $('fl-robust').addEventListener('change', function (e) { S.robust = e.target.checked; changed(); });
  $('fl-het').addEventListener('change', function (e) { S.het = parseFloat(e.target.value); changed(); });
  $('fl-reset').addEventListener('click', function () { S.poisoned = {}; S.robust = false; S.het = .7; $('fl-robust').checked = false; $('fl-het').value = '0.7'; changed(); });
  buildNet(); buildChart(); styleNodes(); recompute(); S.shown = reduce ? R : 0; drawChart(); readout(); if (nodes[2]) nodes[2].g.classList.add('fl-hint'); game();
  if ('IntersectionObserver' in window && !reduce) { new IntersectionObserver(function (es, ob) { if (es[0].isIntersecting && !S.started) { S.started = true; play(); ob.disconnect(); } }, { threshold: .4 }).observe(root); }
  window.__fedlive = { sim: function () { return { mean: sim.mean, med: sim.med }; }, S: S };
})();
