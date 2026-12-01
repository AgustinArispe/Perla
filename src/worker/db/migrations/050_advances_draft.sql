-- Borrador no registrado: depende de la migración 045 y requiere integrar
-- devoluciones, reversión e historial antes de habilitar anticipos.
ALTER TABLE account_payments ADD COLUMN is_advance INTEGER NOT NULL DEFAULT 0 CHECK(is_advance IN (0,1));
ALTER TABLE account_payments ADD COLUMN advance_parent_id TEXT REFERENCES account_payments(id) ON DELETE RESTRICT;
CREATE INDEX account_payments_advance_parent ON account_payments(advance_parent_id) WHERE advance_parent_id IS NOT NULL;
CREATE INDEX account_payments_advance_party ON account_payments(party_id,direction,id) WHERE is_advance=1;
CREATE INDEX account_payments_advance_page ON account_payments(party_id,direction,created_at_utc DESC,id DESC) WHERE is_advance=1;
DROP TRIGGER account_payment_party_insert;
CREATE TRIGGER account_payment_party_insert BEFORE INSERT ON account_payments BEGIN
 SELECT CASE WHEN NEW.advance_parent_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM account_payments parent
 WHERE parent.id=NEW.advance_parent_id AND parent.is_advance=1 AND parent.party_id=NEW.party_id AND parent.direction<>NEW.direction)
 THEN RAISE(ABORT,'El reintegro no corresponde al anticipo') END;
 SELECT CASE WHEN NEW.advance_parent_id IS NULL AND NEW.party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.party_id AND CASE NEW.direction WHEN 'IN' THEN is_customer ELSE is_supplier END=1)
 THEN RAISE(ABORT,'El pago requiere el tipo de contraparte correspondiente') END;
END;
DROP VIEW customer_collection_allocations;
DROP VIEW customer_collections;
DROP VIEW supplier_payment_allocations;
DROP VIEW supplier_payments;
DROP TRIGGER account_allocation_document_insert;
DROP TRIGGER account_allocation_immutable_update;
DROP TRIGGER account_allocation_immutable_delete;
CREATE TABLE account_payment_allocations_v50 (
 id INTEGER PRIMARY KEY, payment_id TEXT NOT NULL REFERENCES account_payments(id) ON DELETE RESTRICT,
 sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, expense_id TEXT REFERENCES expenses(id) ON DELETE RESTRICT,
 invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
 reversal_key TEXT, reversal_hash TEXT, reversal_reason TEXT, reversed_at_utc TEXT,
 CHECK((sale_id IS NOT NULL)+(invoice_id IS NOT NULL)+(expense_id IS NOT NULL)=1),
 CHECK((reversal_key IS NULL AND reversal_hash IS NULL AND reversal_reason IS NULL AND reversed_at_utc IS NULL)
    OR (reversal_key IS NOT NULL AND reversal_hash IS NOT NULL AND length(reversal_reason) BETWEEN 3 AND 240 AND reversed_at_utc IS NOT NULL))
) STRICT;
INSERT INTO account_payment_allocations_v50(id,payment_id,sale_id,expense_id,invoice_id,amount_cents)
 SELECT id,payment_id,sale_id,expense_id,invoice_id,amount_cents FROM account_payment_allocations;
DROP TABLE account_payment_allocations;
ALTER TABLE account_payment_allocations_v50 RENAME TO account_payment_allocations;
CREATE UNIQUE INDEX allocation_active_sale ON account_payment_allocations(payment_id,sale_id) WHERE sale_id IS NOT NULL AND reversed_at_utc IS NULL;
CREATE UNIQUE INDEX allocation_active_invoice ON account_payment_allocations(payment_id,invoice_id) WHERE invoice_id IS NOT NULL AND reversed_at_utc IS NULL;
CREATE UNIQUE INDEX allocation_active_expense ON account_payment_allocations(payment_id,expense_id) WHERE expense_id IS NOT NULL AND reversed_at_utc IS NULL;
CREATE UNIQUE INDEX allocation_reversal_key ON account_payment_allocations(reversal_key) WHERE reversal_key IS NOT NULL;
CREATE INDEX account_allocations_sale ON account_payment_allocations(sale_id,payment_id) WHERE sale_id IS NOT NULL;
CREATE INDEX account_allocations_expense ON account_payment_allocations(expense_id,payment_id) WHERE expense_id IS NOT NULL;
CREATE INDEX account_allocations_invoice ON account_payment_allocations(invoice_id,payment_id) WHERE invoice_id IS NOT NULL;
CREATE INDEX account_allocations_active_payment ON account_payment_allocations(payment_id) WHERE reversed_at_utc IS NULL;
CREATE VIEW customer_collection_allocations AS SELECT a.payment_id collection_id,a.sale_id,a.amount_cents FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.sale_id IS NOT NULL AND a.reversed_at_utc IS NULL AND p.is_advance=0;
CREATE VIEW customer_collections AS SELECT id,operation_key,payload_hash,party_id customer_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc FROM account_payments WHERE direction='IN' AND advance_parent_id IS NULL AND is_advance=0;
CREATE VIEW supplier_payment_allocations AS SELECT a.payment_id,a.invoice_id purchase_id,a.amount_cents FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.invoice_id IS NOT NULL AND a.reversed_at_utc IS NULL AND p.is_advance=0;
CREATE VIEW supplier_payments AS SELECT p.id,p.operation_key,p.payload_hash,p.party_id supplier_id,p.business_date,p.method,p.amount_cents,p.note,p.actor_user_id,p.actor_name,p.shift_id,p.register_movement_id,p.created_at_utc FROM account_payments p WHERE p.direction='OUT' AND p.party_id IS NOT NULL AND p.advance_parent_id IS NULL AND p.is_advance=0 AND NOT EXISTS(SELECT 1 FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.expense_id IS NOT NULL);
CREATE TRIGGER account_allocation_document_insert BEFORE INSERT ON account_payment_allocations BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM account_payments p LEFT JOIN sales s ON s.id=NEW.sale_id
 LEFT JOIN supplier_invoices i ON i.id=NEW.invoice_id LEFT JOIN expenses e ON e.id=NEW.expense_id
 WHERE p.id=NEW.payment_id AND ((p.direction='IN' AND s.document_type='SALE' AND s.debt_party_id=p.party_id AND s.debt_status IS NOT NULL)
 OR (p.direction='OUT' AND i.supplier_id=p.party_id AND i.status='POSTED') OR (p.direction='OUT' AND e.status='POSTED' AND e.party_id IS p.party_id)))
 THEN RAISE(ABORT,'La imputación no corresponde al pago y su cuenta') END;
END;
CREATE TRIGGER account_allocation_immutable_update BEFORE UPDATE ON account_payment_allocations BEGIN
 SELECT CASE WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR
 NEW.id IS NOT OLD.id OR NEW.payment_id IS NOT OLD.payment_id OR NEW.sale_id IS NOT OLD.sale_id OR
 NEW.invoice_id IS NOT OLD.invoice_id OR NEW.expense_id IS NOT OLD.expense_id OR NEW.amount_cents IS NOT OLD.amount_cents OR
 NOT EXISTS(SELECT 1 FROM account_payments p WHERE p.id=OLD.payment_id AND p.is_advance=1)
 THEN RAISE(ABORT,'La imputación es inmutable') END;
END;
CREATE TRIGGER account_allocation_immutable_delete BEFORE DELETE ON account_payment_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable'); END;
CREATE TRIGGER advances_sale_void_guard BEFORE UPDATE OF status ON sales
WHEN NEW.status='VOIDED' AND OLD.status<>'VOIDED' AND EXISTS(
 SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id
 WHERE a.sale_id=OLD.id AND a.reversed_at_utc IS NULL AND p.is_advance=1)
BEGIN SELECT RAISE(ABORT,'Revertí primero el anticipo aplicado a la venta'); END;
CREATE TRIGGER advances_sale_return_guard BEFORE INSERT ON sales
WHEN NEW.document_type='RETURN' AND EXISTS(
 SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id
 WHERE a.sale_id=NEW.original_sale_id AND a.reversed_at_utc IS NULL AND p.is_advance=1)
BEGIN SELECT RAISE(ABORT,'Revertí primero el anticipo aplicado a la venta'); END;
CREATE TRIGGER advances_invoice_void_guard BEFORE UPDATE OF status ON supplier_invoices
WHEN NEW.status='REVERSED' AND OLD.status<>'REVERSED' AND EXISTS(
 SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id
 WHERE a.invoice_id=OLD.id AND a.reversed_at_utc IS NULL AND p.is_advance=1)
BEGIN SELECT RAISE(ABORT,'Revertí primero el anticipo aplicado a la factura'); END;
