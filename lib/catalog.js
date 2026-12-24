// Static catalog — safe for client components (no DB imports).
export const templates = [
  { id:'test-echo', name:'Test Bot (no token)', platform:'Test', runtime:'Node 20', desc:'Instant test bot — no token or number needed. Deploy it to prove panel + worker + logs work: it logs alive/ping every 30 seconds.', tags:['test','free','no-token','echo'], stars:999, env:[] },
  { id:'whatsapp-baileys', name:'IAN TECH WhatsApp Bot', platform:'WhatsApp', runtime:'Node 20', desc:'Flagship IAN TECH WhatsApp bot: real pairing-code link (no session ID needed), .menu/.ping/.owner/.alive commands and auto-reconnect. Anti-delete and view-once saver are placeholders — coming soon, not active yet.', tags:['ian-tech','pairing','commands','menu','session'], stars:982, env:['OWNER_NUMBER','PREFIX','BOT_NAME'] },
  { id:'whatsapp-cloud', name:'WhatsApp Cloud API', platform:'WhatsApp', runtime:'Node 20', desc:'Official Meta Cloud API webhook bot for business messaging, catalogues and flows.', tags:['official','webhook','business'], stars:623, env:['WHATSAPP_TOKEN','PHONE_NUMBER_ID','VERIFY_TOKEN'] },
  { id:'telegram-telegraf', name:'Telegram Bot (Telegraf)', platform:'Telegram', runtime:'Node 20', desc:'Telegram bot with scenes, inline keyboards, webhooks and payment hooks.', tags:['webhook','keyboards','payments'], stars:764, env:['BOT_TOKEN','ADMIN_ID'] },
  { id:'python-telegram', name:'Python Telegram Bot', platform:'Telegram', runtime:'Python 3.12', desc:'python-telegram-bot starter with handlers, job queue and SQLite.', tags:['python','jobs'], stars:540, env:['BOT_TOKEN'] },
  { id:'discord-js', name:'Discord Bot (discord.js)', platform:'Discord', runtime:'Node 20', desc:'Slash commands, moderation, music queue and dashboard-ready config.', tags:['slash','moderation','music'], stars:811, env:['DISCORD_TOKEN','CLIENT_ID'] },
  { id:'ai-assistant', name:'AI Assistant Bot', platform:'Multi', runtime:'Node 20', desc:'AI chat bot with provider fallback, memory and per-user rate limits.', tags:['ai','chat','rag'], stars:1104, env:['AI_API_KEY','MODEL'] },
  { id:'github-custom', name:'Custom GitHub Repo', platform:'Multi', runtime:'Auto-detect', desc:'Deploy any public GitHub repo: Node, Python, Go, PHP or Java. app.json / Procfile honoured.', tags:['github','custom','buildpacks'], stars:1300, env:[] },
  { id:'api-service', name:'API / Web Service', platform:'API', runtime:'Node 20', desc:'Always-on REST API or webhook receiver with health checks and custom domain.', tags:['api','webhook','domain'], stars:455, env:['PORT'] },
  { id:'whatsapp-session', name:'WhatsApp Session-ID Bot', platform:'WhatsApp', runtime:'Node 20', desc:'Guru-style session-ID deploy: paste SESSION_ID to restore a linked session, or set OWNER_NUMBER to get a pairing code instead. .menu/.ping/.alive commands, auto-reconnect.', tags:['session-id','pairing','commands'], stars:870, env:['SESSION_ID','OWNER_NUMBER','PREFIX'] },
  { id:'silva-md', name:'WhatsApp MD Bot', platform:'WhatsApp', runtime:'Node 20', desc:'Silva-style WhatsApp MD bot: SESSION_ID restore or pairing-code fallback, .menu/.ping/.alive/.owner commands, auto-reconnect. Extra MD plugins coming soon.', tags:['md','session-id','pairing','menu'], stars:905, env:['SESSION_ID','PREFIX'] },
  { id:'telegram-md', name:'Telegram MD Bot', platform:'Telegram', runtime:'Node 20', desc:'Telegram MD-style bot via BotFather token: /start, /ping and echo replies, long-polling, auto-restart.', tags:['md','telegram','commands'], stars:640, env:['BOT_TOKEN','PREFIX'] },
  { id:'discord-music', name:'Discord Music Bot', platform:'Discord', runtime:'Node 20', desc:'Discord gateway bot: !ping live today; music queue/play commands are a placeholder — coming soon, not active yet.', tags:['discord','music','gateway'], stars:588, env:['DISCORD_TOKEN','PREFIX'] },
  { id:'python-whatsapp', name:'Python WhatsApp Bot', platform:'WhatsApp', runtime:'Python 3.12', desc:'Placeholder — coming soon. Python WhatsApp runner is not implemented yet; use IAN TECH WhatsApp Bot or Session-ID Bot today.', tags:['python','whatsapp','coming-soon'], stars:300, env:['OWNER_NUMBER','PREFIX'] },
];
export const plans = [
  { name:'Free', price:0, period:'forever', coins:100, bots:1, ram:'256 MB', cpu:'0.25 vCPU', disk:'512 MB', features:['1 bot','Community templates','7-day logs','Pairing code deploy','Community support'] },
  { name:'Week', price:30, period:'7 days', coins:250, bots:3, ram:'512 MB', cpu:'0.5 vCPU', disk:'2 GB', features:['3 bots','Always-on','Live logs','GitHub deploy','M-Pesa top-up'] },
  { name:'Starter', price:130, period:'31 days', coins:1000, bots:5, ram:'1 GB', cpu:'1 vCPU', disk:'5 GB', features:['5 bots','Always-on','30-day logs','Custom env','Health alerts','Referral coins'] },
  { name:'Pro', price:399, period:'31 days', coins:3000, bots:15, ram:'4 GB', cpu:'2 vCPU', disk:'20 GB', features:['15 bots','Priority workers','Metrics + alerts','Daily backups','Custom domain','Team access'] },
  { name:'Power', price:999, period:'31 days', coins:10000, bots:50, ram:'12 GB', cpu:'4 vCPU', disk:'60 GB', features:['50 bots','Dedicated worker','API access','SLA support','White-label panel'] },
];
export const nodeCatalog = [
  { id:'worker-1', name:'Worker 1', region:'Your worker (set WORKER_ID)' },
];
export const addons = [
  { id:'postgres', name:'Managed Postgres', desc:'Neon-backed database with backups', price:'Free tier' },
  { id:'redis', name:'Key-Value / Redis', desc:'Cache, queues and sessions', price:'Free tier' },
  { id:'domain', name:'Custom Domain + SSL', desc:'Connect your domain, auto HTTPS', price:'Included Pro+' },
  { id:'backups', name:'Daily Backups', desc:'Session + files snapshot, 1-click restore', price:'Included Pro+' },
  { id:'alerts', name:'Health Alerts', desc:'Email/WhatsApp alert when a bot goes offline', price:'Included Starter+' },
];
