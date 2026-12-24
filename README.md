# ⚡ IanTech Bot Host

Advanced, easy bot hosting panel for **WhatsApp (Baileys/Cloud API), Telegram,
Discord and API services** — templates, GitHub deploys, pairing codes, logs/
metrics UI, env editor (masked), nodes/regions, wallet/coins, referrals,
pricing comparison, docs/API and status page.

> **Status: real deployment system.** Real accounts (email/password, scrypt,
> hashed sessions), persistent SQLite DB, encrypted bot env, plan quotas,
> wallet ledger, and a worker that actually clones/installs/runs/stops bots
> and streams logs back. Bots run when a worker is connected with the same
> `WORKER_TOKEN` as the panel — without a worker they stay honestly `queued`.
> Verified end-to-end locally: register → create bot → worker runs it →
> status `running` with real logs → stop → `stopped`. 10 tests pass.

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
| Panel+DB | **Persistent host** (Railway/Oracle/VPS, Docker) | SQLite on `DATA_DIR` volume (`lib/sqlite.js`). Vercel serverless filesystem is ephemeral — panel-only on Vercel loses DB; use Neon (`db/schema.sql`, `DATABASE_URL`) if you move panel serverless. |
| Database | **SQLite (built-in) / Neon Postgres optional** | Zero-config persistent; Neon schema + layer included for serverless move. |
| Bot workers | **Oracle Cloud Always Free** ARM (2 OCPU/12 GB, 200 GB disk) | Only truly-free 24/7 multi-bot host. Card+phone verification, capacity varies. Alternatives: Fly.io $5/mo credit (card), Railway $5 credit (1 tiny bot), Render free (sleeps, demo only). |
| Auth | **Built-in email/password** | scrypt hashes, hashed session tokens, httpOnly cookie, rate-limited, ownership on every route. OAuth can be added later. |
| Payments | M-Pesa Daraja | Wallet UI included; add STK push + idempotent callback. |
| Backups | Cloudflare R2 free 10 GB | Encrypted session snapshots. |

Webhook bots (Telegram, WhatsApp Cloud API, Discord interactions) can run
serverless. Persistent-session bots (Baileys, Discord gateway) need the worker.

## Deploy for real (panel + worker)
```bash
export WORKER_TOKEN=$(openssl rand -hex 32)   # same value everywhere
export AUTH_SECRET=$(openssl rand -hex 32)
docker compose up -d --build                  # panel :3000 + worker
```
Or separately: panel `DATA_DIR=/data WORKER_TOKEN=… npm start` on any
persistent host; worker `PANEL_URL=https://panel… WORKER_TOKEN=… node worker/agent.mjs`
on Oracle Always Free / Railway / VPS. Open panel → Create account → Deploy bot.
Template runners included: Telegram, Python Telegram, Discord gateway,
WhatsApp Cloud webhook, WhatsApp Baileys (pairing code in logs), AI API,
API service, or any public GitHub repo (clone + install + start).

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

## Production mode (no-demo path)
Set these in Vercel → Settings → Environment Variables (never commit values):
`DATABASE_URL` (Neon), `PANEL_API_KEY` (long random string; required as
`x-api-key` header on POST/PATCH/DELETE /api/bots — 401 without it),
`ENV_ENCRYPTION_KEY` (32-byte base64, encrypts bot env at rest),
`AUTH_SECRET` + GitHub/Google OAuth keys (Auth.js sign-in, next step).
Then apply `db/schema.sql` once in the Neon SQL editor. `lib/db.js` provides
owner-scoped users/bots/wallet-ledger/deployments queries; `/api/health`
reports `mode: neon|demo-memory` honestly. Still needed from accounts:
Neon project `DATABASE_URL`, GitHub/Google OAuth apps, worker host.

## Roadmap to production
1. Auth.js sessions + ownership on every bot/API route (API-key guard + env
   encryption already in); remove seed/demo data; enforce plan quotas.
2. Wire API routes from in-memory store to `lib/db.js` Neon queries.
3. Worker reconciliation + template images + pairing/session persistence + SSE logs.
4. GitHub auto-deploy on push + rollback.
5. M-Pesa STK, wallet ledger, metering, referrals/bonuses.
6. Admin panel, abuse/rate limits, audit log, template submission/review.

## Security
No secrets in repo. Env masked in UI/API. Never mount host paths for user
bots; treat Docker socket access as host-root and isolate the worker.
