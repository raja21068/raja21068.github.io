/* Full-book page-turn viewer. Two-page spreads with a 3D turning leaf (one page on phones).
   Pages are pre-rendered images (images/books/<slug>/pNNN.webp), loaded only near the current spread.
   Controls: buttons, click a page, arrow/PageUp/PageDown keys, swipe, go-to-page, fullscreen. */
(function () {
  'use strict';
  var root = document.querySelector('.bv'); if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var pages = $('.bv-pages'), pl = $('.pl img'), pr = $('.pr img'), plw = $('.pl'), prw = $('.pr'),
      leaf = $('.leaf'), lf = $('.leaf .f'), lb = $('.leaf .b'), lfi = lf.querySelector('img'), lbi = lb.querySelector('img'),
      book = $('.bv-book'), cnt = $('.bv-count'), live = $('.bv-live'), prev = $('.bv-prev'), next = $('.bv-next'),
      go = $('.bv-go input'), tabs = [].slice.call(root.querySelectorAll('[role=tab]')), dl = $('.bv-dl'), fsb = $('.bv-fs');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)'), narrow = window.matchMedia('(max-width: 700px)');
  var B = null, s = 0, busy = false;
  var pad = function (n) { return ('00' + n).slice(-3); };
  var src = function (p) { return 'images/books/' + B.slug + '/p' + pad(p) + '.webp'; };
  var one = function () { return narrow.matches; };
  var S = function () { return one() ? B.n : Math.floor(B.n / 2) + 1; };            // number of views
  function pg(i) {                                                                   // [left,right] page numbers of view i
    if (one()) return [null, i + 1];
    return i === 0 ? [null, 1] : [2 * i, 2 * i + 1 <= B.n ? 2 * i + 1 : null];
  }
  function setImg(img, p) {
    var w = img.parentNode;
    if (!p) { w.classList.add('blank'); img.removeAttribute('src'); img.alt = ''; return; }
    w.classList.remove('blank'); var u = src(p); if (img.getAttribute('src') !== u) img.src = u;
    img.alt = 'Page ' + p + ' of ' + B.title;
  }
  function warm(i) { for (var k = i - 1; k <= i + 2; k++) { if (k < 0 || k >= S()) continue; pg(k).forEach(function (p) { if (p) (new Image()).src = src(p); }); } }
  function label() {
    var p = pg(s), t;
    if (one()) t = s === 0 ? 'Cover' : 'Page ' + p[1];
    else t = s === 0 ? 'Cover' : 'Pages ' + p[0] + (p[1] ? '–' + p[1] : '');
    cnt.textContent = t + ' of ' + B.n; live.textContent = t;
    prev.disabled = s === 0; next.disabled = s >= S() - 1;
    go.value = ''; go.placeholder = String(p[1] || p[0]);
  }
  function statics(i) { var p = pg(i); setImg(pl, p[0]); setImg(pr, p[1]); plw.hidden = one(); }
  function show(i, instant) { s = Math.max(0, Math.min(S() - 1, i)); statics(s); label(); warm(s); }
  function turn(dir) {
    var t = s + dir; if (busy || t < 0 || t >= S()) return;
    if (reduce.matches) { show(t); return; }
    var a = pg(s), b = pg(t); busy = true; root.classList.add('turning');
    leaf.style.transition = 'none'; leaf.className = 'leaf ' + (one() ? 'one ' : '') + (dir > 0 ? 'fwd' : 'back');
    if (one()) {
      if (dir > 0) { setImg(lfi, a[1]); setImg(lbi, null); setImg(pr, b[1]); }
      else { setImg(lfi, b[1]); setImg(lbi, null); }
    } else if (dir > 0) { setImg(lfi, a[1]); setImg(lbi, b[0]); setImg(pr, b[1]); }
    else { setImg(lfi, a[0]); setImg(lbi, b[1]); setImg(pl, b[0]); }
    leaf.style.transform = ''; void leaf.offsetWidth;
    leaf.style.transition = ''; leaf.classList.add('go');
    var done = false;
    function end() {
      if (done) return; done = true; leaf.removeEventListener('transitionend', onEnd);
      statics(t); s = t; leaf.classList.remove('go', 'fwd', 'back'); leaf.className = 'leaf'; root.classList.remove('turning'); busy = false; label(); warm(s);
    }
    function onEnd(e) { if (e.target === leaf && e.propertyName === 'transform') end(); }
    leaf.addEventListener('transitionend', onEnd); setTimeout(end, 1100);
  }
  function load(tab) {
    B = { slug: tab.dataset.book, n: +tab.dataset.pages, title: tab.dataset.title, r: +tab.dataset.w / +tab.dataset.h };
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    pages.style.setProperty('--r', B.r); dl.href = tab.dataset.pdf; dl.querySelector('span').textContent = tab.dataset.size;
    go.max = B.n; book.setAttribute('aria-label', B.title + ', page viewer'); busy = false; leaf.className = 'leaf'; root.classList.remove('turning');
    show(0);
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { load(t); });
    t.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(t), j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
      if (j >= 0 && j < tabs.length) { e.preventDefault(); tabs[j].focus(); load(tabs[j]); }
    });
  });
  prev.addEventListener('click', function () { turn(-1); });
  next.addEventListener('click', function () { turn(1); });
  prw.addEventListener('click', function () { turn(1); });
  plw.addEventListener('click', function () { turn(-1); });
  book.addEventListener('keydown', function (e) {
    var k = e.key; if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); turn(1); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); turn(-1); }
    else if (k === 'Home') { e.preventDefault(); show(0); } else if (k === 'End') { e.preventDefault(); show(S() - 1); }
  });
  var x0 = null;
  book.addEventListener('pointerdown', function (e) { x0 = e.pointerType === 'mouse' ? null : e.clientX; });
  book.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) turn(dx < 0 ? 1 : -1); });
  $('.bv-go').addEventListener('submit', function (e) {
    e.preventDefault(); var p = parseInt(go.value, 10); if (!p || p < 1 || p > B.n) { live.textContent = 'Enter a page from 1 to ' + B.n; return; }
    show(one() ? p - 1 : Math.floor(p / 2));
  });
  narrow.addEventListener ? narrow.addEventListener('change', function () { var p = pg(s); var page = p[1] || p[0]; show(one() ? page - 1 : Math.floor(page / 2)); }) : 0;
  if (root.requestFullscreen) {
    fsb.addEventListener('click', function () { document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen(); });
    document.addEventListener('fullscreenchange', function () { var on = !!document.fullscreenElement; fsb.setAttribute('aria-pressed', on); fsb.firstChild.nodeValue = on ? 'Exit full screen' : 'Full screen'; });
  } else fsb.hidden = true;
  load(tabs[0]);
})();
