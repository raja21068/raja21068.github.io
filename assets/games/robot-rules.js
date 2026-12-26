/* The player orders the rules; the match itself is in robot-brain.js. */
(function () {
  var R = { low: ['Battery is low: go and charge', 'battery < ', 'go_to(charger)'], near: ['Red robot is near: move away', 'red_robot_is_near', 'move_away()'], big: ['There is a big star: go to it', 'big_star_is_there', 'go_to(big_star)'], star: ['Go to the nearest star', 'True', 'go_to(nearest_star)'], follow: ['Follow the red robot', 'True', 'go_to(red_robot)'] }, u = 50, TURNS = 70;
  function bot(c, off) { return '<rect x="9" y="12" width="32" height="28" rx="8" fill="' + c + '"/><circle cx="19" cy="24" r="4" fill="#fff"/><circle cx="31" cy="24" r="4" fill="#fff"/>' + (off ? '<path d="M14 19l10 10M24 19L14 29M26 19l10 10M36 19L26 29" stroke="#1D1F1E" stroke-width="2.5"/>' : '') + '<path d="M25 12V5" stroke="' + c + '" stroke-width="3"/><circle cx="25" cy="5" r="3" fill="' + c + '"/>'; }
  function star(v) { return '<path transform="translate(25 25) scale(' + (v > 1 ? 1.45 : 1) + ') translate(-25 -25)" d="M25 10l4.5 9.500 10.500 1.300-7.700 7.200 2 10.400L25 33.300l-9.300 5.100 2-10.400L10 20.800l10.500-1.300z" fill="#d9a916"' + (v > 1 ? ' stroke="#8a6500" stroke-width="1.5"' : '') + '/>'; }
  function board(f) {
    var h = '', at = function (x, y, s) { return '<g transform="translate(' + x * u + ' ' + y * u + ')">' + s + '</g>'; }, x, y; for (x = 0; x < 8; x++) for (y = 0; y < 5; y++) h += '<rect x="' + x * u + '" y="' + y * u + '" width="50" height="50" fill="' + ((x + y) % 2 ? '#dcebe2' : '#e6f1ea') + '"/>';
    h += at(3, 1, '<rect x="4" y="4" width="42" height="42" rx="9" fill="#cfe3da" stroke="#1e6f6b" stroke-width="2"/><path d="M27 10L15 28h9l-3 13 14-18h-9z" fill="#1e6f6b"/>'); f.on.forEach(function (s) { h += at(s.x, s.y, star(s.v)); });
    return '<svg class="gm-board" viewBox="0 0 400 250" role="img" aria-label="Your green robot has ' + f.n + ' stars. The red robot has ' + f.rn + '. Your battery is at ' + f.bat + ' percent.">' + h + at(f.rx, f.ry, bot('#C8372B')) + at(f.x, f.y, bot('#28564D', f.bat <= 0)) + '</svg>';
  }
  GAME({
    levels: ['Three rules', 'Five rules'],
    data: [
      { rules: ['star', 'near', 'low'], left: 4, goal: 'You do not drive the green robot. You put its rules in order. It must collect more stars than the red robot.', stars: [[0, 3], [4, 3], [0, 4], [7, 2], [1, 1], [1, 3], [4, 1], [0, 0], [6, 0], [3, 3], [1, 2], [1, 4], [0, 4], [0, 3], [4, 2], [6, 2], [6, 0]] },
      { rules: ['follow', 'star', 'big', 'near', 'low'], left: 5, goal: 'Now there are five rules, and a big star counts as three. One of the rules is useless. Where do you put it?', stars: [[6, 4], [1, 1], [7, 4, 3], [0, 2], [1, 3], [6, 1], [5, 1, 3], [7, 0], [7, 3], [1, 4], [7, 1, 3], [3, 4], [0, 3], [4, 0], [2, 2, 3], [1, 2], [4, 1]] }],
    start: function (g, k) { clearTimeout(g.timer); g.stop = function () { clearTimeout(g.timer); }; var d = g.D[k]; g.S = { d: d, rules: d.rules.slice(), low: 10, left: d.left, busy: false, log: [], f: { x: 0, y: 4, bat: 100, n: 0, rx: 7, ry: 0, rn: 0, on: d.stars.slice(0, 3).map(function (s) { return { x: s[0], y: s[1], v: s[2] || 1 }; }) } }; g.goal(d.goal); g.say('In each turn, the robot starts at rule 1. It follows the first rule that is true.'); },
    draw: function (g) {
      var S = g.S, box = g.el('div'); box.id = 'gm-board'; g.stage.appendChild(box); show(g);
      var L = g.el('div', 'gm-list'); S.rules.forEach(function (r, i) {
        var row = g.el('div', 'gm-rule' + (S.f.did === r ? ' on' : '')); g.add(row, g.el('span', 'gm-num', i + 1), g.el('span', 'gm-t', R[r][0]));
        [[-1, '↑', 'up'], [1, '↓', 'down']].forEach(function (m) { var b = g.btn(m[2] + r, 'gm-s', m[1], function () { S.rules.splice(i, 1); S.rules.splice(i + m[0], 0, r); g.draw(); }); b.setAttribute('aria-label', 'Move ' + m[2] + ': ' + R[r][0]); b.disabled = S.busy || i + m[0] < 0 || i + m[0] >= S.rules.length; row.appendChild(b); }); L.appendChild(row);
      });
      var B = g.el('div', 'gm-row'); B.setAttribute('role', 'group'); B.setAttribute('aria-label', 'When is the battery low?'); [10, 40, 80].forEach(function (v) { var b = g.btn('b' + v, 'gm-s', 'Below ' + v + '%', function () { S.low = v; g.draw(); }); b.setAttribute('aria-pressed', S.low === v); b.disabled = S.busy; B.appendChild(b); });
      var go = g.btn('go', 'mf-b', S.busy ? 'Watch…' : 'Start the match', function () { play(g); }); go.disabled = S.busy;
      g.add(g.side, g.el('h2', '', 'Your robot’s rules'), L, g.el('h3', '', 'The battery is low when it is…'), B, g.add(g.el('div', 'gm-row'), go, g.el('b', '', S.left + (S.left === 1 ? ' try left' : ' tries left'))));
      var pre = g.el('pre', 'gm-code'); pre.textContent = code(S); var de = g.el('details', 'gm-more'); g.add(de, g.el('summary', '', 'See your rules as Python'), pre); g.side.appendChild(de);
    },
    take: { file: 'my-robot-rules.py', text: function (g) { return ['# My robot rules, as Python. The robot follows the first rule that is true.', '# This is a plan to read. The robot functions do not exist on your computer.', ''].concat(code(g.S).split('\n'), ['', '# Three things to remember', '# 1. Put the rule that keeps the robot alive first.', '# 2. A rule that is always true hides every rule below it.', '# 3. Change one thing, then test again.']); } }
  });
  function code(S) { return S.rules.map(function (r, i) { return (i ? 'elif ' : 'if ') + R[r][1] + (r === 'low' ? S.low : '') + ':\n    ' + R[r][2]; }).join('\n'); }
  function show(g) { var f = g.S.f; g.meter(0, f.n + '', f.n / 25); g.meter(1, f.rn + '', f.rn / 25); var b = document.getElementById('gm-board'); b.innerHTML = board(f) + '<div class="gm-bat"><span>Battery ' + f.bat + '%</span><i><b class="' + (f.bat < 25 ? 'low' : '') + '" style="width:' + f.bat + '%"></b></i></div>'; }
  function play(g) {
    var S = g.S, F = ROBOT(S.rules, S.low, S.d.stars, TURNS), i = 0; if (S.busy) return; S.busy = true; S.left--; g.draw(); g.say('The match is running.'); g.toTop();
    (function next() { if (g.calm) i = F.length - 1; S.f = F[i++]; show(g); [].forEach.call(g.side.querySelectorAll('.gm-rule'), function (e, k) { e.classList.toggle('on', S.rules[k] === S.f.did); }); if (i >= F.length) return done(g, F); g.timer = setTimeout(next, 150); })();
  }
  function done(g, F) {
    var S = g.S, e = F[F.length - 1], dead = F.findIndex(function (f) { return f.bat <= 0; }), hits = F.filter(function (f) { return f.hit; }).length, won = e.n > e.rn && e.bat > 0, never = S.rules.filter(function (r) { return !F.some(function (f) { return f.did === r; }); }), cut = Math.min(S.rules.indexOf('star'), S.rules.indexOf('follow') < 0 ? 99 : S.rules.indexOf('follow')), under = S.rules.slice(cut + 1);
    var t = dead >= 0 ? (under.indexOf('low') >= 0 ? 'The battery was empty after ' + (dead + 1) + ' turns. The charging rule is below a rule that is always true, so it never ran.' : S.low === 10 ? 'The battery was empty after ' + (dead + 1) + ' turns. 10% is too late to reach the charger.' : 'The battery was empty after ' + (dead + 1) + ' turns. Another rule came before charging.') : !won && S.rules.indexOf('follow') >= 0 && S.rules.indexOf('follow') < S.rules.indexOf('star') ? 'It followed the red robot. The rule for stars never ran.' : !won && S.low === 80 ? 'It charged too often and lost time.' : !won ? 'It did not collect enough stars. Try another order.' : 'Your order works.';
    if (hits) t += ' It met the red robot ' + hits + (hits === 1 ? ' time' : ' times') + ' and lost a star' + (hits === 1 ? '.' : ' each time.');
    S.busy = false; S.log.push(e.n + ' to ' + e.rn + '. ' + t); g.draw(); g.say('You: ' + e.n + '. Red robot: ' + e.rn + '. ' + t, !won); if (!won && S.left) return;
    g.end({ won: won, t: won ? 'Your robot wins, ' + e.n + ' to ' + e.rn + '.' : 'The red robot wins.', p: won ? 'You changed only the rules. The robot did the rest.' : 'Your last match ended ' + e.n + ' to ' + e.rn + '.', good: won ? ['Your order', S.rules.map(function (r, i) { return (i + 1) + '. ' + R[r][0] + (r === 'low' ? ' (below ' + S.low + '%)' : ''); })] : null, bad: ['What went wrong', won ? S.log.slice(0, -1) : S.log], tip: won && never.length ? 'This rule never ran: “' + R[never[0]][0] + '”. A rule that is always true hides every rule below it.' : 'Put the rule that keeps the robot alive first. Then change one thing at a time and test again.' });
  }
})();
