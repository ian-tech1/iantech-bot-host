
import { register,createSession,sessionCookie,rateLimit } from '../../../../lib/auth.js';
export const dynamic='force-dynamic';
export async function POST(req){
 const ip=req.headers.get('x-forwarded-for')||'local';
 if(!rateLimit('reg:'+ip,10)) return Response.json({error:'Too many attempts, try later'},{status:429});
 try{ const b=await req.json(); const u=register(b.email,b.password,b.name);
  return Response.json({user:u},{status:201,headers:{'set-cookie':sessionCookie(createSession(u.id))}});
 }catch(e){ return Response.json({error:e.message},{status:400}); }
}
