/* Study abroad page: level, one step at a time, a sheet kept in this browser, prompts that carry it. */
(function () {
  var KEY = 'sh:v1:abroad', all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var data = {};
  try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { data = {}; }
  data.level = data.level || 'bachelor';
  data.step = data.step || 'situation';
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private window: not saved */ } }

  function show() {
    var research = data.level === 'research';
    if (!research && data.step === 'professor') data.step = 'cv';
    all('.sa-levels button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.level === data.level); });
    all('.sa-rail li[data-research]').forEach(function (li) { li.hidden = !research; });
    all('.sa-rail button').forEach(function (b) {
      if (b.dataset.step === data.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    all('.sa-step').forEach(function (s) { s.hidden = s.id !== data.step; });
  }

  function sheet() {
    var level = document.querySelector('.sa-levels [data-level="' + data.level + '"]').textContent;
    return ['MY APPLICATION SHEET', 'Level: ' + level].concat(all('.sa-fields label').map(function (l) {
      var f = l.querySelector('[data-k]');
      return l.querySelector('span').textContent + ': ' + (f.value.trim() || '(not filled)');
    })).join('\n');
  }

  all('.sa-levels button').forEach(function (b) { b.addEventListener('click', function () { data.level = b.dataset.level; keep(); show(); routeStep(); }); });
  all('.sa-rail button').forEach(function (b) { b.addEventListener('click', function () { data.step = b.dataset.step; keep(); show(); }); });
  all('.sa-fields [data-k]').forEach(function (f) {
    f.value = data[f.dataset.k] || '';
    f.addEventListener('input', function () { data[f.dataset.k] = f.value; keep(); });
  });
  all('.sa-copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.sa-do'), said = box.querySelector('.sa-said'), p = box.querySelector('.sa-prompt');
      var text = p.textContent + '\n\n' + sheet();
      function manual() { p.textContent = text; box.querySelector('details').open = true; said.textContent = 'Select the text below and copy it.'; }
      if (!navigator.clipboard) return manual();
      navigator.clipboard.writeText(text).then(function () { said.textContent = 'Copied. Paste it into ChatGPT or Claude.'; }, manual);
    });
  });
  document.getElementById('sa-save').addEventListener('click', function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([sheet() + '\n'], { type: 'text/plain' }));
    a.download = 'my-application-sheet.txt';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  function routeStep() {
    var target=document.getElementById(location.hash.slice(1)), step=target&&target.closest('.sa-step');
    if(!step)return;
    var notice=document.getElementById('v8-study-route-note');
    if(step.id==='professor'&&data.level!=='research'){
      if(!notice){notice=document.createElement('p');notice.id='v8-study-route-note';notice.setAttribute('role','status');notice.className='sh-status';document.querySelector('.sa-levels').after(notice);}
      notice.textContent='Choose Research as your study level to open the professor search step.';
      document.querySelector('.sa-levels').scrollIntoView({block:'start'});return;
    }
    if(notice)notice.remove();
    data.step=step.id;keep();show();
    requestAnimationFrame(function(){target.scrollIntoView({block:'start'});});
  }
  show();routeStep();window.addEventListener('hashchange',routeStep);
}());
