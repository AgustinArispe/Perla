-- DRAFT: no registrar hasta integrar todos los circuitos y verificar migraciones previas.
CREATE TABLE fund_accounts (
  id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  opening_date TEXT NOT NULL, opening_cents INTEGER NOT NULL CHECK(opening_cents>=0),
  created_at_utc TEXT NOT NULL, actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT
) STRICT;
CREATE TABLE fund_movements (
  id TEXT PRIMARY KEY NOT NULL, account_id TEXT NOT NULL REFERENCES fund_accounts(id) ON DELETE RESTRICT,
  operation_key TEXT NOT NULL, payload_hash TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('OPENING','TRANSFER_IN','TRANSFER_OUT','MANUAL_IN','MANUAL_OUT','REFUND_IN')),
  amount_cents INTEGER NOT NULL CHECK(amount_cents>=0), business_date TEXT NOT NULL,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, created_at_utc TEXT NOT NULL,
  reconcile_reference TEXT, reconcile_date TEXT, reconcile_revision INTEGER NOT NULL DEFAULT 0, reason TEXT,
  expense_id TEXT UNIQUE REFERENCES expenses(id) ON DELETE RESTRICT,
  account_payment_id TEXT UNIQUE REFERENCES account_payments(id) ON DELETE RESTRICT,
  sale_payment_id TEXT UNIQUE REFERENCES sale_payments(id) ON DELETE RESTRICT,
  sale_void_payment_id TEXT UNIQUE REFERENCES sale_payments(id) ON DELETE RESTRICT,
  register_movement_id TEXT UNIQUE REFERENCES register_movements(id) ON DELETE RESTRICT,
  reverses_id TEXT UNIQUE REFERENCES fund_movements(id) ON DELETE RESTRICT,
  CHECK((kind='REFUND_IN')=(reverses_id IS NOT NULL)),
  CHECK(expense_id IS NULL OR kind='MANUAL_OUT'),
  CHECK((reconcile_reference IS NULL AND reconcile_date IS NULL) OR (reconcile_reference IS NOT NULL AND reconcile_date IS NOT NULL)),
  UNIQUE(operation_key,kind)
) STRICT;
CREATE INDEX fund_movements_account_date ON fund_movements(account_id,business_date DESC,id DESC);
CREATE INDEX fund_unlinked_payments_date ON account_payments(business_date DESC,id DESC) WHERE method<>'CASH';
CREATE TRIGGER fund_movements_no_update BEFORE UPDATE ON fund_movements WHEN NEW.id IS NOT OLD.id OR NEW.account_id IS NOT OLD.account_id OR NEW.operation_key IS NOT OLD.operation_key OR NEW.payload_hash IS NOT OLD.payload_hash OR NEW.kind IS NOT OLD.kind OR NEW.amount_cents IS NOT OLD.amount_cents OR NEW.business_date IS NOT OLD.business_date OR NEW.actor_user_id IS NOT OLD.actor_user_id OR NEW.created_at_utc IS NOT OLD.created_at_utc OR NEW.reason IS NOT OLD.reason OR NEW.expense_id IS NOT OLD.expense_id OR NEW.account_payment_id IS NOT OLD.account_payment_id OR NEW.sale_payment_id IS NOT OLD.sale_payment_id OR NEW.sale_void_payment_id IS NOT OLD.sale_void_payment_id OR NEW.register_movement_id IS NOT OLD.register_movement_id OR NEW.reverses_id IS NOT OLD.reverses_id BEGIN SELECT RAISE(ABORT,'Movimiento inmutable'); END;
CREATE TRIGGER fund_movements_no_delete BEFORE DELETE ON fund_movements BEGIN SELECT RAISE(ABORT,'Movimiento inmutable'); END;
