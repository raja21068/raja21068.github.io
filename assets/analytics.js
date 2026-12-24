/* Google Analytics 4, loaded only after the visitor accepts. Loaded by site-nav.js on every page.
   Never sends typed text, prompts, answers or search words. Runs only on the live site.
   Events: file_download, github_click, prompt_copy, course_complete, demo_complete, newsletter_click, share_click. */
(function () {
  'use strict';
  if (window.__siteAnalytics) return; window.__siteAnalytics = true;
  if (location.hostname !== 'raja21068.github.io') return;
  var ID = 'G-9Z57P57NY6', KEY = 'site-analytics-consent', on = false, card = null;
  var zh = /^zh/i.test(document.documentElement.lang || '');
  var T = zh
    ? { label: 'Cookie 设置', text: '可以统计您的访问吗？Google Analytics 会使用 Cookie，帮助我们了解哪些页面有用。不用于广告，也不会发送您输入的内容。', yes: '接受', no: '不接受' }
    : { label: 'Cookie settings', text: 'May we count your visit? Google Analytics uses cookies to show which pages are useful. It is not used for ads, and nothing you type is sent.', yes: 'Accept', no: 'No thanks' };

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function gtag() { window.dataLayer.push(arguments); }

  /* The page address without search words; only campaign tags are kept. */
  function cleanUrl() {
    var keep = [];
    new URLSearchParams(location.search).forEach(function (v, k) { if (/^utm_[a-z]+$/.test(k)) keep.push(k + '=' + encodeURIComponent(v)); });
    return location.origin + location.pathname + (keep.length ? '?' + keep.join('&') : '');
  }
  function start() {
    /* Google reads search words from the address by itself, so do not count views that carry them. */
    if (/[?&](q|s|search|query|keyword)=/i.test(location.search)) return;
    window['ga-disable-' + ID] = false;
    if (on) return; on = true;
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || []; window.gtag = gtag;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { page_location: cleanUrl(), allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function stop() {
    on = false; window['ga-disable-' + ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) ['', ';domain=' + location.hostname].forEach(function (d) { document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d; });
    });
  }
  function send(name, data) {
    if (!on) return;
    data = data || {}; data.page_location = cleanUrl(); data.transport_type = 'beacon';
    window.gtag('event', name, data);
  }

  /* ---- notice ---- */
  function style() {
    if (document.getElementById('ck-style')) return;
    var s = document.createElement('style'); s.id = 'ck-style';
    s.textContent = '.ck-card{position:fixed;left:20px;bottom:20px;z-index:890;width:min(400px,calc(100vw - 32px));box-sizing:border-box;background:#FBF8F0;color:#1D1F1E;border:1px solid #cfc5b1;border-radius:14px;padding:16px 18px;box-shadow:0 10px 30px #30281f26;font:400 15px/1.5 "DM Sans",system-ui,Arial,sans-serif}' +
      '.ck-card p{margin:0 0 12px;color:inherit;font:inherit}.ck-row{display:flex;gap:10px}' +
      '.ck-row button{flex:1;min-height:44px;border-radius:9px;border:2px solid #1e6f6b;background:#fff;color:#1e6f6b;font:700 15px/1.2 "DM Sans",system-ui,Arial,sans-serif;cursor:pointer}' +
      '.ck-row button:hover{background:#dcece7}.ck-card button:focus-visible,.ck-link:focus-visible{outline:3px solid #1e6f6b;outline-offset:3px}' +
      '.ck-link{display:inline-flex;align-items:center;min-height:44px;padding:0;border:0;background:none;color:inherit;font:inherit;font-size:14px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
      '@media(max-width:820px){.ck-card{left:16px;bottom:calc(72px + env(safe-area-inset-bottom,0px))}}@media print{.ck-card{display:none}}';
    document.head.appendChild(s);
  }
  function close() { if (card) { card.remove(); card = null; } }
  function choose(v) { write(v); close(); if (v === 'yes') start(); else stop(); }
  function ask() {
    if (card) return null;
    card = document.createElement('section'); card.className = 'ck-card'; card.setAttribute('aria-label', T.label);
    var p = document.createElement('p'), row = document.createElement('div'), no = document.createElement('button'), yes = document.createElement('button');
    p.textContent = T.text; row.className = 'ck-row'; no.type = yes.type = 'button'; no.textContent = T.no; yes.textContent = T.yes;
    no.addEventListener('click', function () { choose('no'); }); yes.addEventListener('click', function () { choose('yes'); });
    row.appendChild(no); row.appendChild(yes); card.appendChild(p); card.appendChild(row); document.body.appendChild(card);
    return no;
  }

  /* ---- events ---- */
  /* Search links to other sites (job finder, scholarship finder) hold what the visitor typed.
     Google can record outgoing addresses by itself, so pause it while such a link is opened. */
  function guard(e) {
    var a = on && e.target.closest && e.target.closest('a[href]');
    if (!a || !a.search || a.hasAttribute('data-share') || a.hostname === location.hostname) return;
    window['ga-disable-' + ID] = true;
    setTimeout(function () { if (on) window['ga-disable-' + ID] = false; }, 1000);
  }
  function clicks(e) {
    if (!on || !e.target.closest) return;
    var a = e.target.closest('a[href]'), b = e.target.closest('button,a'), share = e.target.closest('[data-share]');
    if (share) return send('share_click', { method: share.getAttribute('data-share') });
    if (a) {
      var h = a.hostname, file = a.pathname.split('/').pop();
      if (/^https?:$/.test(a.protocol)) {
        if (/(^|\.)substack\.com$/.test(h)) send('newsletter_click', { link_domain: h });
        if (h === 'github.com') send('github_click', { link_url: a.origin + a.pathname });
        /* PDF, ZIP, DOCX and similar are already counted by Google; add the types it skips. */
        if (/\.(md|bib|tex|ipynb|svg|png|jpe?g|webp|json)$/i.test(file) && a.hasAttribute('download')) send('file_download', { file_name: file, file_extension: file.split('.').pop().toLowerCase(), link_url: a.origin + a.pathname });
      }
    }
    if (b && /copy|复制/i.test(b.textContent) && !/bibtex|cit(e|ation)|link|引用|链接/i.test(b.textContent)) send('prompt_copy');
  }
  function once(name) {
    var k = 'site-analytics:' + name + ':' + location.pathname;
    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) {}
    send(name);
  }
  /* A course page is complete when every tick on its checklist is set. */
  function ticks(e) {
    if (!on || e.target.type !== 'checkbox' || !e.target.checked) return;
    setTimeout(function () {
      var t = document.querySelector('#sh-progress,#woTxt'), m = t && /(\d+) of (\d+)/.exec(t.textContent);
      if ((m && +m[2] > 0 && m[1] === m[2]) || document.querySelector('.fp-win')) once('course_complete');
    }, 0);
  }
  /* A demo is complete when every one of its steps has been shown on screen. */
  function demos() {
    if (!window.MutationObserver) return;
    document.querySelectorAll('[data-step]').forEach(function (el) {
      var n = el.querySelectorAll('.sim-cap button').length, seen = {};
      if (n < 2) return;
      seen[el.getAttribute('data-step')] = 1;
      new MutationObserver(function () {
        seen[el.getAttribute('data-step')] = 1;
        if (on && Object.keys(seen).length >= n) { this.disconnect(); once('demo_complete'); }
      }).observe(el, { attributes: true, attributeFilter: ['data-step'] });
    });
  }

  function go() {
    style();
    var foot = document.querySelector('footer');
    if (foot) {
      var l = document.createElement('button'); l.type = 'button'; l.className = 'ck-link'; l.textContent = T.label;
      l.addEventListener('click', function () { var f = ask(); if (f) f.focus(); });
      (foot.querySelector('.foot-bottom,.footer-bottom,.wrap,.container') || foot).appendChild(l);
    }
    ['click', 'auxclick'].forEach(function (n) { window.addEventListener(n, guard, true); });
    document.addEventListener('click', clicks, true); document.addEventListener('change', ticks); demos();
    var v = read(); if (v === 'yes') start(); else if (v !== 'no') ask();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
