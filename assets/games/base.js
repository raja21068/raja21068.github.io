/* Shared base for the learning games: levels, two bars, messages, end screen, take-home file. No data leaves the browser. */
window.GAME = function (c) {
  var root = document.getElementById('gm'); if (!root) return;
  var $ = function (id) { return document.getElementById('gm-' + id); }, calm = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var g = { level: 0, stage: $('stage'), side: $('side'), calm: calm, S: null, D: c.data, run: c.run };
  g.el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  g.btn = function (key, cls, text, fn) { var b = g.el('button', cls, text); b.type = 'button'; b.dataset.k = key; b.addEventListener('click', fn); return b; };
  g.add = function (p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; };
  g.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  g.meter = function (i, text, part) { $('m' + i).textContent = text; $('b' + i).style.width = Math.max(0, Math.min(1, part)) * 100 + '%'; };
  g.say = function (t, bad) { $('say').textContent = t; $('say').className = 'mf-say' + (bad ? ' bad' : ''); };
  g.goal = function (t) { $('goal').textContent = t; };
  /* Redraw, and keep the keyboard on the same button or the nearest one after it. */
  g.draw = function () {
    var a = document.activeElement, box = a && a.dataset.k && (g.stage.contains(a) ? g.stage : g.side.contains(a) ? g.side : null), k = box && a.dataset.k, at = box ? [].indexOf.call(box.querySelectorAll('button'), a) : -1;
    g.stage.textContent = ''; g.side.textContent = ''; c.draw(g);
    if (!box) return;
    var all = [].slice.call(box.querySelectorAll('button')), same = all.filter(function (b) { return b.dataset.k === k && !b.disabled; })[0], live = all.filter(function (b, i) { return !b.disabled && i >= at; })[0] || all.filter(function (b) { return !b.disabled; })[0] || root.querySelector('#gm-play button:not(:disabled)');
    if (same || live) (same || live).focus({ preventScroll: true });
  };
  g.toSide = function () { if (window.matchMedia('(max-width:820px)').matches) g.side.parentNode.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); };
  g.toTop = function () { if (window.matchMedia('(max-width:820px)').matches) $('top').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); };
  function box(id, d, cls) { var b = $(id); b.textContent = ''; b.hidden = !d || !d[1].length; b.className = cls; if (b.hidden) return; b.appendChild(g.el('b', '', d[0])); d[1].forEach(function (t) { b.appendChild(g.el('span', '', t)); }); }
  g.end = function (r) {
    g.over = true; g.won = !!r.won;
    $('end-t').textContent = r.t; $('end-p').textContent = r.p; box('good', r.good, 'ok'); box('bad', r.bad, 'bad');
    $('extra').textContent = ''; if (r.extra) $('extra').appendChild(r.extra);
    $('tip').textContent = r.tip; $('next').hidden = !(r.won && g.level < c.levels.length - 1);
    $('play').hidden = true; $('end').hidden = false; $('end-t').focus({ preventScroll: true }); $('top').scrollIntoView({ block: 'start' });
  };
  function start(k, focus) {
    g.level = k; g.over = false; if (g.stop) g.stop();
    c.levels.forEach(function (x, i) { var b = $('l' + i); if (b) b.setAttribute('aria-pressed', i === k); });
    $('play').hidden = false; $('end').hidden = true; c.start(g, k); g.draw();
    if (focus) { var b = g.stage.querySelector('button:not(:disabled)') || g.side.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true }); $('top').scrollIntoView({ block: 'start' }); }
  }
  g.save = function (name, blob) { var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); };
  $('take').addEventListener('click', function () { if (c.take.save) return c.take.save(g); g.save(c.take.file, new Blob(['\ufeff' + c.take.text(g).join('\r\n')], { type: 'text/plain;charset=utf-8' })); });
  $('again').addEventListener('click', function () { start(g.level, true); }); $('next').addEventListener('click', function () { start(g.level + 1, true); });
  c.levels.forEach(function (x, i) { var b = $('l' + i); if (b) b.addEventListener('click', function () { start(i); }); });
  root.hidden = false; start(0);
  if (/[?&]test=1/.test(location.search)) window.GT = g;
};
