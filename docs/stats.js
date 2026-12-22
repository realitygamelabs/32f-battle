let rows=[],key='',selected=1;
const seasons=[1,2,3,4];
const percent=r=>r.d?(100*r.w/r.d).toFixed(1)+'%':'—';
const nameOf=id=>players[id-1].name;
function summarize(list,member,opponent=()=>true){
 let w=0,l=0,s=0;
 for(const {a,b,winner,n=1} of list){
 const id=member(a)&&opponent(b)?a:member(b)&&opponent(a)?b:0;
 if(!id)continue;
 if(!winner)s+=n;else if(winner===id)w+=n;else l+=n;
 }
 return {w,l,s,d:w+l,rate:w+l?w/(w+l):-1}
}
function table(target,label,entries,delta=false){
 $(target).innerHTML='<table><thead><tr><th>'+label+'</th><th>W</th><th>L</th><th>Skip</th><th>Win %</th>'+(delta?'<th>± pp</th>':'')+'</tr></thead><tbody>'+entries.map(([title,r])=>`<tr><td>${title}</td><td>${r.w}</td><td>${r.l}</td><td>${r.s}</td><td>${percent(r)}</td>${delta?'<td>'+(r.d?(r.rate>.5?'+':'')+(r.rate*100-50).toFixed(1):'—')+'</td>':''}</tr>`).join('')+'</tbody></table>'
}
const inSeason=s=>id=>players[id-1].s.includes(s);
const seasonTag=s=>tags({s:[s]});
const quantity=(n,label)=>n+' '+label+(n===1?'':'s');
function update(){
 toggle();
 const list=rows.filter(r=>r.mode===mode);
 const eligible=pool().sort((a,b)=>a.name.localeCompare(b.name));
 if(!eligible.some(p=>p.id===selected))selected=1;
 const all=summarize(list,()=>true);
 $('summary').textContent=quantity(all.d,'decision')+' · '+quantity(all.s,'skip')+' · '+eligible.length+' players';
 table('casts','Cast',seasons.map(s=>[seasonTag(s),summarize(list,inSeason(s),id=>!inSeason(s)(id))]),true);
 $('person').innerHTML=eligible.map(p=>'<option value="'+p.id+'">'+p.name+'</option>').join('');
 $('person').value=selected;
 const mine=id=>id===selected;
 const r=summarize(list,mine);
 $('record').textContent=quantity(r.w,'win')+' · '+r.l+(r.l===1?' loss':' losses')+' · '+quantity(r.s,'skip')+' · '+percent(r);
 table('groups','Against',seasons.map(s=>[seasonTag(s),summarize(list,mine,inSeason(s))]));
 table('opponents','Opponent',eligible.filter(p=>p.id!==selected).map(p=>[p.name+' '+tags(p),summarize(list,mine,id=>id===p.id)]));
 const ranks=eligible.map(p=>({p,r:summarize(list,id=>id===p.id)})).sort((a,b)=>b.r.rate-a.r.rate||b.r.w-a.r.w);
 table('leaders','Player',ranks.filter(x=>x.r.d>=Number($('minimum').value)).map(({p,r},i)=>[`<button data-player="${p.id}">${r.d?i+1+'. ':' '}${p.name} ${tags(p)}</button>`,r]));
}
$('leaders').onclick=e=>{const b=e.target.closest('button');if(b){selected=+b.dataset.player;update();$('detail').scrollIntoView();$('person').focus({preventScroll:true})}};
$('minimum').oninput=update;
$('person').onchange=e=>{selected=+e.target.value;update()};
$('toggle').onclick=e=>{if(e.target.dataset.mode){mode=e.target.dataset.mode;update()}};
async function refresh(){
 try{
 rows=window.demoVotes||await request('stats',{},key);
 $('login').hidden=true;$('report').hidden=false;$('out').hidden=false;
 $('message').textContent=window.demoVotes?'Preview · This session only':'Updated '+new Date().toLocaleTimeString();update()
 }catch(e){$('message').textContent=e.message+' Stats have not been refreshed.'}
}
$('login').onsubmit=e=>{e.preventDefault();key=$('key').value;$('key').value='';refresh()};
$('refresh').onclick=refresh;
$('out').onclick=()=>location.reload();
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
if(!API){$('login').hidden=true;$('message').textContent='Connect the backend in config.js to unlock the dashboard.'}
if(window.demoVotes)refresh();
