/* Paper-writing order system: tick boxes, progress saved in this browser only. */
(function () {
  var boxes = [].slice.call(document.querySelectorAll('.wo-chk input')); if (!boxes.length) return;
  var KEY = 'wo-progress-v1', saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  var fill = document.getElementById('woFill'), txt = document.getElementById('woTxt');
  function paint() {
    var done = 0; boxes.forEach(function (b) { if (b.checked) done++; });
    fill.style.width = (100 * done / boxes.length) + '%'; txt.textContent = done + ' of ' + boxes.length + ' checks done';
    document.querySelectorAll('.wo-step').forEach(function (s) { var bs = s.querySelectorAll('.wo-chk input'); s.classList.toggle('done', bs.length && [].every.call(bs, function (b) { return b.checked; })); });
  }
  boxes.forEach(function (b) { b.checked = !!saved[b.id]; b.addEventListener('change', function () { saved[b.id] = b.checked; try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} paint(); }); });
  document.getElementById('woReset').addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); saved = {}; try { localStorage.removeItem(KEY); } catch (e) {} paint(); });
  paint();
})();
