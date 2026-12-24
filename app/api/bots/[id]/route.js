
import { getBot,updateBot,deleteBot,forceDeleteBot } from '../../../../lib/store.js';
import { userFromRequest,unauthorized,requireApiKey } from '../../../../lib/auth.js';
export const dynamic='force-dynamic';
export async function GET(req,{params}){ const u=userFromRequest(req); if(!u) return unauthorized();
 const bot=getBot(u.id,(await params).id); return bot?Response.json({bot}):Response.json({error:'not found'},{status:404}); }
export async function PATCH(req,{params}){ const denied=requireApiKey(req); if(denied) return denied; const u=userFromRequest(req); if(!u) return unauthorized();
 const bot=updateBot(u,(await params).id,await req.json().catch(()=>({})));
 return bot?Response.json({bot}):Response.json({error:'not found'},{status:404}); }
export async function DELETE(req,{params}){ const denied=requireApiKey(req); if(denied) return denied; const u=userFromRequest(req); if(!u) return unauthorized();
 const id=(await params).id;
 if(new URL(req.url).searchParams.get('force')==='1')
   return forceDeleteBot(u,id)?Response.json({ok:true,forced:true}):Response.json({error:'not found'},{status:404});
 return deleteBot(u,id)?Response.json({ok:true,note:'Delete queued for worker; use ?force=1 if no worker is connected'}):Response.json({error:'not found'},{status:404}); }
