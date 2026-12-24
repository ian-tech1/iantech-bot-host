# ⚡ IanTech Bot Host

Advanced, easy bot hosting panel for **WhatsApp (Baileys/Cloud API), Telegram,
Discord and API services** — templates, GitHub deploys, pairing codes, logs/
metrics UI, env editor (masked), nodes/regions, wallet/coins, referrals,
pricing comparison, docs/API and status page.

> **Status: preview panel.** The UI + API run free on Vercel with demo data.
> Bots do **not** run until the worker (below) + auth + database are connected.
> Do not paste real bot tokens / WhatsApp session IDs into the demo.

## Why it's stronger than SilvaTech / Junex / Nodex / GuruTech
Public-page comparison, 24 Dec 2026 (Junex templates login-gated, Nodex app-only):

| Feature | IanTech | SilvaTech | GuruTech |
|---|---|---|---|
| Free plan | ✅ 1 bot | ❌ | trial coins |
| Weekly | **KES 30/7d** | KES 40/7d | 8 GRT/3d |
| Monthly | KES 130/31d | KES 130/31d | 68 GRT/30d |
| WhatsApp+Telegram+Discord+API | ✅ | ✅ | WhatsApp only |
| GitHub deploy + app.json | ✅ | ✅ | ❌ |
| Pairing code | ✅ | — | session ID |
| Nodes/regions, wallet, referrals, API/docs | ✅ | partial | partial |

## Run locally
```bash
npm ci
npm test
npm run dev   # http://localhost:3000
```

## Free architecture (honest)
| Layer | Free choice | Notes |
|---|---|---|
| Panel | **Vercel Hobby** (this app) | Serverless: cannot run long-lived bots. Hobby is non-commercial — charging users needs Pro or Cloudflare Pages. |
| Database | **Neon Postgres free** | 100 CU-h/mo, 1 GB. Replace in-memory `lib/store.js`; don't poll DB 24/7 or quota burns. Supabase free pauses when idle. |
| Bot workers | **Oracle Cloud Always Free** ARM (2 OCPU/12 GB, 200 GB disk) | Only truly-free 24/7 multi-bot host. Card+phone verification, capacity varies. Alternatives: Fly.io $5/mo credit (card), Railway $5 credit (1 tiny bot), Render free (sleeps, demo only). |
| Auth | Auth.js + GitHub/Google OAuth | Set `AUTH_*`; login page is placeholder until then. |
| Payments | M-Pesa Daraja | Wallet UI included; add STK push + idempotent callback. |
| Backups | Cloudflare R2 free 10 GB | Encrypted session snapshots. |

Webhook bots (Telegram, WhatsApp Cloud API, Discord interactions) can run
serverless. Persistent-session bots (Baileys, Discord gateway) need the worker.

## Deploy panel to Vercel (free)
1. Push to GitHub (`ian-tech1/iantech-bot-host`).
2. Vercel → New Project → import repo → Deploy. No env needed for demo.
3. Production: add Neon `DATABASE_URL`, `AUTH_SECRET`, OAuth keys, Daraja keys.

## Deploy worker (Oracle Always Free)
```bash
docker compose up -d worker   # set PANEL_URL (HTTPS) + WORKER_TOKEN
```
Worker runs each bot as an isolated container: memory/CPU/pids limits,
cap-drop ALL, no-new-privileges, read-only rootfs, non-root user, session
volume. Still required before untrusted bots: egress firewall (block cloud
metadata/private ranges), digest-pinned template images, per-worker hashed
tokens verified by the panel, log streaming, plan quota enforcement.

## API
`GET /api/health|templates|metrics|nodes|wallet|activity|bots`
`POST /api/bots` · `PATCH/DELETE /api/bots/:id` (`start|stop|restart|redeploy`)
Env values are **masked** in every API response.

## Roadmap to production
1. Auth.js + ownership on every bot/API route; encrypt env at rest.
2. Neon + Drizzle persistence; remove seed/demo data; enforce plan quotas.
3. Worker reconciliation + template images + pairing/session persistence + SSE logs.
4. GitHub auto-deploy on push + rollback.
5. M-Pesa STK, wallet ledger, metering, referrals/bonuses.
6. Admin panel, abuse/rate limits, audit log, template submission/review.

## Security
No secrets in repo. Env masked in UI/API. Never mount host paths for user
bots; treat Docker socket access as host-root and isolate the worker.
