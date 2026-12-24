
import { completeJob,ingestLogs,setBotStatus,setPairingCode } from '../../../../../lib/store.js';
import { workerAuthorized,workerDenied } from '../../../../../lib/worker-auth.js';
export const dynamic='force-dynamic';
export async function POST(req,{params}){ if(!workerAuthorized(req)) return workerDenied();
 const b=await req.json().catch(()=>({}));
 if(b.pairingCode&&b.botId) setPairingCode(b.botId,b.pairingCode);
 if(b.logs&&b.botId) ingestLogs(b.botId,b.logs,b.pairingCode);
 if(b.status&&b.botId&&!b.complete) setBotStatus(b.botId,b.status);
 if(b.complete) completeJob((await params).id,b);
 return Response.json({ok:true}); }
