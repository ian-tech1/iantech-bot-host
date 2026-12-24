export default function Page(){ return <main>
  <h1>Docs & API</h1>
  <p className="lead">Deploy in 3 steps: pick a template or paste a GitHub repo → add env variables → deploy. WhatsApp bots show a pairing code; Telegram/Discord use your bot token.</p>
  <section className="card"><h2>API</h2><div className="logs">{`GET    /api/health
GET    /api/templates
GET    /api/metrics
GET    /api/nodes
GET    /api/wallet
GET    /api/activity
GET    /api/bots
POST   /api/bots            {name, template, repo?, node?, env}
PATCH  /api/bots/:id        {action: start|stop|restart|redeploy}
DELETE /api/bots/:id`}</div></section>
  <section className="card"><h2>app.json (GitHub deploys)</h2><div className="logs">{`{
  "name": "my-bot",
  "runtime": "node20",
  "start": "node index.js",
  "env": { "PREFIX": { "required": true } },
  "resources": { "ramMb": 512, "cpu": 0.5 }
}`}</div></section>
  <section className="card"><h2>Honest architecture</h2>
    <p>This panel runs free on Vercel. Long-lived bots (WhatsApp Baileys, Discord gateway) need an always-on worker — the free path is an Oracle Cloud Always Free VM (2 OCPU / 12 GB) running the included Docker worker. Webhook bots (Telegram, WhatsApp Cloud API) can run serverless. See README for the full free setup.</p>
  </section>
</main>; }
