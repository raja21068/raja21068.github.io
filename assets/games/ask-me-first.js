/* You are the AI: choose three questions before you answer. Kinds: key, known (already said), small (changes nothing), private. */
GAME({
  levels: ['Email', 'Study plan', 'Slides'],
  data: [
    { ask: 'Can you write an email to my professor? It is about my lab report.', q: [
      ['What do you want the professor to do?', 'Give me three more days.', 'key', 'It asks for three more days.', 'It asks for a better grade. The student wanted more time.'],
      ['Why do you need this?', 'My laptop broke on Tuesday.', 'key', 'It gives the real reason: a broken laptop.', 'It says the student was ill. That is not true.'],
      ['Which course and which report is it?', 'Physics 101, report 2.', 'key', 'It names Physics 101, report 2.', 'It says “my report”. The professor teaches four courses.'],
      ['What is the email about?', 'I already told you. My lab report!', 'known'], ['Which font do you like?', 'Any font is fine.', 'small'], ['Do you want a joke in it?', 'No, please!', 'small'],
      ['What is your password for the student website?', 'I should not tell you that.', 'private'] ] },
    { ask: 'Please make a study plan for my maths exam.', q: [
      ['When is the exam?', 'In 12 days.', 'key', 'The plan has 12 days.', 'The plan has 30 days. The exam is in 12.'],
      ['How much time do you have each day?', 'Two hours. I work in the evening.', 'key', 'It uses two hours a day.', 'It uses six hours a day. The student has a job.'],
      ['Which topics are hard for you?', 'Integrals and proofs.', 'key', 'It gives more time to integrals and proofs.', 'Every topic gets the same time, even the easy ones.'],
      ['Which subject is it?', 'Maths. I said that.', 'known'], ['Is your pen blue or black?', 'Blue. Why?', 'small'], ['Do you like Mondays?', 'Not really.', 'small'],
      ['What is your home address?', 'You do not need that.', 'private'] ] },
    { ask: 'Make slides about my research on river water.', q: [
      ['Who will watch the talk?', 'School children, about 12 years old.', 'key', 'The words are easy for 12-year-olds.', 'It is full of expert words. The children are lost.'],
      ['How long is the talk?', 'Five minutes.', 'key', 'It has five short slides.', 'It has 40 slides. The talk is five minutes.'],
      ['What is the one thing they should remember?', 'Clear water is not always clean water.', 'key', 'It ends with: clear water is not always clean.', 'It ends with a list of numbers. Nobody remembers it.'],
      ['What is your research about?', 'River water. It is in my message.', 'known'], ['What is your favourite animal?', 'A cat, but why?', 'small'], ['Should I use the word “very”?', 'I do not mind.', 'small'],
      ['Can I have the names and phone numbers of the children?', 'No! That is private.', 'private'] ] }
  ],
  start: function (g, k) { var d = g.D[k]; g.S = { d: d, order: g.shuffle(d.q.map(function (q, i) { return i; })), asked: [] }; g.goal('You are the AI. A student needs help. Ask three questions, then answer.'); g.say('Ask only what would change your answer.'); },
  draw: function (g) {
    var S = g.S, d = S.d, left = 3 - S.asked.length, facts = S.asked.filter(function (i) { return d.q[i][2] === 'key'; }).length;
    g.meter(0, facts + ' of 3', facts / 3); g.meter(1, S.asked.length + ' of 3', S.asked.length / 3);
    var chat = g.el('div', 'gm-chat'); g.add(chat, g.el('p', '', d.ask));
    S.asked.forEach(function (i) { g.add(chat, g.el('p', 'me', d.q[i][0]), g.el('p', d.q[i][2] === 'private' ? 'warn' : '', d.q[i][1])); }); g.add(g.stage, g.el('h2', '', 'The chat'), chat);
    var list = g.el('div', 'gm-list'); g.add(g.side, g.el('h2', '', 'What do you ask?'), list);
    S.order.forEach(function (i) {
      if (S.asked.indexOf(i) >= 0) return; var b = g.btn('q' + i, 'gm-c y', d.q[i][0], function () {
        S.asked.push(i); g.draw(); var k = d.q[i][2];
        g.say(k === 'key' ? 'Useful. This changes the answer.' : k === 'known' ? 'The student already said this. Read the message first.' : k === 'private' ? 'Stop. Never ask for private things you do not need.' : 'Friendly, but it changes nothing.', k !== 'key');
      }); b.disabled = !left; list.appendChild(b);
    });
    var r = g.el('div', 'gm-row'), a = g.btn('go', 'mf-b', 'Write the answer', function () {
      var keys = d.q.filter(function (q) { return q[2] === 'key'; }), ok = [], no = [], un = []; keys.forEach(function (q) { (S.asked.indexOf(d.q.indexOf(q)) >= 0 ? ok : no).push(q[S.asked.indexOf(d.q.indexOf(q)) >= 0 ? 3 : 4]); });
      S.asked.forEach(function (i) { if (d.q[i][2] !== 'key') un.push(d.q[i][0]); });
      g.end({ won: !no.length, t: no.length ? 'The answer does not fit yet.' : 'The answer fits.', p: no.length ? 'You had to guess ' + no.length + (no.length === 1 ? ' fact.' : ' facts.') + ' A guess can look just as good as the truth.' : 'Three good questions, and nothing was guessed.', good: ['You knew this', ok], bad: ['You guessed this', no], tip: un.length ? 'You did not need to ask: “' + un[0] + '” A good question changes the answer.' : 'Now do it the other way. Tell a real AI to ask you questions before it answers.' });
    }); a.disabled = left > 0; g.add(g.side, g.add(r, a, g.el('b', '', left ? left + (left === 1 ? ' question left' : ' questions left') : 'Ready')));
  },
  take: { file: 'ask-me-first-prompt.txt', text: function () { return ['ASK ME FIRST', 'Copy this into ChatGPT, Claude or Gemini:', '', 'I need help with: [your task].', 'Before you answer, ask me up to three questions.', 'Ask only what would change your answer. Do not guess missing facts.', 'Wait for my answers, then do the task.', '', 'A SHORT NOTE ABOUT ME (you can use it again)', 'I study or work as: [..]', 'I know this much about the topic: [new / some / a lot]', 'I like answers that are: [short / with examples / in simple English]', '', 'Do not write passwords, ID numbers, addresses or other people\'s private facts.']; } }
});
