/* A small, real learning program (Q-learning). The snake tries, gets points and remembers what paid off. */
(function (out) {
  var N = 8, D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function world(rocks) {
    var w = { rocks: rocks || [], ate: 0, still: 0, dead: false };
    w.body = [[3, 4], [2, 4], [1, 4]]; w.dir = 1;
    w.hit = function (x, y) { return x < 0 || y < 0 || x >= N || y >= N || w.rocks.some(function (r) { return r[0] === x && r[1] === y; }) || w.body.slice(0, -1).some(function (b) { return b[0] === x && b[1] === y; }); };
    w.place = function () { var x, y; do { x = Math.floor(Math.random() * N); y = Math.floor(Math.random() * N); } while (w.hit(x, y) || (w.body[w.body.length - 1][0] === x && w.body[w.body.length - 1][1] === y)); w.book = [x, y]; };
    w.see = function () {
      var h = w.body[0], s = 0, k; for (k = -1; k < 2; k++) { var d = D[(w.dir + k + 4) % 4]; s = s * 2 + (w.hit(h[0] + d[0], h[1] + d[1]) ? 1 : 0); }
      var f = D[w.dir], r = D[(w.dir + 1) % 4], dx = w.book[0] - h[0], dy = w.book[1] - h[1]; return s * 9 + (Math.sign(dx * f[0] + dy * f[1]) + 1) * 3 + Math.sign(dx * r[0] + dy * r[1]) + 1;
    };
    w.go = function (a) { w.dir = (w.dir + a - 1 + 4) % 4; var h = w.body[0], d = D[w.dir], x = h[0] + d[0], y = h[1] + d[1]; if (w.hit(x, y)) { w.dead = true; return 'crash'; } w.body.unshift([x, y]); if (x === w.book[0] && y === w.book[1]) { w.ate++; w.still = 0; w.place(); return 'book'; } w.body.pop(); w.still++; return 'step'; };
    w.place(); return w;
  }
  function best(q) { var m = Math.max.apply(null, q), o = []; q.forEach(function (v, i) { if (v === m) o.push(i); }); return o[Math.floor(Math.random() * o.length)]; }
  function train(pay, rocks, rounds, Q) {
    Q = Q || Array.from({ length: 72 }, function () { return [0, 0, 0]; });
    for (var e = 0; e < rounds; e++) {
      var w = world(rocks), eps = 0.3 * (1 - e / rounds) + 0.02, s = w.see();
      for (var t = 0; t < 150 && !w.dead; t++) { var a = Math.random() < eps ? Math.floor(Math.random() * 3) : best(Q[s]), r = w.go(a), v = pay.step + (r === 'step' ? 0 : pay[r]), n = w.dead ? 0 : w.see(); Q[s][a] += 0.12 * (v + (w.dead ? 0 : 0.9 * Math.max.apply(null, Q[n])) - Q[s][a]); s = n; }
    }
    return Q;
  }
  out.SNAKE = { N: N, world: world, best: best, train: train };
})(typeof window === 'undefined' ? module.exports : window);
