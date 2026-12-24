/* Share row at the end of each English resource page: LinkedIn, WhatsApp, X and copy link.
   Plain links only: nothing is loaded from those services until the visitor clicks. Loaded by site-nav.js. */
(function () {
  'use strict';
  if (window.__share) return; window.__share = true;
  if (/^zh/i.test(document.documentElement.lang || '')) return;
  /* profile and information pages have nothing to share as a resource */
  if (/\/(about|contact|privacy|collaborate|news|talks|workspace|404)\.html$/.test(location.pathname)) return;
  function go() {
    var foot = document.querySelector('footer');
    if (!foot || document.querySelector('.share-row')) return;
    var c = document.querySelector('link[rel="canonical"]'), url = c ? c.href : location.origin + location.pathname;
    var title = document.title.replace(/\s*\|\s*Dr\. Rajesh Kumar$/, ''), u = encodeURIComponent(url), t = encodeURIComponent(title);
    var s = document.createElement('style');
    s.textContent = '.share-row{background:#FBF8F0;border-top:1px solid #dfd7c7;color:#1D1F1E;font:400 16px/1.4 "DM Sans",system-ui,Arial,sans-serif}' +
      '.share-in{max-width:1200px;margin:0 auto;padding:20px 24px;display:flex;flex-wrap:wrap;align-items:center;gap:10px}.share-row b{margin-right:8px}' +
      '.share-row a,.share-row button{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:44px;padding:0 18px;border:1px solid #1e6f6b;border-radius:9px;background:#fff;color:#1e6f6b;font:700 15px/1 "DM Sans",system-ui,Arial,sans-serif;text-decoration:none;cursor:pointer}' +
      '.share-row a:hover,.share-row button:hover{background:#dcece7}.share-row a:focus-visible,.share-row button:focus-visible{outline:3px solid #1e6f6b;outline-offset:3px}' +
      '.share-say{font-size:14px;color:#5c564d}@media(max-width:820px){.share-in{padding:18px 16px}.share-row b{flex-basis:100%;margin:0}}@media print{.share-row{display:none}}';
    document.head.appendChild(s);
    var row = document.createElement('section'), box = document.createElement('div'), b = document.createElement('b'), say = document.createElement('span');
    row.className = 'share-row'; row.setAttribute('aria-label', 'Share this page'); box.className = 'share-in'; b.textContent = 'Share this page'; box.appendChild(b);
    [['linkedin', 'LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + u],
     ['whatsapp', 'WhatsApp', 'https://wa.me/?text=' + t + '%20' + u],
     ['x', 'X', 'https://x.com/intent/post?text=' + t + '&url=' + u]].forEach(function (x) {
      var a = document.createElement('a'); a.href = x[2]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = x[1];
      a.setAttribute('data-share', x[0]); a.setAttribute('aria-label', 'Share on ' + x[1] + ' (opens in a new tab)'); box.appendChild(a);
    });
    var k = document.createElement('button'); k.type = 'button'; k.textContent = 'Copy link'; k.setAttribute('data-share', 'copy_link');
    say.className = 'share-say'; say.setAttribute('role', 'status');
    k.addEventListener('click', function () {
      function no() { say.textContent = 'Copy this address: ' + url; }
      if (!navigator.clipboard || !window.isSecureContext) return no();
      navigator.clipboard.writeText(url).then(function () { say.textContent = 'Link copied.'; }, no);
    });
    box.appendChild(k); box.appendChild(say); row.appendChild(box);
    foot.parentNode.insertBefore(row, foot);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
