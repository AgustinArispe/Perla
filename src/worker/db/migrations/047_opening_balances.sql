-- Draft: do not register until balances participate in account settlement and agenda.
ALTER TABLE import_batches ADD COLUMN opening_total_rows INTEGER
  CHECK(opening_total_rows IS NULL OR (opening_total_rows > 0 AND rows_applied <= opening_total_rows));
CREATE TABLE opening_balances (
  id TEXT PRIMARY KEY NOT NULL,
  batch_id TEXT NOT NULL REFERENCES import_batches(id) ON DELETE RESTRICT,
  row_number INTEGER NOT NULL CHECK(row_number >= 2),
  party_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
  direction TEXT NOT NULL CHECK(direction IN ('RECEIVABLE','PAYABLE','CUSTOMER_CREDIT','SUPPLIER_CREDIT')),
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  balance_cents INTEGER NOT NULL CHECK(balance_cents BETWEEN 0 AND amount_cents),
  business_date TEXT NOT NULL,
  due_on TEXT,
  due_revision INTEGER NOT NULL DEFAULT 1 CHECK(due_revision>0),
  UNIQUE(batch_id,row_number)
) STRICT;
CREATE INDEX opening_balances_party ON opening_balances(party_id,direction,business_date,id);
CREATE INDEX opening_balances_pending ON opening_balances(direction,business_date,id) WHERE balance_cents>0;

CREATE TABLE opening_credit_allocations (
  id TEXT PRIMARY KEY NOT NULL,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  credit_id TEXT NOT NULL REFERENCES opening_balances(id) ON DELETE RESTRICT,
  target_id TEXT REFERENCES opening_balances(id) ON DELETE RESTRICT,
  invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
  sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  created_at_utc TEXT NOT NULL,
  reversal_operation_key TEXT UNIQUE,
  reversal_payload_hash TEXT,
  reversed_at_utc TEXT,
  reversal_reason TEXT,
  CHECK((reversal_operation_key IS NULL AND reversal_payload_hash IS NULL AND reversed_at_utc IS NULL AND reversal_reason IS NULL) OR
        (reversal_operation_key IS NOT NULL AND reversal_payload_hash IS NOT NULL AND reversed_at_utc IS NOT NULL AND reversal_reason IS NOT NULL)),
  CHECK((target_id IS NOT NULL)+(invoice_id IS NOT NULL)+(sale_id IS NOT NULL)=1),
  CHECK(target_id IS NULL OR credit_id<>target_id)
) STRICT;
CREATE INDEX opening_credit_allocations_credit ON opening_credit_allocations(credit_id);
CREATE INDEX opening_credit_allocations_target ON opening_credit_allocations(target_id);
CREATE TRIGGER opening_credit_allocation_validate BEFORE INSERT ON opening_credit_allocations WHEN NEW.target_id IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM opening_balances c JOIN opening_balances d ON d.id=NEW.target_id
  WHERE c.id=NEW.credit_id AND c.party_id=d.party_id AND
    ((c.direction='CUSTOMER_CREDIT' AND d.direction='RECEIVABLE') OR
     (c.direction='SUPPLIER_CREDIT' AND d.direction='PAYABLE'))
 ) THEN RAISE(ABORT,'El crédito no corresponde a la obligación') END;
END;
CREATE TRIGGER opening_credit_invoice_validate BEFORE INSERT ON opening_credit_allocations WHEN NEW.invoice_id IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM opening_balances c JOIN supplier_invoices i ON i.id=NEW.invoice_id
  WHERE c.id=NEW.credit_id AND c.direction='SUPPLIER_CREDIT' AND c.party_id=i.supplier_id AND i.status='POSTED'
 ) THEN RAISE(ABORT,'El crédito no corresponde a la factura') END;
END;
CREATE TRIGGER opening_credit_sale_validate BEFORE INSERT ON opening_credit_allocations WHEN NEW.sale_id IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM opening_balances c JOIN sales s ON s.id=NEW.sale_id
  WHERE c.id=NEW.credit_id AND c.direction='CUSTOMER_CREDIT' AND c.party_id=s.debt_party_id AND s.debt_status='OPEN' AND s.status='COMPLETED'
 ) THEN RAISE(ABORT,'El crédito no corresponde a la venta') END;
END;
CREATE TRIGGER opening_credit_allocation_immutable BEFORE UPDATE ON opening_credit_allocations BEGIN
 SELECT CASE WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR
 NEW.id IS NOT OLD.id OR NEW.operation_key IS NOT OLD.operation_key OR NEW.payload_hash IS NOT OLD.payload_hash OR
 NEW.credit_id IS NOT OLD.credit_id OR NEW.target_id IS NOT OLD.target_id OR NEW.invoice_id IS NOT OLD.invoice_id OR NEW.sale_id IS NOT OLD.sale_id OR NEW.amount_cents IS NOT OLD.amount_cents OR
 NEW.created_at_utc IS NOT OLD.created_at_utc
 THEN RAISE(ABORT,'La imputación es inmutable') END;
END;
CREATE TRIGGER opening_credit_allocation_no_delete BEFORE DELETE ON opening_credit_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable');
END;

-- Una imputación por apertura/pago; conserva el documento monetario original.
-- Necesaria porque la estructura de asignaciones previa a 045 sólo admite
-- ventas, compras y gastos; se elimina al unificar destinos en una migración posterior.
CREATE TABLE opening_balance_allocations (
  payment_id TEXT NOT NULL REFERENCES account_payments(id) ON DELETE RESTRICT,
  opening_id TEXT NOT NULL REFERENCES opening_balances(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  PRIMARY KEY(payment_id,opening_id)
) STRICT;
CREATE INDEX opening_allocations_opening ON opening_balance_allocations(opening_id,payment_id);
CREATE TRIGGER opening_allocation_matches_payment BEFORE INSERT ON opening_balance_allocations BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM account_payments p JOIN opening_balances o ON o.id=NEW.opening_id
  WHERE p.id=NEW.payment_id AND p.party_id=o.party_id AND
   ((p.direction='IN' AND o.direction='RECEIVABLE') OR (p.direction='OUT' AND o.direction='PAYABLE'))
 ) THEN RAISE(ABORT,'La imputación no corresponde a la apertura') END;
END;
CREATE TRIGGER opening_allocation_immutable BEFORE UPDATE ON opening_balance_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable');
END;
CREATE TRIGGER opening_allocation_no_delete BEFORE DELETE ON opening_balance_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable');
END;
