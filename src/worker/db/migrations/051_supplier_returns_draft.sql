-- Borrador M3: no registrar hasta integrar stock, cuentas y recuperos.
CREATE TABLE supplier_returns (
 id TEXT PRIMARY KEY NOT NULL,
 supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SENT','CLOSED','CANCELLED')),
 reason TEXT NOT NULL CHECK(length(reason) BETWEEN 3 AND 240),
 cancellation_reason TEXT CHECK(cancellation_reason IS NULL OR length(cancellation_reason) BETWEEN 3 AND 240),
 location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)
) STRICT;
CREATE INDEX supplier_returns_supplier_status ON supplier_returns(supplier_id,status,created_at_utc DESC,id);
CREATE INDEX supplier_returns_supplier_date ON supplier_returns(supplier_id,created_at_utc DESC,id DESC);
CREATE TABLE supplier_return_lines (
 id TEXT PRIMARY KEY NOT NULL,
 return_id TEXT NOT NULL REFERENCES supplier_returns(id) ON DELETE RESTRICT,
 purchase_item_id TEXT NOT NULL REFERENCES purchase_items(id) ON DELETE RESTRICT,
 lot_id TEXT REFERENCES inventory_lots(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 UNIQUE(return_id,purchase_item_id,lot_id)
) STRICT;
CREATE INDEX supplier_return_lines_purchase ON supplier_return_lines(purchase_item_id,return_id);
CREATE TABLE supplier_return_settlements (
 id TEXT PRIMARY KEY NOT NULL,
 return_line_id TEXT NOT NULL REFERENCES supplier_return_lines(id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('CREDIT','REPLACEMENT','REJECTED','LOSS','RETURNED')),
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 amount_cents INTEGER NOT NULL DEFAULT 0 CHECK(amount_cents>=0),
 invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 replacement_item_id TEXT REFERENCES purchase_items(id) ON DELETE RESTRICT,
 reason TEXT,
 operation_key TEXT NOT NULL UNIQUE,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL
) STRICT;
CREATE INDEX supplier_return_settlements_line ON supplier_return_settlements(return_line_id);
CREATE TABLE supplier_return_credit_balances (
 id TEXT PRIMARY KEY NOT NULL REFERENCES supplier_return_settlements(id) ON DELETE RESTRICT,
 supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 balance_cents INTEGER NOT NULL CHECK(balance_cents>=0 AND balance_cents<=amount_cents)
) STRICT;
CREATE INDEX supplier_return_credit_supplier ON supplier_return_credit_balances(supplier_id,balance_cents,id);
CREATE TABLE supplier_return_credit_applications (
 id TEXT PRIMARY KEY NOT NULL, credit_id TEXT NOT NULL REFERENCES supplier_return_credit_balances(id) ON DELETE RESTRICT,
 invoice_id TEXT NOT NULL REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0), operation_key TEXT NOT NULL UNIQUE,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, created_at_utc TEXT NOT NULL,
 reversed_at_utc TEXT, reversal_reason TEXT CHECK(reversal_reason IS NULL OR length(reversal_reason) BETWEEN 3 AND 240),
 reversal_actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
 CHECK((reversed_at_utc IS NULL AND reversal_reason IS NULL AND reversal_actor_user_id IS NULL) OR
       (reversed_at_utc IS NOT NULL AND reversal_reason IS NOT NULL AND reversal_actor_user_id IS NOT NULL))
) STRICT;
CREATE INDEX supplier_return_credit_application_invoice ON supplier_return_credit_applications(invoice_id,credit_id);
CREATE INDEX supplier_return_credit_application_history ON supplier_return_credit_applications(credit_id,created_at_utc DESC,id DESC);
CREATE TRIGGER supplier_return_credit_application_no_update BEFORE UPDATE ON supplier_return_credit_applications
WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR NEW.reversal_reason IS NULL OR NEW.reversal_actor_user_id IS NULL
 OR NEW.id IS NOT OLD.id OR NEW.credit_id IS NOT OLD.credit_id OR NEW.invoice_id IS NOT OLD.invoice_id
 OR NEW.amount_cents IS NOT OLD.amount_cents OR NEW.operation_key IS NOT OLD.operation_key
 OR NEW.actor_user_id IS NOT OLD.actor_user_id OR NEW.created_at_utc IS NOT OLD.created_at_utc
BEGIN SELECT RAISE(ABORT,'La imputación es inmutable'); END;
CREATE TRIGGER supplier_return_credit_application_insert_active BEFORE INSERT ON supplier_return_credit_applications
WHEN NEW.reversed_at_utc IS NOT NULL OR NEW.reversal_reason IS NOT NULL OR NEW.reversal_actor_user_id IS NOT NULL
BEGIN SELECT RAISE(ABORT,'La imputación debe comenzar activa'); END;
CREATE TRIGGER supplier_return_credit_application_no_delete BEFORE DELETE ON supplier_return_credit_applications BEGIN SELECT RAISE(ABORT,'La imputación es inmutable'); END;
CREATE UNIQUE INDEX supplier_return_replacement_item ON supplier_return_settlements(replacement_item_id) WHERE replacement_item_id IS NOT NULL;
CREATE TRIGGER supplier_return_replacement_no_invoice BEFORE INSERT ON invoice_receipt_allocations
WHEN EXISTS(SELECT 1 FROM supplier_return_settlements WHERE replacement_item_id=NEW.purchase_item_id) BEGIN
 SELECT RAISE(ABORT,'La reposición sin cargo no puede facturarse');
END;
CREATE TRIGGER supplier_return_replacement_no_void BEFORE UPDATE OF status ON purchases
WHEN NEW.status='VOIDED' AND EXISTS(SELECT 1 FROM supplier_return_settlements s JOIN purchase_items i ON i.id=s.replacement_item_id WHERE i.purchase_id=NEW.id) BEGIN
 SELECT RAISE(ABORT,'La reposición está vinculada a una devolución');
END;
CREATE TRIGGER supplier_return_settlement_no_update BEFORE UPDATE ON supplier_return_settlements BEGIN
 SELECT RAISE(ABORT,'La resolución es inmutable');
END;
CREATE TRIGGER supplier_return_settlement_no_delete BEFORE DELETE ON supplier_return_settlements BEGIN
 SELECT RAISE(ABORT,'La resolución es inmutable');
END;
