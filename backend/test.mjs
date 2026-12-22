import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
const env={SITE_ORIGIN:'http://localhost:8000',OWNER_KEY:crypto.randomUUID(),DB:{prepare(sql){
 const stmt=db.prepare(sql);
 return {all:()=>({results:stmt.all()}),run:()=>stmt.run(),bind:(...args)=>({run:()=>({meta:stmt.run(...args)})})}
}}};
async function post(route,data={},expected=200,admin=false){
 const res=await worker.fetch(new Request('https://test.invalid/'+route,{method:'POST',headers:{Origin:env.SITE_ORIGIN,'Content-Type':'application/json',Authorization:admin?'Bearer '+env.OWNER_KEY:''},body:JSON.stringify(data)}),env);
 assert.equal(res.status,expected);
 return res.json()
}
await post('stats',{},401);
for(const mode of ['survivor','canon']){
 let previous;
 for(let i=0;i<300;i++){
 const {id,a,b}=await post('draw',{mode,previous});
 assert(a!==b&&Math.max(a,b)<=(mode==='canon'?88:80));
 assert(!previous||!previous.includes(a)||!previous.includes(b));
 previous=[a,b];
 if(Math.max(a,b)>80)await post('vote',{id,mode:'survivor',winner:a},409);
 await post('vote',{id,mode,winner:999},409);
 const vote={id,mode,winner:i%2?a:0};
 await post('vote',vote);await post('vote',vote);
 await post('vote',{id,mode,winner:b},409)
 }
 const report=await post('stats',{},200,true);
 for(const skip of [true,false])assert.equal(report.filter(r=>r.mode===mode&&(!r.winner)===skip).reduce((n,r)=>n+r.n,0),150)
}
console.log('600 draws passed, with eligibility, skips, retry, totals and owner access checks.');
