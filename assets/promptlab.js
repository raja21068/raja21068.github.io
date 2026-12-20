/* Prompt simulator lesson: set up a task, see the prompt and an illustrative (not live) answer change. */
(function(){
  var root=document.getElementById('pl');if(!root)return;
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
  var $=function(id){return document.getElementById(id)};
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
  var keys=Object.keys(T),task='lit',on={role:true,ctx:true,smp:false,fmt:true,chk:true},text={},tried={lit:1};
  var plain=function(s){var d=document.createElement('div');d.innerHTML=s;return d.textContent};
  function fill(){
    var t=T[task];
    PARTS.forEach(function(p){text[p.k]=plain(t[p.k])});
    $('pl-parts').querySelectorAll('input[type=text]').forEach(function(i){i.value=text[i.dataset.k]});
  }
  function render(){
    var t=T[task],n=0,out=[plain(t.task)],guess=[];
    PARTS.forEach(function(p){
      if(on[p.k]){n++;if(p.k==='role')out.unshift(text[p.k]);else out.push(text[p.k])}else guess.push(p.guess)});
    $('pl-prompt').value=out.filter(Boolean).join(' ');
    var o=t.out[n<=1?0:n<=3?1:n===4?2:3];
    $('pl-out').innerHTML=/^(poster|fig)\d$/.test(o)?visual(o):'<p>'+o+'</p>';
    $('pl-without').textContent='The task alone. The AI has to guess '+PARTS.map(function(p){return p.guess}).join('; ')+'.';
    $('pl-with').textContent=guess.length?'It still has to guess '+guess.join('; ')+'.':'Nothing important is left to guess. Now check the answer before you use it.';
    var i=keys.indexOf(task),done=Object.keys(tried).length;
    $('pl-tried').textContent='Task '+(i+1)+' of '+keys.length+' \u00b7 '+done+' tried';
    $('pl-fill').style.width=(100*done/keys.length)+'%';
    $('pl-status').textContent='';
  }
  function choose(k){task=k;tried[k]=1;$('pl-task').value=k;fill();render()}
  $('pl-task').innerHTML=keys.map(function(k){return '<option value="'+k+'">'+T[k].name+'</option>'}).join('');
  $('pl-parts').innerHTML=PARTS.map(function(p){return '<div class="pl-part"><label class="pl-sw"><span>'+p.label+'</span><input type="checkbox" role="switch" data-k="'+p.k+'"'+(on[p.k]?' checked':'')+'></label><input type="text" data-k="'+p.k+'" aria-label="'+p.label+' text"></div>'}).join('');
  $('pl-parts').addEventListener('input',function(e){
    var k=e.target.dataset.k;if(!k)return;
    if(e.target.type==='checkbox')on[k]=e.target.checked;else text[k]=e.target.value;
    render()});
  $('pl-task').addEventListener('change',function(){choose(this.value)});
  $('pl-next').addEventListener('click',function(){choose(keys[(keys.indexOf(task)+1)%keys.length])});
  $('pl-copy').addEventListener('click',function(){
    var box=$('pl-prompt'),say=$('pl-status');
    function manual(){box.select();say.textContent='Selected. Press Ctrl+C to copy.'}
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(box.value).then(function(){say.textContent='Copied.'},manual);
    else manual();
  });
  root.hidden=false;
  choose('lit');
})();
