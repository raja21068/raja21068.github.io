/* "Spot the AI mistake": five short AI answers, each with one wrong sentence. Tap the wrong one. */
(function () {
  'use strict';
  var root = document.getElementById('spot'); if (!root) return;
  var Q = [
    { ask: 'Tell me about Python.', s: ['Python was created by Guido van Rossum.', 'It was first released in 1995.', 'It is named after the comedy group Monty Python.', 'Indentation is part of Python\u2019s syntax.'], bad: 1, why: 'Python was first released in 1991, not 1995. A wrong date sits comfortably between true facts, so it is easy to miss.' },
    { ask: 'How does altitude change boiling water?', s: ['Water boils at 100 \u00b0C at sea level.', 'On a high mountain it boils at a higher temperature.', 'Boiling point depends on air pressure.', 'A pressure cooker raises the boiling point of water.'], bad: 1, why: 'Higher up, air pressure is lower, so water boils at a lower temperature. The answer got the direction backwards while still sounding sure.' },
    { ask: 'Where is the human heart?', s: ['The heart has four chambers.', 'It beats about 100,000 times a day.', 'It sits in the middle of the chest, tilted slightly to the right.', 'An adult body holds about five litres of blood.'], bad: 2, why: 'The heart is tilted slightly to the left, with its tip pointing left. One flipped detail is enough to make a whole answer unreliable.' },
    { ask: 'What does a p-value mean?', s: ['A p-value tells you how surprising the data would be if there were no real effect.', 'A small p-value is evidence against the \u201cno effect\u201d assumption.', 'A p-value below 0.05 means there is a 95% chance your hypothesis is true.', 'A p-value does not tell you how big an effect is.'], bad: 2, why: 'This is the most common mix-up. A p-value is not the probability that your hypothesis is true. AI repeats popular mistakes like this very fluently.' },
    { ask: 'Is the web the same as the internet?', s: ['The first web page went online in 1991.', 'It was created by Tim Berners-Lee at CERN.', 'The web and the internet are exactly the same thing.', 'The web uses HTTP to move pages between computers.'], bad: 2, why: 'The internet is the network of computers. The web is one service that runs on it, and email and file sharing are others.' }
  ];
  var i = 0, score = 0, done = false;
  var $ = function (s) { return root.querySelector(s); };
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function dots() { return Q.map(function (q, k) { return '<i class="' + (k < i ? 'd' : k === i ? 'c' : '') + '"></i>'; }).join(''); }
  function render() {
    var q = Q[i];
    $('.sp-dots').innerHTML = dots();
    $('.sp-ask').innerHTML = 'You asked AI: <q>' + esc(q.ask) + '</q>';
    $('.sp-ans').innerHTML = q.s.map(function (t, k) { return '<button type="button" class="sp-s" data-k="' + k + '">' + esc(t) + '</button>'; }).join('');
    $('.sp-fb').hidden = true; $('.sp-fb').className = 'sp-fb';
    $('.sp-next').hidden = true;
    $('.sp-end').hidden = true; $('.sp-play').hidden = false;
  }
  function pick(k) {
    if (done) return; done = true;
    var q = Q[i], ok = (k === q.bad), btns = [].slice.call(root.querySelectorAll('.sp-s'));
    if (ok) score++;
    btns.forEach(function (b, n) { b.disabled = true; if (n === q.bad) b.classList.add('wrong'); else if (n === k) b.classList.add('miss'); });
    var fb = $('.sp-fb'); fb.hidden = false; fb.className = 'sp-fb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = '<b>' + (ok ? 'Yes, you spotted it.' : 'Not that one.') + '</b> ' + esc(q.why);
    var nx = $('.sp-next'); nx.hidden = false; nx.textContent = i === Q.length - 1 ? 'See my result' : 'Next question \u2192'; nx.focus();
  }
  function next() {
    done = false;
    if (i < Q.length - 1) { i++; render(); return; }
    i = Q.length; $('.sp-dots').innerHTML = dots();
    $('.sp-play').hidden = true; $('.sp-end').hidden = false;
    var m = score === 5 ? 'Sharp eyes. Real AI answers hide mistakes less obviously than these.' : score >= 3 ? 'Good. Mistakes hide in plain sight, which is why checking matters.' : 'This is normal. AI sounds equally sure when it is wrong, so even careful readers miss it.';
    $('.sp-res').innerHTML = '<b>' + score + ' of ' + Q.length + '</b> <span>' + m + '</span>';
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
    if (b.classList.contains('sp-s')) pick(+b.getAttribute('data-k'));
    else if (b.classList.contains('sp-next')) next();
    else if (b.classList.contains('sp-again')) { i = 0; score = 0; done = false; render(); }
  });
  render();
})();
