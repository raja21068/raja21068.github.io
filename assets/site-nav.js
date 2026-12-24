/* Mobile bottom navigation + "More" bottom sheet (<= 820px). No dependencies.
   Language is taken from <html lang>; paths are resolved relative to this script, so it works
   from any folder depth. Pages without a Chinese counterpart link the language switch to the zh home. */
(function () {
  'use strict';
  if (window.__bnav) return; window.__bnav = true;
  var me = document.currentScript;
  var root = new URL('../', me ? me.src : location.href).href;
  /* visitor statistics, only after consent (see analytics.js) */
  var an = document.createElement('script'); an.src = root + 'assets/analytics.js'; document.head.appendChild(an);
  var sh = document.createElement('script'); sh.src = root + 'assets/share.js'; document.head.appendChild(sh);
  var zh = /^zh/i.test(document.documentElement.lang || '');
  var path = decodeURIComponent(location.pathname.replace(/^.*\/(?=[^/]*$)/, '') || 'index.html');
  var inLab = /\/Research_Lab\//.test(location.pathname);
  var inHub = /\/student-hub\//.test(location.pathname);
  var file = inLab || inHub ? '' : (path || 'index.html');
  var base = file.replace(/^cn-/, '').replace(/^cn\.html$/, 'index.html');
  var T = zh
    ? { home: '首页', research: '研究', papers: '论文', lab: '实验室', more: '更多', menu: '更多', close: '关闭', main: '主导航',
        about: '关于', teaching: '教学', collab: '合作', talks: '报告与奖项', news: '动态', contact: '联系',
        pubs: '论文', cv: '下载简历 (PDF)', lang: 'English', group1: '页面', group2: '论文', group3: '语言',
        rl: '研究实验室', gResearch: '研究', gTeach: '教学资源' }
    : { home: 'Home', research: 'Research', papers: 'Papers', lab: 'Lab', more: 'More', menu: 'More', close: 'Close', main: 'Primary',
        about: 'About', teaching: 'Teaching', collab: 'Collaborate', talks: 'Talks & awards', news: 'News', contact: 'Contact',
        pubs: 'Publications', cv: 'Download CV (PDF)', lang: '中文', group1: 'Pages', group2: 'Publications', group3: 'Language',
        rl: 'Research Lab', gResearch: 'Research', gTeach: 'Teaching materials' };
  var HAS_ZH = ['index.html', 'about.html', 'research.html', 'teaching.html', 'collaborate.html', 'contact.html', 'news.html', 'talks.html'];
  function p(rel) { return root + rel; }
  function zhLink(rel) { return rel === 'index.html' ? 'cn.html' : 'cn-' + rel; }
  var homeHref = zh ? 'cn.html' : 'index.html';
  var pageHref = function (rel) { return p(zh && HAS_ZH.indexOf(rel) > -1 ? zhLink(rel) : rel); };

  /* which tab is current */
  var tab = 'more';
  if (inLab) tab = 'lab';
  else if (base === 'index.html') tab = 'home';
  else if (base === 'research.html') tab = 'research';
  else if (/^(publications|journal-papers|conference-papers|other-articles|book-chapter|preprints|patents|news)\.html$/.test(base)) tab = 'papers';
  if (!zh) {
    if (inHub || /^(study-abroad|ai-job|auto-apply)\.html$/.test(base)) tab = 'hub';
    else if (inLab || tab === 'papers' || tab === 'research' || /^(fedstream|multichain|code|systems|find-the-way)\.html$/.test(base)) tab = 'research';
    else if (/^(fast-ai|ai-.+|toolkit|teaching|course-slides|write-a-paper|use-ai-well|which-ai|prompt-.+|research-workbench|stats-clinic)\.html$/.test(base)) tab = 'learn';
  }
  var moreCurrent = tab === 'more';

  var I = {
    hub: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 12v5c3 2 7 2 10 0v-5"/>',
    learn: '<path d="M4 5h6a2 2 0 0 1 2 2v13a4 4 0 0 0-3-2H4zM20 5h-6a2 2 0 0 0-2 2v13a4 4 0 0 1 3-2h5z"/>',
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
    research: '<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>',
    papers: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h7"/>',
    lab: '<rect x="4" y="4" width="16" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/><path d="m9 11 2 2 4-4"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'
  };
  function icon(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + I[k] + '</svg>'; }
  function item(k, href, label) {
    return '<a href="' + href + '"' + (tab === k ? ' aria-current="page"' : '') + '>' + icon(k) + '<span>' + label + '</span></a>';
  }

  var nav = document.createElement('nav');
  nav.className = 'bnav'; nav.setAttribute('aria-label', T.main);
  nav.innerHTML = item('home', p(homeHref), T.home) + (zh ?
    item('research', pageHref('research.html'), T.research) + item('papers', p('publications.html'), T.papers) + item('lab', p('Research_Lab/index.html'), T.lab) :
    item('hub', p('student-hub/index.html'), 'For Students') + item('learn', p('fast-ai.html'), 'Learn AI') + item('research', p('research.html'), 'Research')) +
    '<button type="button" id="bn-more" aria-haspopup="dialog" aria-expanded="false" aria-controls="bn-sheet"' + (moreCurrent ? ' class="on"' : '') + '>' + icon('more') + '<span>' + T.more + '</span></button>';

  function li(rel, label) {
    var href = pageHref(rel);
    var cur = (base === rel && !inLab) || (inHub && rel === 'student-hub/index.html') ? ' aria-current="page"' : '';
    return '<li><a href="' + href + '"' + cur + '>' + label + '</a></li>';
  }
  function liExt(href, label) {
    return '<li><a href="' + href + '" target="_blank" rel="noopener">' + label + '</a></li>';
  }
  var sw;
  if (zh) sw = base === 'index.html' ? 'index.html' : (HAS_ZH.indexOf(base) > -1 ? base : 'index.html');
  else sw = HAS_ZH.indexOf(base) > -1 ? zhLink(base) : 'cn.html';
  if (zh) sw = base === 'index.html' ? 'index.html' : sw;
  var cv = zh ? 'images/CN-CV.pdf' : 'images/CV.pdf';

  var sheet = document.createElement('div');
  sheet.className = 'bsheet'; sheet.id = 'bn-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'bn-title'); sheet.tabIndex = -1;
  sheet.innerHTML = '<div class="grab" aria-hidden="true"></div><header><h2 id="bn-title">' + T.menu + '</h2>' +
    '<button type="button" class="x" aria-label="' + T.close + '">&times;</button></header>' +
    (zh ? '' : '<p class="grp">For Students</p><ul>' + li('student-hub/index.html', 'Choose your goal') + li('student-hub/career.html#scholarships', 'Find financial support') + li('ai-job.html#job-finder', 'Get a job or internship') + li('student-hub/learn.html', 'Succeed in university') + li('student-hub/build.html', 'Gain practical experience') + li('student-hub/research.html', 'Complete a thesis') + li('student-hub/check.html', 'Evaluate') + li('student-hub/resources.html', 'Student templates') + li('resource-library.html', 'Resource Library') + li('student-hub/workspace.html', 'My Workspace') + li('student-hub/career.html#scholarships', 'Free scholarship finder') + li('student-hub/career.html#grants', 'Funding finder') + li('study-abroad.html', 'Study abroad') + li('student-hub/w/zero-budget-research-planner.html#sh-zero', 'Zero-budget research') + li('student-hub/w/dataset-selector.html#sh-dataset', 'Dataset finder') + li('student-hub/write.html', 'Write &amp; publish') + li('student-hub/challenges.html', 'Verification lab') + '</ul>') +
    (zh ? '' : '<p class="grp">Research</p><ul>' + li('research.html#research-discover', 'Discover a research idea') + li('research.html#research-design', 'Design and conduct research') + li('research.html#research-analyse', 'Analyse data and create figures') + li('research.html#research-publish', 'Write and publish a paper') + li('research.html#research-portfolio', 'Explore real research projects') + 
      li('research.html', 'Research portfolio') + li('research.html#projects', 'Funded Projects') + li('Research_Lab/index.html', T.rl) + li('fedstream.html', 'FedStream in 3D') +
      li('multichain.html', 'Multi-Chain in 3D') + li('code.html', 'Code') + li('systems.html', 'Real Systems') + '</ul>') +
    (zh ? '' : '<p class="grp">' + T.gTeach + '</p><ul>' +
      li('course-slides.html', 'Course Slides') + li('write-a-paper.html', 'Write a Paper') + li('toolkit.html', 'Free AI Skills for Research &amp; Teaching') +
      li('teaching.html', 'Class Video Library') +
      liExt('https://raja21068.github.io/learn.ai/', 'Learn.AI') +
      liExt('https://raja21068.github.io/claude-chatgpt-academic-research-skills', 'Paper Writing with AI · Academic Research Skills') + li('research-writing-materials.html', 'Research Writing Materials') + li('research-workbench.html', 'Research Workbench') + '</ul>') +
    (zh ? '' : '<p class="grp">Learn AI</p><ul>' + li('fast-ai.html', 'All 29 guides') + li('fast-ai.html#learn-basics', 'Learn AI from scratch') + li('fast-ai.html#learn-work', 'Use AI in everyday work') + li('fast-ai.html#learn-create', 'Create presentations and documents') + li('fast-ai.html#learn-build', 'Build apps and automate tasks') + li('fast-ai.html#learn-advanced', 'Develop advanced AI skills') + li('tools.html', 'Useful websites') + '</ul>') +
    (zh ? '' : '<p class="grp">Resources</p><ul>' + li('resource-library.html', 'Search the resource library') + li('resource-library.html#resources-skills', 'Download free AI skills') + li('resource-library.html#resources-courses', 'Access free courses and books') + li('resource-library.html#resources-tools', 'Find research tools and templates') + li('resource-library.html#resources-automation', 'Explore PersonalOS and Aside Browser') + '</ul>') +
    '<p class="grp">' + T.group1 + '</p><ul>' + li('about.html', T.about) + (zh ? '' : li('about.html#experience', 'Experience &amp; Education')) + (zh ? li('teaching.html', T.teaching) : '') + li('collaborate.html', T.collab) +
    li('talks.html', T.talks) + (zh ? '' : li('books.html', 'Books for life') + li('lecture-books.html', 'Lecture books &amp; lab manuals')) + li('news.html', T.news) + li('contact.html', T.contact) + '</ul>' +
    (zh ? '' : '<p class="grp">' + T.group2 + '</p><ul>' +
      li('publications.html', 'All publications') + li('journal-papers.html', 'Journal articles') + li('conference-papers.html', 'Conference papers') +
      li('other-articles.html', 'Other articles') + li('book-chapter.html', 'Book chapters') + li('preprints.html', 'Preprints') + li('patents.html', 'Patents &amp; designs') + '</ul>') +
    (zh ? '' : '<p class="grp">Health &amp; Wellbeing</p><ul>' + liExt('https://raja21068.github.io/workout/', 'Workout') + liExt('https://raja21068.github.io/yoga/', 'Meditation &amp; Yoga') + liExt('https://raja21068.github.io/music/', 'Relaxing Music') + liExt('https://raja21068.github.io/skin/', 'Skincare') + liExt('https://raja21068.github.io/health/', 'Healthy Lifestyle') + '</ul>') +
    '<p class="grp">' + T.group3 + '</p><ul><li><a href="' + p(sw) + '" lang="' + (zh ? 'en' : 'zh-CN') + '" hreflang="' + (zh ? 'en' : 'zh-CN') + '">' + T.lang + '</a></li></ul>' +
    '<a class="cv" href="' + p(cv) + '" target="_blank" rel="noopener">' + T.cv + '</a>';
  var bd = document.createElement('div'); bd.className = 'bsheet-bd'; bd.setAttribute('aria-hidden', 'true');

  function mount() {
    if (document.querySelector('.bnav')) return;
    document.body.classList.add('has-bnav');
    document.body.appendChild(nav); document.body.appendChild(bd); document.body.appendChild(sheet);
    var btn = document.getElementById('bn-more');
    var opener = null, pushed = false;
    function focusables() { return sheet.querySelectorAll('a[href],button'); }
    function open() {
      if (sheet.classList.contains('open')) return;
      opener = document.activeElement; sheet.classList.add('open'); bd.classList.add('open');
      document.body.classList.add('bsheet-open'); btn.setAttribute('aria-expanded', 'true');
      try { history.pushState({ bsheet: 1 }, ''); pushed = true; } catch (e) { pushed = false; }
      sheet.querySelector('.x').focus();
    }
    function close(fromPop) {
      if (!sheet.classList.contains('open')) return;
      sheet.classList.remove('open'); bd.classList.remove('open');
      document.body.classList.remove('bsheet-open'); btn.setAttribute('aria-expanded', 'false');
      if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) {} } else pushed = false;
      if (opener && opener.focus) opener.focus();
    }
    btn.addEventListener('click', function () { sheet.classList.contains('open') ? close() : open(); });
    bd.addEventListener('click', function () { close(); });
    sheet.querySelector('.x').addEventListener('click', function () { close(); });
    sheet.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (a && a.getAttribute('href').charAt(0) === '#') close(); });
    window.addEventListener('popstate', function () { if (sheet.classList.contains('open')) close(true); });
    document.addEventListener('keydown', function (e) {
      if (!sheet.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    /* leaving the mobile layout while the sheet is open */
    var mq = window.matchMedia('(min-width:821px)');
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function (e) { if (e.matches) close(); });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();

/* Search button (all pages): loads assets/search.js on first use. Press "/" to open. */
(function () {
  'use strict';
  var me = document.currentScript, base = me ? me.src : location.href;
  var root = new URL('../', base).href;
  var zh = /^zh/i.test(document.documentElement.lang || '');
  function ready(fn){ if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }
  var searchLoading=false;
  function open(){
    if (window.SiteSearch) { window.SiteSearch.open(); return; }
    if(searchLoading)return;searchLoading=true;
    var s=document.createElement('script');s.src=root+'assets/search.js';
    s.onload=function(){searchLoading=false;};
    s.onerror=function(){searchLoading=false;s.remove();};
    document.head.appendChild(s);
  }
  ready(function(){
    var wrap=document.querySelector('.site-header .wrap, .site-header .header-row, .cs-header .wrap, nav[aria-label="Research portfolio sections"] > .wrap'); if(!wrap||wrap.querySelector('.nav-search'))return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = root + 'assets/search.css'; document.head.appendChild(l);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nav-search'; b.setAttribute('aria-label', zh ? '搜索网站' : 'Search the site');
    b.innerHTML = '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><span>' + (zh ? '搜索' : 'Search') + '</span><kbd>/</kbd>';
    wrap.appendChild(b);
    b.addEventListener('click', open);
    document.addEventListener('keydown', function(e){
      var t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(); }
    });
  });
})();

/* "Last updated" line in the footer, from assets/updated.json (the date of the last change to this page). */
(function () {
  'use strict';
  var me = document.currentScript, root = new URL('../', me ? me.src : location.href).href;
  var file = decodeURIComponent(location.pathname.replace(/^.*\/(?=[^/]*$)/, '') || 'index.html');
  if (/\/(Research_Lab|student-hub)\//.test(location.pathname)) return;
  var zh = /^zh/i.test(document.documentElement.lang || '');
  function go() {
    var p = document.querySelector('.foot-bottom p'); if (!p) return;
    fetch(root + 'assets/updated.json').then(function (r) { return r.json(); }).then(function (m) {
      var d = m[file]; if (!d) return;
      var t = new Date(d + 'T00:00:00'), s = zh ? d : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      var e = document.createElement('span'); e.className = 'foot-updated';
      e.textContent = (zh ? ' \u00b7 \u6700\u540e\u66f4\u65b0\uff1a' : ' \u00b7 Page last updated ') + s; p.appendChild(e);
    }).catch(function () {});
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

/* V4: Books remains in the menu, grouped under Resources. English only. */
(function(){
  'use strict';
  var script=document.currentScript,root=new URL('../',script?script.src:location.href).href;
  function go(){
    if(/^zh/i.test(document.documentElement.lang||''))return;
    var menu=document.getElementById('mega-books');if(!menu)return;
    var trigger=menu.parentElement.querySelector('.mega-trigger'),grid=menu.querySelector('.mega-grid');
    if(trigger)Array.prototype.forEach.call(trigger.childNodes,function(n){if(n.nodeType===3&&n.nodeValue.indexOf('Books')!==-1)n.nodeValue=n.nodeValue.replace('Books','Resources');});
    if(!grid)return;
    var here=location.pathname.split('/').pop()||'index.html';
    function add(path,label,desc,icon){
      if(Array.from(grid.querySelectorAll('a')).some(function(x){return x.href===root+path;}))return;
      var a=document.createElement('a');a.className='mega-item';a.href=root+path;
      var i=document.createElement('i');i.className='fas fa-'+icon;i.setAttribute('aria-hidden','true');
      var sp=document.createElement('span'),b=document.createElement('b'),small=document.createElement('small');
      b.textContent=label;small.textContent=desc;sp.append(b,small);a.append(i,sp);grid.prepend(a);
    }
    add('free-resources.html','Free downloads','Cheat sheets, templates and reference materials.','folder-open');
    add('which-resource.html','Which resource should I use?','Common questions, each with a short answer and the best page.','question-circle');
    add('resource-library.html','Resource Library','Search courses, books, research tools and writing resources.','layer-group');
    if(['resource-library.html','free-resources.html','which-resource.html'].indexOf(here)!==-1&&trigger){trigger.classList.add('active');trigger.setAttribute('aria-current','page');}
  }
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();
/* V13: first tab is outcome-led on all existing English pages without replacing their HTML. */
(function(){
 'use strict';
 var script=document.currentScript,root=new URL('../',script?script.src:location.href).href;
 function go(){
  if(/^zh/i.test(document.documentElement.lang||''))return;
  var menu=document.getElementById('mega-hub');if(!menu)return;
  var parent=menu.parentElement,trigger=parent.querySelector('.mega-trigger'),grid=menu.querySelector('.mega-grid'),side=menu.querySelector('.mega-side');
  if(!trigger||!grid||!side)return;
  var path=location.pathname, current=/\/student-hub\//.test(path)||/\/(study-abroad|ai-job|auto-apply)\.html$/.test(path);
  if(current){
   parent.parentElement.querySelectorAll('.mega-trigger').forEach(function(t){if(t!==trigger){t.classList.remove('active');t.removeAttribute('aria-current');}});
   trigger.classList.add('active');trigger.setAttribute('aria-current','page');
  }
  if(parent.dataset.studentNav==='v13')return;
  parent.dataset.studentNav='v13';
  Array.prototype.forEach.call(trigger.childNodes,function(n){if(n.nodeType===3&&n.nodeValue.indexOf('Student Hub')!==-1)n.nodeValue=n.nodeValue.replace('Student Hub','For Students');});
  var entries=[
   ['student-hub/index.html','For Students','Start with the problem you need to solve.','graduation-cap'],
   ['student-hub/career.html#scholarships','Find financial support','Find funding, compare costs and apply independently.','globe'],
   ['ai-job.html#job-finder','Get a job or internship','Search for suitable roles and prepare applications.','briefcase'],
   ['student-hub/learn.html','Succeed in university','Understand lectures and prepare for exams.','book-open'],
   ['student-hub/build.html','Gain practical experience','Final-year projects, practical skills and portfolios.','code'],
   ['student-hub/research.html','Complete a thesis','Develop a question, method and credible evidence.','microscope']
  ];
  var previous=Array.from(menu.querySelectorAll('a[href]')), chosen=new Set(entries.map(function(e){return root+e[0];}));
  var legacy=previous.filter(function(a){return !chosen.has(a.href);});
  grid.replaceChildren();side.replaceChildren();
  entries.forEach(function(e){
   var a=document.createElement('a');a.href=root+e[0];a.className='mega-item';
   var i=document.createElement('i');i.className='fas fa-'+e[3];i.setAttribute('aria-hidden','true');
   var span=document.createElement('span'),b=document.createElement('b'),small=document.createElement('small');b.textContent=e[1];small.textContent=e[2];span.append(b,small);a.append(i,span);grid.appendChild(a);
  });
  var label=document.createElement('span');label.className='mega-label';label.textContent='Tools & resources';side.appendChild(label);
  var seen=new Set();
  function link(rel,text){var a=document.createElement('a');a.href=root+rel;a.textContent=text;side.appendChild(a);seen.add(a.href);}
  link('student-hub/career.html#scholarships','Scholarship finder');link('auto-apply.html','AI job search & auto-apply guide');
  legacy.forEach(function(a){if(seen.has(a.href))return;var b=document.createElement('a');b.href=a.href;b.textContent=(a.querySelector('b')||a).textContent.trim();side.appendChild(b);seen.add(a.href);});
 }
 if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();

/* V15: outcome-based Learn AI navigation; preserve the existing links. */
(function(){
 'use strict';
 var script=document.currentScript,root=new URL('../',script?script.src:location.href).href;
 function go(){
  if(/^zh/i.test(document.documentElement.lang||''))return;
  var menu=document.getElementById('mega-teaching');if(!menu)return;
  var grid=menu.querySelector('.mega-grid'),side=menu.querySelector('.mega-side');if(!grid||!side)return;
  menu.addEventListener('click',function(e){if(!e.target.closest('a'))return;var parent=menu.parentElement,t=parent.querySelector('.mega-trigger');parent.classList.remove('open');if(t)t.setAttribute('aria-expanded','false');});
  var entries=[['fast-ai.html','All 29 practical AI guides','Pick a task, watch, practise and verify.','play-circle'],['fast-ai.html#learn-basics','Learn AI from scratch','6 practical guides.','lightbulb'],['fast-ai.html#learn-work','Use AI in everyday work','10 practical guides.','briefcase'],['fast-ai.html#learn-create','Create presentations and documents','8 practical guides.','file-powerpoint'],['fast-ai.html#learn-build','Build apps and automate tasks','3 practical guides.','code'],['fast-ai.html#learn-advanced','Develop advanced AI skills','2 practical guides.','cogs']];
  var old=Array.from(menu.querySelectorAll('a[href]')),chosen=new Set(entries.map(function(e){return root+e[0];})),seen=new Set();
  grid.replaceChildren();side.replaceChildren();
  entries.forEach(function(e){var a=document.createElement('a');a.href=root+e[0];a.className='mega-item';var i=document.createElement('i');i.className='fas fa-'+e[3];i.setAttribute('aria-hidden','true');var sp=document.createElement('span'),b=document.createElement('b'),sm=document.createElement('small');b.textContent=e[1];sm.textContent=e[2];sp.append(b,sm);a.append(i,sp);grid.appendChild(a);});
  var label=document.createElement('span');label.className='mega-label';label.textContent='Courses & specialist resources';side.appendChild(label);
  old.forEach(function(a){if(chosen.has(a.href)||seen.has(a.href))return;var b=document.createElement('a');b.href=a.href;b.textContent=(a.querySelector('b')||a).textContent.trim();if(a.target){b.target=a.target;b.rel=a.rel||'noopener';}side.appendChild(b);seen.add(a.href);});
 }
 if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();

/* V16: research outcome navigation, with original record and project links retained. */
(function(){
 'use strict';
 var script=document.currentScript,root=new URL('../',script?script.src:location.href).href;
 function go(){
  if(/^zh/i.test(document.documentElement.lang||''))return;
  var menu=document.getElementById('mega-research');if(!menu)return;
  var grid=menu.querySelector('.mega-grid'),side=menu.querySelector('.mega-side');if(!grid||!side)return;
  menu.addEventListener('click',function(e){if(!e.target.closest('a'))return;var p=menu.parentElement,t=p.querySelector('.mega-trigger');p.classList.remove('open');if(t)t.setAttribute('aria-expanded','false');});
  var entries=[['research.html','Research journey','Find the right stage and practical tools.','flask'],['research.html#research-discover','Discover a research idea','Find a question worth answering.','lightbulb'],['research.html#research-design','Design and conduct research','Turn your question into a testable method.','flask'],['research.html#research-analyse','Analyse data and create figures','Make the results understandable and defensible.','chart-bar'],['research.html#research-publish','Write and publish a paper','Build a clear manuscript from your evidence.','pen-nib'],['research.html#research-portfolio','Explore real research projects','See the methods put into practice.','microscope']];
  var previous=Array.from(menu.querySelectorAll('a[href]')),chosen=new Set(entries.map(function(e){return root+e[0];})),seen=new Set();
  grid.replaceChildren();side.replaceChildren();
  entries.forEach(function(e){var a=document.createElement('a');a.href=root+e[0];a.className='mega-item';var i=document.createElement('i');i.className='fas fa-'+e[3];i.setAttribute('aria-hidden','true');var sp=document.createElement('span'),b=document.createElement('b'),sm=document.createElement('small');b.textContent=e[1];sm.textContent=e[2];sp.append(b,sm);a.append(i,sp);grid.appendChild(a);});
  var label=document.createElement('span');label.className='mega-label';label.textContent='Research record & projects';side.appendChild(label);
  previous.forEach(function(a){if(chosen.has(a.href)||seen.has(a.href))return;var b=document.createElement('a');b.href=a.href;b.textContent=(a.querySelector('b')||a).textContent.trim();if(a.target){b.target=a.target;b.rel=a.rel||'noopener';}side.appendChild(b);seen.add(a.href);});
 }
 if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();

/* V17: resource goals without losing the existing book and directory links. */
(function(){
 'use strict';
 var script=document.currentScript,root=new URL('../',script?script.src:location.href).href;
 function go(){
  if(/^zh/i.test(document.documentElement.lang||''))return;
  var menu=document.getElementById('mega-books');if(!menu)return;
  var grid=menu.querySelector('.mega-grid'),side=menu.querySelector('.mega-side');if(!grid||!side)return;
  var parent=menu.parentElement,t=parent.querySelector('.mega-trigger');
  if(t)Array.from(t.childNodes).forEach(function(n){if(n.nodeType===3)n.nodeValue=n.nodeValue.replace('Books','Resources');});
  menu.addEventListener('click',function(e){if(!e.target.closest('a'))return;parent.classList.remove('open');if(t)t.setAttribute('aria-expanded','false');});
  var entries=[['resource-library.html','Search the resource library','layer-group','Browse all categories and search by task.'],['resource-library.html#resources-skills','Download free AI skills','download','Reusable skills for research, teaching and studying.'],['resource-library.html#resources-courses','Access free courses and books','book-open','Courses, class slides, lecture manuals and wellbeing books.'],['resource-library.html#resources-tools','Find research tools and templates','folder-open','Templates, research guides, statistics and useful websites.'],['resource-library.html#resources-automation','Explore PersonalOS and Aside Browser','laptop-code','Learn local AI workflows and browser-assisted tasks.']];
  var previous=Array.from(menu.querySelectorAll('a[href]')),chosen=new Set(entries.map(function(e){return root+e[0];})),seen=new Set();
  grid.replaceChildren();side.replaceChildren();
  entries.forEach(function(e){var a=document.createElement('a');a.href=root+e[0];a.className='mega-item';var i=document.createElement('i');i.className='fas fa-'+e[2];i.setAttribute('aria-hidden','true');var sp=document.createElement('span'),b=document.createElement('b'),sm=document.createElement('small');b.textContent=e[1];sm.textContent=e[3];sp.append(b,sm);a.append(i,sp);grid.appendChild(a);});
  var label=document.createElement('span');label.className='mega-label';label.textContent='Direct resources';side.appendChild(label);
  function add(h,text,target){var a=document.createElement('a');a.href=new URL(h,root).href;if(chosen.has(a.href)||seen.has(a.href))return;a.textContent=text;if(target){a.target=target;a.rel='noopener';}side.appendChild(a);seen.add(a.href);}
  [['toolkit.html','AI Skills Toolkit'],['free-resources.html','Free downloads'],['which-resource.html','Which resource should I use?'],['books.html','Books for life'],['lecture-books.html','Lecture books and manuals'],['aside-browser.html','Aside Browser']].forEach(function(e){add(e[0],e[1]);});
  previous.forEach(function(a){add(a.href,(a.querySelector('b')||a).textContent.trim(),a.target);});
 }
 if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();
