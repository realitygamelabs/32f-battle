// The first 80 IDs have Survivor placements. Keep these limits in sync with roster.js and schema.sql.
export default {
 async fetch(req,env){
 const headers={'Access-Control-Allow-Origin':env.SITE_ORIGIN||'null','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Cache-Control':'no-store'};
 const reply=(body,status=200)=>Response.json(body,{status,headers});
 if(!env.SITE_ORIGIN||req.headers.get('Origin')!==env.SITE_ORIGIN)return reply({},403);
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({},400);
 const path=new URL(req.url).pathname;
 const data=await req.json().catch(()=>null);
 if(!data)return reply({},400);
 const {mode,id,winner,previous}=data;
 const db=env.DB;
 if(path==='/stats'){
 if(!env.OWNER_KEY||env.OWNER_KEY.length<32||req.headers.get('Authorization')!=='Bearer '+env.OWNER_KEY)return reply({},401);
 const {results}=await db.prepare('SELECT mode,min(a,b) AS a,max(a,b) AS b,winner,count(*) AS n FROM battles WHERE winner IS NOT NULL GROUP BY mode,min(a,b),max(a,b),winner').all();
 return reply(results);
 }
 if(!['survivor','canon'].includes(mode))return reply({},400);
 if(path==='/draw'){
 const n=mode==='canon'?88:80;
 let a,b;
 do{
 a=1+Math.floor(Math.random()*n);
 b=1+Math.floor(Math.random()*(n-1));if(b>=a)b++;
 }while(Array.isArray(previous)&&previous.length===2&&previous.includes(a)&&previous.includes(b));
 const key=crypto.randomUUID();
 if(Math.random()<.05)await db.prepare('DELETE FROM battles WHERE winner IS NULL AND created<unixepoch()-86400').run();
 await db.prepare('INSERT INTO battles(id,a,b,mode) VALUES(?,?,?,?)').bind(key,a,b,mode).run();
 return reply({id:key,a,b,mode});
 }
 if(path==='/vote'&&typeof id==='string'&&Number.isInteger(winner)){
 const result=await db.prepare(`UPDATE battles SET winner=?,mode=? WHERE id=? AND ? IN (0,a,b)
 AND (?='canon' OR (a<=80 AND b<=80)) AND created>=unixepoch()-86400
 AND (winner IS NULL OR (winner=? AND mode=?))`).bind(winner,mode,id,winner,mode,winner,mode).run();
 return reply({},result.meta.changes?200:409);
 }
 return reply({},400);
 }
};
