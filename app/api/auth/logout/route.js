
import { destroySession,sessionCookie } from '../../../../lib/auth.js';
export async function POST(req){ destroySession(req);
 return Response.json({ok:true},{headers:{'set-cookie':sessionCookie('',0)}}); }
