(function(){var s=document.getElementById('vmap');if(!s)return;
var nodes=[].slice.call(s.querySelectorAll('.vm-node')),panels=[].slice.call(s.querySelectorAll('.vm-panel'));
function show(i,f){nodes.forEach(function(n,k){var on=k===i;n.setAttribute('aria-selected',on);n.tabIndex=on?0:-1;panels[k].hidden=!on});
var lines=s.querySelectorAll('.vm-line');for(var k=0;k<lines.length;k++)lines[k].classList.toggle('on',k===i);if(f)nodes[i].focus()}
nodes.forEach(function(n,i){n.addEventListener('click',function(){show(i)});
n.addEventListener('keydown',function(e){var c=nodes.length,k=null;if(e.key==='ArrowRight'||e.key==='ArrowDown')k=(i+1)%c;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')k=(i+c-1)%c;else if(e.key==='Home')k=0;else if(e.key==='End')k=c-1;if(k!==null){e.preventDefault();show(k,true)}})});
show(0)})();
