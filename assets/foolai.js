/* Fool the AI: draw a shape, a tiny shape matcher guesses it, then try to trick it.
   The matcher is a classic one-stroke template recogniser (the "$1" idea): resample the path,
   rotate, stretch to a square, then compare point by point with stored shapes.
   Runs entirely in the page. Nothing you draw is sent anywhere. */
(function (root) {
  'use strict';
  var N = 64;

  /* ---------- recogniser (pure functions, testable in Node) ---------- */
  function pathLen(p) { var d = 0; for (var i = 1; i < p.length; i++) d += dist(p[i - 1], p[i]); return d; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function resample(pts, n) {
    var I = pathLen(pts) / (n - 1), D = 0, out = [pts[0]], p = pts.slice();
    for (var i = 1; i < p.length; i++) {
      var d = dist(p[i - 1], p[i]);
      if (D + d >= I && d > 0) {
        var t = (I - D) / d, q = { x: p[i - 1].x + t * (p[i].x - p[i - 1].x), y: p[i - 1].y + t * (p[i].y - p[i - 1].y) };
        out.push(q); p.splice(i, 0, q); D = 0;
      } else D += d;
    }
    while (out.length < n) out.push(p[p.length - 1]);
    return out.slice(0, n);
  }
  function centroid(p) { var x = 0, y = 0; p.forEach(function (q) { x += q.x; y += q.y; }); return { x: x / p.length, y: y / p.length }; }
  function rotateBy(p, a) {
    var c = centroid(p), cs = Math.cos(a), sn = Math.sin(a);
    return p.map(function (q) { var dx = q.x - c.x, dy = q.y - c.y; return { x: dx * cs - dy * sn + c.x, y: dx * sn + dy * cs + c.y }; });
  }
  function scaleToSquare(p) {
    var mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
    p.forEach(function (q) { mnx = Math.min(mnx, q.x); mxx = Math.max(mxx, q.x); mny = Math.min(mny, q.y); mxy = Math.max(mxy, q.y); });
    var w = Math.max(mxx - mnx, 1e-6), h = Math.max(mxy - mny, 1e-6);
    return p.map(function (q) { return { x: (q.x - mnx) / w, y: (q.y - mny) / h }; });
  }
  function toOrigin(p) { var c = centroid(p); return p.map(function (q) { return { x: q.x - c.x, y: q.y - c.y }; }); }
  function normalise(pts) {
    var p = resample(pts, N), c = centroid(p);
    p = rotateBy(p, -Math.atan2(c.y - p[0].y, c.x - p[0].x));
    return toOrigin(scaleToSquare(p));
  }
  function avgDist(a, b) { var d = 0; for (var i = 0; i < a.length; i++) d += dist(a[i], b[i]); return d / a.length; }

  function poly(v, closed) { var o = v.slice(); if (closed) o.push(v[0]); return o.map(function (q) { return { x: q[0], y: q[1] }; }); }
  function circle() { var o = []; for (var i = 0; i <= 80; i++) { var a = i / 80 * 2 * Math.PI; o.push({ x: Math.cos(a), y: Math.sin(a) }); } return o; }
  function starPts(order, R, r) {
    var v = [];
    if (order === 'line') { [0, 2, 4, 1, 3].forEach(function (k) { var a = -Math.PI / 2 + k * 2 * Math.PI / 5; v.push([Math.cos(a), Math.sin(a)]); }); }
    else { for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r : R; v.push([rr * Math.cos(a), rr * Math.sin(a)]); } }
    return poly(v, true);
  }
  var SHAPES = {
    circle: { name: 'Circle', paths: [circle()] },
    triangle: { name: 'Triangle', paths: [poly([[0, -1], [0.9, 0.7], [-0.9, 0.7]], true)] },
    square: { name: 'Square', paths: [poly([[-1, -1], [1, -1], [1, 1], [-1, 1]], true)] },
    star: { name: 'Star', paths: [starPts('line', 1), starPts('outline', 1, 0.42)] },
    zigzag: { name: 'Zigzag', paths: [poly([[0, 1], [1, 0], [2, 1], [3, 0], [4, 1], [5, 0]], false)] }
  };
  var TEMPLATES = [];
  Object.keys(SHAPES).forEach(function (key) {
    SHAPES[key].paths.forEach(function (path) {
      var base = resample(path, N), closed = dist(path[0], path[path.length - 1]) < 1e-6;
      var dirs = [base, base.slice().reverse()];
      dirs.forEach(function (seq) {
        var starts = closed ? 16 : 1;
        for (var s = 0; s < starts; s++) {
          var off = Math.floor(s * N / starts), rot = seq.slice(off).concat(seq.slice(0, off));
          TEMPLATES.push({ key: key, pts: normalise(rot) });
        }
      });
    });
  });

  var HALF_DIAG = 0.5 * Math.sqrt(2), K = 14;
  function recognise(pts) {
    if (!pts || pts.length < 4 || pathLen(pts) < 1e-3) return null;
    var cand = normalise(pts), best = {}, bestT = {};
    TEMPLATES.forEach(function (t) {
      var s = 1 - avgDist(cand, t.pts) / HALF_DIAG;
      if (best[t.key] === undefined || s > best[t.key]) { best[t.key] = s; bestT[t.key] = t; }
    });
    var keys = Object.keys(best), sum = 0, e = {};
    keys.forEach(function (k) { e[k] = Math.exp(K * best[k]); sum += e[k]; });
    var list = keys.map(function (k) { return { key: k, name: SHAPES[k].name, conf: e[k] / sum, score: best[k] }; })
      .sort(function (a, b) { return b.conf - a.conf; });
    return { list: list, top: list[0], cand: cand, match: bestT[list[0].key].pts };
  }

  var api = { recognise: recognise, SHAPES: SHAPES, pathLen: pathLen };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- the game (browser only) ---------- */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var root = document.getElementById('foolai'); if (!root) return;
    var $ = function (id) { return document.getElementById(id); };
    var cv = $('fa-cv'), ctx = cv.getContext('2d'), eye = $('fa-eye'), ex = eye.getContext('2d');
    var ROUNDS = [
      { mode: 'read', t: 'circle' }, { mode: 'read', t: 'triangle' }, { mode: 'read', t: 'star' },
      { mode: 'fool', t: 'star' }, { mode: 'fool', t: 'triangle' }, { mode: 'fool', t: 'circle' }
    ];
    var idx = 0, score = 0, tries = 0, won = false, drawing = false, pts = [], last = null, size = 360;

    function fit() {
      var w = Math.min(cv.parentNode.clientWidth, 420), dpr = window.devicePixelRatio || 1;
      size = w; cv.style.width = w + 'px'; cv.style.height = w + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    }
    function ink(p, c, wd) {
      if (p.length < 2) return; ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y); for (var i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y); ctx.stroke();
    }
    function redraw() { ctx.clearRect(0, 0, size, size); ink(pts, '#1D1F1E', 5); }
    function eyeDraw(res) {
      var w = eye.width; ex.clearRect(0, 0, w, w);
      ex.strokeStyle = '#e4dcc6'; ex.lineWidth = 1; ex.strokeRect(.5, .5, w - 1, w - 1);
      if (!res) return;
      function to(p) { return p.map(function (q) { return { x: (q.x + .5) * (w - 16) + 8, y: (q.y + .5) * (w - 16) + 8 }; }); }
      function line(p, c, wd, dash) { ex.setLineDash(dash || []); ex.strokeStyle = c; ex.lineWidth = wd; ex.beginPath(); p.forEach(function (q, i) { i ? ex.lineTo(q.x, q.y) : ex.moveTo(q.x, q.y); }); ex.stroke(); }
      line(to(res.match), '#1E6F6B', 2, [4, 4]); line(to(res.cand), '#C8372B', 2.4);
      ex.setLineDash([]);
    }
    function bars(res) {
      var h = '';
      (res ? res.list.slice(0, 3) : [{ name: '…', conf: 0 }, { name: '…', conf: 0 }, { name: '…', conf: 0 }]).forEach(function (r, i) {
        var pc = Math.round(r.conf * 100);
        h += '<div class="ga-bar' + (i === 0 && res ? ' top' : '') + '"><span>' + r.name + '</span><i><b style="width:' + pc + '%"></b></i><em>' + (res ? pc + '%' : '') + '</em></div>';
      });
      $('fa-bars').innerHTML = h;
    }
    function say(t, cls) { var m = $('fa-msg'); m.className = 'ga-msg' + (cls ? ' ' + cls : ''); m.innerHTML = t; }
    function show(id, on) { $(id).hidden = !on; }
    function newRound() {
      var r = ROUNDS[idx]; ['fa-bars', 'fa-msg'].forEach(function (i) { $(i).hidden = false; }); root.querySelector('.ga-seeing').hidden = false; tries = 0; won = false; pts = []; redraw(); eyeDraw(null); bars(null);
      var nm = SHAPES[r.t].name.toLowerCase();
      $('fa-round').textContent = 'Round ' + (idx + 1) + ' of ' + ROUNDS.length;
      $('fa-task').innerHTML = r.mode === 'read'
        ? 'Draw a <b>' + nm + '</b>. Can the AI read it?'
        : 'Fool it: draw a <b>' + nm + '</b> that <b>you</b> can still see, but the AI gets <b>wrong</b>.';
      $('fa-task').className = 'ga-task ' + r.mode;
      say(r.mode === 'read' ? 'One stroke, without lifting. Let go to ask the AI.' : 'Try a wobbly one, a squashed one, a corner left open. It has to still look like a ' + nm + ' to you.');
      show('fa-yn', false); show('fa-next', false); show('fa-end', false);
    }
    function finishRound(txt, cls) { say(txt, cls); show('fa-yn', false); show('fa-next', true); $('fa-next').textContent = idx === ROUNDS.length - 1 ? 'See my score' : 'Next round →'; }
    function judge() {
      if (pathLen(pts) < size * 0.5) { say('That is too short. Draw it bigger.'); return; }
      var res = recognise(pts), r = ROUNDS[idx]; if (!res) return;
      tries++; bars(res); eyeDraw(res);
      if (window.innerWidth <= 820) setTimeout(function () { var m = $('fa-bars'); m.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
      var top = res.top, nm = SHAPES[r.t].name, pc = Math.round(top.conf * 100), hit = top.key === r.t;
      if (r.mode === 'read') {
        if (hit) { if (!won) { won = true; score++; } finishRound('The AI read it: <b>' + top.name + '</b>, ' + pc + '% sure. A point for you.', 'good'); }
        else { say('The AI thought it was a <b>' + top.name + '</b> (' + pc + '%). You can try again' + (tries > 1 ? ', or move on.' : '.')); if (tries > 1) show('fa-next', true), $('fa-next').textContent = 'Skip →'; }
      } else {
        if (hit) { say('The AI saw straight through it: <b>' + nm + '</b>, ' + pc + '%. Bend it more. Open a corner, squash it, add a wobble.'); if (tries > 2) show('fa-next', true), $('fa-next').textContent = 'Skip →'; }
        else { say('The AI says <b>' + top.name + '</b> (' + pc + '%). Does your drawing still look like a ' + nm.toLowerCase() + ' to you?'); show('fa-yn', true); }
      }
    }
    function end() {
      show('fa-yn', false); show('fa-next', false); show('fa-end', true);
      $('fa-end-score').textContent = score + ' / ' + ROUNDS.length;
      var mood = score >= 5 ? 'You read the AI well and tricked it too.' : score >= 3 ? 'You found some of its blind spots.' : 'It is harder than it looks. Run it again.';
      $('fa-end-text').textContent = mood;
      say('', ''); bars(null); eyeDraw(null);
      ['fa-bars', 'fa-msg'].forEach(function (i) { $(i).hidden = true; }); root.querySelector('.ga-seeing').hidden = true;
    }
    function pos(e) { var b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * (size / b.width), y: (e.clientY - b.top) * (size / b.height) }; }
    cv.addEventListener('pointerdown', function (e) {
      if (!$('fa-end').hidden) return;
      e.preventDefault(); cv.setPointerCapture(e.pointerId); drawing = true; pts = [pos(e)]; show('fa-yn', false); redraw();
    });
    cv.addEventListener('pointermove', function (e) { if (!drawing) return; e.preventDefault(); var p = pos(e); if (dist(p, pts[pts.length - 1]) > 2) { pts.push(p); redraw(); } });
    function up() { if (!drawing) return; drawing = false; judge(); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    $('fa-clear').addEventListener('click', function () { pts = []; redraw(); eyeDraw(null); bars(null); show('fa-yn', false); });
    $('fa-yes').addEventListener('click', function () {
      if (!won) { won = true; score++; }
      finishRound('<b>You fooled it.</b> A person sees a ' + SHAPES[ROUNDS[idx].t].name.toLowerCase() + '. The AI only compares your pen path with stored shapes, so a path that falls between two of them confuses it.', 'good');
    });
    $('fa-no').addEventListener('click', function () { say('Fair. A scribble does not count. Draw something that still looks like a ' + SHAPES[ROUNDS[idx].t].name.toLowerCase() + ' to a person.'); show('fa-yn', false); });
    $('fa-next').addEventListener('click', function () { if (idx < ROUNDS.length - 1) { idx++; newRound(); } else end(); });
    $('fa-again').addEventListener('click', function () { idx = 0; score = 0; newRound(); });
    window.addEventListener('resize', fit);
    fit(); newRound();
  });
})(this);
