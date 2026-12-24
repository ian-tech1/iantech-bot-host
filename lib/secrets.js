// AES-256-GCM encryption for bot env vars at rest (bots.env_encrypted).
// ENV_ENCRYPTION_KEY: 32-byte key as base64 or hex. Generate one with:
//   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
// Store it only in Vercel/Railway env vars — never in git.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

function key() {
  const raw = process.env.ENV_ENCRYPTION_KEY || '';
  if (!raw) throw new Error('ENV_ENCRYPTION_KEY is not set');
  const buf = /^[0-9a-fA-F]{64}$/.test(raw) ? Buffer.from(raw, 'hex') : Buffer.from(raw, 'base64');
  if (buf.length !== 32) throw new Error('ENV_ENCRYPTION_KEY must decode to 32 bytes');
  return buf;
}

export function encryptEnv(envObj) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const ct = Buffer.concat([cipher.update(JSON.stringify(envObj || {}), 'utf8'), cipher.final()]);
  return ['v1', iv.toString('base64'), cipher.getAuthTag().toString('base64'), ct.toString('base64')].join('.');
}

export function decryptEnv(payload) {
  const [v, iv, tag, ct] = String(payload).split('.');
  if (v !== 'v1') throw new Error('unsupported env payload version');
  const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  return JSON.parse(Buffer.concat([decipher.update(Buffer.from(ct, 'base64')), decipher.final()]).toString('utf8'));
}
