const $=id=>document.getElementById(id), colors=['#c0c5d3','#ff8054','#55dcff','#c49aff','#bafa4e'];
let mode='survivor';
const pool=()=>players.filter(p=>mode==='canon'||p.s.length);
function toggle(){
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
}
async function request(path,data,key){
 const res=await fetch(API+'/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error(res.status===401?'Check your owner key.':res.status===409?'This matchup has closed.':'Could not connect to the arena.');
 return res.json();
}
function tags(p){return (p.s.length?p.s:[0]).map(i=>'<span class="tag" style="--c:'+colors[i]+'">'+(i?'S'+i:'Canon')+'</span>').join(' ')}
