/* 3D multi-chain architecture explainer: builds the scene, drag to rotate, layer focus, moving packets. */
(function () {
  var view = document.getElementById('mcView'); if (!view) return;
  var scene = document.getElementById('mcScene');
  var info = document.getElementById('mcInfo');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var Z = { chain: 0, contract: 180, app: 360 };
  var rx = 58, rz = -28, auto = !reduce, drag = null, focus = 'all';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function put(e, x, y, z) { e.style.transform = 'translate3d(' + x + 'px,' + y + 'px,' + z + 'px)'; return e; }
  function plate(z, tag, layer) { var p = el('div', 'mc-plate mc-item'); p.dataset.layer = layer; p.appendChild(el('span', 'tag', tag)); put(p, 0, 0, z); p.style.left = '-360px'; p.style.top = '-200px'; scene.appendChild(p); return p; }
  function card(x, y, z, html, cls, layer) {
    var it = el('div', 'mc-item'); it.dataset.layer = layer; put(it, x, y, z);
    var b = el('div', 'mc-bill'); b.appendChild(el('div', 'mc-card ' + (cls || ''), html)); it.appendChild(b); scene.appendChild(it); return it;
  }
  function cube(x, y, z, cls, layer) {
    var it = el('div', 'mc-item'); it.dataset.layer = layer; put(it, x, y, z);
    var c = el('div', 'mc-cube ' + (cls || '')); for (var i = 0; i < 6; i++) c.appendChild(el('i')); it.appendChild(c); scene.appendChild(it); return it;
  }
  function line(x1, y1, x2, y2, z, cls, layer) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx) * 180 / Math.PI;
    var it = el('div', 'mc-item'); it.dataset.layer = layer;
    it.style.transform = 'translate3d(' + x1 + 'px,' + y1 + 'px,' + z + 'px) rotateZ(' + a + 'deg)';
    var l = el('div', 'mc-line ' + (cls || '')); l.style.width = len + 'px'; it.appendChild(l); scene.appendChild(it);
  }
  function pillar(x, y, z0, z1) {
    var it = el('div', 'mc-item'); it.dataset.layer = 'link'; put(it, x, y, z0);
    var p = el('div', 'mc-pillar'); p.style.height = (z1 - z0) + 'px'; p.style.top = '0'; it.appendChild(p); scene.appendChild(it);
  }

  /* layers */
  var pC = plate(Z.chain, 'Chains', 'chain'), pK = plate(Z.contract, 'Smart contracts', 'contract'), pA = plate(Z.app, 'Applications', 'app');

  /* chains: three organisation chains (rows) and one anchor chain (column) */
  var rows = [{ y: -120, n: 'Airport A chain' }, { y: -30, n: 'Airport B chain' }, { y: 60, n: 'Airport C chain' }];
  rows.forEach(function (r, i) {
    for (var k = 0; k < 4; k++) {
      if (k) line(-280 + (k - 1) * 70, r.y, -280 + k * 70, r.y, 2, '', 'chain');
      cube(-280 + k * 70, r.y, 18, k === 3 ? 'new' : '', 'chain');
    }
    card(-320, r.y - 38, 18, r.n, '', 'chain');
  });
  var ay = [-120, -50, 20, 90];
  ay.forEach(function (y, k) { if (k) line(190, ay[k - 1], 190, y, 2, '', 'chain'); cube(190, y, 18, 'anc', 'chain'); });
  card(190, -170, 18, 'Anchor chain<small>holds a fingerprint of each chain</small>', 'red', 'chain');
  rows.forEach(function (r) { line(-70, r.y, 190, ay[1] + (r.y + 30) * 0.5, 4, 'br', 'chain'); });
  card(60, 150, 18, 'Cross-chain bridge<small>relayers copy block fingerprints</small>', 'dark', 'chain');

  /* contracts */
  card(-200, -90, Z.contract + 6, 'BagRegistry<small>one per organisation chain</small>', '', 'contract');
  card(-200, 40, Z.contract + 6, 'AccessControl<small>who may read, and until when</small>', '', 'contract');
  card(190, -10, Z.contract + 6, 'AnchorContract<small>stores the fingerprints</small>', 'red', 'contract');
  card(0, 110, Z.contract + 6, 'Relayer<small>watches events, posts fingerprints</small>', 'dark', 'contract');

  /* apps */
  card(-220, -70, Z.app + 6, 'Airline app<small>reads a bag&rsquo;s history</small>', '', 'app');
  card(-220, 60, Z.app + 6, 'Airport scanner<small>writes a scan</small>', 'red', 'app');
  card(170, -10, Z.app + 6, 'Lookup app<small>checks any record is genuine</small>', '', 'app');

  /* vertical links */
  [[-200, -90], [-200, 40], [190, -10]].forEach(function (p) { pillar(p[0], p[1], Z.chain + 20, Z.contract); });
  [[-220, -70], [-220, 60]].forEach(function (p) { pillar(p[0], p[1], Z.contract, Z.app); });
  pillar(170, -10, Z.contract, Z.app);

  /* packets: a scan travelling scanner -> registry -> chain A -> anchor */
  var path = [[-220, 60, Z.app + 6], [-220, 60, Z.contract + 6], [-200, -90, Z.contract + 6], [-70, -120, 22], [190, -50, 22], [190, -10, Z.contract + 6], [170, -10, Z.app + 6]];
  var segLen = [], total = 0;
  for (var i = 1; i < path.length; i++) { var d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]); segLen.push(d); total += d; }
  var pk = [];
  for (var n = 0; n < 3; n++) { var w = el('div', 'mc-pkt mc-item'); w.dataset.layer = 'pkt'; w.appendChild(el('b')); scene.appendChild(w); pk.push({ e: w, off: n / 3 }); }
  function pos(t) {
    var s = (t % 1) * total, i = 0; while (i < segLen.length - 1 && s > segLen[i]) { s -= segLen[i]; i++; }
    var f = Math.min(1, s / segLen[i]), a = path[i], b = path[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  var t0 = performance.now();
  function frame(now) {
    var t = (now - t0) / 9000;
    if (auto && !drag) { rz += 0.06; }
    scene.style.setProperty('--sc', Math.max(0.42, Math.min(1, view.clientWidth / 800)).toFixed(3)); scene.style.setProperty('--rx', rx); scene.style.setProperty('--rz', rz);
    pk.forEach(function (p) { var q = pos(reduce ? 0.3 + p.off * 0.2 : t + p.off); put(p.e, q[0], q[1], q[2]); });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* rotate by dragging or arrow keys */
  view.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', function (e) { if (!drag) return; rz += (e.clientX - drag.x) * 0.4; rx = Math.max(25, Math.min(80, rx - (e.clientY - drag.y) * 0.3)); drag = { x: e.clientX, y: e.clientY }; });
  view.addEventListener('pointerup', function () { drag = null; });
  view.addEventListener('pointercancel', function () { drag = null; });
  view.addEventListener('keydown', function (e) {
    var k = e.key; if (k === 'ArrowLeft') rz -= 8; else if (k === 'ArrowRight') rz += 8; else if (k === 'ArrowUp') rx = Math.min(80, rx + 5); else if (k === 'ArrowDown') rx = Math.max(25, rx - 5); else return; e.preventDefault();
  });

  /* layer focus */
  var TXT = {
    all: ['The whole system', 'Three layers. Apps at the top talk to smart contracts in the middle, and the contracts store their data on the chains at the bottom. Drag the scene to turn it. The red dot is one scan travelling through all three layers.'],
    app: ['Applications', 'What people use. An airport scanner writes a scan. An airline app reads a bag&rsquo;s history. A lookup app checks that a record is genuine. Apps never touch the chain directly; they call a contract.'],
    contract: ['Smart contracts', 'Small programs that run on the chain. BagRegistry accepts scans only from approved scanners. AccessControl decides who may read. AnchorContract stores fingerprints from the other chains. The rules are public and nobody can change them quietly.'],
    chain: ['Chains', 'Each organisation runs its own chain, so it controls its own data and speed. A separate anchor chain keeps a short fingerprint (a hash) of every block from every chain. If anyone edits old data, the fingerprint no longer matches.']
  };
  function setFocus(f) {
    focus = f; scene.classList.toggle('focus', f !== 'all');
    scene.querySelectorAll('.mc-item').forEach(function (n) { var l = n.dataset.layer; n.classList.toggle('on', f === 'all' || l === f || l === 'pkt' || (l === 'link')); });
    document.querySelectorAll('[data-mc]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mc === f ? 'true' : 'false'); });
    var t = TXT[f]; info.innerHTML = '<h3>' + t[0] + '</h3><p>' + t[1] + '</p>';
  }
  document.querySelectorAll('[data-mc]').forEach(function (b) { b.addEventListener('click', function () { setFocus(b.dataset.mc); }); });
  var ab = document.getElementById('mcAuto'); if (ab) { ab.setAttribute('aria-pressed', auto ? 'true' : 'false'); ab.addEventListener('click', function () { auto = !auto; ab.setAttribute('aria-pressed', auto ? 'true' : 'false'); }); }
  var rb = document.getElementById('mcReset'); if (rb) rb.addEventListener('click', function () { rx = 58; rz = -28; });
  setFocus('all');
})();
