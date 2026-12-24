(function(){
 'use strict';
 const form=document.getElementById('jf-form');if(!form)return;
 const get=id=>document.getElementById(id);
 const output=get('jf-output'), prompt=get('jf-prompt'),status=get('jf-status');
 function value(id){return get(id).value.trim();}
 function url(base,params){const u=new URL(base);Object.entries(params).forEach(([k,v])=>u.searchParams.set(k,v));return u.href;}
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const role=value('jf-role'),place=value('jf-place'),level=value('jf-level'),skills=value('jf-skills'),mode=value('jf-mode'),auth=value('jf-auth');
  const words=[role,level,mode!=='Any arrangement'?mode:''].filter(Boolean).join(' ');
  const query=[words,place].filter(Boolean).join(' ');
  get('jf-google').href=url('https://www.google.com/search',{q:query+' jobs careers apply',tbs:'qdr:m'});
  get('jf-linkedin').href=url('https://www.linkedin.com/jobs/search/',{keywords:words,location:place,f_TPR:'r2592000'});
  get('jf-indeed').href=url('https://www.indeed.com/jobs',{q:words,l:place,fromage:'30'});
  prompt.value=[
   'Act as my job-search research assistant. Use live web search if available. Today is '+new Date().toISOString().slice(0,10)+'.',
   'Target role or field: '+role,'Preferred location: '+(place||'Open to options'),'Career stage: '+level,'Work arrangement: '+mode,'Skills and experience: '+(skills||'Ask me before assessing fit'),'Work authorization / sponsorship preference: '+(auth||'Unknown; do not assume.'),
   'Find currently open jobs or internships, prioritising listings posted in the last 30 days and official employer career pages. Do not assume that a recent listing remains open. Return role, employer, location, posting date, closing date if stated, official application URL, eligibility/visa requirements, experience or skills match, missing requirements, and date you checked it. Mark anything that cannot be verified. Exclude expired or duplicate ads. If you cannot browse, say so and provide search queries instead. Do not invent jobs, links or qualifications. Prepare a shortlist and next steps; do not send or submit any applications.'
  ].join('\n\n');
  prompt.scrollTop=0;output.hidden=false;status.textContent='Your search links and prompt are ready. Open a search or copy the prompt into your own AI.';
  output.scrollIntoView({block:'start',behavior:'instant'});
 });
 get('jf-copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(prompt.value);status.textContent='Prompt copied.';}
  catch{prompt.focus();prompt.select();status.textContent='Select and copy the prompt using your device’s copy command.';}
 });
 form.addEventListener('reset',()=>{output.hidden=true;prompt.value='';status.textContent='';});
})();
