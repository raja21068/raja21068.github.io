/* PersonalOS explainer: step-through flow, 3D ring pause, token bars. No dependencies. */
(function () {
  var root = document.getElementById('personalos');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 3D ring pause / play
  var ring = root.querySelector('.pos-ring'), ctl = root.querySelector('.pos-ctl');
  if (ring && ctl) {
    if (reduce) { ring.classList.add('paused'); ctl.textContent = 'Spin'; }
    ctl.addEventListener('click', function () {
      var p = ring.classList.toggle('paused');
      ctl.textContent = p ? 'Spin' : 'Pause';
      if (reduce && !p) ring.style.animation = 'pos-spin 26s linear infinite';
    });
  }

  // Flow steps
  var nodes = [].slice.call(root.querySelectorAll('.pos-n')),
      arrows = [].slice.call(root.querySelectorAll('.pos-a')),
      say = root.querySelector('.pos-say'),
      btns = [].slice.call(root.querySelectorAll('.pos-steps button')),
      text = [
        'You ask something, for example: "Where did I stop with my paper, and what is the next step?"',
        'You are only ever talking to Claude. Claude Code writes the prompt for the search and decides what it needs: which file, which folder, which web page.',
        'Your own PC does the heavy work: it searches your folders, reads the PDF, Word or Excel file, cleans the web page and looks in your memory. No tokens are spent here.',
        'PersonalOS cuts all that down to a small evidence package: only the passages and notes that matter, each with its source.',
        'Claude gets the short package back and does what it is best at: reasoning, deciding, writing and coding. Fewer tokens, sharper answer.',
        'The result is saved back to your vault (people, projects, decisions, daily notes), so tomorrow Claude does not start from zero.'
      ],
      cur = 0, timer = null;
  function show(i) {
    cur = i;
    nodes.forEach(function (n, k) { n.classList.toggle('on', k === i); });
    arrows.forEach(function (a, k) { a.classList.toggle('on', k < i); });
    btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    if (say) say.textContent = text[i];
  }
  function auto() { stop(); if (reduce) return; timer = setInterval(function () { show((cur + 1) % nodes.length); }, 4200); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  btns.forEach(function (b, k) { b.addEventListener('click', function () { show(k); auto(); }); });
  show(0);

  // Start motion only when visible
  var tok = root.querySelector('.pos-tok');
  function counter(el, to) {
    if (reduce) { el.textContent = to.toLocaleString('en-US'); return; }
    var t0 = null;
    (function f(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1600, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(f); })(performance.now());
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es, o) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target === tok) { tok.classList.add('in'); counter(tok.querySelector('[data-to="12216"]'), 12216); counter(tok.querySelector('[data-to="476"]'), 476); }
        if (e.target === root) auto();
        o.unobserve(e.target);
      });
    }, { threshold: 0.25 }).observe(tok) || 0;
    var o2 = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? auto() : stop(); }); }, { threshold: 0.2 });
    o2.observe(root.querySelector('.pos-flow'));
  } else { tok.classList.add('in'); [].forEach.call(tok.querySelectorAll('[data-to]'), function (el) { el.textContent = (+el.dataset.to).toLocaleString('en-US'); }); auto(); }
})();

/* role picker */
(function(){
  var root=document.getElementById('personalos'); if(!root) return;
  var sets={student:['Courses','Papers','Thesis','Deadlines','Supervisors','Daily','Notes','Maps'],
   researcher:['Papers','Experiments','Decisions','Reviewers','Datasets','Daily','Knowledge','Maps'],
   founder:['Customers','Deals','Decisions','Meetings','Competitors','Daily','Playbooks','Maps'],
   creator:['Ideas','Scripts','Audience','Sponsors','Calendar','Daily','Assets','Maps']};
  var ul=root.querySelector('.pos-chips'), bs=[].slice.call(root.querySelectorAll('.pos-who button'));
  function draw(k){ul.innerHTML='';sets[k].forEach(function(n,i){var li=document.createElement('li');li.style.animationDelay=(i*40)+'ms';li.innerHTML='<b>0'+(i+1)+'</b>';li.appendChild(document.createTextNode(n));ul.appendChild(li);});
    bs.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.w===k?'true':'false');});}
  bs.forEach(function(b){b.addEventListener('click',function(){draw(b.dataset.w);});});
  draw('student');
})();
