/* Small step-by-step simulations: a chat window that plays a task from prompt to result.
   Markup: .sim[data-sim] > .sim-win ... [data-at=n] (shown from step n), [data-to=n] (hidden after step n),
   [data-type] (typed when shown), and .sim-cap > li > button (one per step). */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('[data-sim]'),function(sim){
    var caps=[].slice.call(sim.querySelectorAll('.sim-cap button'));
    var parts=[].slice.call(sim.querySelectorAll('[data-at]'));
    var apps=(sim.getAttribute('data-apps')||'').split('|').filter(Boolean),appI=0;
    var appEl=sim.querySelector('.sim-app');
    var N=caps.length,dur=+(sim.getAttribute('data-dur')||2800),step=0,timer=null,typers=[],inView=false,held=false;
    sim.style.setProperty('--sim-dur',dur+'ms');
    parts.forEach(function(p){if(p.hasAttribute('data-type'))p.setAttribute('data-full',p.textContent.trim())});

    function type(p){
      var full=p.getAttribute('data-full'),i=0;
      if(reduce){p.textContent=full;return}
      p.textContent='';p.classList.add('typing');
      var t=setInterval(function(){i+=2;p.textContent=full.slice(0,i);if(i>=full.length){clearInterval(t);p.classList.remove('typing')}},24);
      typers.push(t);
    }
    function show(n){
      typers.forEach(clearInterval);typers=[];
      step=n;sim.setAttribute('data-step',n);
      parts.forEach(function(p){
        var a=+p.getAttribute('data-at'),b=+(p.getAttribute('data-to')||99),on=n>=a&&n<=b,was=p.classList.contains('on');
        p.classList.toggle('on',on);
        if(p.hasAttribute('data-type')){
          if(on&&!was)type(p);else if(on&&a===n)type(p);else if(on)p.textContent=p.getAttribute('data-full');
        }
      });
      caps.forEach(function(c,i){if(i+1===n)c.setAttribute('aria-current','step');else c.removeAttribute('aria-current')});
      var bar=sim.querySelector('.sim-cap button[aria-current] i');
      if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''}
    }
    function nextApp(){
      if(apps.length<2||!appEl)return;
      appI=(appI+1)%apps.length;appEl.textContent=apps[appI];
      sim.setAttribute('data-app',apps[appI].toLowerCase());
    }
    function tick(){if(step>=N){nextApp();show(1)}else show(step+1)}
    function play(){stop();if(reduce||!inView||held)return;sim.classList.add('playing');timer=setInterval(tick,dur)}
    function stop(){clearInterval(timer);timer=null;sim.classList.remove('playing')}

    if(apps.length&&appEl){appEl.textContent=apps[0];sim.setAttribute('data-app',apps[0].toLowerCase())}
    caps.forEach(function(c,i){c.addEventListener('click',function(){held=true;stop();show(i+1)})});
    var replay=sim.querySelector('.sim-replay');
    if(replay)replay.addEventListener('click',function(){held=false;show(1);play()});
    sim.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&timer){stop();sim.classList.add('paused')}});
    sim.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&sim.classList.contains('paused')){sim.classList.remove('paused');play()}});

    if(reduce){show(N);return}
    show(1);
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(en){
        inView=en[0].isIntersecting;
        if(inView&&!timer&&!held&&!sim.classList.contains('paused'))play();else if(!inView)stop();
      },{threshold:.3}).observe(sim);
    }else{inView=true;play()}
  });

  // tab pickers: [data-tabs] > [role=tablist] > [role=tab][aria-controls], panels [role=tabpanel]
  [].forEach.call(document.querySelectorAll('[data-tabs]'),function(box){
    var tabs=[].slice.call(box.querySelectorAll('[role=tab]'));
    function pick(t,focus){
      tabs.forEach(function(b){var on=b===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;
        var p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.hidden=!on});
      if(focus)t.focus();
    }
    tabs.forEach(function(b,i){
      b.addEventListener('click',function(){pick(b)});
      b.addEventListener('keydown',function(e){var j=i;
        if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i-1+tabs.length)%tabs.length;else return;
        e.preventDefault();pick(tabs[j],true)});
    });
    var h=location.hash.slice(1),start=tabs.filter(function(b){return b.getAttribute('aria-controls')===h})[0];
    pick(start||tabs[0]);
  });

  // copy buttons for sample prompts: <button class="sim-copy" data-copy="#id">
  [].forEach.call(document.querySelectorAll('[data-copy]'),function(b){
    b.addEventListener('click',function(){
      var el=document.querySelector(b.getAttribute('data-copy'));if(!el)return;
      var txt=el.innerText.trim(),label=b.innerHTML;
      function done(){b.innerHTML='<i class="fas fa-check" aria-hidden="true"></i> Copied';setTimeout(function(){b.innerHTML=label},1600)}
      if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(txt).then(done,fallback);else fallback();
      function fallback(){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');done()}catch(e){}s.removeAllRanges()}
    });
  });
})();
