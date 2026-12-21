/* Full-book viewer with a real page-curl (drag a corner, or click / swipe / arrow keys).
   Uses StPageFlip (MIT, assets/page-flip.browser.js). Pages are pre-rendered images
   (images/books/<slug>/pNNN.webp) and only the ones near the current spread are loaded.
   Toolbar: zoom, first/prev/page box/next/last, thumbnails, auto flip, full screen, download. */
(function () {
  'use strict';
  var root = document.querySelector('.bv'); if (!root || !window.St) return;
  var $ = function (s) { return root.querySelector(s); };
  var pages = $('.bv-pages'), book = $('.bv-book'), cnt = $('.bv-count'), live = $('.bv-live'),
      prevs = [].slice.call(root.querySelectorAll('.bv-prev')), nexts = [].slice.call(root.querySelectorAll('.bv-next')),
      go = $('.bv-go input'), of = $('.bv-of'), tabs = [].slice.call(root.querySelectorAll('[role=tab]')), dl = $('.bv-dl'), fsb = $('.bv-fs'),
      zoomb = $('.bv-zoom'), firstb = $('.bv-first'), lastb = $('.bv-last'), more = $('.bv-more'), menu = $('.bv-menu'),
      thb = $('.bv-th'), thumbs = $('.bv-thumbs'), autob = $('.bv-auto');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)'), narrow = window.matchMedia('(max-width: 700px)');
  var B = null, pf = null, host = null, imgs = [], zoomed = false, timer = null, thumbsBuilt = false;
  var pad = function (n) { return ('00' + n).slice(-3); };
  var src = function (p) { return 'images/books/' + B.slug + '/p' + pad(p) + '.webp'; };
  var one = function () { return narrow.matches; };
  var cur = function () { return pf ? pf.getCurrentPageIndex() : 0; };

  /* ---- images: load only pages near the current spread ---- */
  function warm(i) {
    for (var k = i - 3; k <= i + 5; k++) {
      var im = imgs[k]; if (im && !im.getAttribute('src')) im.src = src(k + 1);
    }
  }
  /* ---- label + button state ---- */
  function range(i) {                                                   // [first,last] page numbers shown for page index i
    if (one() || i === 0) return [i + 1, i + 1];
    return [i + 1, i + 2 <= B.n ? i + 2 : i + 1];
  }
  function label() {
    var i = cur(), r = range(i), t;
    if (i === 0) t = 'Cover'; else t = r[0] === r[1] ? 'Page ' + r[0] : 'Pages ' + r[0] + '–' + r[1];
    var end = one() ? i >= B.n - 1 : (i === 0 ? B.n < 2 : i + 2 >= B.n);
    cnt.textContent = t + ' of ' + B.n; live.textContent = t;
    prevs.forEach(function (b) { b.disabled = i === 0; }); nexts.forEach(function (b) { b.disabled = end; });
    firstb.disabled = i === 0; lastb.disabled = end;
    go.value = r[0] === r[1] ? String(r[0]) : r[0] + '-' + r[1]; of.textContent = '/ ' + B.n;
    if (thumbsBuilt) [].forEach.call(thumbs.children, function (c, k) { c.classList.toggle('on', k + 1 === r[0] || k + 1 === r[1]); });
  }
  /* ---- navigation ---- */
  function stopAuto() { if (timer) { clearInterval(timer); timer = null; } autob.setAttribute('aria-pressed', 'false'); autob.querySelector('span').textContent = 'Auto flip'; }
  function zoom(on) {
    zoomed = on; book.classList.toggle('zoomed', on); zoomb.setAttribute('aria-pressed', on); zoomb.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in');
    if (!on) { pages.style.removeProperty('--zx'); pages.style.removeProperty('--zy'); }
  }
  function manual(d) { stopAuto(); if (zoomed) zoom(false); if (!pf) return; d > 0 ? pf.flipNext() : pf.flipPrev(); }
  function jump(page, animate) {                                         // 1-based page number
    stopAuto(); zoom(false); if (!pf) return;
    var i = Math.max(0, Math.min(B.n - 1, page - 1));
    if (!one() && i > 0 && i % 2 === 0) i -= 1;                         // spreads start on an even page number
    warm(i);
    if (animate && !reduce.matches && Math.abs(i - cur()) <= 40) pf.flip(i); else { pf.turnToPage(i); label(); }
  }
  /* ---- build the book for a title ---- */
  function build() {
    if (pf) { try { pf.destroy(); } catch (e) {} pf = null; }
    pages.innerHTML = ''; host = document.createElement('div'); host.className = 'bv-host'; pages.appendChild(host);
    imgs = []; var els = [];
    for (var p = 1; p <= B.n; p++) {
      var d = document.createElement('div'); d.className = 'bv-pgi'; if (p === 1 || p === B.n) d.setAttribute('data-density', 'hard');
      var im = document.createElement('img'); im.alt = 'Page ' + p + ' of ' + B.title; im.decoding = 'async'; im.draggable = false;
      d.appendChild(im); imgs.push(im); els.push(d);
    }
    var W = 520, H = Math.round(520 / B.r);
    pf = new St.PageFlip(host, {
      width: W, height: H, size: 'stretch', minWidth: 220, maxWidth: 900, minHeight: 300, maxHeight: 1300,
      showCover: true, usePortrait: true, startPage: 0, drawShadow: true, maxShadowOpacity: 0.55, flippingTime: reduce.matches ? 1 : 850,
      mobileScrollSupport: false, swipeDistance: 25, clickEventForward: false, useMouseEvents: true, showPageCorners: true
    });
    pf.loadFromHTML(els);
    warm(0);
    pf.on('flip', function (e) { warm(e.data); label(); });
    pf.on('changeOrientation', function () { warm(cur()); label(); });
    pf.on('init', label);
    label();
  }
  function load(tab) {
    B = { slug: tab.dataset.book, n: +tab.dataset.pages, title: tab.dataset.title, r: +tab.dataset.w / +tab.dataset.h };
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    pages.style.setProperty('--r', B.r); dl.href = tab.dataset.pdf; dl.querySelector('i').textContent = '(' + tab.dataset.size + ')';
    thumbsBuilt = false; thumbs.innerHTML = ''; thumbs.hidden = true; thb.setAttribute('aria-pressed', 'false'); stopAuto(); zoom(false);
    book.setAttribute('aria-label', B.title + ', page viewer');
    build();
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { load(t); });
    t.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(t), j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
      if (j >= 0 && j < tabs.length) { e.preventDefault(); tabs[j].focus(); load(tabs[j]); }
    });
  });
  prevs.forEach(function (b) { b.addEventListener('click', function () { manual(-1); }); });
  nexts.forEach(function (b) { b.addEventListener('click', function () { manual(1); }); });
  firstb.addEventListener('click', function () { jump(1, true); });
  lastb.addEventListener('click', function () { jump(B.n, true); });
  /* ---- zoom: magnify and pan with the pointer; click the page to zoom back out ---- */
  zoomb.addEventListener('click', function () { zoom(!zoomed); });
  book.addEventListener('click', function () { if (zoomed) zoom(false); });
  book.addEventListener('pointermove', function (e) {
    if (!zoomed) return; var r = book.getBoundingClientRect();
    pages.style.setProperty('--zx', Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)) + '%');
    pages.style.setProperty('--zy', Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)) + '%');
  });
  /* ---- auto flip ---- */
  autob.addEventListener('click', function () {
    if (timer) { stopAuto(); return; }
    zoom(false); closeMenu(); autob.setAttribute('aria-pressed', 'true'); autob.querySelector('span').textContent = 'Stop auto flip';
    timer = setInterval(function () { label(); if (!nexts[0].disabled) pf.flipNext(); else stopAuto(); }, 3500);
  });
  /* ---- thumbnails ---- */
  function buildThumbs() {
    if (thumbsBuilt) return; thumbsBuilt = true; var f = document.createDocumentFragment();
    for (var p = 1; p <= B.n; p++) {
      var b = document.createElement('button'), im = new Image(); b.type = 'button'; b.dataset.p = p; b.setAttribute('aria-label', 'Go to page ' + p);
      im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; im.width = 104; im.height = Math.round(104 / B.r); im.src = src(p);
      var n = document.createElement('i'); n.textContent = p; b.appendChild(im); b.appendChild(n); f.appendChild(b);
    }
    thumbs.appendChild(f); label();
  }
  function toggleThumbs() {
    var on = thumbs.hidden; if (on) buildThumbs(); thumbs.hidden = !on; thb.setAttribute('aria-pressed', on); closeMenu(); stopAuto();
    if (on) { var c = thumbs.querySelector('.on'); if (c) thumbs.scrollTop = Math.max(0, c.offsetTop - 40); }
  }
  thb.addEventListener('click', toggleThumbs);
  thumbs.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; thumbs.hidden = true; thb.setAttribute('aria-pressed', 'false');
    jump(+b.dataset.p, false); book.focus({ preventScroll: true });
  });
  /* ---- more-options menu ---- */
  function closeMenu() { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); }
  more.addEventListener('click', function (e) { e.stopPropagation(); var open = menu.hidden; menu.hidden = !open; more.setAttribute('aria-expanded', open); });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) closeMenu(); });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!menu.hidden) { closeMenu(); more.focus(); } else if (!thumbs.hidden) toggleThumbs(); else if (zoomed) zoom(false); }
  });
  book.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); manual(1); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); manual(-1); }
    else if (k === 'Home') { e.preventDefault(); jump(1, true); } else if (k === 'End') { e.preventDefault(); jump(B.n, true); }
  });
  /* ---- go to page ---- */
  $('.bv-go').addEventListener('submit', function (e) {
    e.preventDefault(); var p = parseInt(go.value, 10); go.blur();
    if (!p || p < 1 || p > B.n) { live.textContent = 'Enter a page from 1 to ' + B.n; return; }
    jump(p, true);
  });
  go.addEventListener('focus', function () { go.select(); });
  /* ---- phone / desktop switch and full screen ---- */
  var lastOne = one();
  function resized() {
    if (!pf) return; var was = cur(); if (lastOne !== one()) { lastOne = one(); build(); jump(was + 1, false); } else { try { pf.update(); } catch (e) {} }
  }
  narrow.addEventListener ? narrow.addEventListener('change', resized) : 0;
  if (root.requestFullscreen) {
    fsb.addEventListener('click', function () { closeMenu(); document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen(); });
    document.addEventListener('fullscreenchange', function () {
      var on = !!document.fullscreenElement; fsb.setAttribute('aria-pressed', on); fsb.querySelector('span').textContent = on ? 'Exit full screen' : 'Full screen';
      setTimeout(function () { try { pf && pf.update(); } catch (e) {} }, 120);
    });
  } else fsb.hidden = true;

  /* ---- click a book cover: open the reader as a full-window viewer (like AnyFlip) ---- */
  var home = document.createComment('book viewer'), modal = false, closeb = document.createElement('button'), opener = null;
  closeb.type = 'button'; closeb.className = 'bv-x'; closeb.setAttribute('aria-label', 'Close the book viewer'); closeb.innerHTML = '&times;';
  root.querySelector('.bv-stage').appendChild(closeb);
  function openModal(tab, from) {
    if (!modal) {
      modal = true; opener = from || null; root.hidden = false; root.parentNode.insertBefore(home, root); document.body.appendChild(root);
      root.classList.add('bv-modal'); document.documentElement.classList.add('bv-lock'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Book viewer');
    }
    load(tab); setTimeout(function () { book.focus({ preventScroll: true }); try { pf && pf.update(); } catch (e) {} }, 60);
  }
  function closeModal() {
    if (!modal) return; modal = false; stopAuto(); zoom(false); thumbs.hidden = true; closeMenu();
    if (document.fullscreenElement) document.exitFullscreen();
    root.classList.remove('bv-modal'); document.documentElement.classList.remove('bv-lock'); root.removeAttribute('role'); root.removeAttribute('aria-modal'); root.removeAttribute('aria-label');
    home.parentNode.insertBefore(root, home); home.parentNode.removeChild(home);
    if (root.hasAttribute('data-idle')) { root.hidden = true; if (pf) { try { pf.destroy(); } catch (e) {} pf = null; } } else load(root.querySelector('[role=tab][aria-selected=true]') || tabs[0]); if (opener) opener.focus({ preventScroll: true });
  }
  closeb.addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && menu.hidden && thumbs.hidden && !zoomed && !document.fullscreenElement) closeModal();
  });
  [].forEach.call(document.querySelectorAll('.bk-cover'), function (c) {
    var art = c.closest('article'), h = art && art.querySelector('h3'); if (!h) return;
    var tab = tabs.filter(function (t) { return t.dataset.title === h.textContent.trim(); })[0]; if (!tab) return;
    c.classList.add('bk-open'); c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', 'Read ' + tab.dataset.title + ' online, page by page');
    var hint = document.createElement('span'); hint.className = 'bk-read'; hint.textContent = 'Read online'; c.appendChild(hint);
    c.addEventListener('click', function () { openModal(tab, c); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(tab, c); } });
  });
  /* covers / buttons that carry data-open="<book slug>" (lecture-books page) */
  [].forEach.call(document.querySelectorAll('[data-open]'), function (el) {
    var tab = tabs.filter(function (t) { return t.dataset.book === el.dataset.open; })[0]; if (!tab) return;
    el.addEventListener('click', function () { openModal(tab, el); });
  });
  if (!root.hasAttribute('data-idle')) {
    function linkedBook() {
      return tabs.filter(function (t) { return location.hash === '#' + t.id; })[0];
    }
    load(linkedBook() || tabs[0]);
    window.addEventListener('hashchange', function () {
      var tab = linkedBook();
      if (tab && tab.getAttribute('aria-selected') !== 'true') load(tab);
    });
  }
})();
