// IanTech worker agent — runs on Oracle Cloud Always Free / any VPS, NOT Vercel.
// Polls the panel for desired state and reconciles one isolated Docker
// container per bot. Production hardening checklist is in README.
import { execFile } from 'node:child_process';
const PANEL = process.env.PANEL_URL || 'http://localhost:3000';
const TOKEN = process.env.WORKER_TOKEN || '';

export function dockerArgs(bot) {
  return ['run','-d','--name','bot-'+bot.id,
    '--restart','unless-stopped',
    '--memory',((bot.ramLimit||512))+'m','--cpus','0.5',
    '--pids-limit','256','--cap-drop','ALL',
    '--security-opt','no-new-privileges','--read-only',
    '--tmpfs','/tmp:rw,noexec,nosuid,size=64m',
    '--user','10001:10001',
    '-v','bot-'+bot.id+'-session:/session',
    'iantech/template-'+bot.template];
}

async function tick() {
  try {
    const r = await fetch(PANEL+'/api/bots', { headers:{authorization:'Bearer '+TOKEN},
      signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error('panel HTTP '+r.status);
    const { bots } = await r.json();
    for (const b of bots) console.log('[worker]', b.id, b.status, b.template);
  } catch (e) { console.error('[worker] panel unreachable:', e.message); }
}
if (import.meta.url === 'file://'+process.argv[1]) {
  console.log('IanTech worker agent starting →', PANEL);
  tick(); setInterval(tick, 15000);
}
