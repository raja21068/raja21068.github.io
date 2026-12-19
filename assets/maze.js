/* Find the Way: one route wins, every wrong turn burns fuel, and the clock is running.
   Mazes are "perfect" (a spanning tree), so there is exactly one route from start to finish.
   Everything runs in the page. */
(function (root) {
  'use strict';
  var DX = { n: 0, e: 1, s: 0, w: -1 }, DY = { n: -1, e: 0, s: 1, w: 0 }, OPP = { n: 's', e: 'w', s: 'n', w: 'e' }, DIRS = ['n', 'e', 's', 'w'];

  function makeMaze(n) {
    var g = [], x, y;
    for (y = 0; y < n; y++) { g[y] = []; for (x = 0; x < n; x++) g[y][x] = { n: true, e: true, s: true, w: true, seen: false }; }
    var st = [[0, 0]]; g[0][0].seen = true;
    while (st.length) {
      var c = st[st.length - 1], opts = [];
      DIRS.forEach(function (d) { var nx = c[0] + DX[d], ny = c[1] + DY[d]; if (nx >= 0 && ny >= 0 && nx < n && ny < n && !g[ny][nx].seen) opts.push(d); });
      if (!opts.length) { st.pop(); continue; }
      var d = opts[Math.floor(Math.random() * opts.length)], nx2 = c[0] + DX[d], ny2 = c[1] + DY[d];
      g[c[1]][c[0]][d] = false; g[ny2][nx2][OPP[d]] = false; g[ny2][nx2].seen = true; st.push([nx2, ny2]);
    }
    return g;
  }
  function solve(g, n) { /* breadth-first search from start (0,0) to finish (n-1,n-1) */
    var prev = {}, q = [[0, 0]], key = function (x, y) { return y * n + x; }; prev[0] = -1;
    while (q.length) {
      var c = q.shift(); if (c[0] === n - 1 && c[1] === n - 1) break;
      DIRS.forEach(function (d) { if (g[c[1]][c[0]][d]) return; var nx = c[0] + DX[d], ny = c[1] + DY[d]; if (prev[key(nx, ny)] === undefined) { prev[key(nx, ny)] = key(c[0], c[1]); q.push([nx, ny]); } });
    }
    var path = [], k = key(n - 1, n - 1); while (k !== -1) { path.push([k % n, Math.floor(k / n)]); k = prev[k]; }
    return path.reverse();
  }
  var api = { makeMaze: makeMaze, solve: solve };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------------- the game ---------------- */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var cv = document.getElementById('mz-cv'); if (!cv) return;
    var ctx = cv.getContext('2d'), $ = function (id) { return document.getElementById(id); };
    var LEVELS = [{ n: 9, fuel: 1.7, time: 14 }, { n: 12, fuel: 1.6, time: 18 }, { n: 15, fuel: 1.5, time: 24 }];
    var qs = /[?&]time=(\d+)/.exec(location.search), TEST_TIME = qs ? +qs[1] : 0;
    var lvl = 0, n, g, sol, cell, size, pos, trail, fuelMax, fuel, timeMax, tLeft, state, tStart, tick, shown = 0, revealT = 0, steps, wasted, aiMs;
    var C = { paper: '#FBF6E6', wall: '#1f3b4d', t1: '#8fd0c8', t2: '#E9B949', t3: '#C8372B', me: '#C8372B', goal: '#E9B949' };

    function size_() { var w = Math.min(cv.parentNode.clientWidth, 560), dpr = window.devicePixelRatio || 1; size = w; cv.style.width = w + 'px'; cv.style.height = w + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cell = (size - 24) / n; }
    function ctr(x, y) { return [12 + (x + .5) * cell, 12 + (y + .5) * cell]; }
    function line(a, b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }

    function draw() {
      ctx.clearRect(0, 0, size, size);
      var bg = ctx.createLinearGradient(0, 0, size, size); bg.addColorStop(0, '#FFFBEF'); bg.addColorStop(1, '#F3EAD0'); ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      /* trail, coloured by how often each corridor was walked: once, twice, three or more times */
      var counts = {}; for (var i = 1; i < trail.length; i++) { var a = trail[i - 1], b = trail[i], k = Math.min(a[1] * n + a[0], b[1] * n + b[0]) + '-' + Math.max(a[1] * n + a[0], b[1] * n + b[0]); counts[k] = (counts[k] || 0) + 1; }
      [1, 2, 3].forEach(function (lv) {
        ctx.strokeStyle = lv === 1 ? C.t1 : lv === 2 ? C.t2 : C.t3; ctx.lineWidth = cell * .36;
        for (var j = 1; j < trail.length; j++) { var p = trail[j - 1], q = trail[j], kk = Math.min(p[1] * n + p[0], q[1] * n + q[0]) + '-' + Math.max(p[1] * n + p[0], q[1] * n + q[0]), c = Math.min(counts[kk], 3); if (c === lv) line(ctr(p[0], p[1]), ctr(q[0], q[1])); }
      });
      /* walls */
      ctx.strokeStyle = C.wall; ctx.lineWidth = Math.max(3, Math.min(6, cell * .13)); ctx.shadowColor = 'rgba(31,59,77,.25)'; ctx.shadowBlur = 4;
      var o = 12;
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        var c2 = g[y][x], x0 = o + x * cell, y0 = o + y * cell;
        if (c2.n && !(x === 0 && y === 0 && false)) line([x0, y0], [x0 + cell, y0]);
        if (c2.w) line([x0, y0], [x0, y0 + cell]);
        if (x === n - 1 && c2.e) line([x0 + cell, y0], [x0 + cell, y0 + cell]);
        if (y === n - 1 && c2.s) line([x0, y0 + cell], [x0 + cell, y0 + cell]);
      }
      ctx.shadowBlur = 0;
      /* start and finish */
      var s0 = ctr(0, 0), f0 = ctr(n - 1, n - 1);
      ctx.fillStyle = 'rgba(30,111,107,.16)'; ctx.beginPath(); ctx.arc(s0[0], s0[1], cell * .42, 0, 7); ctx.fill();
      var gl = ctx.createRadialGradient(f0[0], f0[1], 2, f0[0], f0[1], cell * .7); gl.addColorStop(0, 'rgba(233,185,73,.75)'); gl.addColorStop(1, 'rgba(233,185,73,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(f0[0], f0[1], cell * .7, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1D1F1E'; ctx.lineWidth = Math.max(2, cell * .07); line([f0[0] - cell * .12, f0[1] + cell * .3], [f0[0] - cell * .12, f0[1] - cell * .3]);
      ctx.fillStyle = C.goal; ctx.beginPath(); ctx.moveTo(f0[0] - cell * .12, f0[1] - cell * .3); ctx.lineTo(f0[0] + cell * .3, f0[1] - cell * .15); ctx.lineTo(f0[0] - cell * .12, f0[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
      /* the revealed route */
      if (revealT > 0) {
        var upto = Math.max(1, Math.round(revealT * (sol.length - 1)));
        ctx.setLineDash([cell * .28, cell * .22]); ctx.strokeStyle = '#C8372B'; ctx.lineWidth = Math.max(3, cell * .12);
        ctx.beginPath(); sol.slice(0, upto + 1).forEach(function (p, i) { var c = ctr(p[0], p[1]); i ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]); }); ctx.stroke(); ctx.setLineDash([]);
      }
      /* explorer */
      var me = ctr(pos[0], pos[1]), glow = ctx.createRadialGradient(me[0], me[1], 1, me[0], me[1], cell * .5); glow.addColorStop(0, 'rgba(200,55,43,.45)'); glow.addColorStop(1, 'rgba(200,55,43,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(me[0], me[1], cell * .5, 0, 7); ctx.fill();
      ctx.fillStyle = C.me; ctx.beginPath(); ctx.arc(me[0], me[1], cell * .26, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, cell * .07); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(me[0], me[1], cell * .08, 0, 7); ctx.fill();
    }

    function fmt(t) { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    function hud() {
      var fp = Math.max(0, fuel / fuelMax * 100), tp = Math.max(0, tLeft / timeMax * 100);
      $('mz-fuel').style.width = fp + '%'; $('mz-fuel').parentNode.className = 'mz-bar' + (fp < 25 ? ' low' : '');
      $('mz-time').style.width = tp + '%'; $('mz-time').parentNode.className = 'mz-bar t' + (tp < 25 ? ' low' : '');
      $('mz-fuel-n').textContent = Math.max(0, fuel) + ' / ' + fuelMax; $('mz-time-n').textContent = fmt(tLeft);
      $('mz-level').textContent = 'Level ' + (lvl + 1) + ' of ' + LEVELS.length;
    }
    function say(h, cls) { var m = $('mz-msg'); m.innerHTML = h; m.className = 'mz-msg' + (cls ? ' ' + cls : ''); }

    function newMaze() {
      var L = LEVELS[lvl]; n = L.n; g = makeMaze(n); var t0 = performance.now(); sol = solve(g, n); aiMs = performance.now() - t0;
      var shortest = sol.length - 1; fuelMax = Math.ceil(shortest * L.fuel); timeMax = TEST_TIME || Math.round(shortest * 0.8 + L.time); tLeft = timeMax; fuel = fuelMax;
      pos = [0, 0]; trail = [[0, 0]]; steps = 0; wasted = 0; state = 'ready'; revealT = 0; clearInterval(tick);
      size_(); hud(); draw(); $('mz-result').hidden = true; $('mz-show').hidden = true;
      say('Get the red dot to the gold flag. <b>Only one route works.</b> Every step burns fuel, even steps back. The clock starts when you move.');
    }
    function tryMove(d) {
      if (state === 'won' || state === 'lost') return false;
      if (g[pos[1]][pos[0]][d]) return false;
      if (state === 'ready') { state = 'play'; tStart = Date.now(); tick = setInterval(onTick, 200); }
      pos = [pos[0] + DX[d], pos[1] + DY[d]]; trail.push(pos.slice()); fuel--; steps++;
      hud(); draw();
      if (pos[0] === n - 1 && pos[1] === n - 1) { win(); return true; }
      if (fuel <= 0) lose('Out of fuel. Every wrong turn and every step back burned some.');
      return true;
    }
    function onTick() { tLeft = timeMax - (Date.now() - tStart) / 1000; if (tLeft <= 0) { tLeft = 0; hud(); lose('Time is up.'); } else hud(); }
    function stop() { clearInterval(tick); }
    function ai() { return aiMs < 1 ? 'under 1 millisecond' : aiMs.toFixed(1) + ' milliseconds'; }
    function win() {
      stop(); state = 'won'; wasted = steps - (sol.length - 1);
      var last = lvl === LEVELS.length - 1;
      say('<b>You made it.</b> ' + fuel + ' fuel and ' + fmt(tLeft) + ' left. You spent ' + wasted + ' fuel on wrong turns.', 'good');
      $('mz-ai').textContent = 'A computer finds the one route in ' + ai() + ', because it can search every branch at once (breadth-first search). You had to walk it. Wrong turns are what trial and error costs, and planning ahead is how search algorithms and AI agents avoid them.';
      $('mz-again').textContent = last ? 'Play again from level 1' : 'Next level →'; $('mz-result').hidden = false; $('mz-show').hidden = false; $('mz-show').textContent = 'Show the one route';
      root.focus && 0;
    }
    function lose(why) {
      stop(); state = 'lost'; say('<b>' + why + '</b> You did not reach the flag.', 'bad');
      $('mz-ai').textContent = 'A computer finds the one route in ' + ai() + ' by searching every branch at once. Try again on a new maze, and plan a few turns ahead before you commit.';
      $('mz-again').textContent = 'Try a new maze'; $('mz-result').hidden = false; $('mz-show').hidden = false; $('mz-show').textContent = 'Show me the route';
    }
    function reveal() { var t0 = performance.now(); (function f(t) { revealT = Math.min(1, (t - t0) / 1400); draw(); if (revealT < 1) requestAnimationFrame(f); })(t0); }

    /* input: keyboard, d-pad, and dragging a finger or mouse along the corridors */
    var KEYS = { ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'w', ArrowRight: 'e', w: 'n', s: 's', a: 'w', d: 'e', W: 'n', S: 's', A: 'w', D: 'e' };
    cv.addEventListener('keydown', function (e) { var d = KEYS[e.key]; if (d) { e.preventDefault(); tryMove(d); } });
    [].forEach.call(document.querySelectorAll('.mz-pad button'), function (b) { b.addEventListener('click', function () { tryMove(b.dataset.d); }); });
    var dragging = false;
    function cellAt(e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * (size / r.width) - 12, y = (e.clientY - r.top) * (size / r.height) - 12; return [Math.floor(x / cell), Math.floor(y / cell)]; }
    function walkTo(t) {
      if (t[0] < 0 || t[1] < 0 || t[0] >= n || t[1] >= n) return;
      var guard = 0;
      while ((pos[0] !== t[0] || pos[1] !== t[1]) && guard++ < 4) {
        var dx = t[0] - pos[0], dy = t[1] - pos[1], d = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n');
        if (!tryMove(d)) { var alt = Math.abs(dx) >= Math.abs(dy) ? (dy > 0 ? 's' : dy < 0 ? 'n' : null) : (dx > 0 ? 'e' : dx < 0 ? 'w' : null); if (!alt || !tryMove(alt)) break; }
      }
    }
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); cv.focus({ preventScroll: true }); cv.setPointerCapture(e.pointerId); dragging = true; walkTo(cellAt(e)); });
    cv.addEventListener('pointermove', function (e) { if (dragging) { e.preventDefault(); walkTo(cellAt(e)); } });
    cv.addEventListener('pointerup', function () { dragging = false; }); cv.addEventListener('pointercancel', function () { dragging = false; });
    $('mz-again').addEventListener('click', function () { if (state === 'won') lvl = (lvl + 1) % LEVELS.length; newMaze(); cv.focus({ preventScroll: true }); });
    $('mz-show').addEventListener('click', reveal);
    $('mz-new').addEventListener('click', function () { newMaze(); });
    window.addEventListener('resize', function () { size_(); draw(); });
    if (/[?&]debug\b/.test(location.search)) window.MZ = { sol: function () { return sol; }, st: function () { return { state: state, fuel: fuel, tLeft: tLeft, pos: pos, lvl: lvl }; } };
    newMaze();
  });
})(this);
