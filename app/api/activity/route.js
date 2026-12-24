
import { listActivity } from '../../../lib/store.js';
import { userFromRequest,unauthorized } from '../../../lib/auth.js';
export const dynamic='force-dynamic';
export async function GET(req){ const u=userFromRequest(req); if(!u) return unauthorized();
 return Response.json(listActivity(u.id)); }
