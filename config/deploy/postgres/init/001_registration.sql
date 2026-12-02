-- State that must survive a restart. The bus (Mosquitto) only carries events and keeps nothing.
CREATE TABLE IF NOT EXISTS rate_limit_hit (
  key text NOT NULL,
  hit_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_limit_hit_key ON rate_limit_hit (key, hit_at);

CREATE TABLE IF NOT EXISTS rate_limit_block (
  key text PRIMARY KEY,
  blocked_until timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS pending_registration (
  token_sha256 text PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  used_at timestamptz
);
