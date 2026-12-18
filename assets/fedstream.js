/* FedStream in 3D. Explains the six steps of the framework figure in the published paper (Mawuli et al., IEEE TSMC: Systems, 2023). */
(function () {
  var view = document.getElementById('mcView'); if (!view) return;
  var scene = document.getElementById('mcScene'), info = document.getElementById('mcInfo');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var Z = { client: 0, server: 340 };
  var rx = 58, rz = -22, auto = !reduce, drag = null, step = 0, play = !reduce, lastStep = performance.now();
  scene.style.top = '70%';
  var COL = ['#C8372B', '#2E8B57', '#1F4E8C', '#D9A400', '#7B4FA0'];

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }
  function put(e, x, y, z) { e.style.transform = 'translate3d(' + x + 'px,' + y + 'px,' + z + 'px)'; return e; }
  function item(x, y, z, steps) { var it = el('div', 'mc-item'); it.dataset.steps = steps || ''; put(it, x, y, z); scene.appendChild(it); return it; }
  function plate(z, tag) { var p = el('div', 'mc-plate mc-item'); p.dataset.steps = 'all'; p.appendChild(el('span', 'tag', tag)); put(p, 0, 0, z); p.style.left = '-360px'; p.style.top = '-200px'; scene.appendChild(p); }
  function card(x, y, z, html, cls, steps) { var it = item(x, y, z, steps), b = el('div', 'mc-bill'); b.appendChild(el('div', 'mc-card ' + (cls || ''), html)); it.appendChild(b); return it; }
  function dot(x, y, z, c, steps) { var it = item(x, y, z, steps), b = el('div', 'mc-bill'); var d = el('i', 'fs-dot'); d.style.background = c; d.style.transform = 'none'; b.appendChild(d); it.appendChild(b); return it; }
  function cluster(cx, cy, z, n, steps, seed) {
    for (var i = 0; i < n; i++) { var a = (i / n) * 6.283 + seed, r = 22 + (i % 2) * 10; dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z, COL[(i + seed) % COL.length], steps); }
    var ring = item(cx, cy, z - 1, steps); var rb = el('div', 'mc-bill'); var rr = el('div'); rr.style.cssText = 'width:84px;height:84px;border:2px dashed rgba(29,31,30,.45);border-radius:50%;transform:translate(-50%,-50%)'; rb.appendChild(rr); ring.appendChild(rb);
  }
  function line(x1, y1, z1, x2, y2, z2, steps, col) {
    var dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, len = Math.sqrt(dx * dx + dy * dy + dz * dz), N = Math.max(4, Math.round(len / 22));
    for (var i = 1; i < N; i++) { var f = i / N, it = item(x1 + dx * f, y1 + dy * f, z1 + dz * f, steps), b = el('div', 'mc-bill'), d = el('i'); d.style.cssText = 'display:block;width:5px;height:5px;border-radius:50%;background:' + col + ';transform:translate(-50%,-50%)'; b.appendChild(d); it.appendChild(b); }
  }

  plate(Z.client, 'Clients (each has its own data stream)'); plate(Z.server, 'Server');
  /* server */
  card(0, -110, Z.server + 6, 'Global model<small>global prototype set</small>', 'red', '3');
  cluster(0, 0, Z.server + 6, 7, '3', 1);
  card(0, 90, Z.server + 6, '3 &middot; Global prototype maintenance<small>update, delete, merge</small>', 'dark', '3');
  /* transfer */
  card(-170, -120, 175, '2 &middot; Metric mapping<small>privacy-protected prototypes</small>', 'red', '2');
  card(170, -120, 175, '4 &middot; Metric decoding<small>global prototypes back to clients</small>', 'dark', '4');
  /* clients */
  var cx = [-240, 0, 240];
  cx.forEach(function (x, i) {
    card(x, 175, 8, 'Client ' + (i + 1) + '<small>data stream</small>', '', '1');
    cluster(x, 95, 10, 4, '1 2', i + 2);
    card(x - 4, 12, 10, 'Joint classifier<small>5 &middot; uses global + local prototypes</small>', '', '5');
    card(x + 100, 50, 10, 'Prediction', '', '5 6');
    card(x, -75, 10, '6 &middot; Reliability update<small>error-driven</small>', 'dark', '6');
    line(x, 150, 10, x, 125, 10, '1', '#1D1F1E');
  });
  /* packets */
  function mk(cls, path, off) { var w = el('div', 'mc-pkt mc-item fs-pk ' + cls); w.dataset.steps = 'all'; w.appendChild(el('b')); scene.appendChild(w); return { e: w, path: path, off: off, len: 0, seg: [] }; }
  var P = [];
  cx.forEach(function (x, i) { P.push(mk('up', [[x, 95, 12], [-170, -120, 175], [0, 0, Z.server + 8]], i / 3)); P.push(mk('dn', [[0, 0, Z.server + 8], [170, -120, 175], [x, 12, 12]], i / 3 + .5)); });
  P.forEach(function (p) { for (var i = 1; i < p.path.length; i++) { var a = p.path[i - 1], b = p.path[i], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); p.seg.push(d); p.len += d; } });
  function pos(p, t) { var s = (t % 1) * p.len, i = 0; while (i < p.seg.length - 1 && s > p.seg[i]) { s -= p.seg[i]; i++; } var f = Math.min(1, s / p.seg[i]), a = p.path[i], b = p.path[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }

  var TXT = [
    ['The whole loop', 'Many clients each see their own stream of data that keeps changing. They never send raw data. They send small summaries called prototypes, in a protected form, to a server. The server combines them and sends a shared set back. Press a step number to see each part, or press Play.'],
    ['1 &middot; Local prototype maintenance', 'Each client turns its data stream into a few prototypes (small clusters, each with a centre). As new data arrives, the client updates them, so they follow the data as it changes. This changing of the data over time is called concept drift.'],
    ['2 &middot; Upload with metric learning', 'Before leaving the client, the prototypes go through a learned mapping (metric mapping). The server receives a transformed version, so the raw feature values stay private. This is how the paper protects privacy.'],
    ['3 &middot; Global prototype maintenance', 'The server collects the uploaded prototypes from all clients and keeps one global set. It updates, deletes and merges prototypes dynamically, so the global model also follows the changing data.'],
    ['4 &middot; Download with decoding', 'The server sends back the global prototypes, and each client maps them to its own space (metric decoding). Now every client knows concepts that only other clients have seen so far.'],
    ['5 &middot; Classification', 'A joint classifier on each client uses both sets, its own local prototypes and the global ones, to predict the class of each new sample. This helps when a concept is new to this client but known elsewhere.'],
    ['6 &middot; Collaborative maintenance', 'The prediction results feed back. Prototypes that lead to errors lose reliability, and those that predict well gain it (error-driven). The cycle then repeats as the stream continues.']
  ];
  function setStep(s) {
    step = s; lastStep = performance.now(); var k = String(s);
    scene.classList.toggle('focus', s !== 0);
    scene.querySelectorAll('.mc-item').forEach(function (n) { var st = (n.dataset.steps || '').split(' '); n.classList.toggle('on', s === 0 || st.indexOf('all') >= 0 || st.indexOf(k) >= 0); });
    document.querySelectorAll('[data-fs]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.fs === s ? 'true' : 'false'); });
    info.innerHTML = '<h3>' + TXT[s][0] + '</h3><p>' + TXT[s][1] + '</p>';
  }
  var t0 = performance.now();
  function frame(now) {
    if (auto && !drag) rz += 0.05;
    if (play && now - lastStep > 6500) setStep(step >= 6 ? 1 : step + 1);
    scene.style.setProperty('--sc', Math.max(0.42, Math.min(1, view.clientWidth / 800)).toFixed(3));
    scene.style.setProperty('--rx', rx); scene.style.setProperty('--rz', rz);
    var t = (now - t0) / 8000;
    P.forEach(function (p) { var q = pos(p, reduce ? 0.3 + p.off * .2 : t + p.off); put(p.e, q[0], q[1], q[2]); });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  view.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', function (e) { if (!drag) return; rz += (e.clientX - drag.x) * 0.4; rx = Math.max(25, Math.min(80, rx - (e.clientY - drag.y) * 0.3)); drag = { x: e.clientX, y: e.clientY }; });
  view.addEventListener('pointerup', function () { drag = null; }); view.addEventListener('pointercancel', function () { drag = null; });
  view.addEventListener('keydown', function (e) { var k = e.key; if (k === 'ArrowLeft') rz -= 8; else if (k === 'ArrowRight') rz += 8; else if (k === 'ArrowUp') rx = Math.min(80, rx + 5); else if (k === 'ArrowDown') rx = Math.max(25, rx - 5); else return; e.preventDefault(); });
  document.querySelectorAll('[data-fs]').forEach(function (b) { b.addEventListener('click', function () { play = false; pb.setAttribute('aria-pressed', 'false'); setStep(+b.dataset.fs); }); });
  var pb = document.getElementById('fsPlay'); pb.setAttribute('aria-pressed', play ? 'true' : 'false'); pb.addEventListener('click', function () { play = !play; pb.setAttribute('aria-pressed', play ? 'true' : 'false'); if (play) { setStep(step || 1); } });
  var ab = document.getElementById('mcAuto'); ab.setAttribute('aria-pressed', auto ? 'true' : 'false'); ab.addEventListener('click', function () { auto = !auto; ab.setAttribute('aria-pressed', auto ? 'true' : 'false'); });
  document.getElementById('mcReset').addEventListener('click', function () { rx = 58; rz = -22; });
  setStep(play ? 1 : 0);
})();
