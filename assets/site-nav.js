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
  /* The one list of menu links for English pages: desktop menus and the phone "More" menu both use it.
     Each menu: [id of the desktop panel, name, links]; each link: [address, name, short help, icon]. */
  var MENU = [
    ['mega-hub', 'Scholarships &amp; Jobs', [
      ['student-hub/index.html', 'Choose your goal', 'Start with the problem you need to solve.', 'compass'],
      ['student-hub/career.html#scholarships', 'Scholarship finder', 'Find funding you can apply for yourself.', 'graduation-cap'],
      ['student-hub/career.html#grants', 'Funding and grants', 'Research, travel and project funding.', 'hand-holding-usd'],
      ['student-hub/w/professor-email-coach.html', 'Email a professor', 'Write a short, honest first email.', 'envelope'],
      ['study-abroad.html', 'Study abroad', 'The steps from choice to application.', 'globe'],
      ['ai-job.html#job-finder', 'Job and internship finder', 'Search for roles and prepare your application.', 'briefcase'],
      ['auto-apply.html', 'Auto-apply guide', 'Use an AI browser, with your review.', 'paper-plane'],
      ['student-hub/workspace.html', 'My Workspace', 'Your saved notes and progress.', 'folder-open']]],
    ['mega-teaching', 'Learn AI', [
      ['fast-ai.html', 'All 29 guides', 'Pick a task, watch, practise and check.', 'play-circle'],
      ['fast-ai.html#learn-basics', 'Learn AI from scratch', 'Better prompts and checked answers.', 'lightbulb'],
      ['fast-ai.html#learn-work', 'Use AI in everyday work', 'Study, email, research and planning.', 'briefcase'],
      ['fast-ai.html#learn-create', 'Create slides and documents', 'Slides, documents, figures and video.', 'file-powerpoint'],
      ['fast-ai.html#learn-build', 'Build apps and automate', 'Websites, apps and repeated tasks.', 'code'],
      ['fast-ai.html#learn-advanced', 'Advanced AI skills', 'Agents, connectors and reusable skills.', 'cogs'],
      ['https://raja21068.github.io/learn.ai/', 'Learn.AI course', 'Lessons with labs in your browser.', 'laptop-code'],
      ['find-path.html', 'Find My Path', 'Three taps to your own plan.', 'route']]],
    ['mega-research', 'Research', [
      ['research.html', 'Your research journey', 'All five stages on one page.', 'flask'],
      ['research.html#research-discover', 'Find a topic or gap', 'A question worth answering.', 'search'],
      ['research.html#research-design', 'Design a study', 'Method, data and experiments.', 'drafting-compass'],
      ['stats-clinic.html', 'Statistics Clinic', 'Which statistical test should I use?', 'chart-bar'],
      ['write-a-paper.html', 'Write a paper', 'From outline to submission, with AI.', 'pen-nib'],
      ['student-hub/check.html', 'Check your evidence', 'Test claims, results and citations.', 'check-circle'],
      ['research-workbench.html', 'Research Workbench', 'Plan your project step by step.', 'clipboard-list'],
      ['research.html#research-portfolio', 'Real research projects', 'Lab, prototypes and case studies.', 'project-diagram']]],
    ['mega-books', 'Resources', [
      ['resource-library.html', 'Search everything', 'One library for every free resource.', 'search'],
      ['toolkit.html', 'Claude and ChatGPT skills', '31 free skills for research, teaching and study.', 'download'],
      ['research-writing-materials.html', 'Templates and guides', 'Paper formats, examples and checklists.', 'file-alt'],
      ['resource-library.html#resources-courses', 'Courses and books', 'Lectures, slides, manuals and books.', 'book-open'],
      ['resource-library.html#websites', 'Useful websites', 'Trusted places for papers, data and code.', 'link']]],
    ['mega-about', 'About', [
      ['about.html', 'Profile', 'Background, experience and CV.', 'user'],
      ['publications.html', 'Publications', 'Papers, chapters, preprints and patents.', 'file-alt'],
      ['talks.html', 'Talks and awards', 'Keynotes, invited talks and honours.', 'microphone'],
      ['news.html', 'News', 'Latest papers and updates.', 'newspaper'],
      ['teaching.html', 'Teaching', 'Recorded classes and course work.', 'chalkboard-teacher'],
      ['code.html', 'Code', 'Open code and project repositories.', 'code'],
      ['collaborate.html', 'Collaborate', 'Work together on research.', 'handshake'],
      ['contact.html', 'Contact', 'Email and profiles.', 'envelope']]]
  ];
  function url(h) { return /^https:/.test(h) ? h : root + h; }
  /* which menu the current page belongs to */
  var MENU_OF = (function () {
    if (zh) return '';
    if (inHub) return /\/(research|write|check)\.html$/.test(location.pathname) ? 'mega-research' : /\/(learn|build|challenges|log)\.html$/.test(location.pathname) ? 'mega-teaching' : /\/(resources|examples)\.html$/.test(location.pathname) ? 'mega-books' : 'mega-hub';
    if (inLab || /^(research|research-brief|research-workbench|agentic-lab|write-a-paper|stats-clinic|fedstream|multichain|systems|find-the-way)\.html$/.test(base)) return 'mega-research';
    if (/^(study-abroad|ai-job|auto-apply)\.html$/.test(base)) return 'mega-hub';
    if (/^(fast-ai|ai-.+|use-ai-well|which-ai|prompt-.+|find-path|learning-paths|be-the-ai|reference-minefield|prompt-lock|ask-me-first|pack-the-memory|right-helper|honest-friend|helper-factory|teach-the-snake|how-sure-are-you|fix-the-source|guard-the-assistant|fair-sorter|ai-games|picture-prompt|the-missing-model|bug-detective|find-the-right-page|key-leak|robot-rules|team-challenge|brand-studio|solve)\.html$/.test(base)) return 'mega-teaching';
    if (/^(resource-library|free-resources|which-resource|tools|toolkit|research-writing-materials|books|lecture-books|course-slides|aside-browser)\.html$/.test(base)) return 'mega-books';
    if (/^(about|contact|collaborate|talks|news|teaching|code|publications|journal-papers|conference-papers|other-articles|book-chapter|preprints|patents|facts)\.html$/.test(base)) return 'mega-about';
    return '';
  })();

  if (!zh && tab !== 'home') tab = { 'mega-hub': 'hub', 'mega-teaching': 'learn', 'mega-research': 'research' }[MENU_OF] || 'more';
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
    item('hub', p('student-hub/index.html'), 'Scholarships') + item('learn', p('fast-ai.html'), 'Learn AI') + item('research', p('research.html'), 'Research')) +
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
    (zh ? '<p class="grp">' + T.group1 + '</p><ul>' + li('about.html', T.about) + li('teaching.html', T.teaching) + li('collaborate.html', T.collab) + li('talks.html', T.talks) + li('news.html', T.news) + li('contact.html', T.contact) + '</ul>' :
      MENU.map(function (m) {
        return '<p class="grp">' + m[1] + '</p><ul>' + m[2].map(function (e) { return /^https:/.test(e[0]) ? liExt(e[0], e[1]) : li(e[0], e[1]); }).join('') + '</ul>';
      }).join('')) +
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
  /* desktop menus: the HTML in each page is the fallback without JavaScript; its links are replaced from MENU */
  function menus() {
    MENU.forEach(function (m) {
      var menu = document.getElementById(m[0]); if (!menu) return;
      var par = menu.parentElement, t = par.querySelector('.mega-trigger'), grid = menu.querySelector('.mega-grid'), side = menu.querySelector('.mega-side');
      if (!t || !grid) return;
      t.firstChild.nodeValue = m[1].replace('&amp;', '&') + ' ';
      grid.innerHTML = m[2].map(function (e) {
        return '<a class="mega-item" href="' + url(e[0]) + '"' + (/^https:/.test(e[0]) ? ' target="_blank" rel="noopener"' : '') + '><i class="fas fa-' + e[3] + '" aria-hidden="true"></i><span><b>' + e[1] + '</b><small>' + e[2] + '</small></span></a>';
      }).join('');
      if (side) side.remove();
      menu.classList.add('mega-one');
      var on = MENU_OF === m[0]; t.classList.toggle('active', on);
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
      menu.addEventListener('click', function (e) { if (e.target.closest('a')) { par.classList.remove('open'); t.setAttribute('aria-expanded', 'false'); } });
    });
  }
  /* the same menus for pages with the small header (assets/header.css): plain links become dropdowns */
  function smallHeader() {
    var nav2 = document.querySelector('.gh-nav'); if (!nav2) return;
    var all = [], hover = matchMedia('(hover:hover)').matches, timer;
    function set(w, o) { w.classList.toggle('open', o); w.firstChild.setAttribute('aria-expanded', String(o)); }
    function only(w) { all.forEach(function (x) { if (x !== w) set(x, false); }); }
    MENU.forEach(function (m) {
      var a = nav2.querySelector('a[data-menu="' + m[0] + '"]'); if (!a) return;
      var w = document.createElement('div'); w.className = 'gh-m';
      w.innerHTML = '<button type="button" class="gh-t' + (MENU_OF === m[0] ? ' on" aria-current="page' : '') + '" aria-expanded="false" aria-controls="gh-' + m[0] + '">' + m[1] + ' <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 4 6 8.5 10.5 4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><div class="gh-p" id="gh-' + m[0] + '">' + m[2].map(function (e) {
        return '<a href="' + url(e[0]) + '"' + (/^https:/.test(e[0]) ? ' target="_blank" rel="noopener"' : '') + '><i class="fas fa-' + e[3] + '" aria-hidden="true"></i><span><b>' + e[1] + '</b><small>' + e[2] + '</small></span></a>';
      }).join('') + '</div>';
      a.replaceWith(w); all.push(w);
      /* a mouse click keeps a menu that hovering has already opened */
      w.firstChild.addEventListener('click', function (e) { var o = (hover && e.detail > 0) || !w.classList.contains('open'); only(w); set(w, o); });
      if (hover) {
        w.addEventListener('mouseenter', function () { clearTimeout(timer); only(w); set(w, true); });
        w.addEventListener('mouseleave', function () { timer = setTimeout(function () { set(w, false); }, 180); });
      }
      w.lastChild.addEventListener('click', function (e) { if (e.target.closest('a')) set(w, false); });
    });
    document.addEventListener('click', function (e) { all.forEach(function (w) { if (!w.contains(e.target)) set(w, false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') all.forEach(function (w) { if (w.classList.contains('open')) { set(w, false); w.firstChild.focus(); } }); });
  }
  function start() { mount(); if (!zh) { menus(); smallHeader(); } }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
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
    var wrap=document.querySelector('.gh-in, .site-header .wrap, .site-header .header-row, .cs-header .wrap, nav[aria-label="Research portfolio sections"] > .wrap'); if(!wrap||wrap.querySelector('.nav-search'))return;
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
