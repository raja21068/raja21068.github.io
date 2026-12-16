(function(){var s=document.getElementById('journeys');if(!s)return;s.classList.add('js');
var tabs=[].slice.call(s.querySelectorAll('.jr-tab')),panels=[].slice.call(s.querySelectorAll('.jr-panel'));
function show(i,focus){tabs.forEach(function(t,k){var on=k===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;panels[k].hidden=!on});if(focus)tabs[i].focus()}
tabs.forEach(function(t,i){t.addEventListener('click',function(){show(i)});
t.addEventListener('keydown',function(e){var n=tabs.length,k=null;if(e.key==='ArrowRight'||e.key==='ArrowDown')k=(i+1)%n;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')k=(i+n-1)%n;else if(e.key==='Home')k=0;else if(e.key==='End')k=n-1;if(k!==null){e.preventDefault();show(k,true)}})});
show(0)})();
