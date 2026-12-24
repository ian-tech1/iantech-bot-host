import{updateBot,deleteBot}from'../../../../lib/store.js';
export async function PATCH(req,{params}){const{ id }=await params;const bot=updateBot(id,await req.json().catch(()=>({})));return bot?Response.json({bot}):Response.json({error:'not found'},{status:404})}
export async function DELETE(req,{params}){const{ id }=await params;return deleteBot(id)?Response.json({ok:true}):Response.json({error:'not found'},{status:404})}
