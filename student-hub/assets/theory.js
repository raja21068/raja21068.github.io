/* Study & Learn page: turns a short form into a learning prompt. Answers stay in this browser. */
(function () {
  var box = document.getElementById('sh-theory');
  if (!box) return;
  var KEY = 'sh:v1:theory', form = box.querySelector('form'), out = box.querySelector('textarea'), status = box.querySelector('.sh-status');
  try {
    var saved = JSON.parse(localStorage.getItem(KEY)) || {};
    Object.keys(saved).forEach(function (k) { if (form.elements[k]) form.elements[k].value = saved[k]; });
  } catch (e) { /* nothing saved */ }
  function write() {
    var f = form.elements, data = { level: f.level.value, topic: f.topic.value, field: f.field.value };
    out.value = [
      'I am a ' + data.level + ' student studying: ' + (data.topic.trim() || '(ask me which topic)') + '.',
      'I want to use it in: ' + data.field + '.',
      '',
      '1. Explain the idea in plain, simple English, and check what I already know.',
      '2. Show two real uses of it in my field, each with a source link. If you are not sure a use is real, say so.',
      '3. Give me one small exercise from one of those uses. Do not show the answer until I have tried.',
      '4. Tell me how I can test whether my result is correct.',
      '5. At the end, ask me to explain the idea back in my own words and point out what I got wrong.'
    ].join('\n');
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private window: not saved */ }
  }
  function changed() { status.textContent = ''; write(); }
  form.addEventListener('input', changed);
  form.addEventListener('change', changed);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('sh-theory-copy').addEventListener('click', function () {
    write();
    function manual() { box.querySelector('details').open = true; out.select(); status.textContent = 'Select the text below and copy it.'; }
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(out.value).then(function () { status.textContent = 'Copied. Now open your AI and paste it.'; }, manual);
  });
  write();
}());
