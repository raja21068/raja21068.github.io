/* research.html: writes instructions for the student's AI and records their own Go / No-Go judgment. All in this browser. */
(function () {
  var box = document.getElementById('sh-research');
  if (!box) return;
  var KEY = 'sh:v1:research', form = document.getElementById('sh-research-form'), gate = document.getElementById('sh-gate');
  var out = box.querySelector('textarea'), status = box.querySelector('.sh-status'), verdict = box.querySelector('.sh-verdict');
  var fields = ['level', 'topic', 'stage', 'compute', 'goal'];
  var judged = [].slice.call(gate.querySelectorAll('select'));
  try {
    var saved = JSON.parse(localStorage.getItem(KEY)) || {};
    fields.forEach(function (k) { if (saved[k]) form.elements[k].value = saved[k]; });
    judged.forEach(function (s) { if (saved[s.name]) s.value = saved[s.name]; });
  } catch (e) { /* nothing saved */ }

  function write() {
    var v = function (k) { return form.elements[k].value.trim() || '(ask me first)'; };
    out.value = [
      'Act as my research mentor. I am a ' + v('level') + ' student.',
      'Topic: ' + v('topic'), 'Where I am now: ' + v('stage'), 'Computer: ' + v('compute'), 'Goal: ' + v('goal'),
      '',
      'The stages are: idea, novelty, data, method, experiments, writing. Help me with my stage only, and tell me if an earlier stage is still weak.',
      'Before I commit, run a Go / No-Go check on: novelty, feasibility, data availability, scientific rigour, significance, reproducibility.',
      'For each, say Strong, Unclear or Weak, with the evidence and links behind it, and what would change your judgment. Do not give scores out of 10.',
      'Search hard for work that already does my idea. Then say Proceed, Revise or Stop, and why.',
      'Search the web. Do not invent papers, datasets or results; say what you could not check. Do the next step with me, not for me. Use plain, simple English.'
    ].join('\n');
  }
  function judge() {
    var by = function (word) { return judged.filter(function (s) { return s.value === word; }).map(function (s) { return s.dataset.name; }); };
    var missing = by('Not checked'), weak = by('Weak'), unclear = by('Unclear');
    if (weak.length > 1) verdict.textContent = 'Stop and rethink. Weak: ' + weak.join(', ') + '.';
    else if (weak.length || (!missing.length && unclear.length)) verdict.textContent = 'Revise before you go on. Work on: ' + weak.concat(unclear).join(', ') + '.';
    else if (missing.length) verdict.textContent = 'Not ready to decide. Still to check: ' + missing.join(', ') + '.';
    else verdict.textContent = 'Go ahead, and check again if the plan changes.';
  }
  function save() {
    var data = {};
    fields.forEach(function (k) { data[k] = form.elements[k].value; });
    judged.forEach(function (s) { data[s.name] = s.value; });
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private window: not saved */ }
  }
  function changed() { status.textContent = ''; write(); judge(); save(); }
  [form, gate].forEach(function (f) {
    f.addEventListener('input', changed);
    f.addEventListener('change', changed);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
  });
  document.getElementById('sh-research-copy').addEventListener('click', function () {
    write();
    function manual() { box.querySelector('.rt-out').open = true; out.select(); status.textContent = 'Select the text below and copy it.'; }
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(out.value).then(function () { status.textContent = 'Copied. Now open your AI and paste it.'; }, manual);
  });
  write(); judge();
  /* a link to a closed panel opens it */
  function openTarget() { var el = document.getElementById(location.hash.slice(1)); if (el && el.classList.contains('rt-panel')) { el.open = true; el.scrollIntoView(); } }
  openTarget(); window.addEventListener('hashchange', openTarget);
  /* the same link clicked again does not change the address, so open the panel on the click too */
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href^="#"]'), el = link && document.getElementById(link.getAttribute('href').slice(1));
    if (el && el.classList.contains('rt-panel')) el.open = true;
  });
}());
