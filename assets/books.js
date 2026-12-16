/* Flip-through viewer: spreads are server-rendered <div class="spread" hidden>; this only toggles them.
   Controls: arrows, range slider, keyboard (left/right on the stage), pointer scrub on desktop. */
(function () {
  'use strict';
  var f = document.querySelector('.flip'); if (!f) return;
  var spreads = [].slice.call(f.querySelectorAll('.spread')), n = spreads.length;
  var range = f.querySelector('input[type=range]'), prev = f.querySelector('.fp'), next = f.querySelector('.fn'),
      live = f.querySelector('.flip-live'), stage = f.querySelector('.stage'), cur = -1;
  function show(i) {
    i = Math.max(0, Math.min(n - 1, i)); if (i === cur) return; cur = i;
    spreads.forEach(function (s, k) { s.hidden = k !== i; });
    range.value = i; prev.disabled = i === 0; next.disabled = i === n - 1;
    var pg = [].map.call(spreads[i].querySelectorAll('img'), function (m) { return (m.alt.match(/Page (\d+)/) || [0, 'cover'])[1]; });
    live.textContent = (pg[0] === 'cover' ? 'Cover' : 'Pages ' + pg.join('–')) + ' · view ' + (i + 1) + ' of ' + n;
  }
  prev.addEventListener('click', function () { show(cur - 1); });
  next.addEventListener('click', function () { show(cur + 1); });
  range.addEventListener('input', function () { show(+range.value); });
  stage.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); } });
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion:reduce)').matches)
    stage.addEventListener('mousemove', function (e) { var r = stage.getBoundingClientRect(); show(Math.floor(((e.clientX - r.left) / r.width) * n)); });
  show(0);
})();
