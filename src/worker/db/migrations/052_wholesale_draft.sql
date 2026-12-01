-- Borrador M8: no registrar antes de integrar colisiones de códigos y cuentas.
CREATE TABLE product_presentations (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 100),
  barcode TEXT UNIQUE,
  factor_base INTEGER NOT NULL CHECK(factor_base BETWEEN 1 AND 1000000000),
  price_cents INTEGER CHECK(price_cents BETWEEN 1 AND 9999999999),
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0)
) STRICT;
CREATE INDEX product_presentations_product ON product_presentations(product_id,active,id);
CREATE INDEX product_presentations_listing ON product_presentations(product_id,name,id);
CREATE TRIGGER presentations_barcode_insert BEFORE INSERT ON product_presentations
WHEN NEW.barcode IS NOT NULL AND EXISTS(SELECT 1 FROM products WHERE barcode=NEW.barcode OR internal_barcode=NEW.barcode)
BEGIN SELECT RAISE(ABORT,'Código ya utilizado por un producto'); END;
CREATE TRIGGER presentations_barcode_update BEFORE UPDATE OF barcode ON product_presentations
WHEN NEW.barcode IS NOT NULL AND EXISTS(SELECT 1 FROM products WHERE barcode=NEW.barcode OR internal_barcode=NEW.barcode)
BEGIN SELECT RAISE(ABORT,'Código ya utilizado por un producto'); END;
CREATE TRIGGER products_presentation_barcode_insert BEFORE INSERT ON products
WHEN EXISTS(SELECT 1 FROM product_presentations WHERE barcode=NEW.barcode OR barcode=NEW.internal_barcode)
BEGIN SELECT RAISE(ABORT,'Código ya utilizado por una presentación'); END;
CREATE TRIGGER products_presentation_barcode_update BEFORE UPDATE OF barcode,internal_barcode ON products
WHEN EXISTS(SELECT 1 FROM product_presentations WHERE barcode=NEW.barcode OR barcode=NEW.internal_barcode)
BEGIN SELECT RAISE(ABORT,'Código ya utilizado por una presentación'); END;

CREATE TABLE price_lists (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 100),
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  valid_from TEXT,
  valid_until TEXT,
  allow_promotion INTEGER NOT NULL DEFAULT 0 CHECK(allow_promotion IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0),
  CHECK(valid_from IS NULL OR valid_until IS NULL OR valid_from <= valid_until)
) STRICT;
CREATE TABLE price_list_items (
  id TEXT PRIMARY KEY NOT NULL,
  list_id TEXT NOT NULL REFERENCES price_lists(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT,
  price_cents INTEGER NOT NULL CHECK(price_cents BETWEEN 1 AND 9999999999)
) STRICT;
ALTER TABLE parties ADD COLUMN default_price_list_id TEXT REFERENCES price_lists(id) ON DELETE RESTRICT;
CREATE UNIQUE INDEX price_list_base_unique ON price_list_items(list_id,product_id) WHERE presentation_id IS NULL;
CREATE INDEX price_lists_name_id ON price_lists(name,id);
CREATE INDEX price_list_items_page ON price_list_items(list_id,id);
CREATE UNIQUE INDEX price_list_presentation_unique ON price_list_items(list_id,product_id,presentation_id) WHERE presentation_id IS NOT NULL;
CREATE TRIGGER price_list_item_presentation_insert BEFORE INSERT ON price_list_items
WHEN NEW.presentation_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM product_presentations WHERE id=NEW.presentation_id AND product_id=NEW.product_id)
BEGIN SELECT RAISE(ABORT,'La presentación no pertenece al producto'); END;
CREATE TRIGGER price_list_item_presentation_update BEFORE UPDATE OF product_id,presentation_id ON price_list_items
WHEN NEW.presentation_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM product_presentations WHERE id=NEW.presentation_id AND product_id=NEW.product_id)
BEGIN SELECT RAISE(ABORT,'La presentación no pertenece al producto'); END;
CREATE TRIGGER presentation_product_immutable BEFORE UPDATE OF product_id ON product_presentations
WHEN OLD.product_id <> NEW.product_id
BEGIN SELECT RAISE(ABORT,'No se puede cambiar el producto de una presentación'); END;

CREATE TABLE obligation_installments (
  id TEXT PRIMARY KEY NOT NULL,
  sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
  invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
  expense_id TEXT REFERENCES expenses(id) ON DELETE RESTRICT,
  position INTEGER NOT NULL CHECK(position > 0),
  due_on TEXT NOT NULL,
  original_cents INTEGER NOT NULL CHECK(original_cents BETWEEN 1 AND 9999999999),
  balance_cents INTEGER NOT NULL CHECK(balance_cents BETWEEN 0 AND original_cents),
  CHECK((sale_id IS NOT NULL)+(invoice_id IS NOT NULL)+(expense_id IS NOT NULL)=1)
) STRICT;
CREATE UNIQUE INDEX installments_sale_position ON obligation_installments(sale_id,position) WHERE sale_id IS NOT NULL;
CREATE UNIQUE INDEX installments_invoice_position ON obligation_installments(invoice_id,position) WHERE invoice_id IS NOT NULL;
CREATE UNIQUE INDEX installments_expense_position ON obligation_installments(expense_id,position) WHERE expense_id IS NOT NULL;
CREATE INDEX installments_due ON obligation_installments(due_on,id) WHERE balance_cents > 0;

CREATE TABLE installment_adjustments (
 id TEXT PRIMARY KEY NOT NULL,
 installment_id TEXT NOT NULL REFERENCES obligation_installments(id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('SALE_RETURN','SALE_VOID','INVOICE_VOID')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 created_at_utc TEXT NOT NULL
) STRICT;
CREATE INDEX installment_adjustments_item ON installment_adjustments(installment_id,id);
CREATE TRIGGER installment_adjustments_no_update BEFORE UPDATE ON installment_adjustments BEGIN SELECT RAISE(ABORT,'El ajuste de cuota es inmutable'); END;
CREATE TRIGGER installment_adjustments_no_delete BEFORE DELETE ON installment_adjustments BEGIN SELECT RAISE(ABORT,'El ajuste de cuota es inmutable'); END;

-- One payment allocation may settle several installments; preserve the breakdown.
CREATE TABLE installment_allocations (
  allocation_id INTEGER NOT NULL REFERENCES account_payment_allocations(id) ON DELETE RESTRICT,
  installment_id TEXT NOT NULL REFERENCES obligation_installments(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  reversed_at_utc TEXT,
  PRIMARY KEY(allocation_id,installment_id)
) STRICT;
CREATE INDEX installment_allocations_installment ON installment_allocations(installment_id,allocation_id);
CREATE TRIGGER installment_allocations_no_update BEFORE UPDATE ON installment_allocations
WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR NEW.allocation_id IS NOT OLD.allocation_id OR NEW.installment_id IS NOT OLD.installment_id OR NEW.amount_cents IS NOT OLD.amount_cents OR NOT EXISTS(SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.id=OLD.allocation_id AND (a.reversed_at_utc IS NOT NULL OR (a.expense_id IS NOT NULL AND p.refund_operation_key IS NOT NULL)))
BEGIN SELECT RAISE(ABORT,'La imputación de cuota es inmutable'); END;
CREATE TRIGGER installment_allocations_no_delete BEFORE DELETE ON installment_allocations BEGIN SELECT RAISE(ABORT,'La imputación de cuota es inmutable'); END;

-- Credits are not cash payments; retain references to their actual source documents.
CREATE TABLE installment_credit_allocations (
 id INTEGER PRIMARY KEY,
 installment_id TEXT NOT NULL REFERENCES obligation_installments(id) ON DELETE RESTRICT,
 opening_credit_id TEXT REFERENCES opening_credit_allocations(id) ON DELETE RESTRICT,
 return_settlement_id TEXT REFERENCES supplier_return_settlements(id) ON DELETE RESTRICT,
 return_credit_application_id TEXT REFERENCES supplier_return_credit_applications(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
 reversed_at_utc TEXT,
 CHECK((opening_credit_id IS NOT NULL)+(return_settlement_id IS NOT NULL)+(return_credit_application_id IS NOT NULL)=1)
) STRICT;
CREATE UNIQUE INDEX installment_opening_credit_unique ON installment_credit_allocations(opening_credit_id,installment_id) WHERE opening_credit_id IS NOT NULL;
CREATE UNIQUE INDEX installment_return_settlement_unique ON installment_credit_allocations(return_settlement_id,installment_id) WHERE return_settlement_id IS NOT NULL;
CREATE UNIQUE INDEX installment_return_credit_unique ON installment_credit_allocations(return_credit_application_id,installment_id) WHERE return_credit_application_id IS NOT NULL;
CREATE INDEX installment_credit_allocations_installment ON installment_credit_allocations(installment_id,id);
CREATE TRIGGER installment_credit_allocations_no_delete BEFORE DELETE ON installment_credit_allocations BEGIN SELECT RAISE(ABORT,'La imputación de cuota es inmutable'); END;
CREATE TRIGGER installment_credit_allocations_update BEFORE UPDATE ON installment_credit_allocations
WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR NEW.installment_id IS NOT OLD.installment_id OR NEW.opening_credit_id IS NOT OLD.opening_credit_id OR NEW.return_settlement_id IS NOT OLD.return_settlement_id OR NEW.return_credit_application_id IS NOT OLD.return_credit_application_id OR NEW.amount_cents IS NOT OLD.amount_cents OR NOT (
 (OLD.opening_credit_id IS NOT NULL AND EXISTS(SELECT 1 FROM opening_credit_allocations WHERE id=OLD.opening_credit_id AND reversed_at_utc IS NOT NULL)) OR
 (OLD.return_credit_application_id IS NOT NULL AND EXISTS(SELECT 1 FROM supplier_return_credit_applications WHERE id=OLD.return_credit_application_id AND reversed_at_utc IS NOT NULL))
)
BEGIN SELECT RAISE(ABORT,'La imputación de cuota es inmutable'); END;

-- Snapshots preserve the commercial factor even if a presentation is edited.
ALTER TABLE sale_items ADD COLUMN presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT;
ALTER TABLE sale_items ADD COLUMN presentation_revision INTEGER CHECK(presentation_revision > 0);
ALTER TABLE sale_items ADD COLUMN presentation_factor_base INTEGER CHECK(presentation_factor_base > 0);
ALTER TABLE sale_items ADD COLUMN presentation_count INTEGER CHECK(presentation_count > 0);
ALTER TABLE sale_items ADD COLUMN presentation_price_cents INTEGER CHECK(presentation_price_cents > 0);
ALTER TABLE purchase_items ADD COLUMN presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT;
ALTER TABLE purchase_items ADD COLUMN presentation_revision INTEGER CHECK(presentation_revision > 0);
ALTER TABLE purchase_items ADD COLUMN presentation_factor_base INTEGER CHECK(presentation_factor_base > 0);
ALTER TABLE purchase_items ADD COLUMN presentation_count INTEGER CHECK(presentation_count > 0);
ALTER TABLE purchase_items ADD COLUMN presentation_price_cents INTEGER CHECK(presentation_price_cents > 0);
