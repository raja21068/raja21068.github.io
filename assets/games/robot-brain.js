/* The robot match. The same rules always give the same match. rules: names in order; low: when the battery counts as low. */
window.ROBOT = function (rules, low, stars, turns, slow) {
  var W = 8, H = 5, me = { x: 0, y: 4, bat: 100, n: 0 }, red = { x: 7, y: 0, n: 0 }, home = { x: 3, y: 1 }, on = [], next = 0, F = [], t, d = function (a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); };
  function fill() { while (on.length < 3) { var s = stars[next++ % stars.length]; if (!on.some(function (o) { return o.x === s[0] && o.y === s[1]; })) on.push({ x: s[0], y: s[1], v: s[2] || 1 }); } }
  function near(p, big) { return on.slice().sort(function (a, b) { return (big ? b.v - a.v : 0) || d(p, a) - d(p, b) || a.x - b.x || a.y - b.y; })[0]; }
  function go(p, q) { if (Math.abs(q.x - p.x) >= Math.abs(q.y - p.y) && q.x !== p.x) p.x += q.x > p.x ? 1 : -1; else if (q.y !== p.y) p.y += q.y > p.y ? 1 : -1; }
  function take(p) { on = on.filter(function (s) { if (s.x === p.x && s.y === p.y) { p.n += s.v; return false; } return true; }); }
  fill();
  for (t = 0; t < turns; t++) {
    var did = null, why = '';
    if (me.bat > 0) for (var i = 0; i < rules.length && !did; i++) {
      var r = rules[i], ox = me.x, oy = me.y;
      if (r === 'low' && (me.bat < low || (me.charging && me.bat < 100))) { did = r; if (d(me, home) === 0) { me.bat = Math.min(100, me.bat + 34); me.charging = me.bat < 100; } else go(me, home); }
      else if (r === 'near' && d(me, red) <= 2) { did = r; var best = null; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (m) { var p = { x: me.x + m[0], y: me.y + m[1] }; if (p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return; if (!best || d(p, red) > d(best, red)) best = p; }); me.x = best.x; me.y = best.y; }
      else if (r === 'big' && on.some(function (s) { return s.v > 1; })) { did = r; go(me, near(me, true)); }
      else if (r === 'star') { did = r; go(me, near(me)); }
      else if (r === 'follow') { did = r; go(me, red); }
      if (did && (me.x !== ox || me.y !== oy)) me.bat = Math.max(0, me.bat - 5);
    }
    take(me); if (t % 5 < (slow || 3)) { go(red, near(red) || red); take(red); }
    if (me.x === red.x && me.y === red.y && me.n > 0) { me.n--; red.x = 7; red.y = 0; why = 'hit'; }
    fill(); F.push({ x: me.x, y: me.y, bat: me.bat, n: me.n, rx: red.x, ry: red.y, rn: red.n, on: on.slice(), did: did, hit: why === 'hit' });
  }
  return F;
};
