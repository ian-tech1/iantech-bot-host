-- IanTech Bot Host — production schema (Neon Postgres).
-- Apply once: Neon console > SQL Editor > paste > Run. Idempotent.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       text NOT NULL,
  name        text,
  provider    text NOT NULL,               -- 'github' | 'google'
  provider_id text NOT NULL,
  plan        text NOT NULL DEFAULT 'free',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_id)
);
CREATE INDEX IF NOT EXISTS users_email_idx ON users (email);

CREATE TABLE IF NOT EXISTS bots (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          text NOT NULL,
  template      text NOT NULL,
  platform      text NOT NULL,
  runtime       text NOT NULL DEFAULT 'Node 20',
  node          text NOT NULL DEFAULT 'ke-nairobi-1',
  repo          text,
  status        text NOT NULL DEFAULT 'deploying'
                CHECK (status IN ('deploying','running','stopped','error')),
  env_encrypted text,                      -- AES-256-GCM payload, see lib/secrets.js
  ram_limit_mb  int  NOT NULL DEFAULT 512 CHECK (ram_limit_mb BETWEEN 128 AND 8192),
  auto_restart  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bots_owner_idx ON bots (owner_id, created_at DESC);

CREATE TABLE IF NOT EXISTS wallet_ledger (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_coins int  NOT NULL,              -- + top-up/bonus, - plan/metering
  kind         text NOT NULL,              -- 'mpesa_topup'|'plan'|'referral'|'checkin'|'metering'
  reference    text,                       -- M-Pesa receipt / idempotency key
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS wallet_ledger_reference_uidx
  ON wallet_ledger (reference) WHERE reference IS NOT NULL;
CREATE INDEX IF NOT EXISTS wallet_ledger_owner_idx ON wallet_ledger (owner_id, created_at DESC);

CREATE TABLE IF NOT EXISTS deployments (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bot_id     uuid NOT NULL REFERENCES bots(id) ON DELETE CASCADE,
  owner_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source     text NOT NULL,                -- 'template'|'github'|'redeploy'
  ref        text,                         -- git SHA / branch
  status     text NOT NULL DEFAULT 'queued'
             CHECK (status IN ('queued','building','live','failed')),
  log_tail   text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS deployments_bot_idx ON deployments (bot_id, created_at DESC);
