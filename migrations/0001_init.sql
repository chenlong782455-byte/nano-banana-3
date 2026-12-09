-- 0001_init: six tables per backend contract (no prompt text is ever stored).
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  google_sub TEXT UNIQUE,
  email TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS credit_usage (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL,
  period_start TEXT NOT NULL,
  credits_used INTEGER NOT NULL DEFAULT 0,
  UNIQUE(subject_id, period_start)
);
CREATE TABLE IF NOT EXISTS plans_orders (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  tier TEXT NOT NULL,
  status TEXT NOT NULL,
  stripe_order_id TEXT,
  period_start TEXT,
  remaining_credits INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS generations (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL,
  aspect_ratio TEXT NOT NULL,
  resolution TEXT NOT NULL,
  credits_spent INTEGER NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_generations_expires ON generations(expires_at);
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);
