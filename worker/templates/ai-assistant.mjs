// AI chat API. Env: AI_API_KEY, MODEL, AI_BASE_URL (OpenAI-compatible), PORT
import {createServer} from 'node:http';
createServer(async(req,res)=>{ res.setHeader('content-type','application/json');
 if(req.url==='/health'){res.end('{"ok":true}');return;}
 let body=''; for await(const c of req) body+=c;
 try{ const {message}=JSON.parse(body||'{}');
  const r=await fetch((process.env.AI_BASE_URL||'https://api.openai.com/v1')+'/chat/completions',{method:'POST',
   headers:{authorization:'Bearer '+process.env.AI_API_KEY,'content-type':'application/json'},
   body:JSON.stringify({model:process.env.MODEL||'gpt-4o-mini',messages:[{role:'user',content:String(message||'Hello')}]})});
  const d=await r.json(); res.end(JSON.stringify({reply:d.choices?.[0]?.message?.content||d.error?.message||'No reply'}));
 }catch(e){res.statusCode=500;res.end(JSON.stringify({error:e.message}));}
}).listen(Number(process.env.PORT||3000),()=>console.log('[ai] listening'));
