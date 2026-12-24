import test from 'node:test'; import assert from 'node:assert';
process.env.DATA_DIR = '/tmp/iantech-bot-host-test-' + Date.now();
const { requireApiKey, register, login, createSession, sessionCookie, userFromRequest } = await import('./auth.js');
const { dbEnabled, dbHealth } = await import('./db.js');
const { encryptEnv, decryptEnv } = await import('./sqlite.js');
const { encryptEnv: encStrict, decryptEnv: decStrict } = await import('./secrets.js');
const req = (key) => ({ headers: new Headers(key ? { 'x-api-key': key } : {}) });

test('api key guard: open when unset, 401 when set and missing/wrong', () => {
  delete process.env.PANEL_API_KEY;
  assert.equal(requireApiKey(req()), null);
  process.env.PANEL_API_KEY = 'test-key-123';
  assert.equal(requireApiKey(req('test-key-123')), null);
  assert.equal(requireApiKey(req())?.status, 401);
  assert.equal(requireApiKey(req('wrong'))?.status, 401);
  delete process.env.PANEL_API_KEY;
});
test('neon disabled without DATABASE_URL (no crash)', async () => {
  if (!process.env.DATABASE_URL) {
    assert.equal(dbEnabled, false);
    assert.deepEqual(await dbHealth(), { enabled:false, ok:false, mode:'demo-memory' });
  }
});
test('real account: register, login, session, wrong password rejected', () => {
  const email = 'ian' + Date.now() + '@example.com';
  const u = register(email, 'password123', 'Ian');
  assert.equal(u.plan, 'Free');
  assert.equal(login(email, 'password123').id, u.id);
  assert.throws(() => login(email, 'wrong-password'));
  const cookie = sessionCookie(createSession(u.id)).split(';')[0];
  assert.equal(userFromRequest({ headers: new Headers({ cookie }) }).email, email);
  assert.equal(userFromRequest(req()), null);
});
test('env encryption round-trip hides secrets', () => {
  const p1 = encryptEnv({ BOT_TOKEN: 'supersecret' });
  assert.ok(!p1.includes('supersecret')); assert.deepEqual(decryptEnv(p1), { BOT_TOKEN: 'supersecret' });
  process.env.ENV_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
  const p2 = encStrict({ BOT_TOKEN: 'supersecret' });
  assert.ok(!p2.includes('supersecret')); assert.deepEqual(decStrict(p2), { BOT_TOKEN: 'supersecret' });
  delete process.env.ENV_ENCRYPTION_KEY;
});
