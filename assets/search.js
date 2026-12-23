/* Site-wide V4 search. Local index; no paid API, tracking, or network search. */
(function(){
'use strict';
if(window.SiteSearch)return;
var me=document.currentScript,root=new URL('../',me?me.src:location.href).href;
var idx=null,loading=null,error=false,box,inp,list,select,status,more,prev=null,priorOverflow='',cur=-1,items=[],limit=12;
var types=['All','Student Hub','Learn AI','Research & papers','Writing & publishing','Books & resources','Opportunities','Wellbeing','About'];
var starts=[
 {u:'student-hub/index.html',t:'Student Hub',d:'Choose a learning task.',k:'Student Hub'},
 {u:'resource-library.html',t:'Resource Library',d:'Search courses, books, templates and tools.',k:'Books & resources'},
 {u:'research-workbench.html',t:'Research Workbench',d:'Develop a question, read evidence and identify a gap.',k:'Research & papers'},
 {u:'write-a-paper.html',t:'Write a paper with AI',d:'Follow a step-by-step research and writing workflow.',k:'Writing & publishing'},
 {u:'fast-ai.html',t:'Learn AI by Watching',d:'Practical AI guides and demonstrations.',k:'Learn AI'},
 {u:'student-hub/career.html#finder',t:'Funding and opportunities',d:'Find scholarships and research funding.',k:'Opportunities'}
];
function norm(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');}
function words(s){return norm(s).split(/[^a-z0-9\u4e00-\u9fff+#.]+/).filter(Boolean);}
function score(p,q,phrase){
  var t=norm(p.t),h=norm(p.h),d=norm(p.d),x=norm(p.x),s=0;
  for(var i=0;i<q.length;i++){
    var w=q[i],v=0;
    if(t.includes(w))v+=(t.startsWith(w)||t.includes(' '+w)?10:7);
    if(h.includes(w))v+=4;if(d.includes(w))v+=3;if(x.includes(w))v+=1;
    if(!v)return 0;s+=v;
  }
  if(phrase&&t.includes(phrase))s+=12;
  return s;
}
function safeUrl(value){
  try{var u=new URL(value,root);return ['http:','https:'].includes(u.protocol)?u.href:null;}
  catch(e){return null;}
}
function load(){
 if(idx)return Promise.resolve(idx);
 if(loading)return loading;
 error=false;
 loading=fetch(root+'assets/search-index.json',{credentials:'same-origin'}).then(function(r){
  if(!r.ok)throw Error('Index unavailable');return r.json();
 }).then(function(data){
  if(!Array.isArray(data))throw Error('Invalid index');idx=data;loading=null;return idx;
 }).catch(function(e){loading=null;error=true;throw e;});
 return loading;
}
function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function row(p,i){
 var url=safeUrl(p.u);if(!url)return null;
 var li=el('li','ss-result'),a=el('a');a.href=url;a.dataset.result=String(i);
 a.append(el('b','',p.t||p.u));
 if(p.d)a.append(el('small','',p.d));
 var type=p.k||'Resource';a.append(el('span','ss-tag',type+(new URL(url).origin!==location.origin?' · external':'')));
 li.append(a);return li;
}
function mark(scroll){
 var a=list.querySelectorAll('.ss-result');
 a.forEach(function(li,i){li.classList.toggle('on',i===cur);});
 if(scroll&&a[cur])a[cur].scrollIntoView({block:'nearest'});
}
function draw(){
 var value=inp.value.trim(),q=words(value),cat=select.value,matches=[];
 list.replaceChildren();more.hidden=true;cur=-1;items=[];
 if(q.length||cat!=='All'){
  if(!idx){
   status.textContent=error?'Search is unavailable. Reopen to retry.':'Loading the search index…';return;
  }
  matches=idx.filter(function(p){return cat==='All'||p.k===cat;})
   .map(function(p){return [q.length?score(p,q,norm(value)):1,p];})
   .filter(function(a){return a[0]>0&&safeUrl(a[1].u);})
   .sort(function(a,b){return b[0]-a[0]||String(a[1].t).localeCompare(String(b[1].t));})
   .map(function(a){return a[1];});
  status.textContent=matches.length+' result'+(matches.length===1?'':'s');
 }else{
  matches=starts;status.textContent='Start here, or search the site.';
 }
 if(!matches.length){
  var li=el('li','ss-none','No matching resources. Try another keyword or category. ');
  var a=el('a','','Browse Resource Library');a.href=root+'resource-library.html';li.append(a);list.append(li);return;
 }
 items=matches.slice(0,limit);
 items.forEach(function(p,i){var n=row(p,i);if(n)list.append(n);});
 if(q.length||cat!=='All')cur=0;
 mark(false);
 more.hidden=matches.length<=limit;
}
function build(){
 if(box)return;
 if(!document.querySelector('link[href="'+root+'assets/search.css"]')){
  var css=el('link');css.rel='stylesheet';css.href=root+'assets/search.css';document.head.append(css);
 }
 box=el('div','ss');box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Search the site');
 var panel=el('div','ss-box'),head=el('div','ss-in'),ico=el('i','fas fa-search');ico.setAttribute('aria-hidden','true');
 inp=el('input');inp.type='search';inp.placeholder='Search papers, courses, books, tools…';inp.setAttribute('aria-label','Search resources');inp.autocomplete='off';
 var closeBtn=el('button','','Close');closeBtn.type='button';closeBtn.setAttribute('aria-label','Close search');
 head.append(ico,inp,closeBtn);
 var filter=el('div','ss-filter'),label=el('label','','Category');label.htmlFor='ss-category';
 select=el('select');select.id='ss-category';
 types.forEach(function(type){var opt=el('option','',type);opt.value=type;select.append(opt);});
 status=el('p','ss-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 filter.append(label,select,status);list=el('ul','ss-list');
 more=el('button','ss-more','Show more results');more.type='button';more.hidden=true;
 panel.append(head,filter,list,more);box.append(panel);document.body.append(box);
 inp.addEventListener('input',function(){limit=12;draw();});
 select.addEventListener('change',function(){limit=12;draw();});
 closeBtn.addEventListener('click',close);
 more.addEventListener('click',function(){limit+=12;draw();});
 box.addEventListener('click',function(e){if(e.target===box)close();});
 box.addEventListener('keydown',function(e){
  if(e.key==='Escape'){e.preventDefault();close();return;}
  if(document.activeElement===inp && ['ArrowDown','ArrowUp','Enter'].includes(e.key)){
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();if(!items.length)return;
    cur=e.key==='ArrowDown'?Math.min(cur+1,items.length-1):Math.max(cur-1,0);mark(true);
   }else if(cur>=0&&items[cur]){
    e.preventDefault();var u=safeUrl(items[cur].u);if(u)location.href=u;
   }
  }
  if(e.key==='Tab'){
   var arr=Array.from(box.querySelectorAll('input,button,a[href],select')).filter(function(n){return !n.hidden&&!n.disabled&&n.getClientRects().length;});
   if(!arr.length)return;
   if(e.shiftKey&&document.activeElement===arr[0]){e.preventDefault();arr[arr.length-1].focus();}
   else if(!e.shiftKey&&document.activeElement===arr[arr.length-1]){e.preventDefault();arr[0].focus();}
  }
 });
}
function open(){
 build();if(!box.hidden){inp.focus();return;}
 prev=document.activeElement;priorOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
 box.hidden=false;inp.value='';select.value='All';limit=12;draw();inp.focus();
 load().then(function(){if(!box.hidden)draw();}).catch(function(){if(!box.hidden)draw();});
}
function close(){
 if(!box||box.hidden)return;box.hidden=true;document.body.style.overflow=priorOverflow;
 if(prev&&prev.focus)prev.focus();prev=null;
}
window.SiteSearch={open:open,close:close};open();
})();
