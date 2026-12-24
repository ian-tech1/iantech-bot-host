
import { login,createSession,sessionCookie,rateLimit } from '../../../../lib/auth.js';
export const dynamic='force-dynamic';
export async function POST(req){
 const b=await req.json().catch(()=>({}));
 if(!rateLimit('login:'+(req.headers.get('x-forwarded-for')||'local')+':'+String(b.email||'').toLowerCase(),10))
  return Response.json({error:'Too many attempts, try in 15 minutes'},{status:429});
 try{ const u=login(b.email,b.password);
  return Response.json({user:u},{headers:{'set-cookie':sessionCookie(createSession(u.id))}});
 }catch(e){ return Response.json({error:e.message},{status:401}); }
}
