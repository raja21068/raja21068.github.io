/* Be the AI: guess the next word, then see what a tiny word-counting model would guess.
   Data (assets/beai-data.js) was built from this site's own text; the model's scores for each
   option were computed without the sentence being tested (leave-one-out). */
(function () {
  'use strict';
  var D = window.BEAI; if (!D) return;
  var $ = function (id) { return document.getElementById(id); };
  var ROUNDS = 8, order, idx, you, ai, done;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function start() {
    order = shuffle(D.r.map(function (_, i) { return i; })).slice(0, ROUNDS); idx = 0; you = 0; ai = 0;
    $('ba-end').hidden = true; show();
  }
  function show() {
    var r = D.r[order[idx]]; done = false;
    $('ba-round').textContent = 'Round ' + (idx + 1) + ' of ' + ROUNDS; $('ba-you').textContent = you; $('ba-ai').textContent = ai;
    $('ba-q').innerHTML = esc(r.p) + ' <span class="ba-blank">_____</span>';
    var h = ''; r.o.forEach(function (w, i) { h += '<button type="button" class="ba-opt" data-i="' + i + '"><span class="w">' + esc(w) + '</span><i class="bar"><b></b></i><em></em></button>'; });
    $('ba-opts').innerHTML = h; $('ba-msg').textContent = 'Which word comes next?'; $('ba-msg').className = 'ba-msg'; $('ba-next').hidden = true;
  }
  function pick(i) {
    if (done) return; done = true;
    var r = D.r[order[idx]], right = r.o.indexOf(r.a), best = 0;
    r.ai.forEach(function (p, k) { if (p > r.ai[best]) best = k; });
    var youOk = i === right, aiOk = best === right;
    if (youOk) you++; if (aiOk) ai++;
    $('ba-you').textContent = you; $('ba-ai').textContent = ai;
    var tot = r.ai.reduce(function (a, b) { return a + b; }, 0) || 1;
    [].forEach.call($('ba-opts').children, function (b, k) {
      b.disabled = true; var pc = Math.round(r.ai[k] / tot * 100);
      b.querySelector('b').style.width = pc + '%'; b.querySelector('em').textContent = pc + '%';
      if (k === right) b.classList.add('right'); if (k === i && !youOk) b.classList.add('wrong'); if (k === best) b.classList.add('aipick');
    });
    var m = 'The real word was <b>' + esc(r.a) + '</b>. ' + (youOk ? 'You got it. ' : 'You missed it. ') + 'The tiny AI picked <b>' + esc(r.o[best]) + '</b> (' + Math.round(r.ai[best] / tot * 100) + '%) and ' + (aiOk ? 'got it.' : 'missed.');
    $('ba-msg').innerHTML = m; $('ba-msg').className = 'ba-msg ' + (youOk ? 'good' : 'bad');
    $('ba-next').hidden = false; $('ba-next').textContent = idx === ROUNDS - 1 ? 'See the result' : 'Next →';
  }
  $('ba-opts').addEventListener('click', function (e) { var b = e.target.closest('.ba-opt'); if (b) pick(+b.dataset.i); });
  $('ba-next').addEventListener('click', function () {
    if (idx < ROUNDS - 1) { idx++; show(); return; }
    $('ba-next').hidden = true; $('ba-opts').innerHTML = ''; $('ba-q').textContent = ''; $('ba-msg').textContent = '';
    $('ba-end').hidden = false; $('ba-end-t').textContent = 'You ' + you + ' · Tiny AI ' + ai;
    $('ba-end-p').textContent = you > ai ? 'You beat the AI. Meaning beats counting.' : you === ai ? 'A tie with the AI.' : 'The AI won this time. It has memorised patterns in this site\u2019s text.';
  });
  $('ba-again').addEventListener('click', start);
  $('ba-note').textContent = $('ba-note').textContent.replace('this website.', 'this website (about ' + Math.round(D.t / 1000) + ',000 words).');
  start();
})();
