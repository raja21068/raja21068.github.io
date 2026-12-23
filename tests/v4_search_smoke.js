const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const base=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(base,'assets/search-index.json'),'utf8'));
class Node{
 constructor(tag,doc){this.tagName=tag.toUpperCase();this.doc=doc;this.children=[];this.events={};this.hidden=false;this.dataset={};this.style={};this.attrs={};this.className='';this.textContent='';this.value='';this.classList={toggle:(name,on)=>{this.on=on;}};}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}
 replaceChildren(){this.children=[];}
 addEventListener(k,fn){this.events[k]=fn;}
 click(){this.events.click?.({target:this,preventDefault(){}});}
 event(k,e={}){this.events[k]?.({...e,target:this,preventDefault(){}});}
 focus(){this.doc.activeElement=this;}
 getClientRects(){return this.hidden?[]:[{}];}
 scrollIntoView(){}
 querySelectorAll(sel){let out=[];for(const ch of this.children){if(ch instanceof Node){if(sel==='.ss-result'&&ch.className==='ss-result')out.push(ch);out.push(...ch.querySelectorAll(sel));}}return out;}
}
const doc={activeElement:null,createElement(tag){return new Node(tag,this)},querySelector(){return null},currentScript:{src:'https://raja21068.github.io/assets/search.js'}};
doc.body=doc.createElement('body');doc.head=doc.createElement('head');
const opener=doc.createElement('button');opener.focus();
let finish;let fetchCount=0;const context={document:doc,window:{},location:{href:'https://raja21068.github.io/index.html',origin:'https://raja21068.github.io'},URL,fetch:()=>{fetchCount++;return new Promise(r=>finish=r);},console};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(base,'assets/search.js'),'utf8'),context);
const box=doc.body.children[0],panel=box.children[0],header=panel.children[0],input=header.children[1],filter=panel.children[1],select=filter.children[1],status=filter.children[2],list=panel.children[2];
assert(!box.hidden);assert(input===doc.activeElement);
input.value='latex';input.event('input');
assert(status.textContent.includes('Loading'));
finish({ok:true,json:()=>Promise.resolve(data)});
setTimeout(()=>{
 assert(status.textContent.includes('result'));
 const titles=()=>list.children.map(x=>x.children[0]?.children[0]?.textContent||'');
 assert(titles().some(t=>/latex/i.test(t)),titles());
 select.value='Writing & publishing';select.event('change');assert(list.children.every(x=>x.children[0].children.at(-1).textContent.includes('Writing & publishing')));
 select.value='Research & papers';input.value='blockchain federated';input.event('input');assert(/result/.test(status.textContent));
 select.value='Books & resources';input.value='Learn Python';input.event('input');assert(titles().some(x=>/learn python/i.test(x)));
 input.value='zyzzzznotfound';input.event('input');assert(status.textContent==='0 results');
 context.window.SiteSearch.close();assert(box.hidden);assert(doc.activeElement===opener);
 context.window.SiteSearch.open();assert(!box.hidden);assert(fetchCount===1);
 console.log('PASS: delayed-index typing, category filtering, paper/PDF matching, no-result recovery, close/focus restoration and cached reopening (DOM simulation).');
},0);
