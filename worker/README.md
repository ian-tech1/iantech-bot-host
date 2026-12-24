# IanTech Bot Worker

One real bot per process/container. No dependencies for Telegram; WhatsApp
uses Baileys only if installed. Always serves `GET /health` for
Railway/Render healthchecks. Secrets are never logged.

## Run locally
```bash
cd worker
BOT_TYPE=telegram BOT_TOKEN=<from @BotFather> node agent.mjs
# then message your bot: /start  /ping  /help
curl localhost:8080/health
```

## Railway deployment
1. New Railway project → Deploy from GitHub repo `ian-tech1/iantech-bot-host`,
   set **Root Directory = `worker`** (uses `worker/Dockerfile` + `railway.json`,
   healthcheck `/health`).
2. Set variables (below), deploy, check `/health` shows `"bot":"running"`.
3. Railway free credit is finite — one small always-on bot; watch usage.
   A bot holding a connection (Telegram polling / WhatsApp socket) stays
   awake but consumes credit continuously.

### Environment variables
| Variable | Needed for | Value |
|---|---|---|
| `BOT_TYPE` | all | `telegram` or `whatsapp` (default `panel`) |
| `BOT_TOKEN` | telegram | Token from @BotFather. Never share/commit it. |
| `OWNER_NUMBER` | whatsapp | Owner phone, digits only with country code, e.g. `2547XXXXXXXX` |
| `PREFIX` | whatsapp | Command prefix, default `.` (`.ping`, `.menu`) |
| `SESSION_DIR` | whatsapp | Persistent session path, e.g. `/session` on a Railway volume |
| `PORT` | all | Set automatically by Railway; health server port |
| `PANEL_URL` | panel mode | IanTech panel base URL to poll for bot state |
| `WORKER_TOKEN` | panel mode | Shared secret the panel expects from workers |

## Telegram
Long-polling via the Bot API (`getUpdates`/`sendMessage`, plain `fetch`).
Replies to `/start`, `/ping`, `/help`; other messages are ignored.
Only run **one** instance per token — a second poller causes HTTP 409
conflicts (the worker backs off and retries automatically).

## WhatsApp (Baileys)
Baileys is an **optional** dependency — it is not bundled, because it is
heavy and unofficial WhatsApp automation carries account-ban/ToS risk.
To enable:
```bash
cd worker
npm install @whiskeysockets/baileys
```
Then set `BOT_TYPE=whatsapp`, `OWNER_NUMBER=2547XXXXXXXX`, and attach a
**persistent volume** mounted at `SESSION_DIR` (Railway: service → Volumes;
without it the session is lost on every redeploy and you must re-pair).
On first start the worker logs a **pairing code**: on the phone open
WhatsApp → Linked devices → Link a device → *Link with phone number
instead*, and enter the code. Commands: `.ping`, `.menu`.
If Baileys is not installed the worker stays up on `/health` with
`"bot":"waiting-config"` and logs these instructions instead of crashing.

## Panel mode
With no `BOT_TYPE`, the worker polls `PANEL_URL/api/bots` every 15s
(`Authorization: Bearer $WORKER_TOKEN`) and logs desired bot state.
`dockerArgs()` exports the hardened per-bot container spec (memory/CPU/
pids limits, cap-drop ALL, no-new-privileges, read-only rootfs, non-root,
session volume) for a Docker host such as Oracle Always Free.
