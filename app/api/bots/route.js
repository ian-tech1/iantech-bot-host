
import { listBots,createBot } from '../../../lib/store.js';
import { userFromRequest,unauthorized,requireApiKey } from '../../../lib/auth.js';
export const dynamic='force-dynamic';
export async function GET(req){ const u=userFromRequest(req); if(!u) return unauthorized();
 return Response.json({bots:listBots(u.id),user:u}); }
export async function POST(req){ const denied=requireApiKey(req); if(denied) return denied; const u=userFromRequest(req); if(!u) return unauthorized();
 try{ return Response.json({bot:createBot(u,await req.json().catch(()=>({})))},{status:201}); }
 catch(e){ return Response.json({error:e.message},{status:400}); } }
