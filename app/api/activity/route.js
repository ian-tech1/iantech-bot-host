import { listActivity } from '../../../lib/store.js';
export const dynamic='force-dynamic';
export async function GET(){ return Response.json({activity:listActivity()}); }
