let pair=null,busy=false,finished=false,count=0,choice,previous;
const demo=!API;
const back=side=>`<div class="back ${side}"><div class="inset"><small>32F &nbsp; / &nbsp; PLAYER ${side==='left'?'01':'02'}</small><strong>?</strong><small>★ &nbsp; 32F &nbsp; ★</small></div></div>`;
function ordinal(n){return n===1?'★ 1st':n+([11,12,13].includes(n)?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'))}
function card(id){
 const p=players[id-1], [a,b=a]=(p.s.length?p.s:[0]).map(i=>colors[i]);
 const rows=p.g.map((n,i)=>!n||(mode==='survivor'&&!games[i].startsWith('Survivor '))?'':`<span class="row">${games[i]}<b class="${n===1?'gold':''}">${ordinal(n)}</b></span>`).join('');
 return `<button class="card ${finished&&choice&&choice!==id?'lost':''}" style="--a:${a};--b:${b}" data-id="${id}" ${finished||busy?'disabled':''}>
 <span class="face"><span class="top"><span>${tags(p)}</span><small>32F</small></span><strong>${p.name}</strong></span>
 <span class="rows">${rows}</span><span class="pick">${finished?(choice===id?'✓ YOUR PICK':choice?'':'SKIPPED'):'PICK WINNER ↗'}</span></button>`;
}
function render(msg=''){
 toggle();
 $('status').textContent=(demo?'PREVIEW  /  ':'')+count+' VOTE'+(count===1?'':'S');
 $('rule').textContent=mode==='survivor'?'Judge only their Fantasy Football Survivor performance.':'Judge their performance across all 32F games.';
 $('title').textContent=finished?(choice?'YOUR PICK':'SKIPPED'):pair?'WHO WINS?':'HEAD TO HEAD';
 $('arena').innerHTML=(pair?card(pair.a):back('left'))+'<i>VS</i>'+(pair?card(pair.b):back('right'));
 $('actions').innerHTML=pair&&!finished?'<button id="skip">I don’t know one or both players well enough</button>':'<button id="battle"><svg width="20" height="24" viewBox="0 0 20 24" aria-hidden="true"><path d="M11 0 1 14H9L6 24 20 9H12L16 0Z"/></svg>BATTLE'+(finished?' AGAIN':'')+'</button>';
 $('notice').textContent=msg||(finished?(choice?players[choice-1].name+' wins your vote.':'No win or loss recorded.'):pair?'Select a card or skip this matchup.':pool().length+' players · Two random cards · One winner');
 $('legend').innerHTML=colors.map((c,i)=>!i&&mode==='survivor'?'':`<span><em style="background:${c}"></em>${i?'S'+i:'No season'}</span>`).join('');
 document.querySelectorAll('button').forEach(b=>{if(busy)b.disabled=true;else if(b.dataset.mode)b.disabled=false});
}
$('toggle').onclick=e=>{
 const m=e.target.dataset.mode;
 if(!m||m===mode||busy)return;
 mode=m;
 if(pair&&!finished&&Math.max(pair.a,pair.b)<=pool().length){pair.mode=m}
 else{pair=null;finished=false}
 render()
};
async function draw(){
 busy=true;render('Drawing cards…');
 try{
 if(demo){
 const n=pool().length;
 let a,b;
 do{a=1+Math.floor(Math.random()*n);b=1+Math.floor(Math.random()*(n-1));if(b>=a)b++}while(previous=== [a,b].sort().join());
 pair={a,b,mode};previous=[a,b].sort().join()
 }else pair=await request('draw',{mode,previous:pair?[pair.a,pair.b]:null});
 finished=false;choice=undefined;busy=false;render()
 }catch{busy=false;render('Could not draw cards. Please try again.')}
}
async function vote(winner){
 if(busy||finished||!pair)return;
 busy=true;render('Saving…');
 try{
 if(!demo)await request('vote',{id:pair.id,mode,winner});
 else if(window.demoVotes)window.demoVotes.push({...pair,winner});
 if(winner)count++;
 choice=winner;finished=true;busy=false;render();$('battle').focus({preventScroll:true})
 }catch(e){
 busy=false;
 if(e.message.includes('closed'))pair=null;
 render(pair?'Save unconfirmed. Try the same choice again.':'Matchup closed. Draw another pair.')
 }
}
$('actions').onclick=e=>{if(!busy&&e.target.closest('button'))e.target.closest('#battle')?draw():vote(0)};
$('arena').onclick=e=>{const c=e.target.closest('.card');if(c)vote(+c.dataset.id)};
if(!API&&!window.demoVotes&&location.protocol==='https:'){
 $('arena').innerHTML='';
 $('notice').textContent='Voting opens when the host connects the database.';
 $('toggle').hidden=true;$('toggle').style.display='none';
}else render();
