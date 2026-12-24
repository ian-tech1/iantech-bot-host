export const dynamic='force-dynamic';
export async function GET(){return Response.json({ok:true,service:'iantech-bot-host',workerConfigured:Boolean(process.env.WORKER_TOKEN),ownerConfigured:Boolean(process.env.OWNER_NUMBER),time:new Date().toISOString()})}
