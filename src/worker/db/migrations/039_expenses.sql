CREATE TABLE expenses (
  id TEXT PRIMARY KEY NOT NULL,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  business_date TEXT NOT NULL,
  category TEXT NOT NULL CHECK(length(category) BETWEEN 1 AND 100),
  description TEXT NOT NULL CHECK(length(description) BETWEEN 1 AND 240),
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  balance_cents INTEGER NOT NULL CHECK(balance_cents BETWEEN 0 AND amount_cents),
  party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT,
  reference TEXT,
  status TEXT NOT NULL CHECK(status IN ('POSTED','REVERSED')),
  revision INTEGER NOT NULL DEFAULT 1,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL,
  reversed_at_utc TEXT,
  reverse_reason TEXT,
  CHECK((status='POSTED' AND reversed_at_utc IS NULL AND reverse_reason IS NULL) OR
        (status='REVERSED' AND reversed_at_utc IS NOT NULL AND reverse_reason IS NOT NULL))
) STRICT;
CREATE INDEX expenses_date_status ON expenses(business_date,status,id);
