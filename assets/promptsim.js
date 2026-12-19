/* Prompt simulator: switch prompt parts on and off and watch the simulated answer change. */
(function(){
  var root=document.getElementById('ps');if(!root)return;
  var PARTS=[
    {k:'role',label:'Role',guess:'who you are and your level'},
    {k:'ctx',label:'Context',guess:'why you need it and who will read it'},
    {k:'smp',label:'Sample / files',guess:'your sources and your style'},
    {k:'fmt',label:'Format',guess:'length, size and shape of the result'},
    {k:'chk',label:'Limits &amp; checks',guess:'what to do when it does not know'}
  ];
  var T={
    lit:{name:'Literature paragraph',icon:'fas fa-book-open',
      task:'Compare how these 3 papers protect patient privacy, in one paragraph.',
      role:'You are helping a PhD student in medical AI.',ctx:'It is for chapter 2 of my thesis; examiners will read it.',
      smp:'I attached the 3 papers and one page of my writing as a style sample.',files:['paper1.pdf','paper2.pdf','paper3.pdf','my-style.docx'],
      fmt:'150 to 200 words, cite as (Author, Year).',chk:'Use only the attached papers, and list anything you could not find in them.',
      out:['Federated learning is a rapidly growing field that has attracted significant attention from researchers (Smith et al., 2021; Wang, 2020). Privacy is a key concern&hellip;',
        'Studies on privacy use different methods. Some add noise to the data, others use encryption, which can be effective in many settings&hellip;',
        'Paper 1 adds noise to each model update, Paper 2 encrypts the aggregation step, and Paper 3 keeps data on each device. Together they suggest&hellip;',
        'Lee (2023) adds noise to each update, trading some accuracy for privacy; Chen (2024) encrypts aggregation at a 3&times; compute cost; Park (2024) keeps data on device. <b>Not found in the papers:</b> a privacy budget for Park (2024).']},
    poster:{name:'Seminar poster',icon:'far fa-image',
      task:'Make a poster for my seminar on AI in hospitals.',
      role:'You are a graphic designer for a university lab.',ctx:'It goes on department notice boards; readers are students and doctors walking past.',
      smp:'Match the style of the poster I like, and use our logo.',files:['poster-I-like.png','lab-logo.png'],
      fmt:'4:5. Title exactly "AI in Hospitals". Line 2 exactly "Fri 3 pm, Room 204". Give 3 versions.',chk:'Spell every word exactly as written. No extra text, no invented logos.',
      out:['poster0','poster1','poster2','poster3']},
    video:{name:'Short video',icon:'fas fa-video',
      task:'Make a short video about my research.',
      role:'You are a science video producer.',ctx:'It is for Instagram Reels; viewers are non-experts scrolling fast.',
      smp:'Attached: my abstract, our logo and a reel whose style I like.',files:['abstract.pdf','logo.png','reel-I-like.mp4'],
      fmt:'30 seconds, 9:16, 5 shots, on-screen text under 8 words per shot, captions on.',chk:'No claims beyond the abstract. Put text on in the editor, not inside AI footage.',
      out:['Here is an idea: an inspiring montage of scientists in labs, glowing data and uplifting music, ending with &ldquo;The future is now.&rdquo;',
        'Shot 1: a hospital. Shot 2: a computer. Shot 3: doctors smiling. Voice-over explains federated learning in general terms&hellip;',
        'Shot 1 (0&ndash;3 s): &ldquo;Your scan never leaves the hospital.&rdquo; Shot 2: three hospitals, one shared model&hellip; (length and format still guessed)',
        '<table class="sim-table"><tr><th>s</th><th>On screen</th><th>Shot</th></tr><tr><td>0&ndash;3</td><td>Your scan stays put</td><td>Close-up, CT screen, logo corner</td></tr><tr><td>3&ndash;9</td><td>3 hospitals, 1 model</td><td>Animated map, brand red</td></tr><tr><td>9&ndash;15</td><td>12% more accurate</td><td>Bar grows, number from abstract</td></tr></table>']},
    figure:{name:'Paper figure',icon:'fas fa-chart-bar',
      task:'Make a figure of my results.',
      role:'You are a data-visualisation expert for IEEE journals.',ctx:'It is Figure 3 of my paper: 3 methods compared on 4 datasets.',
      smp:'Attached: results.csv and a figure from a paper whose style I like.',files:['results.csv','figure-I-like.png'],
      fmt:'Python code for a grouped bar chart, 89 mm wide, Arial 7 pt, colour-blind palette, vector PDF.',chk:'Use only numbers from the file, and print them so I can check.',
      out:['fig0','fig1','fig2','fig3']},
    quiz:{name:'Class quiz',icon:'fas fa-clipboard-check',
      task:'Make a quiz on cell division.',
      role:'You are helping a secondary-school biology teacher.',ctx:'Class of 15-year-olds; they mix up mitosis and meiosis.',
      smp:'Attached: the chapter we used and my last quiz, so you match its style and difficulty.',files:['chapter-6.pdf','last-quiz.docx'],
      fmt:'8 multiple-choice questions, 4 options each, answers with a one-line reason at the end.',chk:'Every question must be answerable from the attached chapter.',
      out:['1. What is cell division? 2. Name the phases of mitosis. 3. Why is cell division important? 4. Explain cytokinesis in detail&hellip;',
        '1. Which process makes two identical cells? a) mitosis b) meiosis c) osmosis d) diffusion &hellip; (no answers, unknown difficulty)',
        '1. A skin cell divides. How many chromosomes does each new cell have? a) 23 b) 46 c) 92 d) 12 &hellip; (format right, may go beyond your chapter)',
        '1. A skin cell divides. How many chromosomes does each new cell have? a) 23 b) <b>46</b> c) 92 d) 12 &hellip; <b>Answers:</b> 1 b, mitosis keeps the number (chapter 6, p. 84).']},
    email:{name:'Email to supervisor',icon:'far fa-envelope',
      task:'Write an email asking my supervisor for an extension.',
      role:'You are helping a master&rsquo;s student.',ctx:'The lab instrument broke, so data collection is 2 weeks late. The deadline is 15 March.',
      smp:'Attached: an earlier email to her, so you match my tone.',files:['my-last-email.txt'],
      fmt:'Under 120 words. Propose a new date and a short plan.',chk:'Do not invent reasons; use only the facts I gave.',
      out:['Dear Professor, I hope this email finds you well. Due to unforeseen circumstances and personal challenges, I kindly request an extension&hellip;',
        'Dear Professor Li, the lab instrument broke and my data collection is delayed. Could I have more time? I am very sorry for any inconvenience&hellip;',
        'Dear Professor Li, the spectrometer was out of service, so my data collection is two weeks behind. Could I submit on 29 March instead of 15 March? &hellip; (tone guessed)',
        'Hi Professor Li, quick update: the spectrometer was down for two weeks, so my data is late. Could I submit on <b>29 March</b>? Plan: finish collection by the 20th, draft results by the 26th. Thanks, Wei']}
  };
  var task='lit',on={role:false,ctx:false,smp:false,fmt:false,chk:false},auto=null;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s){return root.querySelector(s)};

  function visual(code){
    var P='<div class="sim-posters">',F='';
    if(code==='poster0')return '<div class="sim-posters ps-one"><div class="sim-poster ps-stock">AI IN HOPSITLAS<small>JOIN US FOR THE FUTRE</small></div></div>';
    if(code==='poster1')return '<div class="sim-posters ps-one"><div class="sim-poster c">AI in Hospital<small>Seminar &middot; date TBC</small></div></div>';
    if(code==='poster2')return '<div class="sim-posters ps-one"><div class="sim-poster a">AI in Hospitals<small>Fri 3 pm &middot; Room 204</small></div></div>';
    if(code==='poster3')return P+'<div class="sim-poster a">AI in Hospitals<small>Fri 3 pm &middot; Room 204</small></div><div class="sim-poster b pick">AI in Hospitals<small>Fri 3 pm &middot; Room 204</small></div><div class="sim-poster c">AI in Hospitals<small>Fri 3 pm &middot; Room 204</small></div></div>';
    if(code==='fig0')return '<div class="ps-fakefig"><span></span><span></span><span></span><b>Data Analysis Rezults</b></div><p class="ps-note">An AI picture of &ldquo;a chart&rdquo;. The bars are not your numbers.</p>';
    var bars=code==='fig3'?[62,78,91,58,74,88]:[50,70,90,40,60,80];
    F='<div class="sim-chart ps-chart">'+bars.map(function(h){return '<span style="height:'+h+'%"></span>'}).join('')+'</div>';
    if(code==='fig1')return F+'<p class="ps-note">A real chart, but default style, wrong size, and made-up example numbers.</p>';
    if(code==='fig2')return F+'<p class="ps-note">Your numbers and journal size. The style does not match your sample yet.</p>';
    return '<div class="sim-code" style="margin-bottom:8px">df = pd.read_csv(<span class="s">"results.csv"</span>); print(df)  <span class="s"># check these</span></div>'+F;
  }
  function render(){
    var t=T[task],n=0,html='<mark class="p-task">'+t.task+'</mark>',guess=[];
    PARTS.forEach(function(p){if(on[p.k]){n++;html+=' <mark class="p-'+p.k+'">'+t[p.k]+'</mark>'}else guess.push(p.guess)});
    if(on.role)html='<mark class="p-role">'+t.role+'</mark> '+html.replace(' <mark class="p-role">'+t.role+'</mark>','');
    $('#ps-prompt').innerHTML=html;
    $('#ps-files').innerHTML=on.smp?t.files.map(function(f){return '<span class="sim-file on"><i class="far fa-file" aria-hidden="true"></i> '+f+'</span>'}).join(''):'';
    var tier=n<=1?0:n<=3?1:n===4?2:3,score=[22,38,54,70,86,98][n];
    var o=t.out[tier];
    $('#ps-out').innerHTML=/^(poster|fig)\d$/.test(o)?visual(o):'<p>'+o+'</p>';
    var bar=$('#ps-meter i');bar.style.width=score+'%';bar.className='t'+tier;
    $('#ps-score').textContent=score;
    $('#ps-verdict').textContent=['Generic. The AI is guessing.','Better, still guessing.','Good. One thing missing.','Strong. Little left to guess.'][n===5?3:tier];
    $('#ps-guess').innerHTML=guess.length?'<b>The AI has to guess:</b> '+guess.join('; ')+'.':'<b>Nothing left to guess.</b> Now check the answer before you use it.';
    root.setAttribute('data-n',n);
    [].forEach.call(root.querySelectorAll('.ps-part'),function(b){b.setAttribute('aria-pressed',!!on[b.getAttribute('data-k')])});
    [].forEach.call(root.querySelectorAll('.ps-task'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-t')===task)});
    [].forEach.call(root.querySelectorAll('.ps-part small'),function(s){var k=s.parentNode.getAttribute('data-k');s.innerHTML=t[k]});
  }
  function stopAuto(){clearInterval(auto);auto=null;$('#ps-play').classList.remove('on')}
  root.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||!root.contains(b))return;
    if(b.classList.contains('ps-task')){stopAuto();task=b.getAttribute('data-t');render()}
    else if(b.classList.contains('ps-part')){stopAuto();var k=b.getAttribute('data-k');on[k]=!on[k];render()}
    else if(b.id==='ps-play'){
      if(auto){stopAuto();return}
      PARTS.forEach(function(p){on[p.k]=false});render();b.classList.add('on');var i=0;
      auto=setInterval(function(){if(i>=PARTS.length){stopAuto();return}on[PARTS[i++].k]=true;render()},reduce?60:1300);
    }
    else if(b.id==='ps-copy'){
      var txt=$('#ps-prompt').innerText.trim(),lab=b.innerHTML;
      function ok(){b.innerHTML='<i class="fas fa-check" aria-hidden="true"></i> Copied';setTimeout(function(){b.innerHTML=lab},1500)}
      if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(txt).then(ok);else{var r=document.createRange();r.selectNodeContents($('#ps-prompt'));var s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');ok()}catch(x){}s.removeAllRanges()}
    }
  });
  // build buttons
  $('#ps-tasks').innerHTML=Object.keys(T).map(function(k){return '<button type="button" class="ps-task" data-t="'+k+'" aria-pressed="false"><i class="'+T[k].icon+'" aria-hidden="true"></i> '+T[k].name+'</button>'}).join('');
  $('#ps-parts').innerHTML=PARTS.map(function(p){return '<button type="button" class="ps-part p-'+p.k+'" data-k="'+p.k+'" aria-pressed="false"><span class="sw" aria-hidden="true"></span><b>'+p.label+'</b><small></small></button>'}).join('');
  render();
  // play once when first seen
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){io.disconnect();setTimeout(function(){if(!auto&&root.getAttribute('data-n')==='0')$('#ps-play').click()},600)}},{threshold:.4});
    io.observe(root);
  }
})();
