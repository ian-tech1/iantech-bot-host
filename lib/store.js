export { templates, plans, nodeCatalog, addons } from './catalog.js';
import { templates, plans, nodeCatalog } from './catalog.js';
import { db,id,now,encryptEnv,decryptEnv } from './sqlite.js';
const mask=(v)=>String(v).length<=2?'••••':String(v).slice(0,1)+'••••••';
export const maskEnv=(env={})=>Object.fromEntries(Object.entries(env).map(([k,v])=>[k,mask(v)]));
function botRow(b){
 if(!b) return null;
 const logs=db().prepare('SELECT line FROM logs WHERE bot_id=? ORDER BY id DESC LIMIT 100').all(b.id).reverse().map(r=>r.line);
 return {id:b.id,name:b.name,template:b.template,platform:b.platform,runtime:b.runtime,status:b.status,desired:b.desired,node:b.node,repo:b.repo,ram:0,ramLimit:b.ram_limit,cpu:0,uptime:b.status==='running'?'running':'—',restarts:b.restarts,autoRestart:!!b.auto_restart,env:maskEnv(decryptEnv(b.env_enc)),pairingCode:b.pairing_code,logs,createdAt:b.created_at,updatedAt:b.updated_at};
}
const log=(botId,line)=>db().prepare('INSERT INTO logs(bot_id,line,at) VALUES(?,?,?)').run(botId,String(line).slice(0,2000),now());
const act=(userId,text)=>db().prepare('INSERT INTO activity VALUES(?,?,?,?)').run(id('act'),userId,text,now());
function enqueue(botId,action,payload={}){
 const jid=id('job');
 db().prepare('INSERT INTO jobs(id,bot_id,action,status,payload,created_at) VALUES(?,?,?,?,?,?)').run(jid,botId,action,'queued',JSON.stringify(payload),now());
 return jid;
}
export const listBots=(userId)=>db().prepare('SELECT * FROM bots WHERE user_id=? ORDER BY created_at DESC').all(userId).map(botRow);
export const getBot=(userId,botId)=>botRow(db().prepare('SELECT * FROM bots WHERE id=? AND user_id=?').get(botId,userId));
export function createBot(user,input={}){
 const t=templates.find(x=>x.id===input.template)||templates[0];
 const repo=String(input.repo||'').trim();
 if(repo&&!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(\.git)?\/?$/.test(repo)) throw new Error('Repo must be a https://github.com/owner/repo URL');
 if(t.id==='github-custom'&&!repo) throw new Error('GitHub repo URL required for custom template');
 const plan=plans.find(p=>p.name===user.plan)||plans[0];
 const count=db().prepare('SELECT COUNT(*) c FROM bots WHERE user_id=?').get(user.id).c;
 if(count>=plan.bots) throw new Error(`Your ${plan.name} plan allows ${plan.bots} bot(s). Upgrade or delete a bot.`);
 const env=(input.env&&typeof input.env==='object')?Object.fromEntries(Object.entries(input.env).map(([k,v])=>[String(k).toUpperCase(),String(v)])):{};
 const optional=['SESSION_ID','PORT','ADMIN_ID','PREFIX','BOT_NAME',...(['whatsapp-session','silva-md','python-whatsapp'].includes(t.id)?['OWNER_NUMBER']:[])];
 const missing=t.env.filter(k=>!env[k]&&!optional.includes(k)); // test-echo has env:[] — zero env, deploys immediately
 if(missing.length&&!repo) throw new Error('Missing required env: '+missing.join(', '));
 const botId=id('bot'), pairing=null; // real pairing code only, reported by worker after WhatsApp issues it
 db().prepare('INSERT INTO bots(id,user_id,name,template,platform,runtime,status,desired,node,repo,env_enc,ram_limit,auto_restart,pairing_code,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
  .run(botId,user.id,String(input.name||'My Bot').slice(0,60),t.id,t.platform,t.runtime,'queued','running',String(input.node||'worker-1'),repo||null,encryptEnv(env),Math.min(4096,Math.max(128,Number(input.ramLimit)||512)),input.autoRestart===false?0:1,pairing,now(),now());
 log(botId,'[deploy] Queued — waiting for worker to claim job');
 if(!process.env.WORKER_TOKEN) log(botId,'[warn] WORKER_TOKEN not set on panel: no worker can claim this job yet');
 enqueue(botId,'deploy'); act(user.id,String(input.name||'My Bot')+' deployment queued');
 return getBot(user.id,botId);
}
export function updateBot(user,botId,patch={}){
 const b=db().prepare('SELECT * FROM bots WHERE id=? AND user_id=?').get(botId,user.id); if(!b) return null;
 const action=patch.action;
 if(['start','stop','restart','redeploy'].includes(action)){
   const status={start:'queued',stop:'stopping',restart:'queued',redeploy:'queued'}[action];
   db().prepare('UPDATE bots SET status=?,desired=?,restarts=restarts+?,updated_at=? WHERE id=?').run(status,action==='stop'?'stopped':'running',action==='restart'?1:0,now(),botId);
   enqueue(botId,action); log(botId,'['+action+'] Queued for worker');
 }
 if(patch.name) db().prepare('UPDATE bots SET name=?,updated_at=? WHERE id=?').run(String(patch.name).slice(0,60),now(),botId);
 if(patch.env&&typeof patch.env==='object'){
   const env={...decryptEnv(b.env_enc),...Object.fromEntries(Object.entries(patch.env).map(([k,v])=>[String(k).toUpperCase(),String(v)]))};
   db().prepare('UPDATE bots SET env_enc=?,updated_at=? WHERE id=?').run(encryptEnv(env),now(),botId);
   log(botId,'[env] Environment updated (values encrypted at rest, masked in UI)');
 }
 if(typeof patch.autoRestart==='boolean') db().prepare('UPDATE bots SET auto_restart=? WHERE id=?').run(patch.autoRestart?1:0,botId);
 return getBot(user.id,botId);
}
export function deleteBot(user,botId){
 const b=db().prepare('SELECT * FROM bots WHERE id=? AND user_id=?').get(botId,user.id); if(!b) return false;
 enqueue(botId,'delete'); db().prepare("UPDATE bots SET status='deleting',desired='stopped',updated_at=? WHERE id=?").run(now(),botId);
 // If no worker ever claims it, user can force-delete via ?force=1 handled in route.
 return true;
}
export function forceDeleteBot(user,botId){ return db().prepare('DELETE FROM bots WHERE id=? AND user_id=?').run(botId,user.id).changes>0; }
export const listActivity=(userId)=>db().prepare('SELECT id,text,at FROM activity WHERE user_id=? ORDER BY at DESC LIMIT 50').all(userId);
export function getWallet(user){
 const u=db().prepare('SELECT coins,plan FROM users WHERE id=?').get(user.id);
 const transactions=db().prepare('SELECT id,label,amount,at FROM transactions WHERE user_id=? ORDER BY at DESC LIMIT 50').all(user.id);
 return {coins:u.coins,plan:u.plan,renews:'—',transactions};
}
export function dailyCheckin(user){
 const today=new Date().toISOString().slice(0,10);
 const done=db().prepare("SELECT id FROM transactions WHERE user_id=? AND label='Daily check-in reward' AND substr(at,1,10)=?").get(user.id,today);
 if(done) throw new Error('Already claimed today');
 db().prepare('UPDATE users SET coins=coins+10 WHERE id=?').run(user.id);
 db().prepare('INSERT INTO transactions VALUES(?,?,?,?,?)').run(id('tx'),user.id,'Daily check-in reward',10,now());
 return getWallet(user);
}
export function listNodes(){
 const workers=db().prepare('SELECT * FROM workers ORDER BY last_seen DESC').all();
 if(!workers.length) return nodeCatalog.map(n=>({...n,status:'offline — no worker connected',load:0,bots:0,capacity:0,pingMs:null}));
 return workers.map(wk=>{const info=JSON.parse(wk.info||'{}');const online=Date.now()-wk.last_seen<45000;
  return {id:wk.id,name:wk.name||wk.id,region:info.region||'Worker',status:online?'online':'offline',load:info.load||0,bots:info.bots||0,capacity:info.capacity||0,pingMs:null,lastSeen:new Date(wk.last_seen).toISOString()};});
}
export const nodes=nodeCatalog; // catalog only; live state via listNodes()
export function metrics(user){
 const bots=user?listBots(user.id):[];
 const ns=listNodes();
 return {bots:bots.length,running:bots.filter(b=>b.status==='running').length,queued:bots.filter(b=>['queued','deploying'].includes(b.status)).length,
  ram:0,cpu:0,walletCoins:user?getWallet(user).coins:0,plan:user?.plan||'Free',
  nodesOnline:ns.filter(n=>n.status==='online').length,nodes:ns.length,workerConfigured:!!process.env.WORKER_TOKEN};
}
// ---- Worker API (token-authenticated in route) ----
export function workerHeartbeat(workerId,name,info={}){
 const prev=db().prepare('SELECT info FROM workers WHERE id=?').get(workerId);
 const merged={...(prev?JSON.parse(prev.info||'{}'):{}),...info};
 db().prepare('INSERT OR REPLACE INTO workers VALUES(?,?,?,?)').run(workerId,name||workerId,Date.now(),JSON.stringify(merged));
}
export function claimJobs(workerId,limit=5){
 // Requeue stale claims (>5 min, worker died)
 db().prepare("UPDATE jobs SET status='queued',claimed_at=NULL WHERE status='claimed' AND claimed_at<?").run(new Date(Date.now()-5*60e3).toISOString());
 const rows=db().prepare("SELECT j.*,b.user_id,b.name,b.template,b.repo,b.env_enc,b.ram_limit,b.auto_restart,b.desired FROM jobs j JOIN bots b ON b.id=j.bot_id WHERE j.status='queued' ORDER BY j.created_at LIMIT ?").all(limit);
 return rows.map(r=>{
   db().prepare("UPDATE jobs SET status='claimed',claimed_at=? WHERE id=?").run(now(),r.id);
   if(r.action!=='delete') db().prepare("UPDATE bots SET status=?,updated_at=? WHERE id=?").run(r.action==='stop'?'stopping':'deploying',now(),r.bot_id);
   return {jobId:r.id,botId:r.bot_id,action:r.action,name:r.name,template:r.template,repo:r.repo,env:decryptEnv(r.env_enc),ramLimit:r.ram_limit,autoRestart:!!r.auto_restart,desired:r.desired};
 });
}
export function setPairingCode(botId,code){
 const c=String(code||'').trim().toUpperCase();
 if(!/^[A-Z0-9-]{4,16}$/.test(c)) return false;
 return db().prepare('UPDATE bots SET pairing_code=?,updated_at=? WHERE id=?').run(c,now(),botId).changes>0;
}
const pairingFromLogs=(logs=[])=>{ for(const l of logs){ const m=String(l).match(/\[whatsapp\] PAIRING CODE:\s*([A-Za-z0-9-]{4,16})/); if(m) return m[1]; } return null; };
export function completeJob(jobId,{ok,status,error,logs=[],pairingCode}={}){
 const j=db().prepare('SELECT * FROM jobs WHERE id=?').get(jobId); if(!j) return false;
 const pc=pairingCode||pairingFromLogs(logs); if(pc) setPairingCode(j.bot_id,pc);
 for(const l of logs.slice(-200)) log(j.bot_id,l);
 db().prepare('UPDATE jobs SET status=?,error=?,finished_at=? WHERE id=?').run(ok?'done':'failed',error||null,now(),jobId);
 if(j.action==='delete'&&ok){ db().prepare('DELETE FROM bots WHERE id=?').run(j.bot_id); return true; }
 const st=status||(ok?(j.action==='stop'?'stopped':'running'):'error');
 db().prepare('UPDATE bots SET status=?,updated_at=? WHERE id=?').run(st,now(),j.bot_id);
 if(error) log(j.bot_id,'[error] '+error);
 return true;
}
export function ingestLogs(botId,lines=[],pairingCode){ const pc=pairingCode||pairingFromLogs(lines); if(pc) setPairingCode(botId,pc); for(const l of lines.slice(-200)) log(botId,l); return true; }
export function setBotStatus(botId,status){ db().prepare('UPDATE bots SET status=?,updated_at=? WHERE id=?').run(status,now(),botId); }
