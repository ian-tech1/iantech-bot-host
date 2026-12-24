// Optional Neon Postgres layer (see db/schema.sql). The panel's working
// store is lib/sqlite.js (persistent volume); set DATABASE_URL + apply
// schema.sql if you move the panel to serverless (Vercel) where the
// filesystem is ephemeral. Without DATABASE_URL this module is inert.
import { neon } from '@neondatabase/serverless';
const url = process.env.DATABASE_URL || '';
export const dbEnabled = Boolean(url);
export const sql = dbEnabled ? neon(url) : null;
export async function dbHealth() {
  if (!sql) return { enabled: false, ok: false, mode: 'demo-memory' };
  const rows = await sql`SELECT 1 AS ok`;
  return { enabled: true, ok: rows[0]?.ok === 1, mode: 'neon' };
}

export { encryptEnv, decryptEnv } from './sqlite.js';
