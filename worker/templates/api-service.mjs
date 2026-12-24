import {createServer} from 'node:http';
const port=Number(process.env.PORT||3000);
createServer((req,res)=>{res.setHeader('content-type','application/json');
 res.end(JSON.stringify({ok:true,service:process.env.SERVICE_NAME||'iantech-api',path:req.url,time:new Date().toISOString()}));})
 .listen(port,()=>console.log('[api] listening on '+port));
