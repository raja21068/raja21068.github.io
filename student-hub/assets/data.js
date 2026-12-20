/* Dataset Selector page: turns a short form into a dataset search prompt. Answers stay in this browser. */
(function () {
  var box = document.getElementById('sh-dataset');
  if (!box) return;
  var KEY = 'sh:v1:dataset', form = box.querySelector('form'), out = box.querySelector('textarea'), status = box.querySelector('.sh-status');
  var f = form.elements;
  try {
    var saved = JSON.parse(localStorage.getItem(KEY)) || {};
    ['topic', 'kind', 'ram', 'size'].forEach(function (k) { if (saved[k]) f[k].value = saved[k]; });
    f.gpu.checked = !!saved.gpu;
  } catch (e) { /* nothing saved */ }
  function write() {
    var data = { topic: f.topic.value, kind: f.kind.value, ram: f.ram.value, size: f.size.value, gpu: f.gpu.checked };
    out.value = [
      'Search the web for datasets for my research.',
      'Topic: ' + (data.topic.trim() || '(ask me first)'),
      'Type of data: ' + data.kind,
      'My computer: ' + data.ram + ' memory, ' + (data.gpu ? 'with a graphics card' : 'no graphics card'),
      'Largest download: ' + data.size,
      '',
      'Give me up to 5 datasets in a table: name, link to the official page, licence, download size, number of records, time period, missing values, personal or sensitive information, and whether it fits my memory.',
      'Write "not verified" for anything you could not check on the official page. Do not invent datasets, links or numbers. If you cannot search the web, say so.',
      'Then tell me which one you would choose, why, what its weaknesses are, and the first three checks I should run after downloading it.'
    ].join('\n');
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private window: not saved */ }
  }
  function changed() { status.textContent = ''; write(); }
  form.addEventListener('input', changed);
  form.addEventListener('change', changed);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('sh-dataset-copy').addEventListener('click', function () {
    write();
    function manual() { box.querySelector('details').open = true; out.select(); status.textContent = 'Select the text below and copy it.'; }
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(out.value).then(function () { status.textContent = 'Copied. Now open your AI and paste it.'; }, manual);
  });
  write();
}());
