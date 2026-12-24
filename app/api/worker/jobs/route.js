
import { claimJobs,workerHeartbeat } from '../../../../lib/store.js';
import { workerAuthorized,workerDenied } from '../../../../lib/worker-auth.js';
export const dynamic='force-dynamic';
export async function GET(req){ if(!workerAuthorized(req)) return workerDenied();
 const wid=req.headers.get('x-worker-id')||'worker-1';
 workerHeartbeat(wid,wid,{region:req.headers.get('x-worker-region')||'Worker'});
 return Response.json({jobs:claimJobs(wid)}); }
