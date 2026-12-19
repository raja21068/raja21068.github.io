/* Auto-apply explainer: steps through what the agent does, with sample log lines. No data leaves the page. */
(function () {
  'use strict';
  var btns = [].slice.call(document.querySelectorAll('.aj-steps button')), log = document.getElementById('aj-log'), pause = document.getElementById('aj-pause'), title = document.getElementById('aj-url');
  if (!btns.length || !log) return;
  var S = [
    ['folder://my-job-folder', [['y', 'You: here is my folder and my prompt.'], ['a', 'Agent: reading README.md and AGENT_PROMPT.md'], ['a', 'Agent: folders found 01 to 08. Ready.']]],
    ['folder://07-Rules and 06-Targets', [['a', 'Agent: rules loaded. 8 hard rules. I stop at the Review page.'], ['a', 'Agent: targets: "Data analyst", remote or Lahore, deal-breaker: on-site only.'], ['a', 'Agent: sites I will use: the ones you are already signed in to.']]],
    ['jobsite.example/search?q=data+analyst', [['a', 'Agent: opened your saved search. 34 results, 11 new this week.'], ['a', 'Agent: collected title, company and link for 10 jobs.'], ['y', 'Agent: no login prompt, no CAPTCHA. Continuing.']]],
    ['folder://01-CV and 02-Facts', [['a', 'Agent: job 1 Data Analyst. Score 5 of 5. Gaps: Tableau.'], ['a', 'Agent: job 2 Research Assistant. Score 3 of 5. Gaps: PyTorch, lab experience.'], ['y', 'Agent: here is the table. Which jobs do I apply to? (waiting for you)']]],
    ['company.example/apply/12345', [['a', 'Agent: tailored CV. Changed 4 lines. Every line comes from 02-Facts.'], ['a', 'Agent: filled name, email, notice period, salary range from 05-Answers.'], ['s', 'Agent: STOP. The form asks "Describe your leadership style". Not in 05-Answers. What should I write?']]],
    ['company.example/apply/12345/review', [['a', 'Agent: all fields filled. Files uploaded: cv.pdf, cover-letter.pdf.'], ['y', 'Agent: this is the Review page. Check it. I will not press Submit.'], ['a', 'You: looks right, I press Submit. Agent: logged to 08-Applied-log/applied.csv.']]]
  ];
  var cur = 0, timer = null, paused = false;
  function show(i) {
    cur = i; btns.forEach(function (b, k) { b.classList.toggle('on', k === i); });
    title.textContent = S[i][0]; log.textContent = '';
    S[i][1].forEach(function (l, k) { var p = document.createElement('p'); p.className = l[0]; p.style.animationDelay = (k * 0.7) + 's'; p.textContent = l[1]; log.appendChild(p); });
  }
  function next() { show((cur + 1) % S.length); }
  function start() { clearInterval(timer); if (!paused && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) timer = setInterval(next, 4800); }
  btns.forEach(function (b, k) { b.addEventListener('click', function () { show(k); start(); }); });
  pause.addEventListener('click', function () { paused = !paused; pause.textContent = paused ? 'Play' : 'Pause'; if (paused) clearInterval(timer); else start(); });
  show(0); start();
})();
