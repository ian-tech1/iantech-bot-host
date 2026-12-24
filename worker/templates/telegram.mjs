// Real Telegram bot: long-polling, no dependencies. Env: BOT_TOKEN, ADMIN_ID
const token=process.env.BOT_TOKEN; if(!token){console.error('BOT_TOKEN required');process.exit(1);}
let offset=0; console.log('[telegram] bot starting');
async function api(m,b){const r=await fetch(`https://api.telegram.org/bot${token}/${m}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});return r.json();}
const me=await api('getMe',{}); if(!me.ok){console.error('[telegram] invalid token',me.description);process.exit(1);}
console.log('[telegram] connected as @'+me.result.username);
while(true){ try{
 const d=await api('getUpdates',{offset,timeout:25});
 for(const u of d.result||[]){ offset=u.update_id+1; const m=u.message; if(!m?.text) continue;
   const reply=m.text.startsWith('/start')?'Welcome! I am running on IanTech Bot Host. Send /ping or any message.':
     m.text.startsWith('/ping')?'pong 🏓':'You said: '+m.text;
   await api('sendMessage',{chat_id:m.chat.id,text:reply}); }
}catch(e){ console.error('[telegram]',e.message); await new Promise(r=>setTimeout(r,3000)); } }
