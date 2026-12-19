/* Original animated demo of an agentic browser at work. Own design and text; no data leaves the page. */
(function () {
  'use strict';
  var root = document.getElementById('ad'); if (!root) return;
  var chat = root.querySelector('.ad-chat'), prev = root.querySelector('.ad-prev'), cur = root.querySelector('.ad-cur'), url = root.querySelector('.ad-top em'), btn = root.querySelector('.ad-ctl button');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timers = [], paused = false, run = 0;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function t(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function show(e, parent) { parent.appendChild(e); requestAnimationFrame(function () { requestAnimationFrame(function () { e.classList.add('in'); }); }); while (parent === chat && chat.children.length > 8) chat.removeChild(chat.firstChild); return e; }
  function move(x, y) { cur.style.left = x + '%'; cur.style.top = y + '%'; }
  function card(title, delay) { var c = el('div', 'ad-card', '<h6></h6><div class="ad-pg"><u></u><u></u><u></u><u></u><s></s></div>'); c.querySelector('h6').textContent = title; return c; }
  var steps = [
    [300, function () { show(el('div', 'ad-me', 'Find data analyst jobs for me and prepare the best two.'), chat); url.textContent = 'folder://my-job-folder'; move(30, 40); }],
    [1400, function () { show(el('div', 'ad-say', 'I will read your folder first, then search the sites where you are signed in.'), chat); }],
    [1500, function () { show(el('div', 'ad-st', '<i class="fas fa-folder-open"></i>Read 01-CV, 05-Answers and 07-Rules'), chat); }],
    [1400, function () { url.textContent = 'jobsite.example/search?q=data+analyst'; move(55, 55); show(el('div', 'ad-st', '<i class="fas fa-search"></i>Searched your saved search: 11 new jobs'), chat); }],
    [1500, function () { show(el('div', 'ad-say', 'Three look strong. I will check each one at the same time.'), chat); }],
    [1300, function () {
      var s = el('div', 'ad-sub', '<div><i class="fas fa-spinner fa-spin"></i>Score job 1: Data Analyst</div><div><i class="fas fa-spinner fa-spin"></i>Score job 2: Research Assistant</div><div><i class="fas fa-spinner fa-spin"></i>Score job 3: BI Developer</div>');
      show(s, chat); var rows = s.children;
      [0, 1, 2].forEach(function (i) { t(function () { rows[i].className = 'ok'; rows[i].firstChild.className = 'fas fa-check'; show(card(['Data Analyst: 5 of 5', 'Research Assistant: 3 of 5', 'BI Developer: 4 of 5'][i]), prev); }, 900 + i * 900); });
    }],
    [4200, function () { move(70, 62); url.textContent = 'company.example/apply/12345'; show(el('div', 'ad-st', '<i class="fas fa-pen"></i>Tailored the CV for job 1 (4 lines changed, all from your facts)'), chat); }],
    [1700, function () { show(el('div', 'ad-st', '<i class="fas fa-file-alt"></i>Filled the form from 05-Answers'), chat); }],
    [1700, function () { url.textContent = 'company.example/apply/12345/review'; show(el('div', 'ad-st wait', '<i class="fas fa-hand-paper"></i>This is the Review page. I will not press Submit.'), chat); }],
    [1500, function () { move(48, 82); show(el('div', 'ad-ask', '<b>Your turn: check the form, then submit.</b><span>Open Review page</span><span class="g">Skip this job</span>'), chat); }]
  ];
  function clear() { timers.forEach(clearTimeout); timers = []; chat.innerHTML = ''; prev.innerHTML = ''; }
  function play() {
    clear(); var my = ++run, at = 0;
    if (reduce) { steps.forEach(function (s) { s[1](); }); return; }
    steps.forEach(function (s) { at += s[0]; t(function () { if (!paused && my === run) s[1](); }, at); });
    t(function () { if (!paused && my === run) play(); }, at + 6000);
  }
  btn.addEventListener('click', function () { paused = !paused; btn.textContent = paused ? 'Replay' : 'Pause'; if (!paused) play(); else timers.forEach(clearTimeout); });
  if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .3 }); o.observe(root); } else play();
})();
