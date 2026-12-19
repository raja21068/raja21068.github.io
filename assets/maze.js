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
    var LEVELS = [{ n: 7, cap: 3, fuel: 1.5, time: 14, hub: 0 }, { n: 9, cap: 4, fuel: 1.45, time: 18, hub: .1 }, { n: 11, cap: 5, fuel: 1.4, time: 22, hub: .15 }, { n: 12, cap: 6, fuel: 1.35, time: 26, hub: .2 }, { n: 14, cap: 6, fuel: 1.3, time: 32, hub: .25 }, { n: 15, cap: 6, fuel: 1.28, time: 36, hub: .27 }];
    var qs = /[?&]time=(\d+)/.exec(location.search), TEST_TIME = qs ? +qs[1] : 0;
    var tally = { steps: 0, best: 0, wasted: 0, levels: 0, ms: 0 }, lvl = 0, n, g, sol, R, W, H, pos, trail, fuelMax, fuel, timeMax, tLeft, state, tStart, tick, revealT = 0, steps, wasted, aiMs, info, dpr = 1;
    var YS = .62, TM = 0, C = { t1: '#5ef0d8', t2: '#ffd35a', t3: '#ff5a48' }, decor = [], stars = [];

    function fit() {
      W = Math.min(cv.parentNode.clientWidth, 600); dpr = window.devicePixelRatio || 1;
      R = (W - 24) / (S3 * (n + .5)); TM = R * 2.4; H = Math.ceil(TM + (.75 * n + .25) * 2 * R * YS + R * .75);
      cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function ctr(c, r) { return [12 + S3 * R * (c + .5 * (r & 1) + .5), TM + (R + 1.5 * R * r) * YS]; }
    function vert(cx, cy, i, rr) { var a = (60 * i - 30) * Math.PI / 180; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a) * YS]; }
    function line(a, b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    function id(p) { return p[1] * n + p[0]; }

    function hexPath(x, y, rr) { ctx.beginPath(); for (var i = 0; i < 6; i++) { var v = vert(x, y, i, rr); i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]); } ctx.closePath(); }
    function rr(x, y, w, h, r0) { ctx.beginPath(); ctx.moveTo(x + r0, y); ctx.arcTo(x + w, y, x + w, y + h, r0); ctx.arcTo(x + w, y + h, x, y + h, r0); ctx.arcTo(x, y + h, x, y, r0); ctx.arcTo(x, y, x + w, y, r0); ctx.closePath(); }
    function glowAt(x, y, rad, rgb, al) { var gl = ctx.createRadialGradient(x, y, 1, x, y, rad); gl.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); gl.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); }
    function shadow(x, y, w) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * .35, 0, 0, 7); ctx.fill(); }
    function ring(x, y, col) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, R * .07); ctx.beginPath(); ctx.ellipse(x, y, R * .5, R * .5 * YS, 0, 0, 7); ctx.stroke(); }

    /* ---- island ---- */
    function tree(x, y, s) {
      var u = R * s; shadow(x, y + u * .05, u * .3);
      ctx.fillStyle = '#5b3a2e'; ctx.fillRect(x - u * .06, y - u * .3, u * .12, u * .35);
      [['#256b43', 0, -.5, .3], ['#2f8a53', -.14, -.38, .24], ['#3aa561', .12, -.62, .22]].forEach(function (k) { ctx.fillStyle = k[0]; ctx.beginPath(); ctx.arc(x + k[1] * u, y + k[2] * u, k[3] * u, 0, 7); ctx.fill(); });
    }
    function orb(x, y) {
      glowAt(x, y - R * .22, R * .55, '255,190,70', .85);
      ctx.fillStyle = '#4a5368'; ctx.fillRect(x - R * .13, y - R * .12, R * .26, R * .2);
      ctx.fillStyle = '#ffd15a'; ctx.beginPath(); ctx.arc(x, y - R * .24, R * .13, 0, 7); ctx.fill();
    }
    function house(x, y) {
      glowAt(x, y, R * 1.15, '255,214,110', .75);
      var w = R * .86, h = R * .46, top = y - R * .1;
      ctx.fillStyle = '#f4e6c6'; ctx.fillRect(x - w / 2, top, w, h);
      ctx.fillStyle = '#C8372B'; ctx.beginPath(); ctx.moveTo(x - w * .62, top + 1); ctx.lineTo(x, top - R * .5); ctx.lineTo(x + w * .62, top + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffcf4a'; ctx.fillRect(x - w * .13, top + h * .4, w * .26, h * .6); ctx.fillRect(x - w * .42, top + h * .2, w * .17, w * .17); ctx.fillRect(x + w * .25, top + h * .2, w * .17, w * .17);
      ctx.fillStyle = '#E9B949'; ctx.beginPath(); var cy = top - R * .5; ctx.moveTo(x - R * .16, cy); ctx.lineTo(x - R * .16, cy - R * .17); ctx.lineTo(x - R * .08, cy - R * .08); ctx.lineTo(x, cy - R * .2); ctx.lineTo(x + R * .08, cy - R * .08); ctx.lineTo(x + R * .16, cy - R * .17); ctx.lineTo(x + R * .16, cy); ctx.closePath(); ctx.fill();
    }
    function explorer(x, y) {
      glowAt(x, y, R * 1.1, '255,200,90', .55); shadow(x, y + R * .22, R * .26);
      ctx.fillStyle = '#C8372B'; ctx.beginPath(); ctx.moveTo(x, y - R * .15); ctx.lineTo(x + R * .26, y + R * .25); ctx.lineTo(x - R * .26, y + R * .25); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(x, y - R * .24, R * .15, 0, 7); ctx.fill();
      ctx.fillStyle = '#1D1F1E'; ctx.beginPath(); ctx.arc(x, y - R * .29, R * .15, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffd15a'; ctx.shadowColor = '#ffb23c'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(x + R * .3, y + R * .05, R * .1, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    }
    /* ---- warehouse ---- */
    function shelf(x, y, s) {
      var u = R * s, w = u * 1.0, h = u * .7; shadow(x, y + u * .1, w * .5);
      ctx.fillStyle = '#7d848f'; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillStyle = '#4b515b'; ctx.fillRect(x - w / 2, y - h * .52, w, u * .05);
      [['#c8935a', -.42, -.95], ['#b97d45', -.1, -.95], ['#d4a06a', .2, -.95], ['#b97d45', -.4, -.5], ['#c8935a', -.05, -.5], ['#d4a06a', .25, -.5]].forEach(function (b) { ctx.fillStyle = b[0]; ctx.fillRect(x + b[1] * w, y + b[2] * h * .98, w * .26, h * .36); });
    }
    function robot(x, y, boxed, col) {
      shadow(x, y + R * .22, R * .3); rr(x - R * .3, y - R * .22, R * .6, R * .44, R * .16); ctx.fillStyle = col || '#f0861f'; ctx.fill();
      ctx.fillStyle = '#1b1d22'; ctx.beginPath(); ctx.arc(x, y, R * .15, 0, 7); ctx.fill();
      ctx.fillStyle = '#4aa8ff'; ctx.fillRect(x - R * .3, y + R * .06, R * .05, R * .1); ctx.fillRect(x + R * .25, y + R * .06, R * .05, R * .1);
      if (boxed) { ctx.fillStyle = '#c8935a'; ctx.fillRect(x - R * .14, y - R * .3, R * .28, R * .22); ctx.fillStyle = '#e6c08d'; ctx.fillRect(x - R * .14, y - R * .3, R * .28, R * .05); }
    }
    function packing(x, y) {
      glowAt(x, y, R * 1.0, '70,230,140', .45); shadow(x, y + R * .3, R * .45);
      rr(x - R * .46, y - R * .2, R * .92, R * .5, R * .06); ctx.fillStyle = '#e8ebef'; ctx.fill();
      ctx.fillStyle = '#2fbf71'; ctx.fillRect(x - R * .46, y - R * .2, R * .92, R * .1);
      ctx.fillStyle = '#c8935a'; ctx.fillRect(x - R * .3, y - R * .02, R * .22, R * .18); ctx.fillRect(x + R * .06, y - R * .02, R * .22, R * .18);
      ctx.fillStyle = '#2fbf71'; ctx.beginPath(); ctx.arc(x, y - R * .38, R * .09, 0, 7); ctx.fill();
    }
    /* ---- city ---- */
    function building(x, y, s, q) {
      var u = R * s, w = u * .6, h = u * (.8 + q * .9); shadow(x, y + u * .05, w * .6);
      ctx.fillStyle = '#2e3a58'; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillStyle = '#3d4c72'; ctx.fillRect(x - w / 2, y - h, w, u * .07);
      for (var yy = y - h + u * .18, k = 0; yy < y - u * .12; yy += u * .2, k++) for (var xx = x - w / 2 + u * .08, m = 0; xx < x + w / 2 - u * .1; xx += u * .17, m++) { ctx.fillStyle = ((k * 5 + m * 3 + Math.floor(q * 9)) % 3) ? '#ffd27a' : '#1c2338'; ctx.fillRect(xx, yy, u * .09, u * .1); }
    }
    function barrier(x, y) {
      glowAt(x, y, R * .55, '255,70,60', .5); ctx.fillStyle = '#555c6b'; ctx.fillRect(x - R * .22, y - R * .05, R * .06, R * .28); ctx.fillRect(x + R * .16, y - R * .05, R * .06, R * .28);
      ctx.save(); ctx.beginPath(); ctx.rect(x - R * .3, y - R * .2, R * .6, R * .16); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(x - R * .3, y - R * .2, R * .6, R * .16); ctx.fillStyle = '#e03a2f';
      for (var k = -3; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + k * R * .17, y - R * .2); ctx.lineTo(x + k * R * .17 + R * .09, y - R * .2); ctx.lineTo(x + k * R * .17 - R * .01, y - R * .04); ctx.lineTo(x + k * R * .17 - R * .1, y - R * .04); ctx.fill(); } ctx.restore();
      ctx.fillStyle = '#ff5045'; ctx.beginPath(); ctx.arc(x, y - R * .27, R * .07, 0, 7); ctx.fill();
    }
    function pin(x, y) {
      glowAt(x, y, R * 1.1, '80,210,255', .6); shadow(x, y + R * .2, R * .2);
      ctx.fillStyle = '#2bb8ff'; ctx.beginPath(); ctx.arc(x, y - R * .4, R * .3, Math.PI * .85, Math.PI * .15 + Math.PI * 2); ctx.lineTo(x, y + R * .15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - R * .4, R * .12, 0, 7); ctx.fill();
    }
    function car(x, y) {
      glowAt(x, y, R * .9, '255,255,255', .18); shadow(x, y + R * .3, R * .3);
      rr(x - R * .2, y - R * .34, R * .4, R * .68, R * .12); ctx.fillStyle = '#c9d1de'; ctx.fill();
      ctx.fillStyle = '#1b2233'; rr(x - R * .15, y - R * .2, R * .3, R * .2, R * .05); ctx.fill(); rr(x - R * .15, y + R * .06, R * .3, R * .12, R * .04); ctx.fill();
      ctx.fillStyle = '#ff3b30'; ctx.fillRect(x - R * .18, y + R * .3, R * .1, R * .05); ctx.fillRect(x + R * .08, y + R * .3, R * .1, R * .05);
      ctx.fillStyle = '#fff6c8'; ctx.fillRect(x - R * .18, y - R * .36, R * .09, R * .04); ctx.fillRect(x + R * .09, y - R * .36, R * .09, R * .04);
    }
    /* ---- network ---- */
    function node(x, y, col, fillc, rad) { ctx.fillStyle = fillc; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, R * .05); ctx.beginPath(); ctx.ellipse(x, y, rad, rad * (YS + .15), 0, 0, 7); ctx.fill(); ctx.stroke(); }
    function offline(x, y) {
      glowAt(x, y, R * .6, '255,80,70', .35); node(x, y, '#ff5a48', '#2a0f14', R * .26);
      ctx.strokeStyle = '#ff5a48'; ctx.lineWidth = Math.max(2, R * .07); line([x - R * .12, y - R * .12], [x + R * .12, y + R * .12]); line([x + R * .12, y - R * .12], [x - R * .12, y + R * .12]);
    }
    function server(x, y) {
      glowAt(x, y, R * 1.1, '90,255,170', .5);
      for (var k = 0; k < 3; k++) { var yy = y - R * .38 + k * R * .28; rr(x - R * .32, yy, R * .64, R * .22, R * .05); ctx.fillStyle = '#1b3a5c'; ctx.fill(); ctx.strokeStyle = '#58b4ff'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#5affaa'; ctx.beginPath(); ctx.arc(x - R * .2, yy + R * .11, R * .04, 0, 7); ctx.fill(); }
    }
    function packet(x, y) {
      glowAt(x, y, R * 1.0, '120,230,255', .7); rr(x - R * .2, y - R * .15, R * .4, R * .3, R * .04); ctx.fillStyle = '#eaffff'; ctx.fill();
      ctx.strokeStyle = '#25a9d6'; ctx.lineWidth = Math.max(1.5, R * .05); ctx.beginPath(); ctx.moveTo(x - R * .2, y - R * .15); ctx.lineTo(x, y + R * .03); ctx.lineTo(x + R * .2, y - R * .15); ctx.stroke();
    }
    /* ---- robot room ---- */
    function wallBlock(x, y, s, q) {
      var w = R * (.5 + q * .35) * s, h = R * .16 * (1 + s * .3), ht = R * .2; shadow(x, y + h, w * .6);
      ctx.fillStyle = '#9a5a22'; ctx.fillRect(x - w / 2, y - ht * .1, w, h + ht * .6); ctx.fillStyle = '#e0a15c'; ctx.fillRect(x - w / 2, y - ht * .6, w, ht * .5); ctx.fillStyle = '#f2bd7c'; ctx.fillRect(x - w / 2, y - ht * .6, w, ht * .12);
    }
    function sign(x, y) {
      ctx.fillStyle = '#555'; ctx.fillRect(x - R * .025, y - R * .1, R * .05, R * .3); rr(x - R * .17, y - R * .32, R * .34, R * .24, R * .04); ctx.fillStyle = '#2e9d56'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    function stopSign(x, y) {
      glowAt(x, y, R * 1.0, '255,80,70', .45); ctx.fillStyle = '#555'; ctx.fillRect(x - R * .03, y - R * .05, R * .06, R * .35);
      ctx.fillStyle = '#d6322a'; ctx.beginPath(); for (var k = 0; k < 8; k++) { var a = Math.PI / 8 + k * Math.PI / 4; k ? ctx.lineTo(x + Math.cos(a) * R * .3, y - R * .28 + Math.sin(a) * R * .3) : ctx.moveTo(x + Math.cos(a) * R * .3, y - R * .28 + Math.sin(a) * R * .3); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(x - R * .15, y - R * .31, R * .3, R * .07);
    }
    function rover(x, y) {
      ctx.strokeStyle = 'rgba(74,168,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, R * .8, 0, 7); ctx.stroke(); shadow(x, y + R * .2, R * .3);
      ctx.fillStyle = '#23272f'; ctx.beginPath(); ctx.arc(x, y, R * .3, 0, 7); ctx.fill(); ctx.strokeStyle = '#4aa8ff'; ctx.lineWidth = Math.max(2, R * .06); ctx.stroke();
      ctx.fillStyle = '#4aa8ff'; ctx.beginPath(); ctx.arc(x, y - R * .12, R * .07, 0, 7); ctx.fill(); ctx.fillStyle = '#3b414d'; ctx.beginPath(); ctx.arc(x, y + R * .04, R * .12, 0, 7); ctx.fill();
    }


    function hsh(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    function rack(cx, base, w, h, k) {
      ctx.fillStyle = '#1b1d21'; ctx.fillRect(cx - w / 2, base - h, w, h);
      for (var lv = 0; lv < 3; lv++) {
        var yy = base - h * (.08 + lv * .31);
        for (var b = 0; b < 3; b++) { var bw = w * .27, bh = h * (.16 + hsh(k * 9 + lv * 3 + b) * .1); ctx.fillStyle = ['#c8935a', '#b97d45', '#d4a06a'][Math.floor(hsh(k * 5 + lv + b * 7) * 3)]; ctx.fillRect(cx - w / 2 + w * .05 + b * w * .31, yy - bh, bw, bh); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(cx - w / 2 + w * .05 + b * w * .31, yy - bh, bw, bh * .15); }
        ctx.fillStyle = '#7d848f'; ctx.fillRect(cx - w / 2, yy, w, h * .03);
      }
      ctx.fillStyle = '#7d848f'; ctx.fillRect(cx - w / 2, base - h, w * .04, h); ctx.fillRect(cx + w / 2 - w * .04, base - h, w * .04, h);
    }
    function sceneWarehouse() {
      ctx.fillStyle = '#34373c'; ctx.fillRect(0, 0, W, H);
      var wall = ctx.createLinearGradient(0, 0, 0, TM + R * .4); wall.addColorStop(0, '#1b1d21'); wall.addColorStop(1, '#3a3d43'); ctx.fillStyle = wall; ctx.fillRect(0, 0, W, TM + R * .4);
      var rw = R * 1.7, k, x;
      for (x = rw * .5, k = 0; x < W + rw; x += rw, k++) rack(x, TM + R * .15, rw * .92, TM * .98, k);
      for (x = rw * .3; x < W; x += rw * 1.4) { glowAt(x + R * .4, 6, R * 1.2, '255,255,230', .3); ctx.fillStyle = 'rgba(255,255,238,.95)'; ctx.fillRect(x, 3, R * .8, R * .08); }
      var sh = ctx.createLinearGradient(0, TM * .8, 0, TM + R * .6); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.4)'); ctx.fillStyle = sh; ctx.fillRect(0, TM * .8, W, R * .9);
    }
    function sceneCity() {
      var gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0e1c'); gr.addColorStop(.16, '#2b2f58'); gr.addColorStop(.28, '#1a1f33'); gr.addColorStop(1, '#10151f'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      glowAt(W * .8, TM * .3, R * 1.3, '255,240,200', .3); ctx.fillStyle = '#f3efd9'; ctx.beginPath(); ctx.arc(W * .8, TM * .3, R * .28, 0, 7); ctx.fill();
      var base = TM + R * .35, x, k, w, h, yy, xx;
      for (var layer = 0; layer < 2; layer++) for (x = layer * R * .3, k = layer * 50; x < W; x += w, k++) {
        w = R * (.55 + hsh(k) * .5); h = TM * (layer ? .5 + hsh(k + 9) * .35 : .7 + hsh(k + 9) * .5);
        ctx.fillStyle = layer ? '#19203a' : '#0f1428'; ctx.fillRect(x, base - h, w - 2, h);
        for (yy = base - h + R * .15; yy < base - R * .1; yy += R * .22) for (xx = x + R * .1; xx < x + w - R * .2; xx += R * .2) { if (hsh(xx * 3 + yy * 7 + k) > (layer ? .62 : .5)) { ctx.fillStyle = layer ? 'rgba(255,210,120,.55)' : '#ffd27a'; ctx.fillRect(xx, yy, R * .09, R * .1); } }
      }
      var hz = ctx.createLinearGradient(0, base - R, 0, base + R * .4); hz.addColorStop(0, 'rgba(255,150,70,0)'); hz.addColorStop(1, 'rgba(255,150,70,.28)'); ctx.fillStyle = hz; ctx.fillRect(0, base - R, W, R * 1.4);
    }
    function sceneNet() {
      ctx.fillStyle = '#050e1f'; ctx.fillRect(0, 0, W, H);
      var base = TM + R * .3, x, k = 0, w, h;
      for (x = 4; x < W; x += w + R * .12, k++) {
        w = R * (.4 + hsh(k) * .3); h = TM * (.45 + hsh(k + 4) * .6);
        var gr = ctx.createLinearGradient(0, base - h, 0, base); gr.addColorStop(0, 'rgba(40,110,200,.55)'); gr.addColorStop(1, 'rgba(10,40,90,.9)'); ctx.fillStyle = gr; ctx.fillRect(x, base - h, w, h);
        ctx.strokeStyle = '#58b4ff'; ctx.lineWidth = 1; ctx.strokeRect(x, base - h, w, h);
        for (var yy = base - h + R * .15; yy < base - R * .1; yy += R * .17) { ctx.fillStyle = hsh(yy + k * 13) > .5 ? '#5affaa' : '#58b4ff'; ctx.fillRect(x + w * .18, yy, w * .12, R * .04); ctx.fillStyle = 'rgba(88,180,255,.35)'; ctx.fillRect(x + w * .4, yy, w * .4, R * .04); }
      }
      glowAt(W / 2, base, W * .6, '60,140,255', .22);
      ctx.strokeStyle = 'rgba(88,180,255,.08)'; ctx.lineWidth = 1; for (x = 0; x < W; x += R * .8) line([x, TM + R * .4], [x, H]); for (var y2 = TM + R * .4; y2 < H; y2 += R * .5) line([0, y2], [W, y2]);
    }
    function sceneRoom() {
      ctx.fillStyle = '#6f7277'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1; for (var gx = 0; gx < W; gx += R * 1.1) line([gx, TM], [gx, H]); for (var gy = TM; gy < H; gy += R * .7) line([0, gy], [W, gy]);
      var wl = ctx.createLinearGradient(0, 0, 0, TM + R * .3); wl.addColorStop(0, '#6e3e14'); wl.addColorStop(1, '#a8651f'); ctx.fillStyle = wl; ctx.fillRect(0, 0, W, TM + R * .3);
      ctx.fillStyle = '#e0a15c'; ctx.fillRect(0, TM + R * .3, W, R * .16); ctx.fillStyle = 'rgba(0,0,0,.18)'; for (var px = 0; px < W; px += R * .9) ctx.fillRect(px, 0, 2, TM + R * .3);
      for (var sx = R * 1.4, k = 0; sx < W - R; sx += R * 2.6, k++) { ctx.fillStyle = '#2e9d56'; ctx.fillRect(sx, TM * .35, R * .7, R * .45); ctx.fillStyle = '#fff'; ctx.fillRect(sx + R * .1, TM * .35 + R * .1, R * .5, R * .06); ctx.fillRect(sx + R * .1, TM * .35 + R * .25, R * .3, R * .06); }
      var sh = ctx.createLinearGradient(0, TM + R * .4, 0, TM + R * 1.1); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.fillRect(0, TM + R * .4, W, R * .8);
    }
    function sceneIsland() {
      var sk = ctx.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#0b1f33'); sk.addColorStop(1, '#17566a'); ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; stars.forEach(function (s0) { ctx.beginPath(); ctx.arc(s0[0] * W, s0[1] * TM, s0[2], 0, 7); ctx.fill(); });
      glowAt(W * .2, TM * .35, R * 1.4, '210,230,255', .3); ctx.fillStyle = '#eaf2ff'; ctx.beginPath(); ctx.arc(W * .2, TM * .35, R * .3, 0, 7); ctx.fill();
      [[.62, .35, 1], [.85, .6, .7], [.42, .72, .6]].forEach(function (q) { var x = W * q[0], y = TM * q[1], u = R * q[2]; ctx.fillStyle = '#15303a'; ctx.beginPath(); ctx.moveTo(x - u * 1.1, y); ctx.lineTo(x + u * 1.1, y); ctx.lineTo(x + u * .3, y + u * .9); ctx.lineTo(x - u * .2, y + u * .6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#245a42'; ctx.beginPath(); ctx.ellipse(x, y, u * 1.1, u * .22, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2f8a53'; ctx.beginPath(); ctx.arc(x + u * .3, y - u * .22, u * .22, 0, 7); ctx.fill(); glowAt(x - u * .4, y - u * .3, u * .6, '255,190,70', .6); });
    }

    /* ---- blockchain ---- */
    function cube(x, y, u, c1, c2, c3) {
      var w = u * .5, h = u * .28, t = u * .5;
      ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(x, y - t - h); ctx.lineTo(x + w, y - t); ctx.lineTo(x, y - t + h); ctx.lineTo(x - w, y - t); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(x - w, y - t); ctx.lineTo(x, y - t + h); ctx.lineTo(x, y + h); ctx.lineTo(x - w, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c3; ctx.beginPath(); ctx.moveTo(x + w, y - t); ctx.lineTo(x, y - t + h); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
    }
    function chainBlock(x, y, s) { var u = R * s * .8; shadow(x, y + u * .2, u * .45); cube(x, y, u, '#6a52c9', '#40327f', '#51409e'); ctx.fillStyle = 'rgba(190,170,255,.7)'; ctx.fillRect(x - u * .3, y - u * .1, u * .22, u * .05); }
    function badBlock(x, y) {
      var u = R * .85; shadow(x, y + u * .2, u * .45); cube(x, y, u, '#e0584a', '#a3322a', '#c2433a');
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, R * .06); ctx.beginPath(); ctx.moveTo(x - u * .14, y - u * .3); ctx.lineTo(x + u * .14, y - u * .06); ctx.moveTo(x + u * .14, y - u * .3); ctx.lineTo(x - u * .14, y - u * .06); ctx.stroke();
    }
    function rootBlock(x, y) {
      var u = R * 1.1; glowAt(x, y - u * .3, R * 1.1, '255,205,80', .75); shadow(x, y + u * .2, u * .5); cube(x, y, u, '#ffd45c', '#c68f1c', '#e3ad33');
      ctx.fillStyle = '#6b4a08'; ctx.font = '700 ' + Math.round(R * .42) + 'px DM Sans,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('#', x + u * .26, y - u * .02); ctx.fillText('#', x - u * .26, y - u * .02); ctx.textAlign = 'start';
    }
    function hashToken(x, y) {
      var u = R * .5; glowAt(x, y - u * .5, R * .6, '94,240,216', .8); shadow(x, y + R * .06, u * .6);
      ctx.fillStyle = '#12363a'; ctx.strokeStyle = '#5ef0d8'; ctx.lineWidth = 2; hexPath(x, y - u * .55, u * .62); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5ef0d8'; ctx.font = '700 ' + Math.round(R * .32) + 'px DM Sans,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('#', x, y - u * .4); ctx.textAlign = 'start';
    }
    function sceneChain() {
      var sk = ctx.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#120b2e'); sk.addColorStop(1, '#1c1650'); ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
      var k, x, y = TM * .62, step = R * 2.1, pts = [];
      for (k = 0; k * step < W + step; k++) pts.push([k * step + R * .6, y + Math.sin(k * 1.3) * R * .35]);
      ctx.strokeStyle = 'rgba(150,130,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke();
      pts.forEach(function (p, i) { glowAt(p[0], p[1], R * .9, '130,110,255', .35); cube(p[0], p[1] + R * .3, R * .9, '#7a63e0', '#4a3b99', '#5e4ab8'); ctx.fillStyle = 'rgba(210,200,255,.8)'; ctx.fillRect(p[0] - R * .18, p[1] + R * .12, R * .2, R * .04); ctx.fillRect(p[0] - R * .18, p[1] + R * .2, R * .12, R * .04); });
      ctx.strokeStyle = 'rgba(150,130,255,.12)'; ctx.lineWidth = 1; for (x = 0; x < W; x += R * .8) line([x, TM + R * .4], [x, H]); for (var y2 = TM + R * .4; y2 < H; y2 += R * .5) line([0, y2], [W, y2]);
    }

    var THEMES = [
      { name: 'Warehouse', fuelL: 'Battery', timeL: 'Shift clock', unit: 'battery', goalName: 'the packing station', intro: 'Carry the box to the packing station. Dead ends are blocked aisles.', outFuel: 'The battery went flat.', outTime: 'The shift ended.',
        note: 'Warehouse robots plan routes with search methods such as A* or Dijkstra, weighing distance and battery use.',
        bg: sceneWarehouse, cliff: true, side: '#25272b', tile: function (r, c) { return ((r + c) & 1) ? '#52565d' : '#565a61'; },
        strips: [['#3c3f45', .66, .06], ['#6d7179', .58, 0], ['rgba(255,255,255,.55)', .05, 0, [.16, .16]]], plaza: null, trail: ['#3aa0ff', '#ffd35a', '#ff5a48'], glow: 6,
        decor: function (x, y, s, q) { shelf(x, y, s); }, dead: function (x, y) { robot(x, y, false, '#f0861f'); }, goal: packing, me: function (x, y) { robot(x, y, true); }, start: '#3aa0ff' },
      { name: 'City', fuelL: 'Fuel', timeL: 'Time', unit: 'fuel', goalName: 'the destination', intro: 'Drive to the destination pin. Dead ends are closed roads.', outFuel: 'The tank ran empty.', outTime: 'You arrived too late.',
        note: 'Route planners in maps and self-driving cars search a road graph in a similar way, weighing distance, time and closures.',
        bg: sceneCity, cliff: true, side: '#080b11', tile: function (r, c) { return ((r * 3 + c) % 4) ? '#1c2434' : '#202a3d'; },
        strips: [['#2f394f', .72, 0], ['#0d1017', .62, 0], ['rgba(255,255,255,.55)', .045, 0, [.14, .14]]], plaza: null, trail: ['#4fd2ff', '#ffd35a', '#ff5a48'], glow: 10,
        decor: building, dead: barrier, goal: pin, me: car, start: '#4fd2ff' },
      { name: 'Network', fuelL: 'Hops left', timeL: 'Latency budget', unit: 'hops', goalName: 'the server', intro: 'Deliver the data packet to the server. Dead ends are offline nodes.', outFuel: 'The hop limit ran out and the network dropped the packet.', outTime: 'The packet timed out.',
        note: 'Routers choose paths through a network with shortest-path methods, and a hop limit (TTL) drops packets that wander.',
        bg: sceneNet, cliff: true, side: '#0a2a4a', tile: function () { return '#0b2140'; },
        strips: [['rgba(40,110,200,.35)', .2, 0], ['#58b4ff', .05, 0]], plaza: ['#58b4ff', '#0b2a4d', .22], trail: ['#5ef0d8', '#ffd35a', '#ff5a48'], glow: 12,
        decor: function (x, y, s, q) { ctx.strokeStyle = 'rgba(88,180,255,.25)'; ctx.fillStyle = 'rgba(40,80,140,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - R * .1, R * .1 * s + R * .05, 0, 7); ctx.fill(); ctx.stroke(); }, dead: offline, goal: server, me: packet, start: '#5ef0d8' },
      { name: 'Robot room', fuelL: 'Battery', timeL: 'Time', unit: 'battery', goalName: 'the stop sign', intro: 'Steer the robot to the red stop sign. Walls block the way; green signs mark dead ends.', outFuel: 'The robot ran out of battery.', outTime: 'Time ran out.',
        note: 'Mobile robots map a room, then plan around obstacles with methods such as A*, or sampling planners like RRT.',
        bg: sceneRoom, cliff: true, side: '#8a5222', tile: function (r, c) { return ((r + c) & 1) ? '#9a9da2' : '#9fa2a7'; },
        strips: [['#c7c9cd', .6, 0]], plaza: null, trail: ['#1f2fe0', '#e08a00', '#d6322a'], glow: 0,
        decor: wallBlock, dead: sign, goal: stopSign, me: rover, start: '#1f2fe0' },
      { name: 'Island', fuelL: 'Lantern oil', timeL: 'Night', unit: 'oil', goalName: 'the queen\u2019s house', intro: 'Guide the explorer to the queen\u2019s house across the floating island.', outFuel: 'The lantern went out.', outTime: 'Night has fallen.',
        note: 'A computer searches every branch at once, which is how game AI finds a route through a map.',
        bg: sceneIsland,
        cliff: true, side: '#16302f', tile: function (r, c) { return ((r * 7 + c * 3) % 5 < 2) ? '#2c6a45' : '#2f7449'; },
        strips: [['#2b3347', .66, .09], ['#8a94aa', .58, 0], ['rgba(60,70,92,.5)', .5, 0, [.16, .2]]], plaza: ['#98a2b8', '#2b3347', .34, 'solid'], trail: ['#5ef0d8', '#ffd35a', '#ff5a48'], glow: 8,
        decor: tree, dead: orb, goal: house, me: explorer, start: '#5ef0d8' },
      { name: 'Blockchain', fuelL: 'Gas', timeL: 'Block time', unit: 'gas', goalName: 'the Merkle root', intro: 'Carry your hash up the chain to the gold Merkle root. Red blocks are invalid forks.', outFuel: 'You ran out of gas.', outTime: 'The block was sealed without you.',
        note: 'In a blockchain, blocks are linked by hashes, and a Merkle tree lets you prove one transaction is inside a block by checking one short route of hashes, one per level, not every transaction.',
        bg: sceneChain, cliff: true, side: '#120d33', tile: function (r, c) { return ((r + c) & 1) ? '#1b1648' : '#1f1a52'; },
        strips: [['#2e2570', .66, .06], ['#7a63e0', .5, 0], ['rgba(94,240,216,.6)', .05, 0, [.14, .14]]], plaza: null, trail: ['#5ef0d8', '#ffd35a', '#ff5a48'], glow: 9,
        decor: chainBlock, dead: badBlock, goal: rootBlock, me: hashToken, start: '#5ef0d8' }
    ];

    function buildDecor() {
      decor = []; var r, c, d, p;
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        var cell = g[r][c];
        if (!cell.seen) { if (Math.random() < .85) decor.push({ c: c, r: r, d: -1, s: .9 + Math.random() * .4, q: Math.random() }); if (Math.random() < .4) decor.push({ c: c, r: r, d: -2, s: .6 + Math.random() * .3, q: Math.random() }); continue; }
        for (d = 0; d < 6; d++) { if (cell.open[d]) continue; p = nb(c, r, d); if (inb(p, n) && d > 2) continue; if (Math.random() < .42) decor.push({ c: c, r: r, d: d, s: .55 + Math.random() * .35, q: Math.random() }); }
      }
      stars = []; for (var k = 0; k < 40; k++) stars.push([Math.random(), Math.random() * .5, Math.random() * 1.4 + .4]);
    }
    function draw() {
      var T = THEMES[lvl], r, c, d, i, o;
      T.bg(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var dep = R * .4;
      if (T.cliff) for (r = 0; r < n; r++) for (c = 0; c < n; c++) { o = ctr(c, r); hexPath(o[0], o[1] + dep, R * 1.02); ctx.fillStyle = T.side; ctx.fill(); }
      if (T.tile) for (r = 0; r < n; r++) for (c = 0; c < n; c++) { o = ctr(c, r); hexPath(o[0], o[1], R * 1.02); ctx.fillStyle = T.tile(r, c); ctx.fill(); }
      function strips(st) {
        ctx.strokeStyle = st[0]; ctx.lineWidth = R * st[1]; ctx.setLineDash(st[3] ? [R * st[3][0], R * st[3][1]] : []);
        if (T.name === 'Network') { ctx.shadowColor = '#58b4ff'; ctx.shadowBlur = st[1] > .1 ? 8 : 0; }
        for (r = 0; r < n; r++) for (c = 0; c < n; c++) { if (!g[r][c].seen) continue; var a0 = ctr(c, r); for (d = 0; d < 3; d++) { if (!g[r][c].open[d]) continue; var p = nb(c, r, d), a1 = ctr(p[0], p[1]); line([a0[0], a0[1] + R * (st[2] || 0)], [a1[0], a1[1] + R * (st[2] || 0)]); } }
        ctx.setLineDash([]); ctx.shadowBlur = 0;
      }
      T.strips.forEach(strips);
      if (T.plaza) for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        if (!g[r][c].seen) continue; o = ctr(c, r);
        if (T.plaza[3]) { ctx.fillStyle = '#2b3347'; ctx.beginPath(); ctx.ellipse(o[0], o[1] + R * .09, R * (T.plaza[2] + .02), R * (T.plaza[2] + .02) * YS, 0, 0, 7); ctx.fill(); ctx.fillStyle = T.plaza[0]; ctx.beginPath(); ctx.ellipse(o[0], o[1], R * T.plaza[2], R * T.plaza[2] * YS, 0, 0, 7); ctx.fill(); }
        else node(o[0], o[1], T.plaza[0], T.plaza[1], R * T.plaza[2]);
      }
      /* glowing trail, coloured by how often a passage was walked */
      var counts = {}, key = function (a, b) { var x = id(a), y = id(b); return Math.min(x, y) + '-' + Math.max(x, y); };
      for (i = 1; i < trail.length; i++) { var kk = key(trail[i - 1], trail[i]); counts[kk] = (counts[kk] || 0) + 1; }
      ctx.shadowBlur = T.glow;
      [1, 2, 3].forEach(function (lv) {
        ctx.strokeStyle = T.trail[lv - 1]; ctx.shadowColor = ctx.strokeStyle; ctx.lineWidth = R * .2;
        for (var j = 1; j < trail.length; j++) { if (Math.min(counts[key(trail[j - 1], trail[j])], 3) === lv) line(ctr(trail[j - 1][0], trail[j - 1][1]), ctr(trail[j][0], trail[j][1])); }
      });
      ctx.shadowBlur = 0;
      /* scenery, back to front */
      var items = [];
      decor.forEach(function (t) {
        var x, y; o = ctr(t.c, t.r);
        if (t.d === -1) { x = o[0]; y = o[1] + R * .35; } else if (t.d === -2) { x = o[0] + R * .45; y = o[1] + R * .5; }
        else { var a = t.d * Math.PI / 3; x = o[0] + Math.cos(a) * S3 / 2 * R; y = o[1] + Math.sin(a) * S3 / 2 * R * YS + R * .25; }
        items.push({ y: y, f: function () { T.decor(x, y, t.s, t.q); } });
      });
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        var cell = g[r][c]; if (!cell.seen || (r === 0 && c === 0) || (r === n - 1 && c === n - 1)) continue;
        if (cell.open.filter(Boolean).length === 1) { o = ctr(c, r); (function (ox, oy) { items.push({ y: oy + R * .2, f: function () { T.dead(ox, oy + R * .1); } }); })(o[0], o[1]); }
      }
      var s0 = ctr(0, 0), f0 = ctr(n - 1, n - 1);
      items.push({ y: f0[1] + R * .3, f: function () { T.goal(f0[0], f0[1] + R * .1); } });
      items.sort(function (a, b) { return a.y - b.y; }); items.forEach(function (it) { it.f(); });
      ring(s0[0], s0[1], T.start);
      if (revealT > 0) {
        var upto = Math.max(1, Math.round(revealT * (sol.length - 1)));
        ctx.setLineDash([R * .35, R * .28]); ctx.strokeStyle = '#ffffff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.lineWidth = Math.max(3, R * .15);
        ctx.beginPath(); sol.slice(0, upto + 1).forEach(function (q, k) { var cc2 = ctr(q[0], q[1]); k ? ctx.lineTo(cc2[0], cc2[1]) : ctx.moveTo(cc2[0], cc2[1]); }); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
      }
      var me = ctr(pos[0], pos[1]); T.me(me[0], me[1]);
    }

    function fmt(t) { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    function hud() {
      var fp = Math.max(0, fuel / fuelMax * 100), tp = Math.max(0, tLeft / timeMax * 100);
      $('mz-fuel').style.width = fp + '%'; $('mz-fuel').parentNode.className = 'mz-bar' + (fp < 25 ? ' low' : '');
      $('mz-time').style.width = tp + '%'; $('mz-time').parentNode.className = 'mz-bar t' + (tp < 25 ? ' low' : '');
      $('mz-fuel-n').textContent = Math.max(0, fuel) + ' / ' + fuelMax; $('mz-time-n').textContent = fmt(tLeft);
      $('mz-level').textContent = 'Level ' + (lvl + 1) + ' of ' + LEVELS.length + ' \u00b7 ' + THEMES[lvl].name; $('mz-fuel-l').textContent = THEMES[lvl].fuelL; $('mz-time-l').textContent = THEMES[lvl].timeL;
    }
    function say(h, cls) { var m = $('mz-msg'); m.innerHTML = h; m.className = 'mz-msg' + (cls ? ' ' + cls : ''); }

    function newMaze() {
      var L = LEVELS[lvl]; n = L.n; g = makeMaze(n, L.hub, L.cap); var t0 = performance.now(); sol = solve(g, n); aiMs = performance.now() - t0; info = stats(g, n, sol);
      var shortest = sol.length - 1; fuelMax = Math.ceil(shortest * L.fuel); timeMax = TEST_TIME || Math.round(shortest * 0.8 + L.time); tLeft = timeMax; fuel = fuelMax;
      pos = [0, 0]; trail = [[0, 0]]; steps = 0; wasted = 0; state = 'ready'; revealT = 0; clearInterval(tick);
      buildDecor(); fit(); hud(); draw(); $('mz-result').hidden = true; $('mz-show').hidden = true;
      var T0 = THEMES[lvl]; say(T0.intro + ' At each fork there are <b>up to ' + (L.cap - 1) + ' ways on, and only one is right</b>. Every step costs ' + T0.unit + ', even steps back. The clock starts when you move.');
    }
    function tryMove(d) {
      if (state === 'won' || state === 'lost') return false;
      if (!g[pos[1]][pos[0]].open[d]) return false;
      if (state === 'ready') { state = 'play'; tStart = Date.now(); tick = setInterval(onTick, 200); }
      pos = nb(pos[0], pos[1], d); trail.push(pos.slice()); fuel--; steps++;
      hud(); draw();
      if (pos[0] === n - 1 && pos[1] === n - 1) { win(); return true; }
      if (fuel <= 0) lose('fuel');
      return true;
    }
    function onTick() { tLeft = timeMax - (Date.now() - tStart) / 1000; if (tLeft <= 0) { tLeft = 0; hud(); lose('time'); } else hud(); }
    function stop() { clearInterval(tick); }
    function ai() { return aiMs < 1 ? 'under 1 millisecond' : aiMs.toFixed(1) + ' milliseconds'; }
    function facts() { return 'This route had ' + info.junctions + ' junctions, and the biggest offered ' + info.biggest + ' ways on. '; }
    function win() {
      stop(); state = 'won'; wasted = steps - (sol.length - 1); tally.steps += steps; tally.best += sol.length - 1; tally.wasted += wasted; tally.levels++; tally.ms += aiMs; var last = lvl === LEVELS.length - 1;
      say('<b>You made it.</b> ' + fuel + ' ' + THEMES[lvl].unit + ' and ' + fmt(tLeft) + ' left. You wasted ' + wasted + ' on wrong turns.', 'good');
      $('mz-ai').textContent = facts() + 'A computer finds the one route in ' + ai() + ', because it can search every branch at once (breadth-first search). You had to walk it. ' + THEMES[lvl].note;
      $('mz-again').textContent = last ? 'Play again from level 1' : 'Next level →'; $('mz-result').hidden = false; $('mz-show').hidden = false; $('mz-show').textContent = 'Show the one route'; $('mz-learn-btn').hidden = !tally.levels; if (last) setTimeout(function () { showLearn(true); }, 900);
    }
    function lose(why) {
      stop(); state = 'lost'; why = why === 'fuel' ? THEMES[lvl].outFuel : THEMES[lvl].outTime; say('<b>' + why + '</b> You did not reach ' + THEMES[lvl].goalName + '.', 'bad');
      $('mz-ai').textContent = facts() + 'A computer finds the one route in ' + ai() + ' by searching every branch at once. ' + THEMES[lvl].note + ' Try again and think a few turns ahead.';
      $('mz-again').textContent = 'Try a new maze'; $('mz-result').hidden = false; $('mz-show').hidden = false; $('mz-show').textContent = 'Show me the route';
    }
    function showLearn(go) {
      var t = tally, p = $('mz-learn-stats'); p.textContent = t.levels ? ('In ' + t.levels + ' level' + (t.levels > 1 ? 's' : '') + ' you took ' + t.steps + ' steps. The shortest possible was ' + t.best + ', ' + (t.wasted ? ('so ' + t.wasted + ' steps went on wrong turns and steps back. That is the Recovery skill at work.') : 'and you took none of the wrong turns. Nothing to recover from, which is what a good plan buys you.') + ' A computer\'s planner finds each route in about a millisecond, so it needs no recovery at all.') : 'Finish a level to see your own numbers here.';
      $('mz-learn').hidden = false; if (go) $('mz-learn').scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    $('mz-learn-btn').addEventListener('click', function () { showLearn(true); });
    $('mz-again').addEventListener('click', function () { if (state === 'won') { lvl = (lvl + 1) % LEVELS.length; if (!lvl) { tally = { steps: 0, best: 0, wasted: 0, levels: 0, ms: 0 }; $('mz-learn').hidden = true; } } newMaze(); cv.focus({ preventScroll: true }); });
    $('mz-show').addEventListener('click', reveal);
    $('mz-new').addEventListener('click', function () { newMaze(); });
    window.addEventListener('resize', function () { fit(); draw(); });
    if (/[?&]debug\b/.test(location.search)) window.MZ = { sol: function () { return sol; }, g: function () { return g; }, nb: nb, st: function () { return { state: state, fuel: fuel, tLeft: tLeft, pos: pos, lvl: lvl, info: info }; } };
    newMaze();
  });
})(this);
