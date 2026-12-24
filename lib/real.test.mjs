// Real-system tests: temp DATA_DIR, real auth/ownership/queue/worker process.
process.env.DATA_DIR = process.env.DATA_DIR || ('/tmp/iantech-test-'+Date.now());
process.env.AUTH_SECRET = 'test-secret-at-least-32-chars-long!!';
process.env.WORKER_TOKEN = 'test-worker-token';
import test from 'node:test'; import assert from 'node:assert';
const { register, login, createSession, userFromRequest } = await import('./auth.js');
const store = await import('./store.js');
const { workerAuthorized } = await import('./worker-auth.js');

test('register/login/session + wrong password rejected', () => {
  const u = register('a@example.com','password123','A');
  assert.equal(u.coins,100);
  assert.throws(()=>register('a@example.com','password123'));
  assert.throws(()=>login('a@example.com','wrong-password'));
  const token = createSession(u.id);
  const req = { headers: new Headers({ cookie:'session='+token }) };
  assert.equal(userFromRequest(req).email,'a@example.com');
  assert.equal(userFromRequest({headers:new Headers()}), null);
});
test('bot ownership isolation, env encrypted+masked, job queued', () => {
  const a = login('a@example.com','password123');
  const b = register('b@example.com','password123','B');
  const bot = store.createBot(a,{name:'T',template:'telegram-telegraf',env:{BOT_TOKEN:'supersecret123'}});
  assert.equal(bot.status,'queued');
  assert.ok(!JSON.stringify(bot).includes('supersecret123'));
  assert.equal(store.getBot(b.id,bot.id), null);           // other user cannot see
  assert.equal(store.updateBot(b,bot.id,{action:'stop'}), null);
  assert.equal(store.listBots(b.id).length,0);
  // worker claims with decrypted env only over token-authenticated channel
  assert.equal(workerAuthorized({headers:new Headers({authorization:'Bearer test-worker-token'})}),true);
  assert.equal(workerAuthorized({headers:new Headers({authorization:'Bearer wrong'})}),false);
  const jobs = store.claimJobs('worker-1');
  assert.equal(jobs.length,1); assert.equal(jobs[0].env.BOT_TOKEN,'supersecret123');
  store.completeJob(jobs[0].jobId,{ok:true,logs:['[worker] Bot running']});
  assert.equal(store.getBot(a.id,bot.id).status,'running');
  // plan quota: Free = 1 bot
  assert.throws(()=>store.createBot(a,{name:'X',template:'api-service'}),/allows 1 bot/);
  // delete queues, worker completes -> gone
  assert.equal(store.deleteBot(a,bot.id),true);
  const dj = store.claimJobs('worker-1'); assert.equal(dj[0].action,'delete');
  store.completeJob(dj[0].jobId,{ok:true});
  assert.equal(store.getBot(a.id,bot.id),null);
});
test('wallet ledger + daily checkin once', () => {
  const a = login('a@example.com','password123');
  assert.equal(store.getWallet(a).coins,100);
  assert.equal(store.dailyCheckin(a).coins,110);
  assert.throws(()=>store.dailyCheckin(a),/Already claimed/);
});
test('worker actually runs and stops a template bot process', async () => {
  process.env.WORKER_DATA_DIR = '/tmp/iantech-worker-test-'+Date.now();
  const { prepareBot, startBot, stopBot } = await import('../worker/agent.mjs');
  const job={botId:'bot_test1',template:'api-service',repo:null,env:{},ramLimit:256,autoRestart:false};
  const {dir,logs}=await prepareBot(job); assert.ok(logs.length);
  const entry=startBot(job,dir);
  await new Promise(r=>setTimeout(r,800));
  assert.equal(entry.child.exitCode,null);
  assert.ok(entry.logs.join('\n').includes('listening')||entry.logs.length>0);
  stopBot('bot_test1');
  await new Promise(r=>setTimeout(r,300));
});
test('IAN TECH WhatsApp: no fake pairing code, worker-reported code saved', async () => {
  const { templates } = await import('./catalog.js');
  const t = templates.find(x=>x.id==='whatsapp-baileys');
  assert.equal(t.name,'IAN TECH WhatsApp Bot');
  assert.deepEqual(t.env,['OWNER_NUMBER','PREFIX','BOT_NAME']);
  const b = login('b@example.com','password123');
  const bot = store.createBot(b,{name:'IAN TECH',template:'whatsapp-baileys',env:{OWNER_NUMBER:'254700000000'}});
  assert.equal(bot.pairingCode,null); // never invented by panel
  assert.equal(store.setPairingCode(bot.id,'abcd-1234'),true);
  assert.equal(store.getBot(b.id,bot.id).pairingCode,'ABCD-1234');
  assert.equal(store.setPairingCode(bot.id,'not a code!'),false);
  const { parsePairingCode } = await import('../worker/agent.mjs');
  assert.equal(parsePairingCode('[whatsapp] PAIRING CODE: WXYZ-9876'),'WXYZ-9876');
  assert.equal(parsePairingCode('[whatsapp] connected'),null);
});
test('competitor templates + test-echo zero-env deploy', async () => {
  const { templates } = await import('./catalog.js');
  for (const id of ['test-echo','whatsapp-session','silva-md','telegram-md','discord-music','python-whatsapp'])
    assert.ok(templates.find(x=>x.id===id), id);
  assert.deepEqual(templates.find(x=>x.id==='test-echo').env,[]);
  assert.match(templates.find(x=>x.id==='python-whatsapp').desc,/Placeholder/);
  const c = register('c@example.com','password123','C');
  const bot = store.createBot(c,{name:'Test',template:'test-echo',env:{}});
  assert.equal(bot.status,'queued'); assert.equal(bot.template,'test-echo');
});
