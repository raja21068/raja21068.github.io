/* Find the Way: a hexagon maze. Every cell has six neighbours, so a junction can offer up to five ways on.
   The maze is a spanning tree, so there is exactly ONE route from start to finish; every other branch
   is a dead end. Some cells are "hubs" that open to every neighbour at once. Wrong turns burn fuel.
   Everything runs in the page. */
(function (root) {
  'use strict';
  /* pointy-top hexes, odd rows shifted right. Directions: 0 E, 1 SE, 2 SW, 3 W, 4 NW, 5 NE; opposite = (d + 3) % 6 */
  var NAMES = ['east', 'south-east', 'south-west', 'west', 'north-west', 'north-east'];
  function nb(c, r, d) {
    var odd = r & 1;
    switch (d) {
      case 0: return [c + 1, r];
      case 1: return [c + (odd ? 1 : 0), r + 1];
      case 2: return [c - (odd ? 0 : 1), r + 1];
      case 3: return [c - 1, r];
      case 4: return [c - (odd ? 0 : 1), r - 1];
      default: return [c + (odd ? 1 : 0), r - 1];
    }
  }
  function inb(p, n) { return p[0] >= 0 && p[1] >= 0 && p[0] < n && p[1] < n; }

  function makeMaze(n, hubP, cap) {
    cap = cap || 6; var best = null, tries = 0;
    while (tries++ < 300) {
      var g = grow(n, hubP, cap), seenN = 0, r, c;
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (g[r][c].seen) seenN++;
      if (!g[n - 1][n - 1].seen) continue;
      best = g; if (seenN >= .6 * n * n && solve(g, n).length - 1 >= 1.5 * n) break;
    }
    return best || grow(n, 0, 6);
  }
  function degOf(cell) { return cell.open.filter(Boolean).length; }
  function grow(n, hubP, cap) {
    var g = [], c, r, d;
    for (r = 0; r < n; r++) { g[r] = []; for (c = 0; c < n; c++) g[r][c] = { open: [false, false, false, false, false, false], seen: false, hub: Math.random() < hubP }; }
    var active = [[0, 0]]; g[0][0].seen = true;
    function link(a, k, q) { g[a[1]][a[0]].open[k] = true; g[q[1]][q[0]].open[(k + 3) % 6] = true; g[q[1]][q[0]].seen = true; active.push(q); }
    function expand(c0, r0) { /* a hub opens to every unvisited neighbour at once, up to the cap */
      for (var k = 0; k < 6; k++) {
        if (degOf(g[r0][c0]) >= cap) return;
        var p = nb(c0, r0, k); if (!inb(p, n) || g[p[1]][p[0]].seen) continue; link([c0, r0], k, p);
      }
    }
    if (g[0][0].hub && cap > 3) expand(0, 0);
    while (active.length) {
      var i = Math.random() < 0.5 ? active.length - 1 : Math.floor(Math.random() * active.length), cur = active[i], free = [];
      if (degOf(g[cur[1]][cur[0]]) >= cap) { active.splice(i, 1); continue; }
      for (d = 0; d < 6; d++) { var p2 = nb(cur[0], cur[1], d); if (inb(p2, n) && !g[p2[1]][p2[0]].seen) free.push(d); }
      if (!free.length) { active.splice(i, 1); continue; }
      var dd = free[Math.floor(Math.random() * free.length)], q = nb(cur[0], cur[1], dd);
      link(cur, dd, q);
      if (g[q[1]][q[0]].hub && cap > 3) expand(q[0], q[1]);
    }
    return g;
  }
  function solve(g, n) { /* breadth-first search from (0,0) to (n-1,n-1) */
    var prev = {}, q = [[0, 0]]; prev[0] = -1;
    while (q.length) {
      var cur = q.shift(); if (cur[0] === n - 1 && cur[1] === n - 1) break;
      for (var d = 0; d < 6; d++) { if (!g[cur[1]][cur[0]].open[d]) continue; var p = nb(cur[0], cur[1], d), k = p[1] * n + p[0]; if (prev[k] === undefined) { prev[k] = cur[1] * n + cur[0]; q.push(p); } }
    }
    var path = [], k2 = (n - 1) * n + (n - 1); while (k2 !== -1) { path.push([k2 % n, Math.floor(k2 / n)]); k2 = prev[k2]; }
    return path.reverse();
  }
  function stats(g, n, sol) { /* how many choices the route offers */
    var junctions = 0, biggest = 0;
    sol.forEach(function (p, i) {
      var deg = g[p[1]][p[0]].open.filter(Boolean).length, ch = i === 0 ? deg : deg - 1;
      if (i < sol.length - 1 && ch >= 2) junctions++; if (i < sol.length - 1) biggest = Math.max(biggest, ch);
    });
    return { junctions: junctions, biggest: biggest };
  }
  var api = { makeMaze: makeMaze, solve: solve, stats: stats, nb: nb };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------------- the game ---------------- */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var cv = document.getElementById('mz-cv'); if (!cv) return;
    var ctx = cv.getContext('2d'), $ = function (id) { return document.getElementById(id); }, S3 = Math.sqrt(3);
    var LEVELS = [{ n: 7, cap: 3, fuel: 1.5, time: 14, hub: 0 }, { n: 9, cap: 4, fuel: 1.45, time: 18, hub: .1 }, { n: 11, cap: 5, fuel: 1.4, time: 22, hub: .15 }, { n: 13, cap: 6, fuel: 1.35, time: 28, hub: .2 }];
    var qs = /[?&]time=(\d+)/.exec(location.search), TEST_TIME = qs ? +qs[1] : 0;
    var lvl = 0, n, g, sol, R, W, H, pos, trail, fuelMax, fuel, timeMax, tLeft, state, tStart, tick, revealT = 0, steps, wasted, aiMs, info, dpr = 1;
    var C = { t1: '#5ef0d8', t2: '#ffd35a', t3: '#ff5a48' }, decor = [], stars = [];

    function fit() {
      W = Math.min(cv.parentNode.clientWidth, 600); dpr = window.devicePixelRatio || 1;
      R = (W - 24) / (S3 * (n + .5)); H = Math.ceil(24 + (.75 * n + .25) * 2 * R + R * .35);
      cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function ctr(c, r) { return [12 + S3 * R * (c + .5 * (r & 1) + .5), 12 + R + 1.5 * R * r]; }
    function vert(cx, cy, i, rr) { var a = (60 * i - 30) * Math.PI / 180; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; }
    function line(a, b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    function id(p) { return p[1] * n + p[0]; }

    function hexPath(x, y, rr) { ctx.beginPath(); for (var i = 0; i < 6; i++) { var v = vert(x, y, i, rr); i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]); } ctx.closePath(); }
    function tree(x, y, s) {
      var u = R * s; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y + u * .05, u * .3, u * .12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5b3a2e'; ctx.fillRect(x - u * .06, y - u * .3, u * .12, u * .35);
      [['#256b43', 0, -.5, .3], ['#2f8a53', -.14, -.38, .24], ['#3aa561', .12, -.62, .22]].forEach(function (k) { ctx.fillStyle = k[0]; ctx.beginPath(); ctx.arc(x + k[1] * u, y + k[2] * u, k[3] * u, 0, 7); ctx.fill(); });
    }
    function orb(x, y) {
      var gl = ctx.createRadialGradient(x, y - R * .22, 1, x, y - R * .22, R * .55); gl.addColorStop(0, 'rgba(255,190,70,.85)'); gl.addColorStop(1, 'rgba(255,190,70,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y - R * .22, R * .55, 0, 7); ctx.fill();
      ctx.fillStyle = '#4a5368'; ctx.fillRect(x - R * .13, y - R * .12, R * .26, R * .2);
      ctx.fillStyle = '#ffd15a'; ctx.beginPath(); ctx.arc(x, y - R * .24, R * .13, 0, 7); ctx.fill();
    }
    function house(x, y) {
      var gl = ctx.createRadialGradient(x, y, 2, x, y, R * 1.15); gl.addColorStop(0, 'rgba(255,214,110,.75)'); gl.addColorStop(1, 'rgba(255,214,110,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, R * 1.15, 0, 7); ctx.fill();
      var w = R * .86, h = R * .46, top = y - R * .1;
      ctx.fillStyle = '#f4e6c6'; ctx.fillRect(x - w / 2, top, w, h);
      ctx.fillStyle = '#C8372B'; ctx.beginPath(); ctx.moveTo(x - w * .62, top + 1); ctx.lineTo(x, top - R * .5); ctx.lineTo(x + w * .62, top + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffcf4a'; ctx.fillRect(x - w * .13, top + h * .4, w * .26, h * .6); ctx.fillRect(x - w * .42, top + h * .2, w * .17, w * .17); ctx.fillRect(x + w * .25, top + h * .2, w * .17, w * .17);
      ctx.fillStyle = '#E9B949'; ctx.beginPath(); var cy = top - R * .5; ctx.moveTo(x - R * .16, cy); ctx.lineTo(x - R * .16, cy - R * .17); ctx.lineTo(x - R * .08, cy - R * .08); ctx.lineTo(x, cy - R * .2); ctx.lineTo(x + R * .08, cy - R * .08); ctx.lineTo(x + R * .16, cy - R * .17); ctx.lineTo(x + R * .16, cy); ctx.closePath(); ctx.fill();
    }
    function buildDecor() {
      decor = []; var r, c, d, p;
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        var cell = g[r][c];
        if (!cell.seen) { if (Math.random() < .85) decor.push({ c: c, r: r, d: -1, s: .9 + Math.random() * .4 }); if (Math.random() < .4) decor.push({ c: c, r: r, d: -2, s: .6 + Math.random() * .3 }); continue; }
        for (d = 0; d < 6; d++) { if (cell.open[d]) continue; p = nb(c, r, d); if (inb(p, n) && d > 2) continue; if (Math.random() < .42) decor.push({ c: c, r: r, d: d, s: .55 + Math.random() * .35 }); }
      }
      stars = []; for (var k = 0; k < 40; k++) stars.push([Math.random(), Math.random() * .5, Math.random() * 1.4 + .4]);
    }
    function draw() {
      var r, c, d, i, o;
      var sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0b1f33'); sky.addColorStop(1, '#17566a'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; stars.forEach(function (s0) { ctx.beginPath(); ctx.arc(s0[0] * W, s0[1] * H, s0[2], 0, 7); ctx.fill(); });
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      /* floating island: cliff, then grass */
      var dep = R * .3;
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) { o = ctr(c, r); hexPath(o[0], o[1] + dep, R * 1.02); ctx.fillStyle = '#16302f'; ctx.fill(); }
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) { o = ctr(c, r); hexPath(o[0], o[1], R * 1.02); ctx.fillStyle = ((r * 7 + c * 3) % 5 < 2) ? '#2c6a45' : '#2f7449'; ctx.fill(); }
      /* stone paths */
      function strips(col, w, dy, dash) {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
        for (r = 0; r < n; r++) for (c = 0; c < n; c++) { if (!g[r][c].seen) continue; var a0 = ctr(c, r); for (d = 0; d < 3; d++) { if (!g[r][c].open[d]) continue; var p = nb(c, r, d), a1 = ctr(p[0], p[1]); line([a0[0], a0[1] + dy], [a1[0], a1[1] + dy]); } }
        ctx.setLineDash([]);
      }
      strips('#2b3347', R * .66, R * .09); strips('#8a94aa', R * .58, 0); strips('rgba(60,70,92,.5)', R * .5, 0, [R * .16, R * .2]);
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) { if (!g[r][c].seen) continue; o = ctr(c, r); ctx.fillStyle = '#2b3347'; ctx.beginPath(); ctx.arc(o[0], o[1] + R * .09, R * .36, 0, 7); ctx.fill(); ctx.fillStyle = '#98a2b8'; ctx.beginPath(); ctx.arc(o[0], o[1], R * .34, 0, 7); ctx.fill(); }
      /* glowing trail, coloured by how often a passage was walked */
      var counts = {}, key = function (a, b) { var x = id(a), y = id(b); return Math.min(x, y) + '-' + Math.max(x, y); };
      for (i = 1; i < trail.length; i++) { var kk = key(trail[i - 1], trail[i]); counts[kk] = (counts[kk] || 0) + 1; }
      ctx.shadowBlur = 8;
      [1, 2, 3].forEach(function (lv) {
        ctx.strokeStyle = lv === 1 ? C.t1 : lv === 2 ? C.t2 : C.t3; ctx.shadowColor = ctx.strokeStyle; ctx.lineWidth = R * .2;
        for (var j = 1; j < trail.length; j++) { if (Math.min(counts[key(trail[j - 1], trail[j])], 3) === lv) line(ctr(trail[j - 1][0], trail[j - 1][1]), ctr(trail[j][0], trail[j][1])); }
      });
      ctx.shadowBlur = 0;
      /* scenery, back to front */
      var items = [];
      decor.forEach(function (t) {
        var x, y; o = ctr(t.c, t.r);
        if (t.d === -1) { x = o[0]; y = o[1] + R * .35; } else if (t.d === -2) { x = o[0] + R * .45; y = o[1] + R * .5; }
        else { var a = t.d * Math.PI / 3; x = o[0] + Math.cos(a) * S3 / 2 * R; y = o[1] + Math.sin(a) * S3 / 2 * R + R * .25; }
        items.push({ y: y, f: function () { tree(x, y, t.s); } });
      });
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        var cell = g[r][c]; if (!cell.seen || (r === 0 && c === 0) || (r === n - 1 && c === n - 1)) continue;
        if (cell.open.filter(Boolean).length === 1) { o = ctr(c, r); (function (ox, oy) { items.push({ y: oy + R * .2, f: function () { orb(ox, oy + R * .1); } }); })(o[0], o[1]); }
      }
      var s0 = ctr(0, 0), f0 = ctr(n - 1, n - 1);
      items.push({ y: f0[1] + R * .3, f: function () { house(f0[0], f0[1] + R * .1); } });
      items.sort(function (a, b) { return a.y - b.y; }); items.forEach(function (it) { it.f(); });
      ctx.strokeStyle = 'rgba(94,240,216,.9)'; ctx.lineWidth = Math.max(2, R * .07); ctx.beginPath(); ctx.arc(s0[0], s0[1], R * .5, 0, 7); ctx.stroke();
      /* revealed route */
      if (revealT > 0) {
        var upto = Math.max(1, Math.round(revealT * (sol.length - 1)));
        ctx.setLineDash([R * .35, R * .28]); ctx.strokeStyle = '#ffffff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 8; ctx.lineWidth = Math.max(3, R * .15);
        ctx.beginPath(); sol.slice(0, upto + 1).forEach(function (q, k) { var cc2 = ctr(q[0], q[1]); k ? ctx.lineTo(cc2[0], cc2[1]) : ctx.moveTo(cc2[0], cc2[1]); }); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
      }
      /* explorer with a lantern */
      var me = ctr(pos[0], pos[1]), glow = ctx.createRadialGradient(me[0], me[1], 1, me[0], me[1], R * 1.1); glow.addColorStop(0, 'rgba(255,200,90,.55)'); glow.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(me[0], me[1], R * 1.1, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(me[0], me[1] + R * .22, R * .26, R * .1, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#C8372B'; ctx.beginPath(); ctx.moveTo(me[0], me[1] - R * .15); ctx.lineTo(me[0] + R * .26, me[1] + R * .25); ctx.lineTo(me[0] - R * .26, me[1] + R * .25); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(me[0], me[1] - R * .24, R * .15, 0, 7); ctx.fill();
      ctx.fillStyle = '#1D1F1E'; ctx.beginPath(); ctx.arc(me[0], me[1] - R * .29, R * .15, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffd15a'; ctx.shadowColor = '#ffb23c'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(me[0] + R * .3, me[1] + R * .05, R * .1, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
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
      var L = LEVELS[lvl]; n = L.n; g = makeMaze(n, L.hub, L.cap); var t0 = performance.now(); sol = solve(g, n); aiMs = performance.now() - t0; info = stats(g, n, sol);
      var shortest = sol.length - 1; fuelMax = Math.ceil(shortest * L.fuel); timeMax = TEST_TIME || Math.round(shortest * 0.8 + L.time); tLeft = timeMax; fuel = fuelMax;
      pos = [0, 0]; trail = [[0, 0]]; steps = 0; wasted = 0; state = 'ready'; revealT = 0; clearInterval(tick);
      buildDecor(); fit(); hud(); draw(); $('mz-result').hidden = true; $('mz-show').hidden = true;
      say('Guide the explorer to the queen\'s house. At each fork you will see <b>up to ' + (L.cap - 1) + ' ways on, and only one is right</b>. The lantern burns oil with every step, even steps back, and night is falling. The clock starts when you move.');
    }
    function tryMove(d) {
      if (state === 'won' || state === 'lost') return false;
      if (!g[pos[1]][pos[0]].open[d]) return false;
      if (state === 'ready') { state = 'play'; tStart = Date.now(); tick = setInterval(onTick, 200); }
      pos = nb(pos[0], pos[1], d); trail.push(pos.slice()); fuel--; steps++;
      hud(); draw();
      if (pos[0] === n - 1 && pos[1] === n - 1) { win(); return true; }
      if (fuel <= 0) lose('The lantern went out. Every wrong turn and every step back burned oil.');
      return true;
    }
    function onTick() { tLeft = timeMax - (Date.now() - tStart) / 1000; if (tLeft <= 0) { tLeft = 0; hud(); lose('Night has fallen.'); } else hud(); }
    function stop() { clearInterval(tick); }
    function ai() { return aiMs < 1 ? 'under 1 millisecond' : aiMs.toFixed(1) + ' milliseconds'; }
    function facts() { return 'This route had ' + info.junctions + ' junctions, and the biggest offered ' + info.biggest + ' ways on. '; }
    function win() {
      stop(); state = 'won'; wasted = steps - (sol.length - 1); var last = lvl === LEVELS.length - 1;
      say('<b>You made it.</b> ' + fuel + ' oil and ' + fmt(tLeft) + ' of night left. You spent ' + wasted + ' oil on wrong turns.', 'good');
      $('mz-ai').textContent = facts() + 'A computer finds the one route in ' + ai() + ', because it can search every branch at once (breadth-first search). You had to walk it. Wrong turns are what trial and error costs, and thinking ahead is how search algorithms and AI agents avoid them.';
      $('mz-again').textContent = last ? 'Play again from level 1' : 'Next level →'; $('mz-result').hidden = false; $('mz-show').hidden = false; $('mz-show').textContent = 'Show the one route';
    }
    function lose(why) {
      stop(); state = 'lost'; say('<b>' + why + '</b> You did not reach the queen\'s house.', 'bad');
      $('mz-ai').textContent = facts() + 'A computer finds the one route in ' + ai() + ' by searching every branch at once. Try a new maze, and think a few turns ahead before you commit.';
      $('mz-again').textContent = 'Try a new maze'; $('mz-result').hidden = false; $('mz-show').hidden = false; $('mz-show').textContent = 'Show me the route';
    }
    function reveal() { var t0 = performance.now(); (function f(t) { revealT = Math.min(1, (t - t0) / 1400); draw(); if (revealT < 1) requestAnimationFrame(f); })(t0); }

    /* input: keys (Q E / A D / Z C and arrows), buttons, or drag along the passages */
    var KEYS = { d: [0], D: [0], ArrowRight: [0], c: [1], C: [1], z: [2], Z: [2], a: [3], A: [3], ArrowLeft: [3], q: [4], Q: [4], e: [5], E: [5], ArrowUp: [5, 4], ArrowDown: [1, 2] };
    function tryAny(ds) { for (var i = 0; i < ds.length; i++) if (tryMove(ds[i])) return true; return false; }
    cv.addEventListener('keydown', function (e) { var d = KEYS[e.key]; if (d) { e.preventDefault(); tryAny(d); } });
    [].forEach.call(document.querySelectorAll('.mz-pad button'), function (b) { b.addEventListener('click', function () { tryMove(+b.dataset.d); }); });
    var dragging = false;
    function cellAt(e) {
      var rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) * (W / rc.width), y = (e.clientY - rc.top) * (H / rc.height), best = null, bd = 1e9;
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { var o = ctr(c, r), dd = (o[0] - x) * (o[0] - x) + (o[1] - y) * (o[1] - y); if (dd < bd) { bd = dd; best = [c, r]; } }
      return best;
    }
    function walkTo(t) {
      var guard = 0;
      while ((pos[0] !== t[0] || pos[1] !== t[1]) && guard++ < 4) {
        var tc = ctr(t[0], t[1]), here = ctr(pos[0], pos[1]), cur = (tc[0] - here[0]) * (tc[0] - here[0]) + (tc[1] - here[1]) * (tc[1] - here[1]), bestD = -1, bestV = cur;
        for (var d = 0; d < 6; d++) { if (!g[pos[1]][pos[0]].open[d]) continue; var p = nb(pos[0], pos[1], d), pc = ctr(p[0], p[1]), v = (tc[0] - pc[0]) * (tc[0] - pc[0]) + (tc[1] - pc[1]) * (tc[1] - pc[1]); if (v < bestV - 1) { bestV = v; bestD = d; } }
        if (bestD < 0 || !tryMove(bestD)) break;
      }
    }
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); cv.focus({ preventScroll: true }); cv.setPointerCapture(e.pointerId); dragging = true; walkTo(cellAt(e)); });
    cv.addEventListener('pointermove', function (e) { if (dragging) { e.preventDefault(); walkTo(cellAt(e)); } });
    cv.addEventListener('pointerup', function () { dragging = false; }); cv.addEventListener('pointercancel', function () { dragging = false; });
    $('mz-again').addEventListener('click', function () { if (state === 'won') lvl = (lvl + 1) % LEVELS.length; newMaze(); cv.focus({ preventScroll: true }); });
    $('mz-show').addEventListener('click', reveal);
    $('mz-new').addEventListener('click', function () { newMaze(); });
    window.addEventListener('resize', function () { fit(); draw(); });
    if (/[?&]debug\b/.test(location.search)) window.MZ = { sol: function () { return sol; }, g: function () { return g; }, nb: nb, st: function () { return { state: state, fuel: fuel, tLeft: tLeft, pos: pos, lvl: lvl, info: info }; } };
    newMaze();
  });
})(this);
