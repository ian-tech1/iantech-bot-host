# IanTech Bot Worker

Real worker: polls the panel job queue, prepares each bot (GitHub clone or
built-in template in `templates/`), installs dependencies, spawns and
supervises the process, streams logs to the panel, auto-restarts on crash
with backoff, and stops/deletes on command. Serves `GET /health`.

## Run
```bash
PANEL_URL=https://your-panel.example.com WORKER_TOKEN=<same as panel> node agent.mjs
# or: docker compose up -d worker   (from repo root)
```
Railway: deploy repo with Root Directory `worker`, set `PANEL_URL` +
`WORKER_TOKEN`, healthcheck `/health`. Oracle Always Free: run the Docker
image or `node agent.mjs` under systemd. Add a persistent volume at
`WORKER_DATA_DIR` (`/data` in Docker) so bot files/sessions survive restarts.

## Env
| Variable | Value |
|---|---|
| `PANEL_URL` | Panel base URL (HTTPS in production) |
| `WORKER_TOKEN` | Shared secret, identical on panel and worker |
| `WORKER_ID` / `WORKER_REGION` | Shown on panel Servers/Status pages |
| `WORKER_MODE` | `process` (default) or `docker` (container per bot) |
| `WORKER_DATA_DIR` | Bot files/sessions directory |
| `PORT` | Health server port (default 8080) |

## Security
Bots are untrusted code. Run the worker on its own VM/container, prefer
`WORKER_MODE=docker`, block cloud-metadata/private egress, and never run it
on a machine holding other secrets. Env values arrive only over the
token-authenticated panel channel and are written `0600`.
