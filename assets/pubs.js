/* Enhances #papers tables: topic quick-filters (keyword matches, not curated tags), shareable URL state,
   BibTeX copy per record, reset. Works with the page's existing search/year/type/sort controls. */
(function () {
  'use strict';
  var table = document.getElementById('papers'); if (!table) return;
  var rows = [].slice.call(table.tBodies[0].querySelectorAll('tr[data-year]'));
  var search = document.getElementById('search'), year = document.getElementById('year'), sort = document.getElementById('sort'), cat = document.getElementById('category');
  var ctrls = [search, year, sort, cat].filter(Boolean);
  function fire(el) { el.dispatchEvent(new Event(el === search ? 'input' : 'change', { bubbles: true })); }

  /* ---- topic chips: each is just a keyword typed into the search box ---- */
  var TOPICS = [['Federated learning', 'federated'], ['Blockchain', 'blockchain'], ['Medical imaging', 'medical'], ['Deep learning', 'deep learning'], ['LLM agents', 'agent'], ['Security', 'security']];
  var tools = document.querySelector('.tools-master');
  var bar = document.createElement('div'); bar.className = 'pub-topics'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Quick topic filters (keyword match in title, authors, venue)');
  bar.innerHTML = '<span>Topic</span>';
  var btns = [];
  TOPICS.forEach(function (t) {
    var n = rows.filter(function (r) { return r.textContent.toLowerCase().indexOf(t[1]) > -1; }).length; if (!n) return;
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.dataset.kw = t[1];
    b.innerHTML = t[0] + '<b>' + n + '</b>'; bar.appendChild(b); btns.push(b);
    b.addEventListener('click', function () { search.value = b.getAttribute('aria-pressed') === 'true' ? '' : t[1]; fire(search); });
  });
  var reset = document.createElement('button'); reset.type = 'button'; reset.className = 'pub-reset'; reset.textContent = 'Reset filters'; bar.appendChild(reset);
  if (tools) tools.parentNode.insertBefore(bar, tools.nextSibling);
  function sync() {
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(search.value.trim().toLowerCase() === b.dataset.kw)); });
    var p = new URLSearchParams();
    if (search.value) p.set('q', search.value); if (year.value) p.set('year', year.value);
    if (cat && cat.value) p.set('type', cat.value); if (sort.value && sort.value !== 'newest') p.set('sort', sort.value);
    var s = p.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + (cat && !cat.value ? location.hash : ''));
  }
  ctrls.forEach(function (el) { el.addEventListener(el === search ? 'input' : 'change', sync); });
  reset.addEventListener('click', function () { search.value = ''; year.value = ''; if (cat) cat.value = ''; sort.value = 'newest'; ctrls.forEach(fire); sync(); search.focus(); });
  var q = new URLSearchParams(location.search);
  if (q.toString()) {
    if (q.get('q')) search.value = q.get('q'); if (q.get('year')) year.value = q.get('year');
    if (cat && q.get('type')) cat.value = q.get('type'); if (q.get('sort')) sort.value = q.get('sort');
    ctrls.forEach(fire);
  }
  sync();

  /* ---- BibTeX ---- */
  var toast = document.createElement('div'); toast.className = 'pub-toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  function say(m) { toast.textContent = m; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('on'); }, 1800); }
  function esc(s) { return s.replace(/([&%$#_{}])/g, '\\$1'); }
  function bibtex(r) {
    var title = r.querySelector('.papertitle').textContent.trim();
    var authors = [].slice.call(r.querySelectorAll('.authors')).map(function (a) { return a.textContent.trim(); }).join(', ');
    var list = authors.split(/,\s*(?:and\s+)?|\s+and\s+/).filter(Boolean);
    var source = (r.querySelector('.source') || { textContent: '' }).textContent.trim().replace(/\.$/, '');
    var ys = r.dataset.year, c = r.dataset.category, a = r.querySelector('a.outlink'), href = a ? a.getAttribute('href') : '';
    var doi = (href.match(/doi\.org\/(.+)$/) || [])[1];
    var first = (list[0] || 'anon').split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
    var word = (title.toLowerCase().match(/\b(?!the\b|a\b|an\b|of\b|for\b|and\b)[a-z]{4,}/) || ['paper'])[0];
    var type = /^Conference/.test(c) ? 'inproceedings' : /^Book/.test(c) ? 'incollection' : /^Preprint/.test(c) ? 'misc' : 'article';
    var venue = source.split(',')[0];
    var f = ['  title = {' + esc(title) + '}', '  author = {' + list.map(esc).join(' and ') + '}', '  year = {' + ys + '}'];
    if (type === 'article') f.push('  journal = {' + esc(venue) + '}');
    if (type === 'inproceedings' || type === 'incollection') f.push('  booktitle = {' + esc(venue) + '}');
    f.push('  note = {' + esc(source) + '}');
    if (doi) f.push('  doi = {' + doi + '}'); else if (href) f.push('  url = {' + href + '}');
    return '@' + type + '{' + first + ys + word + ',\n' + f.join(',\n') + '\n}';
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); } document.body.removeChild(t);
    });
  }
  rows.forEach(function (r) {
    var cell = r.querySelector('.link-cell'); if (!cell || !r.querySelector('.papertitle')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'bib'; b.textContent = 'Copy BibTeX';
    b.setAttribute('aria-label', 'Copy BibTeX for: ' + r.querySelector('.papertitle').textContent.trim());
    b.addEventListener('click', function () { var t = bibtex(r); copy(t).then(function () { say('BibTeX copied'); }, function () { say('Copy failed'); }); b.dataset.bib = t; });
    cell.appendChild(document.createElement('br')); cell.appendChild(b);
  });
  window.__pubsBibtex = function (i) { return bibtex(rows[i]); };
})();
