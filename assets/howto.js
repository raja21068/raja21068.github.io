(function(){
  var sec=document.getElementById('how-it-works');
  if(!sec)return;
  var DUR=5200;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs=[].slice.call(sec.querySelectorAll('[role=tab]'));
  var steps=[].slice.call(sec.querySelectorAll('.hw-steps button'));
  var typeEl=sec.querySelector('.hw-type'),full=typeEl.getAttribute('data-text');
  var step=1,timer=null,typer=null,inView=false,held=false;
  sec.style.setProperty('--hw-dur',DUR+'ms');

  function type(){
    clearInterval(typer);
    if(reduce){typeEl.textContent=full;return}
    var i=0;typeEl.textContent='';
    typer=setInterval(function(){i+=2;typeEl.textContent=full.slice(0,i);if(i>=full.length)clearInterval(typer)},28);
  }
  function setStep(n){
    step=n;sec.setAttribute('data-step',n);
    steps.forEach(function(b){if(+b.getAttribute('data-s')===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    if(n>=2)type();else{clearInterval(typer);typeEl.textContent=''}
    if(n===3){clearInterval(typer);typeEl.textContent=full}
    // restart the progress bar animation
    var bar=sec.querySelector('.hw-steps button[aria-current=step] .bar i');
    if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''}
  }
  function setTab(t,focus){
    sec.setAttribute('data-tab',t);
    tabs.forEach(function(b){var on=b.getAttribute('data-t')===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});
    lock();setStep(1);restart();
  }
  // keep the window at its tallest (step 3) height, so the page does not jump while the demo plays
  function lock(){
    var keep=sec.getAttribute('data-step'),txt=typeEl.textContent;
    typeEl.textContent=full;
    [].forEach.call(sec.querySelectorAll('.hw-chat,.hw-term'),function(w){w.style.minHeight=''});
    sec.setAttribute('data-step','3');
    [].forEach.call(sec.querySelectorAll('.hw-chat,.hw-term'),function(w){
      var t=sec.getAttribute('data-tab');
      if((t==='cc')===w.classList.contains('hw-term'))w.style.minHeight=Math.ceil(w.getBoundingClientRect().height)+'px';
    });
    sec.setAttribute('data-step',keep);typeEl.textContent=txt;
  }
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(lock,150)});
  function tick(){setStep(step%3+1)}
  function play(){
    stop();
    if(reduce||!inView||held)return;
    sec.classList.add('playing');sec.classList.remove('paused');
    timer=setInterval(tick,DUR);
  }
  function stop(){clearInterval(timer);timer=null}
  function restart(){if(timer)play()}

  tabs.forEach(function(b,i){
    b.addEventListener('click',function(){setTab(b.getAttribute('data-t'));play()});
    b.addEventListener('keydown',function(e){
      var k=e.key,j=i;
      if(k==='ArrowRight')j=(i+1)%tabs.length;else if(k==='ArrowLeft')j=(i-1+tabs.length)%tabs.length;else if(k==='Home')j=0;else if(k==='End')j=tabs.length-1;else return;
      e.preventDefault();setTab(tabs[j].getAttribute('data-t'),true);play();
    });
  });
  // choosing a step yourself stops autoplay, so the step stays on screen
  steps.forEach(function(b){b.addEventListener('click',function(){held=true;stop();sec.classList.remove('playing');setStep(+b.getAttribute('data-s'))})});
  sec.addEventListener('pointerenter',function(){if(timer){stop();sec.classList.add('paused')}});
  sec.addEventListener('pointerleave',function(){if(!held&&inView&&sec.classList.contains('paused')){setStep(step);play()}});

  lock();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(lock);
  if(reduce){setStep(3);return}
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){
      inView=en[0].isIntersecting;
      if(inView&&!timer&&!held&&!sec.classList.contains('paused')){setStep(1);play()}
      else if(!inView)stop();
    },{threshold:.35}).observe(sec);
  }else{inView=true;play()}
})();
