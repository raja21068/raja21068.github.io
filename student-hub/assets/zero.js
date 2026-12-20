/* Zero-Budget Research Planner: turns a short form into a planning prompt. Answers stay in this browser. */
(function () {
  var box = document.getElementById('sh-zero');
  if (!box) return;
  var KEY = 'sh:v1:zero', form = box.querySelector('form'), out = box.querySelector('textarea'), status = box.querySelector('.sh-status');
  var f = form.elements, names = ['topic', 'hardware', 'time'], path = '';
  var cards = [].slice.call(box.querySelectorAll('.sh-kind'));
  try {
    var saved = JSON.parse(localStorage.getItem(KEY)) || {};
    names.forEach(function (k) { if (saved[k]) f[k].value = saved[k]; });
    path = saved.path || '';
  } catch (e) { /* nothing saved */ }
  function write() {
    var data = { path: path };
    names.forEach(function (k) { data[k] = f[k].value; });
    out.value = [
      'Help me plan research with zero extra budget: no paid data, software, cloud or new hardware.',
      'Interest: ' + (data.topic.trim() || '(ask me first)'),
      'Pathway: ' + (path || 'help me choose between open data, simulation, efficient AI and evidence review'),
      'Computer: ' + data.hardware + ' (ask me how much memory it has)',
      'Time: ' + data.time,
      '',
      'First say which questions in my interest cannot be validated under these limits, and why.',
      'Then give 3 questions that can be. For each: what is new (with links to the closest work), free data with its licence, what fits my computer and what does not, a small pilot run to time first, the cheapest fallback, and the baseline and measures.',
      'Keep normal scientific standards. Treat hardware estimates as guesses until my pilot run. Do not invent papers, datasets, limits or results; say what you could not check. Use plain, simple English.'
    ].join('\n');
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private window: not saved */ }
    cards.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.path === path)); });
  }
  function changed() { status.textContent = ''; write(); }
  form.addEventListener('input', changed);
  form.addEventListener('change', changed);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  cards.forEach(function (b) { b.addEventListener('click', function () { path = path === b.dataset.path ? '' : b.dataset.path; changed(); }); });
  document.getElementById('sh-zero-copy').addEventListener('click', function () {
    write();
    function manual() { box.querySelector('details').open = true; out.select(); status.textContent = 'Select the text below and copy it.'; }
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(out.value).then(function () { status.textContent = 'Copied. Now open your AI and paste it.'; }, manual);
  });
  write();
}());
