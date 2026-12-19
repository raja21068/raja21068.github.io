(function(){
var D=window.FP,app=document.getElementById('fp-app');if(!D||!app)return;
var bar=document.querySelector('.fp-progress i'),KEY='fpState',DONE='fpDone';
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var S=load(KEY,{}),done=load(DONE,{});
var TIMES=[['quick','About 15 minutes today','Do the first step now'],['hour','About an hour','Do all three steps'],['weekend','A weekend','Do all three and try the prompts']];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function step(){return !S.role?1:S.goal==null?2:!S.time?3:4}
function render(){
  var n=step();bar.style.width=(n===4?100:(n-1)*33)+'%';var h='';
  if(n===1){h='<h2 class="fp-q"><span>1 of 3</span>Who are you?</h2><div class="fp-opts">'+Object.keys(D).map(function(r){return '<button type="button" class="fp-opt" data-role="'+r+'">'+esc(D[r].label)+'</button>'}).join('')+'</div>'}
  else if(n===2){h='<button type="button" class="fp-back" data-back="1">&larr; Back</button><h2 class="fp-q"><span>2 of 3</span>What do you want to do?</h2><div class="fp-opts">'+D[S.role].goals.map(function(g,i){return '<button type="button" class="fp-opt" data-goal="'+i+'">'+esc(g.g)+'</button>'}).join('')+'</div>'}
  else if(n===3){h='<button type="button" class="fp-back" data-back="1">&larr; Back</button><h2 class="fp-q"><span>3 of 3</span>How much time do you have?</h2><div class="fp-opts">'+TIMES.map(function(t){return '<button type="button" class="fp-opt" data-time="'+t[0]+'"><b>'+t[1]+'</b><small>'+t[2]+'</small></button>'}).join('')+'</div>'}
  else{
    var g=D[S.role].goals[S.goal],steps=g.steps,cnt=0,mins=0;
    steps.forEach(function(s){if(done[s.h])cnt++});
    var today=S.time==='quick'?1:3;
    steps.slice(0,today).forEach(function(s){mins+=s.m});
    var next=null;for(var i=0;i<steps.length;i++){if(!done[steps[i].h]){next=i;break}}
    h='<button type="button" class="fp-back" data-back="1">&larr; Change my answers</button><h2 class="fp-q"><span>Your path</span>'+esc(g.g)+'</h2><p class="fp-sum">'+esc(D[S.role].label)+' &middot; '+esc(TIMES.filter(function(t){return t[0]===S.time})[0][1].toLowerCase())+' &middot; '+cnt+' of 3 done</p><ol class="fp-steps">'+
    steps.map(function(s,i){var later=i>=today&&!done[s.h];
      return '<li class="fp-step'+(done[s.h]?' is-done':'')+(i===next?' is-next':'')+(later?' is-later':'')+'"><span class="fp-n">'+(done[s.h]?'&#10003;':(i+1))+'</span><div class="fp-b"><small>Step '+(i+1)+' of 3 &middot; about '+s.m+' min'+(later?' &middot; for later':'')+'</small><a href="'+s.h+'">'+esc(s.t)+'</a><p>'+esc(s.w)+'</p></div><label class="fp-tick"><input type="checkbox" data-done="'+s.h+'"'+(done[s.h]?' checked':'')+'> Done</label></li>'}).join('')+'</ol>'+
    (next!==null?'<a class="btn btn-orange fp-go" href="'+steps[next].h+'">'+(cnt?'Continue: ':'Start: ')+esc(steps[next].t)+'</a>':'<p class="fp-win"><b>All three done.</b> You now know how to use AI for this, and how to check it. Pick another goal or see all guides.</p><a class="btn btn-outline" href="fast-ai.html">See all 29 guides</a>')
  }
  app.innerHTML=h;
}
app.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.dataset.role){S={role:b.dataset.role};}
  else if(b.dataset.goal!==undefined){S.goal=+b.dataset.goal}
  else if(b.dataset.time){S.time=b.dataset.time}
  else if(b.dataset.back){var n=step();if(n===2)S={};else if(n===3)delete S.goal;else delete S.time}
  else return;
  save(KEY,S);render();window.scrollTo({top:document.getElementById('fp').offsetTop-90,behavior:'smooth'});
});
app.addEventListener('change',function(e){var c=e.target;if(c.dataset.done){if(c.checked)done[c.dataset.done]=1;else delete done[c.dataset.done];save(DONE,done);render()}});
document.getElementById('fp-reset').addEventListener('click',function(){S={};done={};save(KEY,S);save(DONE,done);render()});
render();
})();
