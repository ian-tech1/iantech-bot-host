// ⚡ IAN TECH WhatsApp Bot — flagship template for IanTech Bot Host.
// Worker installs @whiskeysockets/baileys for this template.
// Env: OWNER_NUMBER (international format, for pairing code),
//      PREFIX (default "."), BOT_NAME (default "IAN TECH").
// Session persists in ./session — pair once, reconnects automatically.
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';

const PREFIX = process.env.PREFIX || '.';
const BOT_NAME = process.env.BOT_NAME || 'IAN TECH';
const OWNER = (process.env.OWNER_NUMBER || '').replace(/\D/g, '');
const startedAt = Date.now();

const menu = () => `⚡ *${BOT_NAME} WhatsApp Bot*
━━━━━━━━━━━━━━━━
${PREFIX}menu — this menu
${PREFIX}ping — check speed
${PREFIX}alive — bot status & uptime
${PREFIX}owner — bot owner
━━━━━━━━━━━━━━━━
🚧 Coming soon: anti-delete, view-once saver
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
    // Baileys needs the socket to settle before requesting a pairing code.
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(OWNER);
        console.log('[whatsapp] PAIRING CODE: ' + code);
      } catch (e) { console.log('[whatsapp] pairing code failed: ' + e.message); }
    }, 3000);
  } else if (!sock.authState.creds.registered) {
    console.log('[whatsapp] OWNER_NUMBER not set — cannot request pairing code');
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    console.log('[whatsapp] connection:', connection);
    if (connection === 'open') console.log(`[whatsapp] ${BOT_NAME} connected ✅`);
    if (connection === 'close') {
      const loggedOut = lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut;
      if (loggedOut) { console.log('[whatsapp] logged out — delete session and re-pair'); process.exit(1); }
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
