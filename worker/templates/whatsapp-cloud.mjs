// WhatsApp Cloud API webhook receiver. Env: WHATSAPP_TOKEN, PHONE_NUMBER_ID, VERIFY_TOKEN, PORT
import {createServer} from 'node:http';
const {WHATSAPP_TOKEN,PHONE_NUMBER_ID,VERIFY_TOKEN}=process.env;
createServer(async(req,res)=>{ const u=new URL(req.url,'http://x');
 if(req.method==='GET'){ if(u.searchParams.get('hub.verify_token')===VERIFY_TOKEN){res.end(u.searchParams.get('hub.challenge'));return;} res.statusCode=403;res.end('bad verify token');return;}
 let body=''; for await(const c of req) body+=c; res.end('ok');
 try{ const msg=JSON.parse(body)?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if(msg?.text){ console.log('[whatsapp-cloud] message from',msg.from);
   await fetch(`https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`,{method:'POST',
    headers:{authorization:'Bearer '+WHATSAPP_TOKEN,'content-type':'application/json'},
    body:JSON.stringify({messaging_product:'whatsapp',to:msg.from,text:{body:'Received: '+msg.text.body}})});
  } }catch(e){console.error('[whatsapp-cloud]',e.message);}
}).listen(Number(process.env.PORT||3000),()=>console.log('[whatsapp-cloud] webhook listening'));
