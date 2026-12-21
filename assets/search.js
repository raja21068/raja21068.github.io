/* Site search: loads assets/search-index.json once, matches in the browser, nothing is sent anywhere. */
(function(){
if(window.SiteSearch)return;
var me=document.currentScript,root=new URL('../',me?me.src:location.href).href,idx=null,box,inp,list,cur=-1,items=[];
var POP=[['find-path.html','Find my path','Three taps give you a 3-step plan'],['fast-ai.html','AI-by-watching guides','29 guides with live simulations'],['free-resources.html','Free resources','Cheat sheets, templates, books, tools'],['stats-clinic.html','Statistics clinic','Which test? Code in Python, R and SPSS'],['solve.html','Discover & Solve','Pick a problem, get the route']];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function load(cb){if(idx)return cb();fetch(root+'assets/search-index.json').then(function(r){return r.json()}).then(function(j){idx=j;cb()}).catch(function(){list.innerHTML='<li class="ss-none">Search could not load. Try the menu instead.</li>'})}
function score(p,q){var t=p.t.toLowerCase(),h=p.h.toLowerCase(),d=p.d.toLowerCase(),x=p.x.toLowerCase(),s=0;
  for(var i=0;i<q.length;i++){var w=q[i],c=0;
    if(t.indexOf(w)>-1)c+=(t.indexOf(w)===0||t.indexOf(' '+w)>-1?8:5);
    if(h.indexOf(w)>-1)c+=3;if(d.indexOf(w)>-1)c+=2;if(x.indexOf(w)>-1)c+=1;
    if(!c)return 0;s+=c}
  if(p.u==='index.html')s-=2;return s}
function draw(q){
  var out=[],words=q.toLowerCase().split(/[^a-z0-9\u4e00-\u9fff+#.]+/).filter(Boolean);
  if(!words.length){items=POP.map(function(x){return {u:x[0],t:x[1],d:x[2]}});list.innerHTML='<li class="ss-h">Popular</li>'+items.map(row).join('');cur=-1;return}
  idx.forEach(function(p){var s=score(p,words);if(s>0)out.push([s,p])});
  out.sort(function(a,b){return b[0]-a[0]});items=out.slice(0,8).map(function(x){return x[1]});
  list.innerHTML=items.length?items.map(row).join(''):'<li class="ss-none">Nothing found for &ldquo;'+esc(q)+'&rdquo;. Try a simpler word, or <a href="'+root+'free-resources.html">browse all free resources</a>.</li>';
  cur=items.length?0:-1;mark()}
function row(p,i){return '<li><a href="'+root+esc(p.u)+'"><b>'+esc(p.t)+'</b><small>'+esc(p.d||'')+'</small></a></li>'}
function mark(){var a=list.querySelectorAll('li:not(.ss-h):not(.ss-none)');[].forEach.call(a,function(li,i){li.classList.toggle('on',i===cur)});if(a[cur])a[cur].scrollIntoView({block:'nearest'})}
function build(){
  if(box)return;
  var l=document.createElement('link');l.rel='stylesheet';l.href=root+'assets/search.css';
  box=document.createElement('div');box.className='ss';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Search the site');
  box.innerHTML='<div class="ss-box"><div class="ss-in"><i class="fas fa-search" aria-hidden="true"></i><input type="search" placeholder="Search guides, tools, papers&hellip;" aria-label="Search" autocomplete="off"><button type="button">Esc</button></div><ul class="ss-list"></ul></div>';
  document.body.appendChild(box);inp=box.querySelector('input');list=box.querySelector('ul');
  inp.addEventListener('input',function(){draw(inp.value)});
  box.addEventListener('click',function(e){if(e.target===box||e.target.tagName==='BUTTON')close()});
  box.addEventListener('keydown',function(e){
    if(e.key==='Escape'){close()}
    else if(e.key==='ArrowDown'){e.preventDefault();cur=Math.min(cur+1,items.length-1);mark()}
    else if(e.key==='ArrowUp'){e.preventDefault();cur=Math.max(cur-1,0);mark()}
    else if(e.key==='Enter'&&cur>-1&&items[cur]){location.href=root+items[cur].u}
  });
}
var prev=null;
function open(){build();prev=document.activeElement;box.hidden=false;document.body.style.overflow='hidden';inp.value='';load(function(){draw('')});inp.focus()}
function close(){if(!box)return;box.hidden=true;document.body.style.overflow='';if(prev&&prev.focus)prev.focus()}
window.SiteSearch={open:open,close:close};
open();
})();
