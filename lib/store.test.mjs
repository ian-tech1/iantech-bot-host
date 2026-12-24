import test from 'node:test'; import assert from 'node:assert';
import { templates, plans, nodes, createBot, updateBot, deleteBot, metrics, listBots } from './store.js';
test('templates, plans, nodes', () => { assert.ok(templates.length>=8); assert.equal(plans[0].price,0); assert.ok(nodes.some(n=>n.status==='online')); });
test('bot CRUD lifecycle + env masking', () => {
  const b = createBot({ name:'Test', template:'telegram-telegraf', env:{BOT_TOKEN:'supersecret'} });
  assert.equal(b.platform,'Telegram'); assert.ok(!JSON.stringify(b).includes('supersecret'));
  assert.equal(updateBot(b.id,{action:'start'}).status,'running');
  assert.equal(updateBot(b.id,{action:'restart'}).restarts,1);
  assert.equal(deleteBot(b.id),true);
});
test('github repo validation + pairing code', () => {
  assert.throws(() => createBot({ template:'github-custom', repo:'not-a-url' }));
  const b = createBot({ name:'WA', template:'whatsapp-baileys' }); assert.match(b.pairingCode,/^[A-Z0-9]{4}-[A-Z0-9]{4}$/); deleteBot(b.id);
});
test('metrics + list never leaks env', () => { assert.ok(metrics().bots>=3); assert.ok(!JSON.stringify(listBots()).includes('secret-token')); });
