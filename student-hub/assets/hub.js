/* Student Hub: plain-words search, copy, and checklist ticks kept in this browser. No network, no AI. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var SKIP = ' a an and am are can cant could do does dont for from have help how i im in is it me my need not of on or please the this that to want what with you ';

  function words(s) {
    return String(s).toLowerCase().replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(function (w) {
      return w.length > 1 && SKIP.indexOf(' ' + w + ' ') < 0;
    });
  }
  function hit(query, list) {
    return list.some(function (w) {
      return w === query || (query.length > 3 && w.indexOf(query) === 0) || (w.length > 3 && query.indexOf(w) === 0);
    });
  }
  function matchWorkflows(query, items) {
    var q = words(query);
    return items.map(function (it, n) {
      var fields = [[words(it.a), 4], [words(it.p), 3], [words(it.t), 2], [words(it.d), 1]], score = 0;
      q.forEach(function (w) {
        fields.forEach(function (f) { if (hit(w, f[0])) score += f[1]; });
      });
      if (score && it.kind === 'Workflow') score += 2;
      return { id: it.id, score: score, n: n };
    }).filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score || a.n - b.n; })
      .map(function (r) { return r.id; });
  }

  /* search */
  var form = $('sh-search'), data = $('sh-data');
  if (form && data) {
    var items = JSON.parse(data.textContent), byId = {};
    items.forEach(function (i) { byId[i.id] = i; });
    var box = $('sh-q'), out = $('sh-results'), none = $('sh-none'), status = $('sh-status');
    var el = function (tag, text, cls) {
      var e = document.createElement(tag);
      if (text) e.textContent = text;
      if (cls) e.className = cls;
      return e;
    };
    var run = function () {
      var q = box.value.trim(), ids = q ? matchWorkflows(q, items).slice(0, 6) : [];
      out.textContent = '';
      ids.forEach(function (id) {
        var it = byId[id], li = el('li', '', 'sh-card'), h = el('h3'), a = el('a', it.title, 'sh-hit');
        a.href = it.url; h.appendChild(a);
        li.appendChild(el('span', it.kind, 'sh-kind')); li.appendChild(h); li.appendChild(el('p', it.text));
        out.appendChild(li);
      });
      none.hidden = !q || ids.length > 0;
      status.textContent = q && ids.length ? ids.length + (ids.length === 1 ? ' match' : ' matches') : '';
      try {
        history.replaceState(history.state, '', q ? '?q=' + encodeURIComponent(q) : location.pathname);
      } catch (e) { /* file:// or blocked: search still works */ }
    };
    form.hidden = false;
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    box.addEventListener('input', run);
    $('sh-clear').addEventListener('click', function () { box.value = ''; run(); box.focus(); });
    box.value = new URLSearchParams(location.search).get('q') || '';
    if (box.value) run();
  }

  /* copy */
  var copy = $('sh-copy'), source = $('sh-source');
  if (copy && source) {
    var msg = $('sh-copy-status'), pre = source.querySelector('pre');
    var failed = function () {
      source.open = true;
      var r = document.createRange(); r.selectNodeContents(pre);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      msg.textContent = 'Copy failed. The text below is selected: press Ctrl+C (or ⌘C), or use Download.';
    };
    copy.hidden = false;
    copy.addEventListener('click', function () {
      msg.textContent = '';
      if (!navigator.clipboard || !navigator.clipboard.writeText) return failed();
      navigator.clipboard.writeText(pre.textContent).then(function () {
        msg.textContent = 'Copied. Paste it into your AI chat, then add your paper.';
      }, failed);
    });
  }

  /* checklist */
  var sec = document.querySelector('[data-workflow]');
  if (sec) {
    var key = 'sh:v1:ticks:' + sec.getAttribute('data-workflow');
    var boxes = [].slice.call(sec.querySelectorAll('.sh-checks input'));
    var progress = $('sh-progress'), warn = $('sh-storage');
    var count = function () {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      progress.textContent = n + ' of ' + boxes.length + ' done';
    };
    var saved = [];
    try {
      var raw = window.localStorage.getItem(key);
      if (raw !== null) {
        saved = JSON.parse(raw);
        if (!Array.isArray(saved)) throw new Error('shape');
      }
    } catch (e) { saved = []; warn.hidden = false; }
    boxes.forEach(function (b, i) {
      b.checked = saved.indexOf(i) > -1;
      b.addEventListener('change', function () {
        count();
        try {
          window.localStorage.setItem(key, JSON.stringify(boxes.reduce(function (a, x, n) {
            if (x.checked) a.push(n);
            return a;
          }, [])));
        } catch (e) {
          warn.textContent = 'This browser is not saving ticks. They will be gone when you close the page.';
          warn.hidden = false;
        }
      });
    });
    count();
  }
})();

/* Project brief: turns the four choices into text to paste. Shown only when JavaScript runs. */
(function () {
  var box = document.getElementById('sh-brief');
  if (!box) return;
  var out = document.getElementById('sh-brief-out');
  var picks = [].slice.call(box.querySelectorAll('select'));
  function write() {
    out.value = 'My project situation:\n' + picks.map(function (s) { return s.dataset.label + ': ' + s.value; }).join('\n');
  }
  picks.forEach(function (s) { s.addEventListener('change', write); });
  document.getElementById('sh-brief-copy').addEventListener('click', function () {
    var status = document.getElementById('sh-brief-status');
    function failed() { out.select(); status.textContent = 'Copy failed. The text is selected: press Ctrl+C.'; }
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(out.value).then(function () { status.textContent = 'Copied.'; }, failed);
  });
  write();
  box.hidden = false;
})();

/* Practice exercises: check an answer, remember which were solved in this browser. */
(function () {
  var labs = [].slice.call(document.querySelectorAll('.sh-lab'));
  if (!labs.length) return;
  var KEY = 'sh:v1:labs', score = document.getElementById('sh-score');
  var solved = [];
  try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) solved = v; } catch (e) { solved = []; }
  function count() {
    var n = labs.filter(function (l) { return solved.indexOf(l.dataset.lab) > -1; }).length;
    score.textContent = n + ' of ' + labs.length + ' solved';
    var fill = document.getElementById('sh-fill');
    if (fill) fill.style.width = (100 * n / labs.length) + '%';
  }
  var pager = document.querySelector('.sh-pager'), at = 0;
  function show(i) {
    at = (i + labs.length) % labs.length;
    labs.forEach(function (l, j) { l.hidden = j !== at; });
  }
  if (pager) {
    pager.hidden = false;
    document.getElementById('sh-prevq').addEventListener('click', function () { show(at - 1); });
    document.getElementById('sh-nextq').addEventListener('click', function () { show(at + 1); });
    function routeLab() {
      var target=document.getElementById(location.hash.slice(1)), lab=target&&target.closest('.sh-lab');
      if(lab){show(labs.indexOf(lab));requestAnimationFrame(function(){target.scrollIntoView({block:'start'});});}
    }
    show(0); routeLab(); window.addEventListener('hashchange',routeLab);
  }
  labs.forEach(function (lab) {
    var btn = lab.querySelector('.sh-check'), say = lab.querySelector('.sh-verdict');
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var pick = lab.querySelector('input:checked');
      if (!pick) { say.textContent = 'Choose an answer first.'; return; }
      var right = pick.value === lab.dataset.answer;
      say.textContent = right ? 'Correct.' : 'Not that one. Look again, or open the answer.';
      if (right && solved.indexOf(lab.dataset.lab) < 0) {
        solved.push(lab.dataset.lab);
        try { localStorage.setItem(KEY, JSON.stringify(solved)); } catch (e) { say.textContent += ' It could not be saved in this browser.'; }
      }
      count();
    });
  });
  count();
})();

/* My Workspace: everything the hub saved in this browser, with export, import and reset. */
(function () {
  var work = document.getElementById('sh-work');
  if (!work) return;
  var info = JSON.parse(document.getElementById('sh-info').textContent);
  var status = document.getElementById('sh-work-status'), notes = document.getElementById('sh-notes');
  var NOTES = 'sh:v1:notes';
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function list(k) { try { var v = JSON.parse(read(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function keys() {
    var out = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('sh:v1:') === 0) out.push(k); } } catch (e) {}
    return out;
  }
  function show() {
    var ul = document.getElementById('sh-progress-list');
    ul.textContent = '';
    function add(text, href) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.className = 'sh-hit'; a.href = href; a.textContent = text; li.appendChild(a); ul.appendChild(li);
    }
    info.flows.forEach(function (f) {
      var n = list('sh:v1:ticks:' + f.id).length;
      if (n) add(f.title + ': ' + n + ' of ' + f.n + ' checks ticked', 'w/' + f.id + '.html');
    });
    var solved = list('sh:v1:labs').length;
    if (solved) add('Practice: ' + solved + ' of ' + info.labs + ' solved', 'challenges.html');
    try {
      var found = JSON.parse(read('sh:v1:finder') || '{}').items;
      if (found && found.length) add('Scholarship finder: ' + found.length + ' saved', 'career.html#finder');
    } catch (e) {}
    if (!ul.firstChild) add('Nothing saved yet. Start from the hub.', 'index.html');
    notes.value = read(NOTES) || '';
  }
  notes.addEventListener('input', function () {
    var s = document.getElementById('sh-notes-status');
    try { localStorage.setItem(NOTES, notes.value); s.textContent = 'Saved.'; } catch (e) { s.textContent = 'Could not save in this browser. Copy your notes elsewhere.'; }
  });
  document.getElementById('sh-export').addEventListener('click', function () {
    var data = {};
    keys().forEach(function (k) { data[k] = read(k); });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'student-hub', version: 1, data: data }, null, 1)], { type: 'application/json' }));
    a.download = 'student-hub-work.json';
    document.body.appendChild(a); a.click(); a.remove();
    status.textContent = 'Exported.';
  });
  document.getElementById('sh-import').addEventListener('change', function (e) {
    var file = e.target.files[0];
    if (!file) return;
    file.text().then(function (text) {
      var v = JSON.parse(text), ok = 0;
      if (!v || v.app !== 'student-hub' || typeof v.data !== 'object') throw 0;
      Object.keys(v.data).forEach(function (k) {
        if (k.indexOf('sh:v1:') === 0 && typeof v.data[k] === 'string') { localStorage.setItem(k, v.data[k]); ok++; }
      });
      show(); status.textContent = 'Imported ' + ok + ' saved items.';
    }).catch(function () { status.textContent = 'That file could not be imported.'; });
    e.target.value = '';
  });
  document.getElementById('sh-reset').addEventListener('click', function () {
    if (!confirm('Remove all Student Hub ticks, results and notes from this browser? Export first if you want a copy.')) return;
    keys().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    show(); status.textContent = 'Removed.';
  });
  show();
  work.hidden = false;
})();

/* Study-level buttons. The lists are all visible without JavaScript. */
(function () {
  var tabs = [].slice.call(document.querySelectorAll('[data-shlevel]'));
  function show(k) {
    tabs.forEach(function (b) {
      var on = b.dataset.shlevel === k;
      b.setAttribute('aria-expanded', String(on));
      document.getElementById('sh-level-' + b.dataset.shlevel).hidden = !on;
    });
  }
  tabs.forEach(function (b) {
    b.addEventListener('click', function () { show(b.getAttribute('aria-expanded') === 'true' ? '' : b.dataset.shlevel); });
  });
  if (tabs.length) show('');
})();

/* Teach-back notes in the Thinking Lab, kept in this browser. */
(function () {
  [].forEach.call(document.querySelectorAll('[data-teach]'), function (box) {
    var key = 'sh:v1:teach:' + box.dataset.teach;
    try { box.value = localStorage.getItem(key) || ''; } catch (e) {}
    box.addEventListener('input', function () { try { localStorage.setItem(key, box.value); } catch (e) {} });
  });
})();

/* My AI-use log. */
(function () {
  var form = document.getElementById('sh-log');
  if (!form) return;
  var KEY = 'sh:v1:log', FIELDS = ['tool', 'asked', 'got', 'checked', 'changed'];
  var NAMES = { tool: 'AI tool', asked: 'I asked', got: 'It gave me', checked: 'I checked', changed: 'I changed or decided' };
  var list = document.getElementById('sh-log-list'), status = document.getElementById('sh-log-status');
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(function (x) { return x && typeof x === 'object'; }) : []; } catch (e) { return []; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { status.textContent = 'It could not be saved in this browser.'; return false; }
  }
  function lines(x) {
    return FIELDS.filter(function (f) { return x[f]; }).map(function (f) { return NAMES[f] + ': ' + x[f]; });
  }
  function show() {
    var all = load();
    list.textContent = '';
    if (!all.length) { var empty = document.createElement('li'); empty.textContent = 'No entries yet.'; list.appendChild(empty); return; }
    all.forEach(function (x, i) {
      var li = document.createElement('li'), h = document.createElement('h3'), del = document.createElement('button');
      li.className = 'sh-card'; h.textContent = x.date || ''; li.appendChild(h);
      lines(x).forEach(function (t) { var p = document.createElement('p'); p.textContent = t; li.appendChild(p); });
      del.type = 'button'; del.className = 'sh-btn sh-ghost'; del.textContent = 'Remove';
      del.addEventListener('click', function () {
        if (!window.confirm('Remove this entry from your log?')) return;
        var v = load(); v.splice(i, 1); if (save(v)) show();
      });
      li.appendChild(del); list.appendChild(li);
    });
  }
  form.hidden = false;
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var x = { date: new Date().toLocaleDateString('en-CA') };
    FIELDS.forEach(function (f) { x[f] = document.getElementById('sh-log-' + f).value.trim(); });
    if (!x.asked) { status.textContent = 'Write what you asked the AI first.'; return; }
    var v = load(); v.unshift(x);
    if (save(v)) { form.reset(); status.textContent = 'Added.'; show(); }
  });
  document.getElementById('sh-log-down').addEventListener('click', function () {
    var all = load();
    if (!all.length) { status.textContent = 'Add an entry first.'; return; }
    var text = '# My AI-use log\n\n' + all.map(function (x) { return '## ' + (x.date || '') + '\n\n' + lines(x).map(function (t) { return '- ' + t; }).join('\n'); }).join('\n\n') + '\n';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
    a.download = 'ai-use-log.md'; document.body.appendChild(a); a.click(); a.remove();
  });
  show();
})();
