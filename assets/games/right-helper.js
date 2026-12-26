/* Send each job to the right helper. A deep-thinking AI can also do easy jobs, but it costs more. */
(function () {
  var H = { fast: ['Fast AI', 'Quick and cheap, for easy jobs', 1], web: ['AI with web search', 'Finds facts that change', 3], deep: ['Deep-thinking AI', 'Slow, for hard jobs', 4], me: ['A person', 'Decides and takes responsibility', 3] };
  GAME({
    levels: ['Student day', 'Research day'],
    data: [
      { max: 24, jobs: [
        ['Fix the spelling in this short email.', 'fast', 'An easy job with a clear answer.'], ['Turn my 30 short notes into one list.', 'fast', 'Lots of text, but simple work.'], ['Give me five titles for my class talk.', 'fast', 'Quick ideas are enough. You choose the best one.'],
        ['When does this year’s scholarship close?', 'web', 'The date changes every year. Look it up, then open the official page.'], ['Is the library open today?', 'web', 'An AI without search cannot know what happens today.'],
        ['Find the mistake in this long maths proof.', 'deep', 'Many steps depend on each other.'], ['Plan a ten-week project where each step needs the one before.', 'deep', 'It must think about many things together.'],
        ['Decide if I should change my study subject.', 'me', 'AI can help you think. The choice is yours.'] ] },
      { max: 26, jobs: [
        ['Write this sentence in simple English.', 'fast', 'A small, easy job.'], ['Put these ten references in A to Z order.', 'fast', 'Simple sorting.'],
        ['Has this paper been withdrawn?', 'web', 'This can change after the AI was trained. Check the journal’s page.'], ['Find papers from this month on my topic.', 'web', 'New papers need a search.'],
        ['Compare two experiment plans and find the weak points.', 'deep', 'It needs careful thinking about many details.'], ['Find out why my program gives a different result each time.', 'deep', 'It must follow many steps.'],
        ['Give the final OK to send the paper.', 'me', 'Authors are responsible for the paper. An AI cannot be.'], ['Promise the people in my study that their data is safe.', 'me', 'Only a person can make and keep this promise.'] ] }
    ],
    start: function (g, k) { g.S = { d: g.D[k], jobs: g.shuffle(g.D[k].jobs), at: 0, cost: 0, log: [] }; g.H = H; g.goal('Eight jobs are waiting. Send each one to the right helper before your points run out.'); g.say('Read the job, then choose a helper.'); },
    draw: function (g) {
      var S = g.S, ok = S.log.filter(function (l) { return l.ok; }).length, j = S.jobs[S.at]; g.meter(0, ok + ' of 8', ok / 8); g.meter(1, S.cost + ' of ' + S.d.max, S.cost / S.d.max); if (!j) return;
      var dots = g.el('div', 'gm-dots'); dots.setAttribute('role', 'img'); dots.setAttribute('aria-label', 'Job ' + (S.at + 1) + ' of 8'); S.jobs.forEach(function (x, i) { dots.appendChild(g.el('i', S.log[i] ? (S.log[i].ok ? 'ok' : 'bad') : i === S.at ? 'now' : '')); });
      g.add(g.stage, g.el('h2', '', 'Job ' + (S.at + 1) + ' of 8'), dots, g.el('div', 'gm-big', j[0]));
      var list = g.el('div', 'gm-list'); g.add(g.side, g.el('h2', '', 'Who should do it?'), list);
      Object.keys(H).forEach(function (h) {
        var b = g.btn(h, 'gm-c', null, function () {
          var right = h === j[1], slow = h === 'deep' && j[1] === 'fast'; S.cost += H[h][2]; S.log.push({ j: j, h: h, ok: right || slow, slow: slow }); S.at++; g.draw();
          g.say(right ? 'Right. ' + j[2] : slow ? 'It works, but you paid 4 points for a job that costs 1.' : 'Not the best helper: use “' + H[j[1]][0] + '”. ' + j[2], !right);
          if (S.at === 8 || S.cost > S.d.max) finish(g); else g.toTop();
        }); g.add(b, g.add(g.el('span', 'gm-t', H[h][0]), g.el('small', '', H[h][1])), g.el('b', '', String(H[h][2]))); b.setAttribute('aria-label', H[h][0] + '. ' + H[h][1] + '. Cost ' + H[h][2]); list.appendChild(b);
      });
    },
    take: { file: 'choose-the-right-helper.txt', text: function () { return ['WHICH HELPER FOR WHICH JOB?', '', 'FAST AI: spelling, short lists, simple rewriting, quick ideas.', 'DEEP-THINKING AI: long problems, plans with many steps, finding hidden mistakes.', 'AI WITH WEB SEARCH: dates, prices, news, new papers. Always open the source.', 'A PERSON: choices about your life, final OK, promises, anything that can hurt someone.', '', 'ASK YOURSELF', '1. Is it easy? Start with the fast one.', '2. Can the answer change this week? Use web search.', '3. Do many steps depend on each other? Use the deep one.', '4. Who is responsible if it is wrong? That person decides.']; } }
  });
  function finish(g) {
    var S = g.S, ok = S.log.filter(function (l) { return l.ok; }).length, over = S.cost > S.d.max, won = ok >= 7 && !over, miss = S.log.filter(function (l) { return !l.ok; }), slow = S.log.filter(function (l) { return l.slow; });
    g.end({ won: won, t: won ? 'Every job found a good helper.' : over ? 'You ran out of points.' : 'Some jobs went to the wrong helper.', p: ok + ' of 8 jobs were done well, for ' + S.cost + ' points.', good: ['Done well', S.log.filter(function (l) { return l.ok && !l.slow; }).map(function (l) { return l.j[0]; })], bad: [miss.length ? 'Better next time' : 'Too expensive', (miss.length ? miss : slow).map(function (l) { return l.j[0] + ' → ' + H[l.j[1]][0]; })], tip: slow.length ? 'The strongest AI is not always the best choice. Easy jobs need a fast helper.' : 'The names of AI tools change often. These four kinds of help stay the same.' });
  }
})();
