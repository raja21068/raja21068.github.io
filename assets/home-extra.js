(function(){
  var bp=document.getElementById('bpk');
  if(bp){
    var out=document.getElementById('bpk-out'),btns=[].slice.call(bp.querySelectorAll('.bpk-b'));
    function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
    btns.forEach(function(b){b.addEventListener('click',function(){
      btns.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false')});
      [].slice.call(document.querySelectorAll('.hbo-col')).forEach(function(c){c.classList.toggle('pick',c.classList.contains('hbo-'+b.getAttribute('data-b')))});
      out.innerHTML='Try <b>'+esc(b.getAttribute('data-name'))+'</b>. Start with <em>'+esc(b.getAttribute('data-part'))+'</em>. <a href="'+esc(b.getAttribute('data-href'))+'">Read it online &rarr;</a>';
    })});
  }
  var go=document.getElementById('clb-go');
  if(go){go.addEventListener('click',function(){
    var v=function(id){return (document.getElementById(id).value||'').trim()};
    var body='Hello Dr. Kumar,\n\nMy name, institution and role: '+(v('clb-n')||'[please add]')+'\nTopic: '+v('clb-t')+'\nMy idea: '+(v('clb-i')||'[please add]')+'\nTime I can commit: '+v('clb-h')+' hours per week\nCV / Google Scholar / GitHub: [please add a link]\n\nThank you.';
    location.href='mailto:raja@uestc.edu.cn?subject='+encodeURIComponent('Online research collaboration: '+v('clb-t'))+'&body='+encodeURIComponent(body);
  })}
})();
