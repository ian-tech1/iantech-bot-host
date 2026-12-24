
import { timingSafeEqual,createHash } from 'node:crypto';
export function workerAuthorized(req){
 const expected=process.env.WORKER_TOKEN||'';
 if(!expected) return false;
 const got=(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
 const a=createHash('sha256').update(got).digest(),b=createHash('sha256').update(expected).digest();
 return timingSafeEqual(a,b);
}
export const workerDenied=()=>Response.json({error:process.env.WORKER_TOKEN?'Invalid worker token':'WORKER_TOKEN not set on panel'},{status:process.env.WORKER_TOKEN?401:503});
