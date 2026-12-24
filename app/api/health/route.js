
import { metrics } from '../../../lib/store.js';
export const dynamic='force-dynamic';
export async function GET(){ try{ const m=metrics(null);
 return Response.json({ok:true,service:'iantech-bot-host',time:new Date().toISOString(),workerConfigured:m.workerConfigured,nodesOnline:m.nodesOnline});
 }catch(e){ return Response.json({ok:false,error:e.message},{status:500}); } }
