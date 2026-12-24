/* Progressive enhancement: open the existing, single site-wide search from task-first entry.
   Normal links and all original controls work without this file. */
(function(){
 'use strict';
 document.querySelectorAll('[data-v8-open-search]').forEach(function(button){
  button.addEventListener('click',function(){
   var trigger=document.querySelector('.nav-search');
   if(trigger){trigger.click();return;}
   if(window.SiteSearch){window.SiteSearch.open();return;}
   var link=document.createElement('a');link.href='resource-library.html';link.click();
  });
 });
})();

/* V8 deep-link support: activate existing tab/route controls rather than expose
   hidden states or skip a quiz answer. Retains the exact requested hash. */
(function(){
 'use strict';
 function openTarget(){
  var hash=location.hash; if(!hash||hash.indexOf('#/')===0)return;
  var id;try{id=decodeURIComponent(hash.slice(1));}catch(e){return;}
  var target=document.getElementById(id);if(!target)return;
  var changed=false;
  var panel=target.closest('.wa-panel');
  if(panel){
   var tab=[].find.call(document.querySelectorAll('.wa-tabs [role=tab]'),function(b){return b.getAttribute('aria-controls')===panel.id;});
   if(tab&&tab.getAttribute('aria-selected')!=='true'){tab.click();changed=true;}
   var card=target.closest('.wa-card');
   if(card&&card.hidden){
    var step=[].find.call(panel.querySelectorAll('.wa-st'),function(b){return b.dataset.i===card.dataset.i;});
    if(step){step.click();changed=true;}
   }
  }
  var solution=target.closest('.sv-panel');
  if(solution&&solution.hidden){
   var pick=[].find.call(document.querySelectorAll('.sv-pick'),function(b){return b.dataset.p===solution.dataset.p;});
   if(pick){pick.click();changed=true;}
  }
  var figure=target.closest('[data-tabs] [role=tabpanel]');
  if(figure&&figure.hidden){
   var button=[].find.call(figure.closest('[data-tabs]').querySelectorAll('[role=tab]'),function(b){return b.getAttribute('aria-controls')===figure.id;});
   if(button){button.click();changed=true;}
  }
  // Ordinary collapsed details may hide a resource; never reveal an exercise's answer.
  if(!target.closest('.sh-lab, .mz-result, .ba-end, dialog')){
   for(var d=target.closest('details');d;d=d.parentElement.closest('details')){
    if(!d.open&&!target.matches('summary')){d.open=true;changed=true;}
   }
  }
  if(changed){
   if(location.hash!==hash)history.replaceState(null,'',hash);
   requestAnimationFrame(function(){target.scrollIntoView({block:'start'});});
  }
 }
 window.addEventListener('hashchange',openTarget);
 openTarget();
})();
