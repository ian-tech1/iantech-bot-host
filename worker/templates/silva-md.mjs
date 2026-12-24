// ⚡ WhatsApp WhatsApp MD Bot — Silva-style MD deploy for IanTech Bot Host.
// Worker installs @whiskeysockets/baileys for this template.
// Env: SESSION_ID (base64 creds.json from a pairing server — restored into
//      ./session, never logged), OWNER_NUMBER optional (pairing fallback),
//      PREFIX (default "."), BOT_NAME (default "WhatsApp MD Bot").
// If SESSION_ID is absent/unreadable and OWNER_NUMBER is set, a real
// pairing code is requested and logged as [whatsapp] PAIRING CODE: XXXX.
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';

const PREFIX = process.env.PREFIX || '.';
const BOT_NAME = process.env.BOT_NAME || 'WhatsApp MD Bot';
const OWNER = (process.env.OWNER_NUMBER || '').replace(/\D/g, '');
const startedAt = Date.now();

// Restore session from SESSION_ID when it is base64-encoded creds JSON.
(function restoreSession() {
  const sid = (process.env.SESSION_ID || '').trim();
  if (!sid || existsSync('./session/creds.json')) return;
  try {
    const raw = sid.includes('~') ? sid.split('~').pop() : sid;
    const json = Buffer.from(raw, 'base64').toString('utf8');
    const creds = JSON.parse(json);
    if (!creds || typeof creds !== 'object' || !creds.me) throw new Error('not creds');
    mkdirSync('./session', { recursive: true });
    writeFileSync('./session/creds.json', json, { mode: 0o600 });
    console.log('[whatsapp] session restored from SESSION_ID ✅');
  } catch {
    console.log('[whatsapp] SESSION_ID not a readable creds payload — falling back to pairing code');
  }
})();

const menu = () => `⚡ *${BOT_NAME}*
━━━━━━━━━━━━━━━━
${PREFIX}menu — this menu
${PREFIX}ping — check speed
${PREFIX}alive — bot status & uptime
${PREFIX}owner — bot owner
━━━━━━━━━━━━━━━━
Powered by IanTech Bot Host`;

function textOf(m) {
  const msg = m.message || {};
  return msg.conversation || msg.extendedTextMessage?.text ||
    msg.imageMessage?.caption || msg.videoMessage?.caption || '';
}

async function connect() {
  const { state, saveCreds } = await useMultiFileAuthState('./session');
  const sock = makeWASocket({ auth: state, printQRInTerminal: false });
  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered && OWNER) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(OWNER);
        console.log('[whatsapp] PAIRING CODE: ' + code);
      } catch (e) { console.log('[whatsapp] pairing code failed: ' + e.message); }
    }, 3000);
  } else if (!sock.authState.creds.registered) {
    console.log('[whatsapp] no session and OWNER_NUMBER not set — set SESSION_ID or OWNER_NUMBER');
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    console.log('[whatsapp] connection:', connection);
    if (connection === 'open') console.log(`[whatsapp] ${BOT_NAME} connected ✅`);
    if (connection === 'close') {
      const loggedOut = lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut;
      if (loggedOut) { console.log('[whatsapp] logged out — get a new SESSION_ID or re-pair'); process.exit(1); }
      console.log('[whatsapp] reconnecting in 5s…');
      setTimeout(() => connect().catch(e => { console.log('[whatsapp] reconnect failed: ' + e.message); process.exit(1); }), 5000);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const m of messages) {
      const text = textOf(m).trim();
      if (!text.startsWith(PREFIX)) continue;
      const cmd = text.slice(PREFIX.length).split(/\s+/)[0].toLowerCase();
      const jid = m.key.remoteJid;
      try {
        if (cmd === 'menu' || cmd === 'help') await sock.sendMessage(jid, { text: menu() });
        else if (cmd === 'ping') await sock.sendMessage(jid, { text: `pong 🏓 — ${BOT_NAME} is online` });
        else if (cmd === 'alive') {
          const up = Math.floor((Date.now() - startedAt) / 1000);
          await sock.sendMessage(jid, { text: `✅ *${BOT_NAME}* is alive\nUptime: ${Math.floor(up/3600)}h ${Math.floor(up%3600/60)}m ${up%60}s\nPrefix: ${PREFIX}` });
        }
        else if (cmd === 'owner') await sock.sendMessage(jid, { text: OWNER ? `👑 Owner: wa.me/${OWNER}\n⚡ ${BOT_NAME} · IanTech Bot Host` : `👑 Owner number not set\n⚡ ${BOT_NAME} · IanTech Bot Host` });
      } catch (e) { console.log('[whatsapp] command failed: ' + e.message); }
    }
  });
  return sock;
}

console.log(`[whatsapp] ${BOT_NAME} starting…`);
connect().catch(e => { console.log('[whatsapp] failed to start: ' + e.message); process.exit(1); });
