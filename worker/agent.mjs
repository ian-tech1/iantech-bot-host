// IanTech worker — runs REAL bots. Polls panel job queue, prepares each bot
// (GitHub clone or built-in template), installs deps, spawns and supervises
// the process, streams logs back, restarts on crash (backoff), stops/deletes
// on command. Run on Oracle Always Free / Railway / any VPS — NOT serverless.
// SECURITY: bots are untrusted code. Run this worker in its own VM/container,
// ideally WORKER_MODE=docker so each bot is container-isolated.
import { spawn, execFile } from 'node:child_process';
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync, copyFileSync, chmodSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';

const PANEL=(process.env.PANEL_URL||'http://localhost:3000').replace(/\/$/,'');
const TOKEN=process.env.WORKER_TOKEN||'';
const WORKER_ID=process.env.WORKER_ID||'worker-1';
const DATA=process.env.WORKER_DATA_DIR||join(process.cwd(),'worker-data');
const HERE=dirname(fileURLToPath(import.meta.url));
const procs=new Map(); // botId -> {child, logs:[], job, restarts, stopping, pairingCode}
export const parsePairingCode=(line)=>{ const m=String(line).match(/\[whatsapp\] PAIRING CODE:\s*([A-Za-z0-9-]{4,16})/); return m?m[1].toUpperCase():null; };
mkdirSync(DATA,{recursive:true});

export function dockerArgs(bot,dir){
  return ['run','--rm','--name','bot-'+bot.botId,'--memory',(bot.ramLimit||512)+'m','--cpus','0.5',
   '--pids-limit','256','--cap-drop','ALL','--security-opt','no-new-privileges','--read-only',
   '--tmpfs','/tmp:rw,noexec,nosuid,size=64m','--user','10001:10001',
   '-v',dir+':/app','-w','/app','--env-file',join(dir,'.env'),
   'node:22-alpine','node','--max-old-space-size='+(bot.ramLimit||512),'index.mjs'];
}
const TEMPLATES={'telegram-telegraf':'telegram.mjs','python-telegram':'python-telegram.py',
 'discord-js':'discord.mjs','whatsapp-cloud':'whatsapp-cloud.mjs','whatsapp-baileys':'whatsapp-baileys.mjs',
 'ai-assistant':'ai-assistant.mjs','api-service':'api-service.mjs',
 'test-echo':'test-echo.mjs','whatsapp-session':'whatsapp-session.mjs','silva-md':'silva-md.mjs',
 'telegram-md':'telegram.mjs','discord-music':'discord.mjs'};
 // 'python-whatsapp' intentionally unmapped: placeholder, no runner yet — prepareBot errors honestly.
function run(cmd,args,opts={}){return new Promise((resolve,reject)=>{
  const c=execFile(cmd,args,{timeout:opts.timeout||180000,maxBuffer:4e6,...opts},(e,so,se)=>{
    if(e) reject(new Error((se||so||e.message).slice(-500))); else resolve(so);});});}
async function panel(path,opts={}){
  const r=await fetch(PANEL+path,{...opts,headers:{authorization:'Bearer '+TOKEN,'x-worker-id':WORKER_ID,'content-type':'application/json',...(opts.headers||{})},
    signal:AbortSignal.timeout(15000)});
  if(!r.ok) throw new Error('panel HTTP '+r.status+' '+(await r.text()).slice(0,200));
  return r.json();
}
export async function prepareBot(job){
  const dir=join(DATA,job.botId); mkdirSync(dir,{recursive:true});
  const logs=[];
  if(job.repo){
    if(existsSync(join(dir,'.git'))){ logs.push('[deploy] Pulling latest from '+job.repo);
      await run('git',['-C',dir,'pull','--ff-only'],{timeout:120000}); }
    else { logs.push('[deploy] Cloning '+job.repo);
      await run('git',['clone','--depth','1',job.repo,dir],{timeout:180000}); }
  } else {
    const tpl=TEMPLATES[job.template];
    if(!tpl) throw new Error('No built-in runner for template '+job.template+' — provide a GitHub repo');
    const dest=join(dir,tpl.endsWith('.py')?'main.py':'index.mjs');
    copyFileSync(join(HERE,'templates',tpl),dest); logs.push('[deploy] Template '+job.template+' installed');
    if(['whatsapp-baileys','whatsapp-session','silva-md'].includes(job.template)&&!existsSync(join(dir,'node_modules','@whiskeysockets'))){
      logs.push('[deploy] Installing Baileys…');
      writeFileSync(join(dir,'package.json'),JSON.stringify({type:'module',dependencies:{'@whiskeysockets/baileys':'^6.7.0'}}));
      await run('npm',['install','--omit=dev','--ignore-scripts','--no-audit','--no-fund'],{cwd:dir,timeout:300000});
    }
  }
  if(existsSync(join(dir,'package.json'))&&job.repo&&!existsSync(join(dir,'node_modules'))){
    logs.push('[deploy] npm install…');
    await run('npm',['install','--omit=dev','--ignore-scripts','--no-audit','--no-fund'],{cwd:dir,timeout:300000});
  }
  if(existsSync(join(dir,'requirements.txt'))&&job.repo){
    logs.push('[deploy] pip install…');
    await run('python3',['-m','pip','install','--user','-r','requirements.txt'],{cwd:dir,timeout:300000}).catch(e=>logs.push('[warn] pip: '+e.message));
  }
  // env file for docker mode, 0600
  const envFile=join(dir,'.env');
  writeFileSync(envFile,Object.entries(job.env||{}).map(([k,v])=>k+'='+v).join('\n')+'\n',{mode:0o600});
  try{chmodSync(envFile,0o600);}catch{}
  writeFileSync(join(dir,'.iantech-job.json'),JSON.stringify({...job,env:undefined,desired:'running'}),{mode:0o600});
  return {dir,logs};
}
function startCommand(job,dir){
  if(process.env.WORKER_MODE==='docker') return ['docker',dockerArgs(job,dir)];
  if(existsSync(join(dir,'main.py'))&&!existsSync(join(dir,'index.mjs'))&&!existsSync(join(dir,'package.json')))
    return ['python3',['-u','main.py']];
  if(job.repo&&existsSync(join(dir,'package.json'))){
    try{ const pkg=JSON.parse(readFileSync(join(dir,'package.json'),'utf8'));
      if(pkg.scripts?.start) return ['npm',['start','--silent']];
      if(pkg.main) return ['node',['--max-old-space-size='+(job.ramLimit||512),pkg.main]];
    }catch{}
  }
  for(const f of ['index.mjs','index.js','main.js','bot.js','app.js'])
    if(existsSync(join(dir,f))) return ['node',['--max-old-space-size='+(job.ramLimit||512),f]];
  if(existsSync(join(dir,'main.py'))) return ['python3',['-u','main.py']];
  throw new Error('No start command found (need package.json start script, index.js, or main.py)');
}
export function startBot(job,dir){
  stopBot(job.botId,true);
  const [cmd,args]=startCommand(job,dir);
  const child=spawn(cmd,args,{cwd:dir,env:{PATH:process.env.PATH,HOME:dir,NODE_ENV:'production',PORT:String(4000+Math.abs([...job.botId].reduce((a,c)=>a+c.charCodeAt(0),0))%2000),...(job.env||{})},
    stdio:['ignore','pipe','pipe']});
  const entry={child,job,dir,logs:['[worker] Started '+cmd+' '+args.join(' ')],restarts:procs.get(job.botId)?.restarts||0,stopping:false};
  procs.set(job.botId,entry);
  const onData=d=>{ for(const line of String(d).split('\n')){ if(!line.trim()) continue;
    entry.logs.push(line.slice(0,1000));
    const code=parsePairingCode(line);
    if(code&&code!==entry.pairingCode){ entry.pairingCode=code;
      panel('/api/worker/jobs/none',{method:'POST',body:JSON.stringify({botId:job.botId,pairingCode:code})}).catch(()=>{}); }
  } };
  child.stdout.on('data',onData); child.stderr.on('data',onData);
  child.on('exit',(code)=>{
    entry.logs.push('[worker] Process exited code '+code);
    flushLogs(job.botId).catch(()=>{});
    if(entry.stopping||procs.get(job.botId)!==entry) return;
    reportStatus(job.botId, job.autoRestart?'queued':'stopped').catch(()=>{});
    if(job.autoRestart&&entry.restarts<10){
      const delay=Math.min(60000,2000*2**entry.restarts); entry.restarts++;
      entry.logs.push(`[worker] Auto-restart in ${delay/1000}s (attempt ${entry.restarts})`);
      setTimeout(()=>{ if(procs.get(job.botId)===entry&&!entry.stopping){ try{startBot(job,dir); reportStatus(job.botId,'running').catch(()=>{});}catch(e){entry.logs.push('[error] restart: '+e.message);} } },delay);
    }
  });
  return entry;
}
export function stopBot(botId,silent=false){
  const e=procs.get(botId); if(!e) return false;
  e.stopping=true; try{e.child.kill('SIGTERM');}catch{}
  setTimeout(()=>{try{e.child.kill('SIGKILL');}catch{}},5000).unref?.();
  if(!silent) e.logs.push('[worker] Stopped');
  procs.delete(botId); return true;
}
async function flushLogs(botId){
  const e=procs.get(botId); if(!e||!e.logs.length) return;
  const logs=e.logs.splice(0,e.logs.length);
  await panel('/api/worker/jobs/none',{method:'POST',body:JSON.stringify({botId,logs,pairingCode:e.pairingCode||undefined})}).catch(err=>{e.logs.unshift(...logs);throw err;});
}
async function reportStatus(botId,status){
  await panel('/api/worker/jobs/none',{method:'POST',body:JSON.stringify({botId,status})});
}
async function handleJob(job){
  const logs=[];
  try{
    if(job.action==='stop'){ stopBot(job.botId); logs.push('[worker] Bot stopped'); }
    else if(job.action==='delete'){ stopBot(job.botId); rmSync(join(DATA,job.botId),{recursive:true,force:true}); logs.push('[worker] Bot files deleted'); }
    else { // deploy/start/restart/redeploy
      const {dir,logs:prep}=await prepareBot(job); logs.push(...prep);
      const entry=startBot(job,dir); logs.push(...entry.logs.splice(0));
      // give it a moment to crash on bad token/config before claiming running
      await new Promise(r=>setTimeout(r,2500));
      if(entry.child.exitCode!==null) throw new Error('Bot exited immediately (code '+entry.child.exitCode+'). Logs: '+entry.logs.slice(-5).join(' | '));
      logs.push('[worker] Bot running ✅');
    }
    await panel('/api/worker/jobs/'+job.jobId,{method:'POST',body:JSON.stringify({complete:true,ok:true,botId:job.botId,logs})});
  }catch(e){
    await panel('/api/worker/jobs/'+job.jobId,{method:'POST',body:JSON.stringify({complete:true,ok:false,botId:job.botId,error:e.message,logs})}).catch(()=>{});
  }
}
async function tick(){
  try{
    await panel('/api/worker/heartbeat',{method:'POST',body:JSON.stringify({id:WORKER_ID,name:WORKER_ID,
      info:{region:process.env.WORKER_REGION||'Worker',bots:procs.size,capacity:Number(process.env.WORKER_CAPACITY||50),
        load:Math.round(process.memoryUsage().rss/1048576)}})});
    const {jobs}=await panel('/api/worker/jobs');
    for(const job of jobs) await handleJob(job);
    for(const botId of procs.keys()) await flushLogs(botId).catch(()=>{});
  }catch(e){ console.error('[worker]',e.message); }
}
if(import.meta.url==='file://'+process.argv[1]){
  if(!TOKEN){ console.error('[worker] WORKER_TOKEN required — set the same token on panel and worker'); process.exit(1); }
  console.log('[worker] IanTech worker',WORKER_ID,'→',PANEL,'mode',process.env.WORKER_MODE||'process');
  const port=Number(process.env.PORT||8080);
  createServer((req,res)=>{res.setHeader('content-type','application/json');
    if(req.url==='/health'||req.url==='/') res.end(JSON.stringify({ok:true,service:'iantech-bot-worker',bots:procs.size,uptime:Math.floor(process.uptime())}));
    else{res.statusCode=404;res.end('{"error":"not found"}');}}).listen(port,()=>console.log('[worker] health on :'+port));
  tick(); setInterval(tick,10000);
}
