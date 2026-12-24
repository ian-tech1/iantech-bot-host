import { listBots, createBot } from '../../../lib/store.js';
export const dynamic='force-dynamic';
export async function GET(){ return Response.json({bots:listBots()}); }
export async function POST(req){
  try { const body=await req.json().catch(()=>({})); return Response.json({bot:createBot(body)},{status:201}); }
  catch(e){ return Response.json({error:e.message},{status:400}); }
}
