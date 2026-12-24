
import { dailyCheckin } from '../../../../lib/store.js';
import { userFromRequest,unauthorized } from '../../../../lib/auth.js';
export async function POST(req){ const u=userFromRequest(req); if(!u) return unauthorized();
 try{ return Response.json({wallet:dailyCheckin(u)}); }catch(e){ return Response.json({error:e.message},{status:400}); } }
