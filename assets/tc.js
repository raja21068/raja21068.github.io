/* Team challenge: three agents each try a route through a small weighted map; the team picks one.
   Every number below is computed in the browser by listing all routes. Nothing is sent anywhere. */
(function () {
  'use strict';
  var root = document.getElementById('tc'); if (!root) return;
  var BUDGET = 8, REQ = ['F', 'P'];
  var NODES = {
    S: { x: 70, y: 150, t: 'Question', k: 'start' }, F: { x: 240, y: 150, t: 'Find facts', k: 'must' }, G: { x: 160, y: 285, t: 'G' },
    D: { x: 50, y: 290, t: 'Dead end', k: 'dead' }, H: { x: 400, y: 55, t: 'H' }, P: { x: 440, y: 205, t: 'Check policy', k: 'must' }, R: { x: 640, y: 160, t: 'Reply', k: 'goal' }
  };
  var EDGES = [['S', 'F', 2], ['S', 'G', 1], ['G', 'F', 3], ['G', 'D', 1], ['F', 'P', 2], ['F', 'H', 1], ['H', 'P', 4], ['H', 'R', 2], ['P', 'R', 2], ['G', 'P', 5]];
  var COL = ['#1E6F6B', '#B07A12', '#6a4fc9'];
  var adj = {}, wt = {};
  EDGES.forEach(function (e) { (adj[e[0]] = adj[e[0]] || []).push(e[1]); (adj[e[1]] = adj[e[1]] || []).push(e[0]); wt[e[0] + e[1]] = wt[e[1] + e[0]] = e[2]; });

  function cost(p) { var c = 0; for (var i = 1; i < p.length; i++) c += wt[p[i - 1] + p[i]]; return c; }
  function judge(p) {
    var last = p[p.length - 1], c = cost(p);
    if (last === 'D') return { ok: false, c: c, why: 'Dead end. Nothing to deliver here.' };
    var miss = REQ.filter(function (k) { return p.indexOf(k) < 0; });
    if (miss.length) return { ok: false, c: c, why: 'Skipped "' + NODES[miss[0]].t + '". The answer would be wrong.' };
    if (c > BUDGET) return { ok: false, c: c, why: 'Cost ' + c + ' of ' + BUDGET + '. Over budget.' };
    return { ok: true, c: c, why: 'Cost ' + c + ' of ' + BUDGET + '. Valid.' };
  }
  var all = [];
  (function dfs(p) { var last = p[p.length - 1]; if (last === 'R' || last === 'D') { all.push(p.slice()); return; } adj[last].forEach(function (n) { if (p.indexOf(n) < 0) { p.push(n); dfs(p); p.pop(); } }); })(['S']);
  var t0 = performance.now(); var best = null; all.forEach(function (p) { var j = judge(p); if (j.ok && (!best || j.c < best.c)) best = { p: p, c: j.c }; }); var aiMs = performance.now() - t0;

  var routes = [[], [], []], done = [false, false, false], act = 0, decided = false;

  var svgNS = 'http://www.w3.org/2000/svg';
  function el(n, a, par) { var e = document.createElementNS(svgNS, n); for (var k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  root.innerHTML = '';
  root.appendChild(h('span', 'tc-eye', 'Team challenge'));
  root.appendChild(h('h3', 'tc-h', 'Three agents, one budget'));
  root.appendChild(h('p', 'tc-story', '<b>Story.</b> A customer asked a question. Collect the <b>facts</b> and check the <b>policy</b>, then send the <b>reply</b>. Each step costs energy. <b>Budget: ' + BUDGET + '.</b>'));
  root.appendChild(h('p', 'tc-how', 'Pick an agent below, then tap the places in order, starting at <b>Question</b>. Send each agent down a <b>different</b> route, then let the team choose.'));
  var svg = el('svg', { viewBox: '0 0 700 330', class: 'tc-svg', role: 'group', 'aria-label': 'Map of places and the energy cost of each road' }); var wrap = h('div', 'tc-scroll'); wrap.appendChild(svg); root.appendChild(wrap);
  var gE = el('g', {}, svg), gR = el('g', {}, svg), gN = el('g', {}, svg);
  EDGES.forEach(function (e) {
    var a = NODES[e[0]], b = NODES[e[1]]; el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'tc-road' }, gE);
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; el('circle', { cx: mx, cy: my, r: 13, class: 'tc-w' }, gE); var tx = el('text', { x: mx, y: my + 5, class: 'tc-wt', 'text-anchor': 'middle' }, gE); tx.textContent = e[2];
  });
  var nodeEls = {};
  Object.keys(NODES).forEach(function (id) {
    var n = NODES[id], g = el('g', { class: 'tc-n ' + (n.k || 'junction'), tabindex: 0, role: 'button', 'aria-label': n.t + (n.k === 'must' ? ' (required stop)' : '') }, gN);
    var wide = n.k ? 44 : 20;
    if (n.k) { el('rect', { x: n.x - 46, y: n.y - 22, width: 92, height: 44, rx: 12 }, g); } else { el('circle', { cx: n.x, cy: n.y, r: wide - 6 }, g); }
    var t = el('text', { x: n.x, y: n.y + (n.k ? 5 : 5), 'text-anchor': 'middle' }, g); t.textContent = n.t;
    if (n.k === 'must') { var st = el('text', { x: n.x + 36, y: n.y - 26, class: 'tc-star', 'text-anchor': 'middle' }, g); st.textContent = '\u2605'; }
    g.addEventListener('click', function () { pick(id); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id); } });
    nodeEls[id] = g;
  });
  root.appendChild(h('p', 'tc-swipe', 'Swipe the map sideways to see all of it.'));
  root.appendChild(h('p', 'tc-legend', '<span class="tc-lg">\u2605</span> required stop &nbsp;&middot;&nbsp; numbers are the energy each road costs'));

  var cards = h('div', 'tc-cards'); root.appendChild(cards);
  var cardEls = [0, 1, 2].map(function (i) {
    var c = h('div', 'tc-card', '<div class="tc-ch" style="background:' + COL[i] + '"><b>Agent ' + (i + 1) + '</b></div><div class="tc-cb"><p class="tc-route"></p><p class="tc-res"></p></div>');
    c.tabIndex = 0; c.setAttribute('role', 'button');
    c.addEventListener('click', function () { sel(i); }); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(i); } });
    cards.appendChild(c); return c;
  });
  var bar = h('div', 'tc-bar', '<span>Energy of this route <b id="tc-en">0</b> / ' + BUDGET + '</span><div class="tc-meter"><b id="tc-fill"></b></div>'); root.appendChild(bar);
  var ctl = h('div', 'tc-ctl'); root.appendChild(ctl);
  var bUndo = h('button', 'btn btn-outline', 'Undo step'), bClear = h('button', 'btn btn-outline', 'Clear this agent'); bUndo.type = bClear.type = 'button'; ctl.appendChild(bUndo); ctl.appendChild(bClear);
  var team = h('div', 'tc-team'); team.hidden = true; root.appendChild(team);
  var msg = h('p', 'tc-msg'); msg.setAttribute('aria-live', 'polite'); root.appendChild(msg);
  var tbl = h('div', 'tc-all'); tbl.hidden = true; root.appendChild(tbl);
  var bAgain = h('button', 'mz-link', 'Start the challenge again'); bAgain.type = 'button'; root.appendChild(bAgain);

  function names(p) { return p.map(function (k) { return NODES[k].t.length < 3 ? k : NODES[k].t; }).join(' \u2192 '); }
  function sel(i) { act = i; if (done[i]) { routes[i] = []; done[i] = false; } decided = false; render(); }
  function pick(id) {
    if (decided) return; var p = routes[act];
    if (done[act]) { routes[act] = p = []; done[act] = false; }
    if (!p.length) { if (id !== 'S') { say('Every agent starts at <b>Question</b>.', 'bad'); return; } p.push('S'); }
    else {
      var last = p[p.length - 1];
      if (id === p[p.length - 2]) p.pop();
      else if (adj[last].indexOf(id) < 0) { say('There is no road from <b>' + NODES[last].t + '</b> to <b>' + NODES[id].t + '</b>.', 'bad'); return; }
      else if (p.indexOf(id) >= 0) { say('An agent does not walk in circles. Tap the last place again to step back.', 'bad'); return; }
      else p.push(id);
    }
    var l = p[p.length - 1]; if (l === 'R' || l === 'D') done[act] = true;
    msg.textContent = ''; render();
  }
  function say(t, c) { msg.className = 'tc-msg ' + (c || ''); msg.innerHTML = t; }
  bUndo.addEventListener('click', function () { if (decided) return; if (done[act]) done[act] = false; routes[act].pop(); render(); });
  bClear.addEventListener('click', function () { if (decided) return; routes[act] = []; done[act] = false; render(); });
  bAgain.addEventListener('click', function () { routes = [[], [], []]; done = [false, false, false]; act = 0; decided = false; tbl.hidden = true; msg.textContent = ''; render(); });

  function render() {
    gR.innerHTML = '';
    [0, 1, 2].forEach(function (i) {
      var p = routes[i]; if (p.length < 2) return;
      var pts = p.map(function (k) { return NODES[k].x + ',' + NODES[k].y; }).join(' ');
      el('polyline', { points: pts, class: 'tc-rt', stroke: COL[i], 'stroke-width': 12 - i * 3.5, 'stroke-opacity': i === act ? 1 : .55 }, gR);
    });
    Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.toggle('on', routes[act].indexOf(k) >= 0); });
    cardEls.forEach(function (c, i) {
      c.classList.toggle('act', i === act); var p = routes[i], rt = c.querySelector('.tc-route'), rs = c.querySelector('.tc-res');
      rt.innerHTML = '<b>My route:</b> ' + (p.length ? names(p) : '<i>tap places on the map</i>');
      if (done[i]) { var j = judge(p); rs.className = 'tc-res ' + (j.ok ? 'ok' : 'no'); rs.innerHTML = '<b>My result:</b> ' + (j.ok ? '\u2713 ' : '\u2717 ') + j.why; }
      else { rs.className = 'tc-res'; rs.innerHTML = '<b>My result:</b> ' + (p.length ? 'still walking\u2026' : 'no route yet'); }
    });
    var c = cost(routes[act]); document.getElementById('tc-en').textContent = c; var f = document.getElementById('tc-fill'); f.style.width = Math.min(100, c / BUDGET * 100) + '%'; f.className = c > BUDGET ? 'over' : '';
    team.innerHTML = ''; var any = done.some(Boolean); team.hidden = !any || decided;
    if (any && !decided) { team.appendChild(h('span', 'tc-th', 'Team decision: whose route do we use?')); [0, 1, 2].forEach(function (i) { if (!done[i]) return; var b = h('button', 'btn btn-orange', 'Use Agent ' + (i + 1)); b.type = 'button'; b.addEventListener('click', function () { decide(i); }); team.appendChild(b); }); }
  }
  function decide(i) {
    decided = true; var p = routes[i], j = judge(p), n = done.filter(Boolean).length, same = false;
    [0, 1, 2].forEach(function (k) { if (k !== i && done[k] && routes[k].join() === p.join()) same = true; });
    var out;
    if (!j.ok) out = '<b>That route does not work.</b> ' + j.why + ' A team that picks without checking pays for it.';
    else if (j.c === best.c) out = '<b>Best choice.</b> ' + j.c + ' of ' + BUDGET + ' energy is the cheapest route that still collects the facts and the policy.';
    else out = '<b>It works, but it is not the cheapest.</b> You spent ' + j.c + ' energy. A route costing ' + best.c + ' exists.';
    out += n < 3 ? ' Only ' + n + (n === 1 ? ' agent' : ' agents') + ' reported, so the team chose from few options.' : (same ? ' Two agents walked the same route, so one of them added nothing.' : ' All three agents tried different routes, which is what makes a team useful.');
    say(out, j.ok && j.c === best.c ? 'good' : 'bad'); team.hidden = true; showAll(i);
  }
  function showAll(chosen) {
    var rows = all.map(function (p) { var j = judge(p); return { p: p, j: j }; }).sort(function (a, b) { return (b.j.ok - a.j.ok) || (a.j.c - b.j.c); });
    var html = '<p class="tc-ai">A computer lists all <b>' + all.length + '</b> routes in about <b>' + (aiMs < 1 ? 'under 1' : aiMs.toFixed(1)) + ' ms</b>. Agents help when the map is too big to list. Here every route:</p><ul>';
    rows.forEach(function (r) { html += '<li class="' + (r.j.ok ? (r.j.c === best.c ? 'best' : 'ok') : 'no') + '"><span>' + names(r.p) + '</span><em>' + (r.j.ok ? (r.j.c === best.c ? '\u2605 cheapest valid, ' + r.j.c : 'valid, ' + r.j.c) : r.j.why) + '</em></li>'; });
    tbl.innerHTML = html + '</ul><p class="tc-note">This is how multi-agent systems split a job: each agent tries one option, reports back, and a coordinator decides. Here the coordinator is you.</p>'; tbl.hidden = false;
  }
  render();
})();
