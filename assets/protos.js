(function(){
  var root=document.getElementById('pt'); if(!root) return;
  var tabs=[].slice.call(root.querySelectorAll('.pt-tab'));
  var panels=[].slice.call(root.querySelectorAll('.pt-panel'));
  root.classList.add('pt-js');
  function show(i,focus){
    tabs.forEach(function(t,k){var on=k===i;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;});
    panels.forEach(function(p,k){p.classList.toggle('on',k===i);});
    var rail=tabs[i].parentNode,t=tabs[i];
    if(t.offsetTop<rail.scrollTop) rail.scrollTop=t.offsetTop-6;
    else if(t.offsetTop+t.offsetHeight>rail.scrollTop+rail.clientHeight) rail.scrollTop=t.offsetTop+t.offsetHeight-rail.clientHeight+6;
    if(focus) tabs[i].focus({preventScroll:true});
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){show(i);});
    t.addEventListener('mouseenter',function(){if(window.matchMedia('(hover:hover)').matches)show(i);});
    t.addEventListener('keydown',function(e){
      var k=e.key,n=tabs.length;
      if(k==='ArrowDown'||k==='ArrowRight'){e.preventDefault();show((i+1)%n,true);}
      else if(k==='ArrowUp'||k==='ArrowLeft'){e.preventDefault();show((i+n-1)%n,true);}
    });
  });
  show(0);
})();
