// Minimal Discord gateway bot (no deps). Env: DISCORD_TOKEN. Responds to !ping
const token=process.env.DISCORD_TOKEN; if(!token){console.error('DISCORD_TOKEN required');process.exit(1);}
const gw=await (await fetch('https://discord.com/api/v10/gateway/bot',{headers:{authorization:'Bot '+token}})).json();
if(!gw.url){console.error('[discord] invalid token');process.exit(1);}
const ws=new WebSocket(gw.url+'/?v=10&encoding=json'); let seq=null,heartbeat;
ws.onmessage=async({data})=>{ const p=JSON.parse(data); seq=p.s??seq;
 if(p.op===10){ heartbeat=setInterval(()=>ws.send(JSON.stringify({op:1,d:seq})),p.d.heartbeat_interval);
  ws.send(JSON.stringify({op:2,d:{token,intents:1|512|32768,properties:{os:'linux',browser:'iantech',device:'iantech'}}})); }
 if(p.t==='READY') console.log('[discord] connected as '+p.d.user.username);
 if(p.t==='MESSAGE_CREATE'&&!p.d.author.bot&&p.d.content==='!ping'){
  await fetch(`https://discord.com/api/v10/channels/${p.d.channel_id}/messages`,{method:'POST',
   headers:{authorization:'Bot '+token,'content-type':'application/json'},body:JSON.stringify({content:'pong 🏓'})}); }
};
ws.onclose=()=>{clearInterval(heartbeat);console.error('[discord] gateway closed, exiting for restart');process.exit(1);};
