/* The player sets the points; the snake in snake-brain.js learns by itself. The messages come from what really happened. */
GAME({
  levels: ['Empty room', 'Room with rocks'], data: [[], [[2, 2], [5, 2], [2, 6], [5, 5]]],
  start: function (g, k) {
    clearTimeout(g.timer); g.stop = function () { clearTimeout(g.timer); };
    g.S = { rocks: g.D[k], pay: { book: 1, crash: 0, step: 1 }, left: 4, busy: false, log: [], w: SNAKE.world(g.D[k]), trail: [], best: 0 };
    g.goal('Do not steer the snake. Choose the points, and it learns by itself. It must collect five books.'); g.say('Change the points, then let the snake learn.');
  },
  draw: function (g) {
    var S = g.S; bars(g); var cv = g.el('canvas'); cv.width = cv.height = 440; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'The snake’s room, with a book'); g.cv = cv; g.stage.appendChild(cv); paint(g);
    var P = g.el('div', 'gm-pick'); [['book', 'It gets a book', [0, 1, 10]], ['crash', 'It hits something', [-10, 0, 10]], ['step', 'It makes one step', [-1, 0, 1]]].forEach(function (p) {
      var d = g.el('div'), r = g.el('div', 'gm-row'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', p[1]); p[2].forEach(function (v) { var b = g.btn(p[0] + v, 'gm-s', (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), function () { S.pay[p[0]] = v; g.draw(); }); b.setAttribute('aria-pressed', S.pay[p[0]] === v); b.disabled = S.busy; r.appendChild(b); }); g.add(P, g.add(d, g.el('h3', '', p[1]), r));
    }); g.add(g.side, g.el('h2', '', 'Points for the snake'), P);
    var go = g.btn('go', 'mf-b', S.busy ? 'Watch…' : 'Learn, then show me', function () { run(g); }); go.disabled = S.busy; g.add(g.side, g.add(g.el('div', 'gm-row'), go, g.el('b', '', S.left + (S.left === 1 ? ' try left' : ' tries left'))));
    if (S.log.length) { var ul = g.el('ul', 'gm-res'); ul.style.marginTop = '14px'; S.log.slice().reverse().forEach(function (l) { ul.appendChild(g.add(g.el('li', l.ate >= 5 ? 'ok' : 'bad'), g.add(g.el('div'), g.el('b', '', l.ate + (l.ate === 1 ? ' book' : ' books')), g.el('span', '', l.t)))); }); g.side.appendChild(ul); }
  },
  take: { save: function (g) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), S = g.S, l = S.log[S.log.length - 1]; c.width = 800; c.height = 1000; x.fillStyle = '#F3EDDD'; x.fillRect(0, 0, 800, 1000); x.drawImage(g.cv, 120, 130, 560, 560); x.fillStyle = '#1D1F1E'; x.textAlign = 'center'; x.font = '800 46px Georgia,serif'; x.fillText('What my snake learned', 400, 84);
    x.font = '600 27px Arial,sans-serif'; ['Book: ' + l.pay.book + '     Hit: ' + l.pay.crash + '     Step: ' + l.pay.step, 'It collected ' + l.ate + (l.ate === 1 ? ' book.' : ' books.'), 'AI does what you reward, not what you meant.', 'raja21068.github.io/teach-the-snake.html'].forEach(function (t, i) { x.fillText(t, 400, 762 + i * 56); }); c.toBlob(function (b) { g.save('my-snake.png', b); });
  } }
});
function bars(g) { var S = g.S; g.meter(0, S.w.ate + ' of 5', S.w.ate / 5); g.meter(1, (4 - S.left) + ' of 4', (4 - S.left) / 4); }
function paint(g) {
  var x = g.cv.getContext('2d'), u = 440 / SNAKE.N, S = g.S, w = S.w, i, j, r = function (c, px, py, m) { x.fillStyle = c; x.beginPath(); if (x.roundRect) x.roundRect(px * u + m, py * u + m, u - 2 * m, u - 2 * m, 10); else x.rect(px * u + m, py * u + m, u - 2 * m, u - 2 * m); x.fill(); };
  for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#dcebe2' : '#e6f1ea'; x.fillRect(i * u, j * u, u, u); }
  S.trail.forEach(function (t) { r('rgba(217,169,22,.22)', t[0], t[1], 17); }); w.rocks.forEach(function (q) { r('#8c8471', q[0], q[1], 5); });
  r('#C8372B', w.book[0], w.book[1], 11); x.fillStyle = '#fff'; x.fillRect(w.book[0] * u + 19, w.book[1] * u + 18, u - 38, 4); x.fillRect(w.book[0] * u + 19, w.book[1] * u + 27, u - 38, 4);
  w.body.slice().reverse().forEach(function (b, k) { r(k === w.body.length - 1 ? (w.dead ? '#8d3a30' : '#1b4a41') : '#28766a', b[0], b[1], 4); });
  var h = w.body[0]; x.fillStyle = '#fff'; [[19, 21], [36, 21]].forEach(function (e) { x.beginPath(); x.arc(h[0] * u + e[0], h[1] * u + e[1], 5, 0, 7); x.fill(); });
}
function run(g) {
  var S = g.S, pay = { book: S.pay.book, crash: S.pay.crash, step: S.pay.step }; if (S.busy) return; S.busy = true; S.left--; S.w = SNAKE.world(S.rocks); S.trail = []; g.draw(); g.say('The snake is practising 1,500 times…');
  g.timer = setTimeout(function () {
    var Q = SNAKE.train(pay, S.rocks, 1500), quick = g.calm; g.say('Now it shows you what it learned.');
    (function step() {
      do { S.w.go(SNAKE.best(Q[S.w.see()])); S.trail.push(S.w.body[0].slice()); if (S.trail.length > 40) S.trail.shift(); } while (quick && !S.w.dead && S.w.still < 60 && S.w.ate < 5);
      paint(g); bars(g); if (S.w.dead || S.w.still >= 60 || S.w.ate >= 5) return done(g, pay); g.timer = setTimeout(step, S.w.still > 25 ? 28 : 70);
    })();
  }, 60);
}
function done(g, pay) {
  var S = g.S, w = S.w, t = w.ate >= 5 ? 'It went from book to book.' : w.dead ? (pay.crash > 0 ? 'It hit something on purpose. You paid for that.' : pay.step < 0 && pay.crash === 0 ? 'Each step cost points, so it ended the game fast.' : pay.crash === 0 ? 'It hit something. Nothing told it that this is bad.' : 'It hit something this time.') : (pay.step > 0 ? 'It walked in circles. You paid for every step.' : pay.book === 0 ? 'It stayed safe, but nothing told it that books are good.' : 'It walked around and did not find the next book.');
  S.busy = false; S.log.push({ pay: pay, ate: w.ate, t: t }); S.best = Math.max(S.best, w.ate); g.draw(); g.say(t + ' ' + w.ate + ' of 5 books.', w.ate < 5);
  if (w.ate < 5 && S.left) return; var bad = S.log.filter(function (l) { return l.ate < 5; }).map(function (l) { return l.t; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
  g.end({ won: w.ate >= 5, t: w.ate >= 5 ? 'The snake learned the right thing.' : 'The snake learned something else.', p: w.ate >= 5 ? 'Your points were: book ' + pay.book + ', hit ' + pay.crash + ', step ' + pay.step + '. You needed ' + (4 - S.left) + (4 - S.left === 1 ? ' try.' : ' tries.') : 'Its best result was ' + S.best + ' of 5 books. The snake was not stupid. It followed your points.', good: null, bad: ['What it learned from your other points', bad], tip: w.ate >= 5 ? 'Give points for the goal itself. This was real learning: the snake practised 1,500 times in your browser.' : 'Give many points for a book, take points away for a hit, and do not pay for walking.' });
}
