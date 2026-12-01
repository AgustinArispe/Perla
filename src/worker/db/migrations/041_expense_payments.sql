PRAGMA legacy_alter_table=ON;
DROP VIEW customer_collections;
DROP VIEW supplier_payments;
DROP VIEW customer_collection_allocations;
DROP VIEW supplier_payment_allocations;
CREATE TABLE account_payments_v41 (
 id TEXT PRIMARY KEY NOT NULL, operation_key TEXT NOT NULL, payload_hash TEXT NOT NULL,
 party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT,
 business_date TEXT NOT NULL, method TEXT NOT NULL CHECK(method IN ('CASH','DEBIT','CREDIT','TRANSFER','OTHER')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999), note TEXT,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT NOT NULL,
 shift_id TEXT REFERENCES register_shifts(id) ON DELETE RESTRICT, register_movement_id TEXT,
 created_at_utc TEXT NOT NULL, direction TEXT NOT NULL CHECK(direction IN ('IN','OUT')),
 UNIQUE(direction,operation_key), CHECK(direction='OUT' OR party_id IS NOT NULL),
 CHECK((method='CASH' AND shift_id IS NOT NULL) OR (method<>'CASH' AND shift_id IS NULL))
) STRICT;
INSERT INTO account_payments_v41 SELECT * FROM account_payments;
DROP TABLE account_payments;
ALTER TABLE account_payments_v41 RENAME TO account_payments;
CREATE INDEX account_payments_party_date ON account_payments(direction,party_id,business_date DESC,created_at_utc DESC,id);
CREATE TABLE account_payment_allocations_v41 (
 id INTEGER PRIMARY KEY, payment_id TEXT NOT NULL REFERENCES account_payments(id) ON DELETE RESTRICT,
 sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, purchase_id TEXT REFERENCES purchases(id) ON DELETE RESTRICT,
 expense_id TEXT REFERENCES expenses(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
 CHECK((sale_id IS NOT NULL)+(purchase_id IS NOT NULL)+(expense_id IS NOT NULL)=1),
 UNIQUE(payment_id,sale_id), UNIQUE(payment_id,purchase_id), UNIQUE(payment_id,expense_id)
) STRICT;
INSERT INTO account_payment_allocations_v41(id,payment_id,sale_id,purchase_id,amount_cents)
 SELECT id,payment_id,sale_id,purchase_id,amount_cents FROM account_payment_allocations;
DROP TABLE account_payment_allocations;
ALTER TABLE account_payment_allocations_v41 RENAME TO account_payment_allocations;
CREATE INDEX account_allocations_sale ON account_payment_allocations(sale_id,payment_id) WHERE sale_id IS NOT NULL;
CREATE INDEX account_allocations_purchase ON account_payment_allocations(purchase_id,payment_id) WHERE purchase_id IS NOT NULL;
CREATE INDEX account_allocations_expense ON account_payment_allocations(expense_id,payment_id) WHERE expense_id IS NOT NULL;
CREATE VIEW customer_collections AS SELECT id,operation_key,payload_hash,party_id customer_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc FROM account_payments WHERE direction='IN';
CREATE VIEW supplier_payments AS SELECT p.id,p.operation_key,p.payload_hash,p.party_id supplier_id,p.business_date,p.method,p.amount_cents,p.note,p.actor_user_id,p.actor_name,p.shift_id,p.register_movement_id,p.created_at_utc FROM account_payments p WHERE p.direction='OUT' AND p.party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.expense_id IS NOT NULL);
CREATE VIEW customer_collection_allocations AS SELECT payment_id collection_id,sale_id,amount_cents FROM account_payment_allocations WHERE sale_id IS NOT NULL;
CREATE VIEW supplier_payment_allocations AS SELECT payment_id,purchase_id,amount_cents FROM account_payment_allocations WHERE purchase_id IS NOT NULL;
CREATE TRIGGER account_payment_party_insert BEFORE INSERT ON account_payments BEGIN
 SELECT CASE WHEN NEW.party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.party_id AND CASE NEW.direction WHEN 'IN' THEN is_customer ELSE is_supplier END=1) THEN RAISE(ABORT,'El pago requiere el tipo de contraparte correspondiente') END;
 SELECT CASE WHEN NEW.direction='OUT' AND NEW.note IS NOT NULL AND length(NEW.note) NOT BETWEEN 1 AND 240 THEN RAISE(ABORT,'La nota de pago es inválida') END;
END;
CREATE TRIGGER account_payment_identity_update BEFORE UPDATE OF direction,party_id ON account_payments WHEN NEW.direction<>OLD.direction OR NEW.party_id IS NOT OLD.party_id BEGIN SELECT RAISE(ABORT,'El sentido y titular del pago son inmutables'); END;
CREATE TRIGGER account_payment_note_insert BEFORE INSERT ON account_payments BEGIN SELECT CASE WHEN NEW.direction='OUT' AND NEW.note IS NOT NULL AND length(NEW.note) NOT BETWEEN 1 AND 240 THEN RAISE(ABORT,'La nota de pago es inválida') END; END;
CREATE TRIGGER account_payment_note_update BEFORE UPDATE ON account_payments BEGIN SELECT CASE WHEN NEW.direction='OUT' AND NEW.note IS NOT NULL AND length(NEW.note) NOT BETWEEN 1 AND 240 THEN RAISE(ABORT,'La nota de pago es inválida') END; END;
CREATE TRIGGER account_allocation_document_insert BEFORE INSERT ON account_payment_allocations BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM account_payments p LEFT JOIN sales s ON s.id=NEW.sale_id LEFT JOIN purchases b ON b.id=NEW.purchase_id LEFT JOIN expenses e ON e.id=NEW.expense_id WHERE p.id=NEW.payment_id AND ((p.direction='IN' AND s.document_type='SALE' AND s.debt_party_id=p.party_id AND s.debt_status IS NOT NULL) OR (p.direction='OUT' AND b.debt_party_id=p.party_id AND b.debt_status IS NOT NULL) OR (p.direction='OUT' AND e.status='POSTED' AND e.party_id IS p.party_id))) THEN RAISE(ABORT,'La imputación no corresponde al pago y su cuenta') END;
END;
CREATE TRIGGER account_allocation_immutable_update BEFORE UPDATE ON account_payment_allocations BEGIN SELECT RAISE(ABORT,'La imputación es inmutable'); END;
PRAGMA legacy_alter_table=OFF;
