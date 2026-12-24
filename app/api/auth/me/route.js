
import { userFromRequest,unauthorized } from '../../../../lib/auth.js';
export const dynamic='force-dynamic';
export async function GET(req){ const u=userFromRequest(req); return u?Response.json({user:u}):unauthorized(); }
