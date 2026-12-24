// IanTech Bot Host — data layer.
// Demo mode: in-memory store so the panel runs free on Vercel with zero setup.
// Production: swap this module for Neon Postgres (DATABASE_URL) + Auth.js;
// the API routes and UI only depend on the functions exported here.

export const templates = [
  { id:'whatsapp-baileys', name:'WhatsApp Bot (Baileys)', platform:'WhatsApp', runtime:'Node 20', desc:'Multi-device WhatsApp bot with pairing code, commands, media, stickers and auto-reconnect.', tags:['pairing','commands','media','session'], stars:982, env:['SESSION_ID','PREFIX','OWNER_NUMBER'] },
  { id:'whatsapp-cloud', name:'WhatsApp Cloud API', platform:'WhatsApp', runtime:'Node 20', desc:'Official Meta Cloud API webhook bot for business messaging, catalogues and flows.', tags:['official','webhook','business'], stars:623, env:['WHATSAPP_TOKEN','PHONE_NUMBER_ID','VERIFY_TOKEN'] },
  { id:'telegram-telegraf', name:'Telegram Bot (Telegraf)', platform:'Telegram', runtime:'Node 20', desc:'Telegram bot with scenes, inline keyboards, webhooks and payment hooks.', tags:['webhook','keyboards','payments'], stars:764, env:['BOT_TOKEN','ADMIN_ID'] },
  { id:'python-telegram', name:'Python Telegram Bot', platform:'Telegram', runtime:'Python 3.12', desc:'python-telegram-bot starter with handlers, job queue and SQLite.', tags:['python','jobs'], stars:540, env:['BOT_TOKEN'] },
  { id:'discord-js', name:'Discord Bot (discord.js)', platform:'Discord', runtime:'Node 20', desc:'Slash commands, moderation, music queue and dashboard-ready config.', tags:['slash','moderation','music'], stars:811, env:['DISCORD_TOKEN','CLIENT_ID'] },
  { id:'ai-assistant', name:'AI Assistant Bot', platform:'Multi', runtime:'Node 20', desc:'AI chat bot with provider fallback, memory and per-user rate limits.', tags:['ai','chat','rag'], stars:1104, env:['AI_API_KEY','MODEL'] },
  { id:'github-custom', name:'Custom GitHub Repo', platform:'Multi', runtime:'Auto-detect', desc:'Deploy any public GitHub repo: Node, Python, Go, PHP or Java. app.json / Procfile honoured.', tags:['github','custom','buildpacks'], stars:1300, env:[] },
  { id:'api-service', name:'API / Web Service', platform:'API', runtime:'Node 20', desc:'Always-on REST API or webhook receiver with health checks and custom domain.', tags:['api','webhook','domain'], stars:455, env:['PORT'] },
];

export const plans = [
  { name:'Free', price:0, period:'forever', coins:100, bots:1, ram:'256 MB', cpu:'0.25 vCPU', disk:'512 MB', features:['1 bot','Community templates','7-day logs','Pairing code deploy','Community support'] },
  { name:'Week', price:30, period:'7 days', coins:250, bots:3, ram:'512 MB', cpu:'0.5 vCPU', disk:'2 GB', features:['3 bots','Always-on','Live logs','GitHub deploy','M-Pesa top-up'] },
  { name:'Starter', price:130, period:'31 days', coins:1000, bots:5, ram:'1 GB', cpu:'1 vCPU', disk:'5 GB', features:['5 bots','Always-on','30-day logs','Custom env','Health alerts','Referral coins'] },
  { name:'Pro', price:399, period:'31 days', coins:3000, bots:15, ram:'4 GB', cpu:'2 vCPU', disk:'20 GB', features:['15 bots','Priority workers','Metrics + alerts','Daily backups','Custom domain','Team access'] },
  { name:'Power', price:999, period:'31 days', coins:10000, bots:50, ram:'12 GB', cpu:'4 vCPU', disk:'60 GB', features:['50 bots','Dedicated worker','API access','SLA support','White-label panel'] },
];

export const nodes = [
  { id:'ke-nairobi-1', name:'Nairobi Edge 1', region:'Kenya · Nairobi', status:'online', load:34, bots:128, capacity:400, pingMs:18 },
  { id:'eu-frankfurt-1', name:'Frankfurt Core 1', region:'EU · Frankfurt', status:'online', load:52, bots:264, capacity:500, pingMs:96 },
  { id:'eu-frankfurt-2', name:'Frankfurt Core 2', region:'EU · Frankfurt', status:'online', load:21, bots:97, capacity:500, pingMs:98 },
  { id:'us-ashburn-1', name:'Ashburn 1', region:'US · Virginia', status:'maintenance', load:0, bots:0, capacity:500, pingMs:168 },
];

export const addons = [
  { id:'postgres', name:'Managed Postgres', desc:'Neon-backed database with backups', price:'Free tier' },
  { id:'redis', name:'Key-Value / Redis', desc:'Cache, queues and sessions', price:'Free tier' },
  { id:'domain', name:'Custom Domain + SSL', desc:'Connect your domain, auto HTTPS', price:'Included Pro+' },
  { id:'backups', name:'Daily Backups', desc:'Session + files snapshot, 1-click restore', price:'Included Pro+' },
  { id:'alerts', name:'Health Alerts', desc:'Email/WhatsApp alert when a bot goes offline', price:'Included Starter+' },
];

const mask = (v) => (String(v).length <= 2 ? '••••' : String(v).slice(0,1) + '••••••');
export const maskEnv = (env={}) => Object.fromEntries(Object.entries(env).map(([k,v]) => [k, mask(v)]));

let bots = [
  { id:'bot_1', name:'Mukuyu Assistant', template:'whatsapp-baileys', platform:'WhatsApp', status:'running', runtime:'Node 20', node:'ke-nairobi-1', ram:142, ramLimit:512, cpu:18, uptime:'6d 4h', restarts:2, autoRestart:true, env:{PREFIX:'.',OWNER_NUMBER:'254700000000'}, logs:['[info] Connected to WhatsApp','[info] 42 commands loaded','[ok] Health check passed'] },
  { id:'bot_2', name:'IanTech Telegram', template:'telegram-telegraf', platform:'Telegram', status:'running', runtime:'Node 20', node:'eu-frankfurt-1', ram:96, ramLimit:512, cpu:9, uptime:'2d 11h', restarts:0, autoRestart:true, env:{BOT_TOKEN:'secret-token'}, logs:['[info] Webhook set','[ok] Polling healthy'] },
  { id:'bot_3', name:'Discord Mod', template:'discord-js', platform:'Discord', status:'stopped', runtime:'Node 20', node:'eu-frankfurt-2', ram:0, ramLimit:256, cpu:0, uptime:'—', restarts:5, autoRestart:false, env:{}, logs:['[info] Stopped by user'] },
];

let activity = [
  { id:'act_1', text:'Mukuyu Assistant health check passed', at:'2 min ago' },
  { id:'act_2', text:'Wallet topped up +500 coins (M-Pesa)', at:'1 h ago' },
  { id:'act_3', text:'IanTech Telegram deployed from template', at:'2 d ago' },
];

let wallet = { coins:1250, plan:'Starter', renews:'24 Jan 2026',
  transactions:[
    { id:'tx_1', label:'M-Pesa top-up', amount:+500, at:'Today' },
    { id:'tx_2', label:'Starter plan renewal', amount:-1000, at:'24 Dec' },
    { id:'tx_3', label:'Referral bonus', amount:+150, at:'20 Dec' },
    { id:'tx_4', label:'Daily check-in reward', amount:+10, at:'Today' },
  ] };

const pub = (b) => ({ ...structuredClone(b), env: maskEnv(b.env) });
export const listBots = () => bots.map(pub);
export const listNodes = () => structuredClone(nodes);
export const listActivity = () => structuredClone(activity);
export const getWallet = () => structuredClone(wallet);

export function createBot(input={}) {
  const t = templates.find(x => x.id === input.template) || templates[0];
  const repo = String(input.repo || '').trim();
  if (repo && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+/.test(repo)) throw new Error('Repo must be a https://github.com/owner/repo URL');
  const env = (input.env && typeof input.env === 'object') ? input.env : {};
  const missing = t.env.filter(k => !(k in env) && !['SESSION_ID'].includes(k));
  const bot = { id:'bot_'+Date.now(), name:String(input.name||'My Bot').slice(0,60), template:t.id, platform:t.platform,
    status:'deploying', runtime:t.runtime, node:String(input.node||'ke-nairobi-1'), repo:repo||null,
    ram:0, ramLimit:Number(input.ramLimit)||512, cpu:0, uptime:'0m', restarts:0, autoRestart:input.autoRestart!==false,
    env, pairingCode: t.platform==='WhatsApp' ? Math.random().toString(36).slice(2,6).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase() : null,
    logs:['[deploy] Queued on worker '+(input.node||'ke-nairobi-1'), repo?('[deploy] Cloning '+repo):'[deploy] Installing template '+t.id,
      missing.length?('[warn] Missing env: '+missing.join(', ')):'[ok] Env check passed'] };
  bots.unshift(bot);
  activity.unshift({ id:'act_'+Date.now(), text:bot.name+' deployment queued', at:'just now' });
  return pub(bot);
}

export function updateBot(id, patch={}) {
  const b = bots.find(x => x.id === id); if (!b) return null;
  if (patch.action==='start')   { b.status='running'; b.ram=110; b.cpu=12; b.logs.push('[info] Started'); }
  if (patch.action==='stop')    { b.status='stopped'; b.ram=0; b.cpu=0; b.logs.push('[info] Stopped'); }
  if (patch.action==='restart') { b.status='running'; b.restarts++; b.ram=115; b.logs.push('[info] Restarted'); }
  if (patch.action==='redeploy'){ b.status='deploying'; b.logs.push('[deploy] Redeploying latest code…'); }
  if (patch.name) b.name = String(patch.name).slice(0,60);
  if (patch.env && typeof patch.env==='object') b.env = { ...b.env, ...patch.env };
  if (typeof patch.autoRestart==='boolean') b.autoRestart = patch.autoRestart;
  return pub(b);
}

export function deleteBot(id){ const n=bots.length; bots=bots.filter(x=>x.id!==id); return bots.length<n; }

export const metrics = () => ({ bots:bots.length, running:bots.filter(b=>b.status==='running').length,
  ram:bots.reduce((a,b)=>a+b.ram,0), cpu:bots.reduce((a,b)=>a+b.cpu,0),
  walletCoins:wallet.coins, plan:wallet.plan, nodesOnline:nodes.filter(n=>n.status==='online').length, nodes:nodes.length });
