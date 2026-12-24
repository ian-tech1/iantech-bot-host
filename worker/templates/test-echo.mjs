// 🧪 Test Bot — no token, no number. Proves panel + worker + logs work.
// Logs alive/ping immediately, then every 30s. Env: BOT_NAME (optional).
const BOT_NAME = process.env.BOT_NAME || 'Test Bot';
const startedAt = Date.now();
let beats = 0;
function beat() {
  beats++;
  const up = Math.floor((Date.now() - startedAt) / 1000);
  console.log(`[test] ping 🏓 ${BOT_NAME} alive — beat ${beats}, uptime ${up}s, ${new Date().toISOString()}`);
}
console.log(`[test] ${BOT_NAME} started ✅ no token needed — if you see this in panel logs, hosting works`);
beat();
const timer = setInterval(beat, 30000);
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => {
  clearInterval(timer);
  console.log(`[test] ${BOT_NAME} stopped (${sig}) after ${beats} beats`);
  process.exit(0);
});
