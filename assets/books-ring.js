/* Elliptical orbit of the 19 student books. The book at the front is largest; click any cover to open its PDF.
   Drag, use the arrows, or let it turn by itself. */
(function () {
  'use strict';
  var stage = document.getElementById('hbk-orbit'); if (!stage) return;
  var items = [].slice.call(stage.querySelectorAll('a')), n = items.length, step = 360 / n;
  var cap = document.getElementById('hbk-ring-cap');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var angle = 0, target = null, vel = reduce ? 0 : 0.012, hover = false, drag = null, moved = 0, last = 0, visible = true, frontI = -1;
  function layout() {
    var w = stage.clientWidth, h = stage.clientHeight, A = Math.min(w * 0.42, 460), B = h * 0.27, cx = w / 2, cy = h * 0.46;
    var best = -2, bi = 0;
    items.forEach(function (el, i) {
      var t = (angle + i * step) * Math.PI / 180, s = Math.sin(t), c = Math.cos(t), d = (c + 1) / 2;
      var sc = 0.5 + 0.55 * d;
      el.style.transform = 'translate(' + (cx + s * A - 59) + 'px,' + (cy + c * B - 84) + 'px) scale(' + sc.toFixed(3) + ')';
      el.style.opacity = (0.38 + 0.62 * d).toFixed(2);
      el.style.zIndex = Math.round(d * 100);
      el.style.filter = d < 0.6 ? 'saturate(.7)' : 'none';
      if (c > best) { best = c; bi = i; }
    });
    return bi;
  }
  function show(i) { if (cap && frontI !== i) { frontI = i; cap.textContent = items[i].getAttribute('data-title'); } }
  function tick(t) {
    var dt = last ? Math.min(t - last, 50) : 16; last = t;
    if (target !== null) { var d = target - angle; if (Math.abs(d) < 0.2) { angle = target; target = null; } else angle += d * 0.14; }
    else if (!hover && !drag && visible) angle -= vel * dt;
    var bi = layout(); if (!hover) show(bi);
    requestAnimationFrame(tick);
  }
  items.forEach(function (el, i) {
    el.addEventListener('mouseenter', function () { show(i); });
    el.addEventListener('focus', function () { hover = true; show(i); });
    el.addEventListener('blur', function () { hover = false; });
    el.addEventListener('click', function (e) { if (moved > 5) e.preventDefault(); });
  });
  stage.addEventListener('mouseenter', function () { hover = true; });
  stage.addEventListener('mouseleave', function () { hover = false; });
  stage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, a: angle }; moved = 0; target = null; });
  window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); angle = drag.a + dx * 0.3; });
  window.addEventListener('pointerup', function () { drag = null; });
  function turn(dir) { target = Math.round((target === null ? angle : target) / step) * step + dir * step; }
  var p = document.getElementById('hbk-prev'), nx = document.getElementById('hbk-next');
  if (p) p.addEventListener('click', function () { turn(1); });
  if (nx) nx.addEventListener('click', function () { turn(-1); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
  requestAnimationFrame(tick);
})();
