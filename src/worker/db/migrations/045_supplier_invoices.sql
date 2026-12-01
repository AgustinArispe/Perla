-- Preparación de la estructura: registrar únicamente junto con la migración de
-- obligaciones y consumidores de cuentas. El historial de compras sigue siendo
-- la fuente actual hasta completar esa migración en una sola versión atómica.
ALTER TABLE purchases ADD COLUMN receipt_only INTEGER NOT NULL DEFAULT 0 CHECK(receipt_only IN (0,1));
CREATE TABLE supplier_invoices (
 id TEXT PRIMARY KEY NOT NULL,
 number INTEGER NOT NULL UNIQUE CHECK(number>0),
 supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 external_type TEXT,
 external_number TEXT,
 business_date TEXT NOT NULL,
 total_cents INTEGER NOT NULL CHECK(total_cents BETWEEN 1 AND 9999999999),
 balance_cents INTEGER NOT NULL CHECK(balance_cents BETWEEN 0 AND total_cents),
 due_on TEXT,
 due_revision INTEGER NOT NULL DEFAULT 1 CHECK(due_revision>0),
 status TEXT NOT NULL CHECK(status IN ('POSTED','REVERSED')),
 legacy_purchase_id TEXT UNIQUE REFERENCES purchases(id) ON DELETE RESTRICT,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL,
 CHECK((external_type IS NULL) = (external_number IS NULL))
) STRICT;
CREATE UNIQUE INDEX supplier_invoices_external ON supplier_invoices(supplier_id,external_type,external_number)
 WHERE external_type IS NOT NULL AND external_number IS NOT NULL;
CREATE INDEX supplier_invoices_supplier_date ON supplier_invoices(supplier_id,business_date DESC,id);
CREATE INDEX supplier_invoices_supplier_number ON supplier_invoices(supplier_id,number DESC);
CREATE TABLE supplier_invoice_lines (
 id TEXT PRIMARY KEY NOT NULL,
 invoice_id TEXT NOT NULL REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 position INTEGER NOT NULL CHECK(position>=0),
 product_id TEXT REFERENCES products(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>=0),
 UNIQUE(invoice_id,position)
) STRICT;
CREATE TABLE invoice_receipt_allocations (
 id TEXT PRIMARY KEY NOT NULL,
 invoice_line_id TEXT NOT NULL REFERENCES supplier_invoice_lines(id) ON DELETE RESTRICT,
 purchase_item_id TEXT NOT NULL REFERENCES purchase_items(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>=0)
) STRICT;
CREATE INDEX invoice_receipt_by_invoice ON invoice_receipt_allocations(invoice_line_id);
CREATE INDEX invoice_receipt_by_receipt ON invoice_receipt_allocations(purchase_item_id);
-- Valor declarado por el responsable; no liquida ni atribuye automáticamente
-- la porción correspondiente al período.
CREATE TABLE supplier_invoice_inventory_valuations (
 invoice_line_id TEXT PRIMARY KEY NOT NULL REFERENCES supplier_invoice_lines(id) ON DELETE RESTRICT,
 product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
 difference_cents INTEGER NOT NULL,
 inventory_part_cents INTEGER NOT NULL,
 period_part_cents INTEGER NOT NULL,
 stock_quantity_base INTEGER NOT NULL CHECK(stock_quantity_base>=0),
 stock_revision INTEGER NOT NULL CHECK(stock_revision>=0),
 confirmed_inventory_value_cents INTEGER NOT NULL CHECK(confirmed_inventory_value_cents>=0),
 resulting_rate_micros INTEGER,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 reason TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL
) STRICT;
CREATE TRIGGER supplier_invoice_inventory_valuation_immutable BEFORE UPDATE ON supplier_invoice_inventory_valuations BEGIN
 SELECT RAISE(ABORT,'La valoración es inmutable');
END;
CREATE TRIGGER supplier_invoice_inventory_valuation_no_delete BEFORE DELETE ON supplier_invoice_inventory_valuations BEGIN
 SELECT RAISE(ABORT,'La valoración es inmutable');
END;
CREATE TABLE supplier_invoice_period_adjustments (
 invoice_line_id TEXT PRIMARY KEY NOT NULL REFERENCES supplier_invoice_inventory_valuations(invoice_line_id) ON DELETE RESTRICT,
 business_date TEXT NOT NULL,
 amount_cents INTEGER NOT NULL,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 reason TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL
) STRICT;
CREATE INDEX supplier_invoice_period_date ON supplier_invoice_period_adjustments(business_date,invoice_line_id);
CREATE TRIGGER supplier_invoice_period_adjustment_no_update BEFORE UPDATE ON supplier_invoice_period_adjustments BEGIN
 SELECT RAISE(ABORT,'El ajuste es inmutable');
END;
CREATE TRIGGER supplier_invoice_period_adjustment_no_delete BEFORE DELETE ON supplier_invoice_period_adjustments BEGIN
 SELECT RAISE(ABORT,'El ajuste es inmutable');
END;

-- Borrador de migración: reflejar cada obligación anterior, inclusive anuladas.
-- No habilitar esta versión sin mover todas las lecturas/escrituras de deuda y
-- sus asignaciones a las facturas en esta misma migración.
INSERT INTO supplier_invoices
 (id,number,supplier_id,business_date,total_cents,balance_cents,due_on,due_revision,status,
  legacy_purchase_id,operation_key,payload_hash,actor_user_id,created_at_utc)
SELECT id,number,supplier_id,business_date,debt_original_cents,debt_balance_cents,due_on,due_revision,
 CASE WHEN debt_status='VOIDED' THEN 'REVERSED' ELSE 'POSTED' END,
 id,'legacy-purchase:'||id,payload_hash,actor_user_id,received_at_utc
FROM purchases WHERE debt_status IS NOT NULL AND debt_original_cents>0;
INSERT INTO supplier_invoice_lines(id,invoice_id,position,product_id,quantity_base,amount_cents)
 SELECT 'legacy-line:'||pi.id,si.id,pi.position,pi.product_id,pi.quantity_base,pi.subtotal_cents
 FROM purchase_items pi JOIN supplier_invoices si ON si.legacy_purchase_id=pi.purchase_id;
INSERT INTO invoice_receipt_allocations(id,invoice_line_id,purchase_item_id,quantity_base,amount_cents)
 SELECT 'legacy-match:'||pi.id,'legacy-line:'||pi.id,pi.id,pi.quantity_base,pi.subtotal_cents
 FROM purchase_items pi JOIN supplier_invoices si ON si.legacy_purchase_id=pi.purchase_id;
DROP VIEW supplier_payables;
CREATE VIEW supplier_payables AS SELECT id purchase_id,supplier_id,total_cents original_cents,
 balance_cents,CASE WHEN status='REVERSED' THEN 'VOIDED' WHEN balance_cents=0 THEN 'PAID' ELSE 'OPEN' END status,
 created_at_utc,created_at_utc updated_at_utc,due_on,due_revision FROM supplier_invoices;

-- Pasar imputaciones de compras legacy a sus facturas correspondientes.
-- La aplicación todavía necesita dejar de escribir en la deuda de purchases;
-- mantener esta migración fuera del registro hasta completar esa transición.
DROP VIEW customer_collection_allocations;
DROP VIEW supplier_payment_allocations;
DROP VIEW supplier_payments;
DROP TRIGGER account_allocation_document_insert;
DROP TRIGGER account_allocation_immutable_update;
CREATE TABLE account_payment_allocations_v45 (
 id INTEGER PRIMARY KEY,
 payment_id TEXT NOT NULL REFERENCES account_payments(id) ON DELETE RESTRICT,
 sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
 expense_id TEXT REFERENCES expenses(id) ON DELETE RESTRICT,
 invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
 CHECK((sale_id IS NOT NULL)+(invoice_id IS NOT NULL)+(expense_id IS NOT NULL)=1),
 UNIQUE(payment_id,sale_id), UNIQUE(payment_id,invoice_id), UNIQUE(payment_id,expense_id)
) STRICT;
INSERT INTO account_payment_allocations_v45(id,payment_id,sale_id,expense_id,invoice_id,amount_cents)
 SELECT id,payment_id,sale_id,expense_id,purchase_id,amount_cents FROM account_payment_allocations;
DROP TABLE account_payment_allocations;
ALTER TABLE account_payment_allocations_v45 RENAME TO account_payment_allocations;
CREATE INDEX account_allocations_sale ON account_payment_allocations(sale_id,payment_id) WHERE sale_id IS NOT NULL;
CREATE INDEX account_allocations_expense ON account_payment_allocations(expense_id,payment_id) WHERE expense_id IS NOT NULL;
CREATE INDEX account_allocations_invoice ON account_payment_allocations(invoice_id,payment_id) WHERE invoice_id IS NOT NULL;
CREATE VIEW customer_collection_allocations AS SELECT payment_id collection_id,sale_id,amount_cents FROM account_payment_allocations WHERE sale_id IS NOT NULL;
CREATE VIEW supplier_payment_allocations AS SELECT payment_id,invoice_id purchase_id,amount_cents FROM account_payment_allocations WHERE invoice_id IS NOT NULL;
CREATE VIEW supplier_payments AS SELECT p.id,p.operation_key,p.payload_hash,p.party_id supplier_id,p.business_date,p.method,p.amount_cents,p.note,p.actor_user_id,p.actor_name,p.shift_id,p.register_movement_id,p.created_at_utc FROM account_payments p WHERE p.direction='OUT' AND p.party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.expense_id IS NOT NULL);
CREATE TRIGGER account_allocation_document_insert BEFORE INSERT ON account_payment_allocations BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM account_payments p
 LEFT JOIN sales s ON s.id=NEW.sale_id
 LEFT JOIN supplier_invoices i ON i.id=NEW.invoice_id
 LEFT JOIN expenses e ON e.id=NEW.expense_id
 WHERE p.id=NEW.payment_id AND (
 (p.direction='IN' AND s.document_type='SALE' AND s.debt_party_id=p.party_id AND s.debt_status IS NOT NULL)
 OR (p.direction='OUT' AND i.supplier_id=p.party_id AND i.status='POSTED')
 OR (p.direction='OUT' AND e.status='POSTED' AND e.party_id IS p.party_id)))
 THEN RAISE(ABORT,'La imputación no corresponde al pago y su cuenta') END;
END;
CREATE TRIGGER account_allocation_immutable_update BEFORE UPDATE ON account_payment_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable');
END;
CREATE TRIGGER account_allocation_immutable_delete BEFORE DELETE ON account_payment_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable');
END;
DROP TRIGGER account_credit_document_insert;
CREATE TRIGGER account_credit_document_insert BEFORE INSERT ON account_credits BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM parties p
 LEFT JOIN sales s ON s.id=NEW.sale_id
 LEFT JOIN supplier_invoices i ON i.legacy_purchase_id=NEW.purchase_id
 WHERE p.id=NEW.party_id AND ((p.is_customer=1 AND s.document_type='SALE' AND s.debt_party_id=p.id AND NEW.purchase_id IS NULL)
 OR (p.is_supplier=1 AND i.supplier_id=p.id AND NEW.sale_id IS NULL)))
 THEN RAISE(ABORT,'El crédito no corresponde a su cuenta') END;
END;

-- Las facturas sin recepción no tienen purchase_id; conservar su historia de
-- vencimientos en eventos de detalle sin crear compras físicas ficticias.
DROP VIEW control_due_history;
CREATE VIEW control_due_history AS
 SELECT id,obligation_kind kind,COALESCE(sale_id,purchase_id) obligation_id,
 previous_due_on,due_on,revision,reason,actor_user_id,actor_name,created_at_utc
 FROM audit_events WHERE event_type='DUE_DATE'
 UNION ALL
 SELECT id,'SUPPLIER' kind,entity_id obligation_id,
 json_extract(before_json,'$.dueOn') previous_due_on,json_extract(after_json,'$.dueOn') due_on,
 revision,reason,actor_user_id,actor_name,created_at_utc
 FROM audit_events WHERE event_type='DETAIL' AND operation='supplierInvoices.dueDate' AND entity_type='SUPPLIER_INVOICE';
