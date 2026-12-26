/* Reference Minefield: fixed rules, runs in the browser, sends nothing. */
(function () {
  var root = document.getElementById('mf'), D = window.MF_DATA;
  if (!root || !D) return;
  var R = 4, C = 5, FAKES = 4, BLIND = 10, SLIP = 30, WRONG = 15;
  var $ = function (id) { return document.getElementById(id); };
  var grid = $('mf-grid'), level = 1, S, weak = {};
  var TIP = {
    doi: 'Open the DOI every time. If nothing opens, stop.',
    other: 'Read the page the DOI opens. It must be the same paper.',
    journal: 'Look for the journal’s own website. Watch for names that are almost right.',
    author: 'Compare the authors, title and year with the publisher’s page.'
  };
  var DOC = '<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M4 3h22l10 10v30H4z"/><path d="M26 3v10h10M11 22h18M11 29h18M11 36h11"/></svg>';
  var FLAG = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 36V5h20l-6 8 6 8H10"/></svg>';
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function near(i) {
    var r = Math.floor(i / C), c = i % C, o = [];
    for (var y = r - 1; y <= r + 1; y++) for (var x = c - 1; x <= c + 1; x++)
      if (y >= 0 && y < R && x >= 0 && x < C && (y !== r || x !== c)) o.push(y * C + x);
    return o;
  }
  function real(x) {
    var n = x[4] || {};
    return { a: x[0], t: x[1], j: x[2], d: x[3], fake: false, res: { doi: [true, n.doi || 'Opens this paper'], jr: [true, n.jr || 'Found'], au: [true, n.au || 'They match'] } };
  }
  function fake(x) {
    var bad = /^(Does not|Opens a different|No DOI|Not found|No such|This author did|Wrong|Found, but)/;
    return { a: x.a, t: x.t, j: x.j, d: x.d, fake: true, k: x.k, w: x.w, res: { doi: [!bad.test(x.doi), x.doi], jr: [!bad.test(x.jr), x.jr], au: [!bad.test(x.au), x.au] } };
  }
  function start() {
    /* The next round brings back the kind of fake that was missed. */
    var pool = shuffle(D.fake.filter(function (f) { return f.l === level; }))
      .sort(function (a, b) { return (weak[b.k] || 0) - (weak[a.k] || 0); }).slice(0, FAKES);
    var cells = shuffle(shuffle(D.real).slice(0, R * C - FAKES).map(real).concat(pool.map(fake)));
    cells.forEach(function (c) { c.state = 'closed'; c.seen = {}; });
    cells.forEach(function (c, i) { c.n = near(i).filter(function (k) { return cells[k].fake; }).length; });
    S = { cells: cells, sel: -1, risk: 0, done: 0, found: 0, blind: 0, slips: [], wrong: 0, checks: 0, over: false };
    $('mf-end').hidden = true; $('mf-play').hidden = false;
    grid.innerHTML = '';
    cells.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mf-t'; b.tabIndex = i ? -1 : 0;
      b.addEventListener('click', function () { pick(i); });
      b.addEventListener('keydown', function (e) {
        var m = { ArrowLeft: i % C ? -1 : 0, ArrowRight: i % C < C - 1 ? 1 : 0, ArrowUp: -C, ArrowDown: C }[e.key];
        if (!m || i + m < 0 || i + m >= R * C) { if (/^Arrow/.test(e.key)) e.preventDefault(); return; }
        e.preventDefault(); grid.children[i].tabIndex = -1; grid.children[i + m].tabIndex = 0; grid.children[i + m].focus();
      });
      grid.appendChild(b);
    });
    say('Choose a card to read its reference.');
    draw();
  }
  function draw() {
    S.cells.forEach(function (c, i) {
      var b = grid.children[i], w = 'Card ' + (i + 1) + ', ';
      b.className = 'mf-t is-' + c.state + (i === S.sel ? ' is-sel' : '') + (c.state === 'open' ? ' n' + Math.min(3, c.n) : '');
      if (c.state === 'closed') { b.innerHTML = DOC; w += 'not decided'; }
      else if (c.state === 'open') { b.innerHTML = '<b>' + c.n + '</b><small>' + (c.n === 1 ? 'fake near' : 'fakes near') + '</small>'; w += 'real, ' + c.n + ' fake near'; }
      else { b.innerHTML = FLAG + '<small>' + (c.state === 'flag' ? 'caught' : 'missed') + '</small>'; w += c.state === 'flag' ? 'fake, caught' : 'fake, missed'; }
      b.setAttribute('aria-label', w); b.setAttribute('aria-pressed', i === S.sel);
    });
    $('mf-found').textContent = S.found + ' of ' + FAKES;
    $('mf-found-b').style.width = S.found / FAKES * 100 + '%';
    var r = Math.min(100, S.risk);
    $('mf-risk').textContent = r + '%'; $('mf-risk-b').style.width = r + '%';
    panel();
  }
  function panel() {
    var c = S.cells[S.sel], open = !!c;
    $('mf-empty').hidden = open; $('mf-card').hidden = !open;
    if (!open) return;
    var ref = $('mf-ref'); ref.textContent = '';
    ref.appendChild(document.createTextNode(c.a + '. ' + c.t + '. '));
    var i = document.createElement('i'); i.textContent = c.j; ref.appendChild(i);
    ref.appendChild(document.createTextNode('. ' + (c.d ? 'DOI: ' + c.d : 'No DOI given.')));
    var closed = c.state === 'closed';
    ['doi', 'jr', 'au'].forEach(function (k) {
      var b = $('mf-' + k), out = b.querySelector('span:last-child'), seen = c.seen[k] || !closed;
      b.disabled = seen; b.className = 'mf-ck' + (seen ? (c.res[k][0] ? ' ok' : ' bad') : '');
      out.textContent = seen ? c.res[k][1] : 'Check now';
    });
    $('mf-mark').hidden = $('mf-trust').hidden = !closed;
    $('mf-h').textContent = closed ? 'Is this one real?' : c.fake ? 'This one is fake' : 'This one is real';
    $('mf-why').hidden = closed || !c.fake; $('mf-why').textContent = c.w || '';
  }
  function say(t, bad) { var m = $('mf-say'); m.textContent = t; m.className = 'mf-say' + (bad ? ' bad' : ''); }
  function small() { return window.matchMedia('(max-width:820px)').matches; }
  function show(el) { if (small()) el.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  function pick(i) { if (S.over) return; S.sel = i; draw(); show($('mf-panel')); }
  function check(k) {
    var c = S.cells[S.sel]; if (!c || c.state !== 'closed' || c.seen[k]) return;
    c.seen[k] = true; S.checks++; draw();
    say(c.res[k][0] ? 'No clear problem here.' + (level === 2 ? ' One good check may not be enough.' : '') : 'Warning: this check failed.', !c.res[k][0]);
    /* The used check is now disabled, so keep the keyboard on the next useful button. */
    var next = ['doi', 'jr', 'au'].filter(function (q) { return !c.seen[q]; })[0];
    $(next ? 'mf-' + next : 'mf-mark').focus({ preventScroll: true });
  }
  /* A card is safe by its clues when an open neighbour already touches all of its known fakes. */
  function clue(i) {
    return near(i).some(function (k) {
      var o = S.cells[k]; if (o.state !== 'open') return false;
      return near(k).filter(function (q) { return /flag|slip/.test(S.cells[q].state); }).length === o.n;
    });
  }
  function open(i) {
    var c = S.cells[i]; if (c.state !== 'closed') return;
    c.state = 'open'; if (c.n === 0) near(i).forEach(open);
  }
  function trust() {
    var i = S.sel, c = S.cells[i]; if (!c || c.state !== 'closed' || S.over) return;
    var checked = Object.keys(c.seen).length;
    if (c.fake) {
      c.state = 'slip'; S.done++; S.risk += SLIP; S.slips.push({ c: c, checked: checked }); weak[c.k] = (weak[c.k] || 0) + 1;
      say('That was a fake. ' + c.w + ' Risk +' + SLIP + '.', true);
    } else if (!checked && !clue(i)) {
      S.blind++; S.risk += BLIND; open(i);
      say('It was real, but you did not check it. Risk +' + BLIND + '.', true);
    } else { open(i); say(checked ? 'Good. You checked it, and it is real.' : 'Good. The numbers show that it is safe.'); }
    after(i);
  }
  function mark() {
    var i = S.sel, c = S.cells[i]; if (!c || c.state !== 'closed' || S.over) return;
    if (c.fake) { c.state = 'flag'; S.done++; S.found++; say('Yes, it is fake. ' + c.w); }
    else { S.wrong++; S.risk += WRONG; open(i); say('This one is real. Risk +' + WRONG + '.', true); }
    after(i);
  }
  function after(i) {
    draw();
    if (S.done === FAKES || S.risk >= 100) { end(); return; }
    [].forEach.call(grid.children, function (b, k) { b.tabIndex = k === i ? 0 : -1; });
    grid.children[i].focus({ preventScroll: true }); show($('mf-top'));
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function end() {
    S.over = true;
    var lost = S.risk >= 100, t, p;
    if (lost) { t = 'Your paper is not safe yet.'; }
    else if (S.found === FAKES) { t = S.risk ? 'You caught all four fakes.' : 'Perfect. You caught all four fakes.'; }
    else { t = 'You caught ' + S.found + ' of 4 fakes.'; }
    var bits = [];
    if (S.slips.length) bits.push(S.slips.length === 1 ? 'One fake got into your paper.' : S.slips.length + ' fakes got into your paper.');
    if (S.blind) bits.push('You trusted ' + plural(S.blind, 'card') + ' without checking.');
    if (S.wrong) bits.push('You called ' + plural(S.wrong, 'real reference') + ' fake.');
    if (!bits.length) bits.push('You checked before you trusted, and nothing false got in.');
    p = bits.join(' ') + ' You used ' + plural(S.checks, 'check') + '.';
    $('mf-end-t').textContent = t; $('mf-end-p').textContent = p;
    var list = $('mf-list'); list.textContent = '';
    S.cells.filter(function (c) { return c.fake; }).forEach(function (c) {
      var li = document.createElement('li'), b = document.createElement('b'), m = c.state === 'slip' ? 'Missed' : c.state === 'flag' ? 'Caught' : 'Not found';
      li.className = c.state === 'flag' ? 'ok' : 'bad'; b.textContent = m + ': '; li.appendChild(b);
      li.appendChild(document.createTextNode('“' + c.t + '”. ' + c.w)); list.appendChild(li);
    });
    var s = S.slips[0], tip = s ? (s.checked ? 'You checked it, but one good result was not enough. ' : 'You trusted it without a check. ') + TIP[s.c.k]
      : S.blind ? 'Do one quick check before you trust a card, even if the title sounds right.'
      : S.wrong ? 'An old book may have no DOI, and a good paper may have a strange title. Look for a check that fails.'
      : level === 1 ? 'Try level 2. There, only one check fails, so one good result is not enough.' : 'Use the same three checks on your own reference list.';
    $('mf-tip').textContent = tip;
    $('mf-up').hidden = level === 2 || lost || S.found < FAKES;
    $('mf-play').hidden = true; $('mf-end').hidden = false;
    $('mf-end-t').focus({ preventScroll: true }); $('mf-top').scrollIntoView({ block: 'start' });
  }
  function save() {
    var miss = S.slips.map(function (s) { return '- ' + TIP[s.c.k]; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    var t = ['CHECK EVERY REFERENCE', 'From the game Reference Minefield, raja21068.github.io', '',
      'For each reference in your paper:', '',
      '[ ] 1. Open the DOI at https://doi.org. Something must open.',
      '[ ] 2. Read the page. The title must be the same paper.',
      '[ ] 3. Compare the authors and the year.',
      '[ ] 4. Find the journal\'s own website. Read its name letter by letter.',
      '[ ] 5. Find this volume and these pages.',
      '[ ] 6. Open the paper. Does it really say what you wrote?',
      '[ ] 7. If you cannot find it, remove it. Do not ask the AI to "fix" it.', '',
      'No DOI? This can be normal for old books and some reports. Check the publisher or a library.'];
    if (miss.length) t = t.concat(['', 'Watch for these. They fooled you in the game:'], miss);
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob(['\ufeff' + t.join('\r\n')], { type: 'text/plain;charset=utf-8' }));
    a.href = u; a.download = 'reference-checklist.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }
  function setLevel(n) {
    level = n; weak = {};
    [1, 2].forEach(function (k) { $('mf-l' + k).setAttribute('aria-pressed', k === n); });
    start();
  }
  ['doi', 'jr', 'au'].forEach(function (k) { $('mf-' + k).addEventListener('click', function () { check(k); }); });
  $('mf-trust').addEventListener('click', trust); $('mf-mark').addEventListener('click', mark);
  $('mf-again').addEventListener('click', function () { start(); grid.children[0].focus({ preventScroll: true }); });
  $('mf-up').addEventListener('click', function () { setLevel(2); grid.children[0].focus({ preventScroll: true }); });
  $('mf-save').addEventListener('click', save); $('mf-new').addEventListener('click', start);
  $('mf-l1').addEventListener('click', function () { setLevel(1); }); $('mf-l2').addEventListener('click', function () { setLevel(2); });
  root.hidden = false; setLevel(1);
  if (/[?&]test=1/.test(location.search)) window.MF_TEST = function () { return S; };
})();
