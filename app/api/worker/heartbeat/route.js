
import { workerHeartbeat } from '../../../../lib/store.js';
import { workerAuthorized,workerDenied } from '../../../../lib/worker-auth.js';
export async function POST(req){ if(!workerAuthorized(req)) return workerDenied();
 const b=await req.json().catch(()=>({}));
 workerHeartbeat(b.id||'worker-1',b.name||b.id,b.info||{});
 return Response.json({ok:true}); }
