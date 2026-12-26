/* Pack notes into a small bag. Each note has a full and a short form; `need` says which form still answers its question. */
GAME({
  levels: ['Exam week', 'Research'],
  data: [
    { goal: 'This chat is too long for the AI. Pack only what it needs to tell Sara where to go, what to study, when to study and what to bring.', room: 12, notes: [
      { id: 'exam', full: 'New: the physics exam is on Monday at 9:00 in Room 204.', short: 'New: physics exam on Monday.', need: 'full', q: 'Where is the exam?', ok: 'Room 204, on Monday at 9:00.', lost: '“On Monday.” The short note lost the room.' },
      { id: 'study', full: 'Study chapters 3, 4 and 6. Chapter 5 is not in the exam.', short: 'Study chapters 3 to 6.', need: 'full', q: 'What should Sara study?', ok: 'Chapters 3, 4 and 6.', lost: '“Chapters 3 to 6.” She learns chapter 5 for nothing.' },
      { id: 'free', full: 'Sara works on Saturday, so she can only study on Sunday from 10:00.', short: 'Can study on Sunday from 10:00.', need: 'short', q: 'When can she study?', ok: 'On Sunday from 10:00.' },
      { id: 'bring', full: 'She must bring her student card. She cannot take a phone into the room.', short: 'Bring student card, no phone.', need: 'short', q: 'What should she bring?', ok: 'Her student card, and no phone.' },
      { id: 'old', full: 'Last month: the exam will be on Friday.', short: 'Exam on Friday.', trap: true, q: 'Is it Monday or Friday?', with: 'exam', ok: 'Monday.', lost: '“Friday or Monday.” An old note confused the AI.' },
      { id: 'cat', full: 'Sara likes green tea, and her cat is called Milo.', short: 'Likes tea, has a cat.' }, { id: 'joke', full: 'A long joke about a physics teacher and an apple.', short: 'A physics joke.' } ] },
    { goal: 'You continue a project in a new chat. Pack what the AI needs to write about your group, your tool, your result and your teacher’s rules.', room: 12, notes: [
      { id: 'group', full: 'New: 120 students started. 8 left early, so 112 finished.', short: 'New: 120 students.', need: 'full', q: 'How many students finished?', ok: '112 students.', lost: '“120 students.” The short note lost the 8 who left.' },
      { id: 'result', full: 'The new method helped by 4 points. This is a small change.', short: 'The new method helped a lot.', need: 'full', q: 'How much did it help?', ok: 'By 4 points, a small change.', lost: '“A lot!” The short note changed the meaning.' },
      { id: 'tool', full: 'We used a free program called R, version 4.3, for all the numbers.', short: 'Numbers made with R 4.3.', need: 'short', q: 'Which tool did you use?', ok: 'R, version 4.3.' },
      { id: 'rule', full: 'Professor Lin wants short sentences and does not like bullet lists.', short: 'Short sentences, no bullet lists.', need: 'short', q: 'How should it be written?', ok: 'Short sentences, no bullet lists.' },
      { id: 'old', full: 'First plan: we will ask 90 students.', short: '90 students.', trap: true, q: 'Is it 90 or 120 at the start?', with: 'group', ok: '120 students started.', lost: '“90 or 120.” An old plan confused the AI.' },
      { id: 'thanks', full: 'Thank you! You are the best helper in the world!', short: 'Thank you!' }, { id: 'lunch', full: 'We talked about lunch and the new coffee machine.', short: 'Lunch talk.' } ] }
  ],
  start: function (g, k) { g.S = { d: g.D[k], bag: {}, left: 3, res: null, order: g.shuffle(g.D[k].notes) }; g.goal(g.D[k].goal); g.say('Full notes take 4 places. Short notes take 2, but they can lose something.'); },
  draw: function (g) {
    var S = g.S, d = S.d, C = ['#1e6f6b', '#d9a916', '#C8372B', '#7a9e87', '#8a6d3b', '#4d6f66'], cells = [], keys = Object.keys(S.bag), size = function (k) { return S.bag[k] === 'full' ? 4 : 2; }, used = keys.reduce(function (a, k) { return a + size(k); }, 0), right = S.res ? S.res.filter(function (r) { return r.ok; }).length : 0;
    g.meter(0, right + ' of 5', right / 5); g.meter(1, used + ' of ' + d.room, used / d.room);
    g.stage.appendChild(g.el('h2', '', 'Notes from the long chat')); var list = g.el('div', 'gm-list');
    S.order.forEach(function (n) {
      var f = S.bag[n.id], box = g.el('div', 'gm-note' + (f ? ' on' : '')), r = g.el('div', 'gm-row'); g.add(box, g.el('p', '', f === 'short' ? n.short : n.full));
      ['short', 'full'].forEach(function (w) {
        var b = g.btn(n.id + w, 'gm-s', (w === 'full' ? 'Full: 4' : 'Short: 2'), function () {
          if (S.bag[n.id] === w) { delete S.bag[n.id]; g.say('Taken out.'); }
          else { var add = (w === 'full' ? 4 : 2) - (f ? size(n.id) : 0); if (used + add > d.room) { g.say('The bag is full. Take something out or make a note short.', true); return; } S.bag[n.id] = w; g.say(w === 'short' ? 'Packed. The short note says: “' + n.short + '”' : 'Packed in full.'); }
          S.res = null; g.draw();
        }); b.setAttribute('aria-pressed', f === w); b.setAttribute('aria-label', (w === 'full' ? 'Pack in full, 4 places: ' + n.full : 'Pack short, 2 places: ' + n.short)); r.appendChild(b);
      }); list.appendChild(g.add(box, r));
    }); g.stage.appendChild(list);
    var bag = g.el('div', 'gm-bag'); bag.setAttribute('role', 'img'); bag.setAttribute('aria-label', used + ' of ' + d.room + ' places used'); keys.forEach(function (k, i) { for (var q = 0; q < size(k); q++) cells.push(C[i % 6]); });
    for (var i = 0; i < d.room; i++) { var c = g.el('i'); if (cells[i]) c.style.background = cells[i]; bag.appendChild(c); }
    var ul = g.el('ul', 'gm-res'); d.notes.filter(function (n) { return n.q; }).forEach(function (n, i) { var r = S.res && S.res[i], li = g.el('li', r ? (r.ok ? 'ok' : 'bad') : ''); ul.appendChild(g.add(li, g.add(g.el('div'), g.el('b', '', n.trap && !r ? 'One more question' : n.q), r ? g.el('span', '', r.t) : null))); });
    var b = g.btn('go', 'mf-b', 'Close the bag and ask', function () {
      if (!keys.length) { g.say('The bag is empty.', true); return; } if (S.res) { g.say('Change the bag before you ask again.', true); return; }
      S.left--; S.res = d.notes.filter(function (n) { return n.q; }).map(function (n) { var f = S.bag[n.id]; if (n.trap) { return f ? { ok: false, t: n.lost } : S.bag[n.with] ? { ok: true, t: n.ok } : { ok: false, t: '“I do not know.” It is not in the bag.' }; } if (!f) return { ok: false, t: '“I do not know.” It is not in the bag.' }; return n.need === 'full' && f === 'short' ? { ok: false, t: n.lost } : { ok: true, t: n.ok }; });
      g.draw(); var ok = S.res.filter(function (r) { return r.ok; }).length;
      if (ok < 5 && S.left) { g.say(ok + ' of 5 answers are right. Read the red ones and pack again.', true); g.toSide(); return; }
      var Q = d.notes.filter(function (n) { return n.q; }), un = d.notes.filter(function (n) { return S.bag[n.id] && !n.q; });
      g.end({ won: ok === 5, t: ok === 5 ? 'A small bag, five right answers.' : 'The AI forgot something.', p: ok === 5 ? 'You used ' + used + ' places and ' + (3 - S.left) + (3 - S.left === 1 ? ' try.' : ' tries.') : ok + ' of 5 answers were right.', good: ['Right answers', Q.filter(function (n, i) { return S.res[i].ok; }).map(function (n) { return n.ok; })], bad: ['Wrong answers', S.res.filter(function (r) { return !r.ok; }).map(function (r) { return r.t; })], tip: un.length ? 'You packed “' + un[0].short + '” It took space, but no question needed it.' : 'When you shorten a text, always ask: what did I lose? Numbers, names and the word “not” get lost first.' });
    }); g.add(g.side, g.el('h2', '', 'The AI’s bag'), bag, ul, g.add(g.el('div', 'gm-row'), b, g.el('b', '', S.left + (S.left === 1 ? ' try left' : ' tries left'))));
  },
  take: { file: 'new-chat-summary.txt', text: function () { return ['A SHORT SUMMARY FOR A NEW CHAT', 'Use this when a chat gets long and the AI starts to forget.', '', 'STEP 1. Ask in the old chat:', '"Make a short summary of this chat for a new chat. Keep all numbers, dates, names, decisions and rules. Leave out old plans and small talk. Then list what you left out."', '', 'STEP 2. Read it. Is anything missing or changed?', '', 'STEP 3. Start a new chat with:', 'My goal: [..]', 'Facts that are true now: [..]', 'Decisions we made: [..]', 'Rules to follow: [..]', 'Next step: [..]']; } }
});
