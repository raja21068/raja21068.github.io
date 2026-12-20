/* Scholarship finder. Everything stays in this browser; the searching is done by the student's own AI and by official sites. */
(function () {
  var root = document.getElementById('sh-finder');
  if (!root) return;
  var KEY = 'sh:v1:finder', PROMPTS = JSON.parse(document.getElementById('sh-prompts').textContent);
  var $ = function (id) { return document.getElementById(id); };
  var SITES = { 'China': '.edu.cn', 'United Kingdom': '.ac.uk', 'Germany': '.de', 'Japan': '.ac.jp', 'South Korea': '.ac.kr', 'Turkey': '.edu.tr', 'Hungary': '.hu', 'United States': '.edu', 'Canada': '.ca', 'Australia': '.edu.au', 'Malaysia': '.edu.my' };
  var LOCAL = { 'China': '国际学生奖学金', 'Japan': '外国人留学生 奨学金', 'South Korea': '외국인 장학금', 'Germany': 'Stipendium internationale Studierende', 'Turkey': 'uluslararası öğrenci bursu' };
  var data = { profile: {}, items: [] };
  try {
    var v = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (v && typeof v.profile === 'object' && v.profile) data.profile = v.profile;
    if (v && Array.isArray(v.items)) data.items = v.items.filter(function (i) { return i && typeof i.name === 'string' && /^https?:\/\//i.test(i.url); });
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; } }
  var fields = [].slice.call(root.querySelectorAll('.sh-fields [name]'));
  fields.forEach(function (f) { if (typeof data.profile[f.name] === 'string') f.value = data.profile[f.name]; });
  function p(name) { var f = fields.filter(function (x) { return x.name === name; })[0]; return f.value.trim(); }
  function profile() {
    return ['Looking for: ' + p('kind'), 'Funding needed: ' + p('funding'), 'Level: ' + p('level'), 'Destination: ' + p('country'), 'Subject: ' + (p('subject') || 'not decided'),
      'My marks: ' + (p('marks') || 'not given'), 'Nationality: ' + (p('nationality') || 'not given'), 'Start: ' + (p('intake') || 'next intake')].join('\n');
  }
  function fill(t) {
    var map = { 'PASTE PROFILE': '\n' + profile(), 'PASTE RELEVANT PROFILE': '\n' + profile(), 'COUNTRY': p('country'), 'DEGREE': p('level'), 'SUBJECT': p('subject'), 'INTAKE': p('intake') };
    return t.replace(/\[([A-Z][A-Z ]*)\]/g, function (m, k) { return map[k] || m; });
  }
  var RULES = 'Rules: search the web now and use official university, government and provider pages. Give the direct link and the date you checked it for every claim. ' +
    'Label each as CONFIRMED, NEEDS UNIVERSITY CONFIRMATION, OLD NOTICE or NOT FOUND. Never invent amounts, deadlines or links. ' +
    'Admission minimum, scholarship eligibility and the actual award are three different things. If you cannot open a page, say so.';
  var ASK = {
    'Travel grant': 'Find up to 10 travel grants, registration waivers and mobility funds for conferences or visits that fit me. For each: provider, what it covers, who can apply, deadline, documents and official link. Say whether money is paid in advance or repaid after attendance.',
    'Research opportunity': 'Find up to 10 lab visits, summer research programmes, assistantships, funded internships and fellowships that fit me. For each: host, what is paid, who can apply, deadline, documents, supervisor or contact and official link.',
    'University application': 'Find up to 10 universities and programmes that fit me. For each: admission requirements, fees, documents, possible supervisors where relevant, funding, deadline and official link.'
  };
  var MONEY = 'For each result say separately: full or partial funding; tuition only or living costs too; paid in advance or repaid later; and that being eligible is not the same as being selected or admitted.';
  function main() {
    var head = 'Be my free academic opportunity research assistant. You advise; I decide and apply myself.\n\n' + profile() + '\n\n';
    if (ASK[p('kind')]) return head + ASK[p('kind')] + ' ' + MONEY + '\nThen give me the three to check first and one short email to send.\n\n' + RULES;
    return head + MONEY +
      '\n\nFind up to 10 scholarships, tuition discounts and low-fee universities that fit me, including less famous ones. For each: name, provider, amount and what it covers, who is eligible, deadline, documents, official link, and what is still unknown. ' +
      'Then give me the three to check first and one short email to send to admissions.\n\n' + RULES;
  }
  function queries() {
    var site = SITES[p('country')] ? ' site:' + SITES[p('country')] : '', where = site ? '' : (p('country') === 'Any country' ? '' : ' ' + p('country'));
    var base = [p('level'), p('subject')].filter(Boolean).join(' ') + where;
    var list = p('kind') !== 'Scholarship' ? [[p('kind'), p('kind').toLowerCase() + ' international students ' + base + site]] : [['Scholarships for international students', 'international students scholarship ' + base + site],
      ['Tuition waivers and discounts', 'tuition waiver international ' + base + site],
      ['Official PDF brochures', 'international admission scholarship filetype:pdf ' + base + site]];
    if (p('kind') === 'Scholarship' && LOCAL[p('country')]) list.push(['In the local language', LOCAL[p('country')] + site]);
    var ul = $('sh-queries'); ul.textContent = '';
    list.forEach(function (q) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.className = 'sh-hit'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = q[0];
      a.href = 'https://www.google.com/search?q=' + encodeURIComponent(q[1].trim());
      li.appendChild(a); ul.appendChild(li);
    });
  }
  var which = $('sh-which');
  ['Main search (start here)'].concat(PROMPTS.map(function (x) { return x.name; })).forEach(function (n, i) { which.add(new Option(n, i)); });
  function render() {
    var i = +which.value;
    $('sh-prompt').value = i ? fill(PROMPTS[i - 1].text) + '\n\n' + RULES : main();
    $('sh-watch').value = 'Once a week, open the official pages for the scholarships I list. Tell me only what changed: deadline, amount or eligibility, with the link. Do not apply, email or pay anything.' +
      (data.items.length ? '\nMy list:\n' + data.items.map(function (x) { return x.name + ' ' + x.url; }).join('\n') : '');
    queries();
    mark();
  }
  fields.forEach(function (f) {
    f.addEventListener('input', function () { data.profile[f.name] = f.value; save(); render(); });
  });
  which.addEventListener('change', render);
  var kinds = [].slice.call(root.querySelectorAll('.sh-kind'));
  function mark() { kinds.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.kind === p('kind'))); }); }
  kinds.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = root.querySelector('[name=kind]');
      f.value = b.dataset.kind; which.value = 0; data.profile.kind = f.value; save(); render();
      f.closest('.sh-stage').scrollIntoView({ block: 'start' });
    });
  });
  $('sh-pcopy').addEventListener('click', function () {
    var box = $('sh-prompt'), say = $('sh-pstatus');
    function manual() { box.select(); say.textContent = 'Selected. Press Ctrl+C, or hold and choose Copy.'; }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(box.value).then(function () { say.textContent = 'Copied. Now paste it into your AI.'; }, manual);
    else manual();
  });
  function list() {
    var ul = $('sh-saved'); ul.textContent = '';
    data.items.forEach(function (item, i) {
      var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span'), b = document.createElement('button');
      a.className = 'sh-hit'; a.href = item.url; a.textContent = item.name; a.target = '_blank'; a.rel = 'noopener';
      s.textContent = (item.deadline ? 'Deadline ' + item.deadline + '. ' : 'No deadline noted. ') + item.status;
      b.type = 'button'; b.className = 'sh-btn sh-ghost'; b.textContent = 'Remove'; b.setAttribute('aria-label', 'Remove ' + item.name);
      b.addEventListener('click', function () { data.items.splice(i, 1); save(); list(); render(); });
      li.appendChild(a); li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
  }
  $('sh-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, say = $('sh-astatus'), url = f.elements.url.value.trim(), name = f.elements.name.value.trim();
    if (!name || !/^https?:\/\//i.test(url)) { say.textContent = 'Add a name and a link that starts with https://'; return; }
    data.items.push({ name: name, url: url, deadline: f.elements.deadline.value, status: f.elements.status.value });
    say.textContent = save() ? 'Saved in this browser.' : 'Could not save in this browser. Download the spreadsheet to keep it.';
    f.reset(); list(); render();
  });
  function download(name, type, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function cell(v) { v = String(v || ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  $('sh-csv').addEventListener('click', function () {
    if (!data.items.length) { $('sh-astatus').textContent = 'Save at least one result first.'; return; }
    download('scholarships.csv', 'text/csv', '\ufeff' + [['Name', 'Official link', 'Deadline', 'Checked']].concat(data.items.map(function (x) { return [x.name, x.url, x.deadline, x.status]; }))
      .map(function (r) { return r.map(cell).join(','); }).join('\r\n'));
  });
  $('sh-ics').addEventListener('click', function () {
    var dated = data.items.filter(function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x.deadline); });
    if (!dated.length) { $('sh-astatus').textContent = 'Save a result with a deadline first.'; return; }
    var esc = function (s) { return String(s).replace(/[\\;,]/g, '\\$&').replace(/[\r\n]+/g, ' '); };
    var stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//student-hub//EN'];
    dated.forEach(function (x, i) {
      out.push('BEGIN:VEVENT', 'UID:sh-' + i + '-' + stamp + '@student-hub', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + x.deadline.replace(/-/g, ''),
        'SUMMARY:' + esc('Deadline: ' + x.name), 'DESCRIPTION:' + esc(x.url),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc('Two weeks left: ' + x.name), 'TRIGGER:-P14D', 'END:VALARM', 'END:VEVENT');
    });
    out.push('END:VCALENDAR');
    download('scholarship-deadlines.ics', 'text/calendar', out.join('\r\n'));
  });
  var filter = $('sh-filter'), places = [].slice.call(document.querySelectorAll('.sh-place'));
  function apply() {
    var shown = 0, lv = filter.elements.level.value, rg = filter.elements.region.value, ty = filter.elements.type.value;
    places.forEach(function (el) {
      var ok = (!lv || el.dataset.level.split(' ').indexOf(lv) > -1) && (!rg || el.dataset.region === rg) && (!ty || el.dataset.type === ty);
      el.hidden = !ok; if (ok) shown++;
    });
    $('sh-fcount').textContent = shown + ' of ' + places.length + ' places shown';
  }
  filter.addEventListener('change', apply);
  filter.hidden = false;
  root.hidden = false;
  list(); render(); apply();
  // the menu's two entries: career.html#scholarships and career.html#grants
  function fromLink() {
    var want = { '#scholarships': 'Scholarship', '#grants': 'Travel grant' }[location.hash];
    if (!want) return;
    root.querySelector('[name=kind]').value = data.profile.kind = want;
    which.value = 0; save(); render();
    root.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('hashchange', fromLink);
  fromLink();
})();
