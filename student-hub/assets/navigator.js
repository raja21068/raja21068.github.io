/* Projects page: turns a short form into a research prompt. Answers stay in this browser. */
(function () {
  var box = document.getElementById('sh-nav');
  if (!box) return;
  var KEY = 'sh:v1:navigator', form = box.querySelector('form'), out = document.getElementById('sh-nav-out');
  var status = document.getElementById('sh-nav-status');
  try {
    var saved = JSON.parse(localStorage.getItem(KEY)) || {};
    Object.keys(saved).forEach(function (k) { if (form.elements[k]) form.elements[k].value = saved[k]; });
  } catch (e) { /* nothing saved */ }

  function v(k) { return form.elements[k].value.trim() || '(not decided yet, ask me)'; }
  function write() {
    out.value = [
      'Act as my project mentor. My profile:',
      'Level: ' + v('level'), 'Interest: ' + v('interest'), 'Skills: ' + v('skills'),
      'Time: ' + v('time'), 'Computer: ' + v('hardware'), 'Goal: ' + v('goal'),
      '',
      'Search the web for recent papers and for open challenges or competitions in my interest. Then suggest 3 projects I can finish with this time and computer.',
      'For each one check: what is new compared with existing work, cost, computer needed, a real public dataset and its licence, and weeks of work. Say which one you would choose and why.',
      'For that one, give a plan: research question, method, baseline, experiments, how I will measure success, deliverables, and what I do in the first week.',
      'Give a link for every paper, dataset and challenge. If you cannot search the web or check something, say so. Do not invent papers, datasets or results. Write in plain, simple English.'
    ].join('\n');
    var data = {};
    ['level', 'interest', 'skills', 'time', 'hardware', 'goal'].forEach(function (k) { data[k] = form.elements[k].value; });
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private window: not saved */ }
  }
  function changed() { status.textContent = ''; write(); }
  form.addEventListener('input', changed);
  form.addEventListener('change', changed);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('sh-nav-copy').addEventListener('click', function () {
    write();
    function manual() { box.querySelector('details').open = true; out.select(); status.textContent = 'Select the text below and copy it.'; }
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(out.value).then(function () { status.textContent = 'Copied. Now open your AI and paste it.'; }, manual);
  });
  write();
}());
