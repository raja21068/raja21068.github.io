/* Follow a wrong answer back through five stations and repair the first one that is wrong. root = that station. */
GAME({
  levels: ['Play'],
  data: [
    { q: 'The average age in our class is 57.', s: ['Ages: 20, 21, 22, 201, 21', 'Ages: 20, 21, 22, 201, 21', '5 ages, nothing removed', '285 ÷ 5 = 57', '“The average age is 57.”'], root: 0, fix: 'Someone typed 201 for 21. Now the average is 21.' },
    { q: '96 of our 60 students passed.', s: ['60 results: 48 passed, 12 failed', 'The file was added two times: 120 results', '120 results, nothing removed', '96 passed, 24 failed', '“96 students passed.”'], root: 1, fix: 'The file is added once. Now 48 of 60 passed.' },
    { q: 'The heaviest school bag weighs 900 kilograms.', s: ['Bags: 2 kg, 3 kg, 900 g', 'Bags: 2 kg, 3 kg, 900 g', 'Units removed: 2, 3, 900', 'Biggest number: 900', '“The heaviest bag is 900 kg.”'], root: 2, fix: 'All bags are now in kilograms: 2, 3 and 0.9. The heaviest is 3 kg.' },
    { q: 'The score went from 50 to 60. That is 10% more.', s: ['Before: 50. After: 60.', 'Before: 50. After: 60.', 'Both numbers are complete', '60 − 50 = 10, so 10%', '“The score rose by 10%.”'], root: 3, fix: '10 ÷ 50 = 20%. The score rose by 20%.' },
    { q: 'Most students do not like the library.', s: ['100 answers: 80 like it, 20 do not', '100 answers: 80 like it, 20 do not', '100 answers, all complete', '80 of 100 like it = 80%', '“Most students do not like it.”'], root: 4, fix: 'The numbers were right, but the sentence was not. Most students like it.' },
    { q: 'It rained on 31 days in June.', s: ['Rain in July: 31 days of numbers', 'File name: June. 31 days of numbers', '31 days, nothing missing', 'Rain on 31 of 31 days', '“It rained on 31 days in June.”'], root: 1, fix: 'The July file had the wrong name. June has only 30 days!' }
  ],
  start: function (g) { g.S = { cs: g.shuffle(g.D).slice(0, 4), at: 0, time: 22, log: [], seen: {}, slips: 0 }; g.goal('Four answers are wrong. Follow each one back and repair the place where the mistake began.'); g.say('Looking takes 1 minute. A wrong repair takes 3.'); },
  draw: function (g) {
    var S = g.S, c = S.cs[S.at], N = ['Where the data starts', 'Copy the data', 'Clean the data', 'Calculate', 'Write the answer'], ok = S.log.filter(function (l) { return l.ok; }).length; g.meter(0, ok + ' of 4', ok / 4); g.meter(1, S.time + ' min', S.time / 22); if (!c) return;
    var L = g.el('div', 'gm-line'); g.add(g.stage, g.el('h2', '', 'Problem ' + (S.at + 1) + ' of 4'), g.add(g.el('div', 'gm-chat'), g.el('p', 'warn', 'The AI says: ' + c.q)), L);
    N.forEach(function (n, i) { var b = g.btn('s' + i, 'gm-c' + (S.seen[i] ? ' on' : ''), null, function () { S.time--; S.seen[i] = true; S.sel = i; g.draw(); g.say('Is this station already wrong? Then look at the one before it.'); late(g); }); g.add(b, g.el('span', 'gm-num', i + 1), g.add(g.el('span', 'gm-t', n), g.el('small', '', S.seen[i] ? c.s[i] : 'Tap to look')), g.el('b', '', S.seen[i] ? '' : '1 min')); b.disabled = !!S.seen[i]; L.appendChild(b); });
    var R = g.el('div', 'gm-list'); N.forEach(function (n, i) { if (!S.seen[i]) return; R.appendChild(g.btn('r' + i, 'gm-c y', 'Repair station ' + (i + 1) + ': ' + n, function () {
      var good = i === c.root; if (!good) { S.time -= 3; S.slips++; g.draw(); g.say(i > c.root ? 'It looks right today, but tomorrow the same mistake comes again. It began earlier.' : 'This station was fine. The mistake began later.', true); late(g); return; }
      S.log.push({ ok: true, c: c }); S.at++; S.seen = {}; g.draw(); g.say('Repaired at the source. ' + c.fix); if (S.at === 4) stop(g); else g.toTop(); })); });
    g.add(g.side, g.el('h2', '', 'Where did the mistake begin?'), Object.keys(S.seen).length ? R : g.el('p', 'mf-note', 'Look at a station first. Then you can repair it.'));
  },
  take: { file: 'check-the-data-first.txt', text: function () { return ['CHECK THE DATA BEFORE YOU ASK THE AI', '', '[ ] START: is any number impossible? (an age of 201, a date in the future)', '[ ] COPY: is the file added only once? Is it the right file, for the right month?', '[ ] CLEAN: are all units the same? (grams and kilograms)', '[ ] CALCULATE: can I repeat one calculation by hand?', '[ ] ANSWER: does the sentence say the same as the number?', '', 'WHEN AN ANSWER IS WRONG', '1. Go back one step at a time.', '2. Stop at the first place that is wrong.', '3. Repair it there, then run everything again.']; } }
});
function late(g) { if (g.S.time <= 0 && !g.over) stop(g); }
function stop(g) {
  var S = g.S, n = S.log.length, won = n === 4, c = S.cs[S.at];
  g.end({ won: won, t: won ? 'All four were repaired at the source.' : 'The time is over.', p: n + ' of 4 were repaired, with ' + Math.max(0, S.time) + ' minutes left.', good: ['Where it began', S.log.map(function (l) { return l.c.fix; })], bad: c ? ['Still wrong', [c.q + ' It began at station ' + (c.root + 1) + '.']] : null, tip: S.slips ? 'If you repair only the answer, the same mistake comes back with the next question.' : 'You looked before you repaired. This saves time in real projects too.' });
}
