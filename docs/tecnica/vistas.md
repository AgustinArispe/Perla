# Vistas y disparadores

[Índice técnico](README.md) · Referencia generada · SQLite 65

## Vistas (41)

### audit_actions

`id`, `operation`, `entity_id`, `actor_user_id`, `actor_name`, `created_at_utc`
```sql
CREATE VIEW audit_actions AS SELECT id,operation,entity_id,actor_user_id,actor_name,created_at_utc FROM audit_events WHERE event_type='ACTION'
```

### checkout_drafts

`id`, `owner_user_id`, `revision`, `body_json`, `updated_at_utc`
```sql
CREATE VIEW checkout_drafts AS SELECT id,owner_user_id,revision,body_json,updated_at_utc FROM drafts WHERE document_type='SALE'
```

### commercial_allocations

`line_id`, `allocated`, `delivered`, `reserved`
```sql
CREATE VIEW commercial_allocations AS
 SELECT child.origin_line_id AS line_id,
 sum(CASE WHEN d.status='CANCELLED' THEN coalesce(s.delivered,0) ELSE child.quantity_base END) allocated,
 sum(coalesce(s.delivered,0)) delivered,sum(coalesce(r.reserved,0)) reserved
 FROM commercial_lines child JOIN commercial_documents d ON d.id=child.document_id
 LEFT JOIN (SELECT i.commercial_line_id,sum(i.quantity_base) delivered FROM sale_items i JOIN sales s ON s.id=i.sale_id WHERE s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED') GROUP BY i.commercial_line_id) s ON s.commercial_line_id=child.id
 LEFT JOIN (SELECT line_id,sum(quantity_base) reserved FROM stock_reservations GROUP BY line_id) r ON r.line_id=child.id
 WHERE child.origin_line_id IS NOT NULL GROUP BY child.origin_line_id
```

### commercial_plan

`id`, `plan`, `revision`, `updated_at_utc`
```sql
CREATE VIEW commercial_plan AS SELECT id,plan,plan_revision AS revision,plan_updated_at AS updated_at_utc FROM business_settings
```

### commercial_settings

`id`, `margin_basis_points`, `stale_days`, `revision`
```sql
CREATE VIEW commercial_settings AS SELECT 'main' id,margin_basis_points,stale_days,commercial_revision revision FROM business_settings
```

### control_audit_details

`id`, `entity_type`, `entity_id`, `operation`, `before_json`, `after_json`, `reason`, `actor_user_id`, `actor_name`, `created_at_utc`
```sql
CREATE VIEW control_audit_details AS SELECT id,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc FROM audit_events WHERE event_type='DETAIL'
```

### control_cash_review_history

`id`, `shift_id`, `revision`, `note`, `actor_user_id`, `actor_name`, `created_at_utc`
```sql
CREATE VIEW control_cash_review_history AS SELECT id,shift_id,revision,note,actor_user_id,actor_name,created_at_utc FROM audit_events WHERE event_type='CASH_REVIEW'
```

### control_cash_reviews

`shift_id`, `revision`, `note`, `actor_user_id`, `actor_name`, `reviewed_at_utc`
```sql
CREATE VIEW control_cash_reviews AS SELECT id shift_id,review_revision revision,review_note note,review_actor_user_id actor_user_id,review_actor_name actor_name,reviewed_at_utc FROM register_shifts WHERE review_revision IS NOT NULL
```

### control_due_history

`id`, `kind`, `obligation_id`, `previous_due_on`, `due_on`, `revision`, `reason`, `actor_user_id`, `actor_name`, `created_at_utc`
```sql
CREATE VIEW control_due_history AS
 SELECT id,obligation_kind kind,COALESCE(sale_id,purchase_id) obligation_id,
 previous_due_on,due_on,revision,reason,actor_user_id,actor_name,created_at_utc
 FROM audit_events WHERE event_type='DUE_DATE'
 UNION ALL
 SELECT id,'SUPPLIER' kind,entity_id obligation_id,
 json_extract(before_json,'$.dueOn') previous_due_on,json_extract(after_json,'$.dueOn') due_on,
 revision,reason,actor_user_id,actor_name,created_at_utc
 FROM audit_events WHERE event_type='DETAIL' AND operation='supplierInvoices.dueDate' AND entity_type='SUPPLIER_INVOICE'
```

### control_operation_results

`operation_key`, `payload_hash`, `result_json`, `created_at_utc`
```sql
CREATE VIEW control_operation_results AS SELECT operation_key,payload_hash,result_json,created_at_utc FROM operation_results WHERE scope='CONTROL'
```

### customer_collection_allocations

`collection_id`, `sale_id`, `amount_cents`
```sql
CREATE VIEW customer_collection_allocations AS SELECT a.payment_id collection_id,a.sale_id,a.amount_cents FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.sale_id IS NOT NULL AND a.reversed_at_utc IS NULL AND p.is_advance=0
```

### customer_collections

`id`, `operation_key`, `payload_hash`, `customer_id`, `business_date`, `method`, `amount_cents`, `note`, `actor_user_id`, `actor_name`, `shift_id`, `register_movement_id`, `created_at_utc`
```sql
CREATE VIEW customer_collections AS SELECT id,operation_key,payload_hash,party_id customer_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc FROM account_payments WHERE direction='IN' AND advance_parent_id IS NULL AND is_advance=0
```

### customer_credits

`id`, `customer_id`, `sale_id`, `amount_cents`, `reason`, `created_at_utc`
```sql
CREATE VIEW customer_credits AS SELECT id,party_id customer_id,sale_id,amount_cents,reason,created_at_utc FROM account_credits WHERE sale_id IS NOT NULL
```

### customer_receivables

`sale_id`, `customer_id`, `original_cents`, `balance_cents`, `status`, `created_at_utc`, `updated_at_utc`, `due_on`, `due_revision`
```sql
CREATE VIEW customer_receivables AS SELECT id sale_id,debt_party_id customer_id,debt_original_cents original_cents,debt_balance_cents balance_cents,debt_status status,debt_created_at_utc created_at_utc,debt_updated_at_utc updated_at_utc,due_on,due_revision FROM sales WHERE debt_status IS NOT NULL
```

### customers

`id`, `name`, `search_name`, `phone`, `email`, `notes`, `active`, `credit_enabled`, `credit_limit_cents`, `revision`, `created_at_utc`, `updated_at_utc`
```sql
CREATE VIEW customers AS SELECT id,name,search_name,phone,email,notes,active,credit_enabled,credit_limit_cents,revision,created_at_utc,updated_at_utc FROM parties WHERE is_customer=1
```

### lot_operations

`operation_key`, `payload_hash`, `kind`, `result_json`, `created_at_utc`
```sql
CREATE VIEW lot_operations AS SELECT operation_key,payload_hash,kind,result_json,created_at_utc FROM operation_results WHERE scope='LOTS'
```

### lot_product_settings

`product_id`, `enabled`, `reconciled`, `revision`, `updated_at_utc`, `actor_user_id`, `actor_name`
```sql
CREATE VIEW lot_product_settings AS SELECT id product_id,lots_enabled enabled,lots_reconciled reconciled,lots_revision revision,lots_updated_at_utc updated_at_utc,lots_actor_user_id actor_user_id,lots_actor_name actor_name FROM products WHERE lots_revision IS NOT NULL
```

### numbered_customer_collections

`id`, `operation_key`, `payload_hash`, `customer_id`, `business_date`, `method`, `amount_cents`, `note`, `actor_user_id`, `actor_name`, `shift_id`, `register_movement_id`, `created_at_utc`, `number`
```sql
CREATE VIEW numbered_customer_collections AS SELECT id,operation_key,payload_hash,party_id AS customer_id,business_date,
  method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,receipt_number AS number
  FROM account_payments WHERE direction='IN' AND advance_parent_id IS NULL AND is_advance=0
```

### price_change_applications

`id`, `operation_key`, `payload_hash`, `change_json`, `item_count`, `actor_user_id`, `actor_name`, `created_at_utc`
```sql
CREATE VIEW price_change_applications AS SELECT id,operation_key,payload_hash,change_json,item_count,actor_user_id,actor_name,created_at_utc FROM price_change_batches WHERE record_type='APPLIED'
```

### price_change_previews

`id`, `input_json`, `result_json`, `expires_at_ms`
```sql
CREATE VIEW price_change_previews AS SELECT id,input_json,result_json,expires_at_ms FROM price_change_batches WHERE record_type='PREVIEW'
```

### product_cost_states

`product_id`, `method`, `rate_micros_per_base`, `covered_quantity_base`, `revision`, `effective_at_utc`, `actor_user_id`, `actor_name`
```sql
CREATE VIEW product_cost_states AS SELECT id product_id,cost_method method,cost_rate_micros_per_base rate_micros_per_base,cost_covered_quantity_base covered_quantity_base,cost_revision revision,cost_effective_at_utc effective_at_utc,cost_actor_user_id actor_user_id,cost_actor_name actor_name FROM products WHERE cost_method IS NOT NULL
```

### purchase_drafts

`user_id`, `terminal_id`, `revision`, `body_json`, `updated_at_utc`
```sql
CREATE VIEW purchase_drafts AS SELECT owner_user_id user_id,terminal_id,revision,body_json,updated_at_utc FROM drafts WHERE document_type='PURCHASE'
```

### replenishment_calendars

`location_id`, `revision`, `weekdays_json`, `closed_dates_json`
```sql
CREATE VIEW replenishment_calendars AS SELECT id location_id,calendar_revision revision,weekdays_json,closed_dates_json FROM locations WHERE calendar_revision IS NOT NULL
```

### replenishment_product_rules

`product_id`, `revision`, `purchase_multiple_base`
```sql
CREATE VIEW replenishment_product_rules AS SELECT id product_id,replenishment_revision revision,purchase_multiple_base FROM products WHERE replenishment_revision IS NOT NULL
```

### replenishment_receipts

`line_id`, `purchase_item_id`, `quantity_base`
```sql
CREATE VIEW replenishment_receipts AS SELECT replenishment_order_line_id line_id,id purchase_item_id,replenishment_received_base quantity_base FROM purchase_items WHERE replenishment_order_line_id IS NOT NULL
```

### sale_order_events

`rowid`, `id`, `sale_id`, `kind`, `reason`, `operation_key`, `payload_hash`, `created_at_utc`, `clock_warning`, `actor_user_id`, `actor_name`
```sql
CREATE VIEW sale_order_events AS SELECT rowid AS rowid,* FROM sale_events WHERE kind IN ('COMPLETED','VOIDED')
```

### sale_order_items

`id`, `sale_id`, `line_id`, `position`, `product_id`, `sku`, `barcode`, `name`, `unit`, `unit_price_cents`, `quantity_base`, `gross_cents`, `discount_cents`, `net_cents`, `cost_method`, `cost_rate_micros_per_base`, `cost_cents`, `cost_effective_at_utc`, `category_name`, `promotion_discount_cents`, `manual_discount_cents`, `document_type`, `original_sale_item_id`, `disposition`, `commercial_line_id`, `presentation_id`, `presentation_revision`, `presentation_factor_base`, `presentation_count`, `presentation_price_cents`, `vat_rate_id`
```sql
CREATE VIEW sale_order_items AS SELECT * FROM sale_items WHERE document_type='SALE'
```

### sale_order_payments

`id`, `sale_id`, `position`, `method`, `amount_cents`, `tendered_cents`, `change_cents`, `direction`, `register_shift_id`, `register_movement_id`
```sql
CREATE VIEW sale_order_payments AS SELECT * FROM sale_payments WHERE direction='PAYMENT'
```

### sale_orders

`id`, `number`, `checkout_key`, `payload_hash`, `status`, `created_at_utc`, `business_date`, `local_month`, `subtotal_cents`, `discount_cents`, `total_cents`, `discount_json`, `actor_user_id`, `actor_name`, `terminal_id`, `register_shift_id`, `promotions_json`, `customer_id`, `customer_name`, `on_account_cents`, `location_id`, `debt_party_id`, `debt_original_cents`, `debt_balance_cents`, `debt_status`, `debt_created_at_utc`, `debt_updated_at_utc`, `due_on`, `due_revision`, `document_type`, `original_sale_id`, `operation_key`, `input_json`, `reason`, `cost_cents`, `business_unit_id`, `business_unit_name`
```sql
CREATE VIEW sale_orders AS SELECT * FROM sales WHERE document_type='SALE'
```

### sale_return_events

`id`, `return_id`, `kind`, `reason`, `actor_user_id`, `actor_name`, `created_at_utc`
```sql
CREATE VIEW sale_return_events AS SELECT id,sale_id return_id,kind,reason,actor_user_id,actor_name,created_at_utc FROM sale_events WHERE kind='CONFIRMED'
```

### sale_return_item_lots

`return_item_id`, `lot_id`, `quantity_base`
```sql
CREATE VIEW sale_return_item_lots AS SELECT l.sale_item_id return_item_id,l.lot_id,l.quantity_base FROM sale_item_lots l JOIN sale_items i ON i.id=l.sale_item_id WHERE i.document_type='RETURN'
```

### sale_return_items

`id`, `return_id`, `sale_item_id`, `product_id`, `quantity_base`, `gross_cents`, `discount_cents`, `net_cents`, `cost_cents`, `disposition`
```sql
CREATE VIEW sale_return_items AS SELECT id,sale_id return_id,original_sale_item_id sale_item_id,product_id,quantity_base,gross_cents,discount_cents,net_cents,cost_cents,disposition FROM sale_items WHERE document_type='RETURN'
```

### sale_return_refunds

`id`, `return_id`, `method`, `amount_cents`, `register_shift_id`, `register_movement_id`
```sql
CREATE VIEW sale_return_refunds AS SELECT id,sale_id return_id,method,amount_cents,register_shift_id,register_movement_id FROM sale_payments WHERE direction='REFUND'
```

### sale_returns

`id`, `number`, `sale_id`, `operation_key`, `payload_hash`, `input_json`, `status`, `reason`, `total_cents`, `cost_cents`, `actor_user_id`, `actor_name`, `created_at_utc`, `business_date`, `local_month`
```sql
CREATE VIEW sale_returns AS SELECT id,number,original_sale_id sale_id,operation_key,payload_hash,input_json,status,reason,total_cents,cost_cents,actor_user_id,actor_name,created_at_utc,business_date,local_month FROM sales WHERE document_type='RETURN'
```

### stock_transfer_request_balances

`request_id`, `product_id`, `product_name`, `unit`, `requested_base`, `dispatched_base`, `covered_base`
```sql
CREATE VIEW stock_transfer_request_balances AS
SELECT l.*,
       COALESCE((SELECT SUM(i.dispatched_base)
         FROM stock_transfers t JOIN stock_transfer_items i ON i.transfer_id=t.id
         WHERE t.request_id=l.request_id AND t.status<>'CANCELLED' AND i.product_id=l.product_id),0) AS dispatched_base,
       COALESCE((SELECT SUM(CASE WHEN t.status='RECEIVED' THEN i.received_base ELSE i.dispatched_base END)
         FROM stock_transfers t JOIN stock_transfer_items i ON i.transfer_id=t.id
         WHERE t.request_id=l.request_id AND t.status<>'CANCELLED' AND i.product_id=l.product_id),0) AS covered_base
FROM stock_transfer_request_lines l
```

### supplier_credits

`id`, `supplier_id`, `purchase_id`, `amount_cents`, `reason`, `created_at_utc`
```sql
CREATE VIEW supplier_credits AS SELECT id,party_id supplier_id,purchase_id,amount_cents,reason,created_at_utc FROM account_credits WHERE purchase_id IS NOT NULL
```

### supplier_payables

`purchase_id`, `supplier_id`, `original_cents`, `balance_cents`, `status`, `created_at_utc`, `updated_at_utc`, `due_on`, `due_revision`
```sql
CREATE VIEW supplier_payables AS SELECT id purchase_id,supplier_id,total_cents original_cents,
 balance_cents,CASE WHEN status='REVERSED' THEN 'VOIDED' WHEN balance_cents=0 THEN 'PAID' ELSE 'OPEN' END status,
 created_at_utc,created_at_utc updated_at_utc,due_on,due_revision FROM supplier_invoices
```

### supplier_payment_allocations

`payment_id`, `purchase_id`, `amount_cents`
```sql
CREATE VIEW supplier_payment_allocations AS SELECT a.payment_id,a.invoice_id purchase_id,a.amount_cents FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.invoice_id IS NOT NULL AND a.reversed_at_utc IS NULL AND p.is_advance=0
```

### supplier_payments

`id`, `operation_key`, `payload_hash`, `supplier_id`, `business_date`, `method`, `amount_cents`, `note`, `actor_user_id`, `actor_name`, `shift_id`, `register_movement_id`, `created_at_utc`
```sql
CREATE VIEW supplier_payments AS SELECT p.id,p.operation_key,p.payload_hash,p.party_id supplier_id,p.business_date,p.method,p.amount_cents,p.note,p.actor_user_id,p.actor_name,p.shift_id,p.register_movement_id,p.created_at_utc FROM account_payments p WHERE p.direction='OUT' AND p.party_id IS NOT NULL AND p.advance_parent_id IS NULL AND p.is_advance=0 AND NOT EXISTS(SELECT 1 FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.expense_id IS NOT NULL)
```

### suppliers

`id`, `name`, `search_name`, `phone`, `contact_name`, `address`, `notes`, `active`, `revision`, `created_at_utc`, `updated_at_utc`
```sql
CREATE VIEW suppliers AS SELECT id,name,search_name,phone,contact_name,address,notes,active,revision,created_at_utc,updated_at_utc FROM parties WHERE is_supplier=1
```

### terminal_locations

`terminal_id`, `location_id`, `updated_at_utc`
```sql
CREATE VIEW terminal_locations AS SELECT id AS terminal_id,location_id,location_updated_at AS updated_at_utc
  FROM terminals WHERE location_id IS NOT NULL
```

## Disparadores (114)

### account_allocation_document_insert

Sobre `account_payment_allocations`
```sql
CREATE TRIGGER account_allocation_document_insert BEFORE INSERT ON account_payment_allocations BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM account_payments p LEFT JOIN sales s ON s.id=NEW.sale_id
 LEFT JOIN supplier_invoices i ON i.id=NEW.invoice_id LEFT JOIN expenses e ON e.id=NEW.expense_id
 WHERE p.id=NEW.payment_id AND ((p.direction='IN' AND s.document_type='SALE' AND s.debt_party_id=p.party_id AND s.debt_status IS NOT NULL)
 OR (p.direction='OUT' AND i.supplier_id=p.party_id AND i.status='POSTED') OR (p.direction='OUT' AND e.status='POSTED' AND e.party_id IS p.party_id)))
 THEN RAISE(ABORT,'La imputación no corresponde al pago y su cuenta') END;
END
```

### account_allocation_immutable_delete

Sobre `account_payment_allocations`
```sql
CREATE TRIGGER account_allocation_immutable_delete BEFORE DELETE ON account_payment_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable'); END
```

### account_allocation_immutable_update

Sobre `account_payment_allocations`
```sql
CREATE TRIGGER account_allocation_immutable_update BEFORE UPDATE ON account_payment_allocations BEGIN
 SELECT CASE WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR
 NEW.id IS NOT OLD.id OR NEW.payment_id IS NOT OLD.payment_id OR NEW.sale_id IS NOT OLD.sale_id OR
 NEW.invoice_id IS NOT OLD.invoice_id OR NEW.expense_id IS NOT OLD.expense_id OR NEW.amount_cents IS NOT OLD.amount_cents OR
 NOT EXISTS(SELECT 1 FROM account_payments p WHERE p.id=OLD.payment_id AND p.is_advance=1)
 THEN RAISE(ABORT,'La imputación es inmutable') END;
END
```

### account_credit_document_insert

Sobre `account_credits`
```sql
CREATE TRIGGER account_credit_document_insert BEFORE INSERT ON account_credits BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM parties p
 LEFT JOIN sales s ON s.id=NEW.sale_id
 LEFT JOIN supplier_invoices i ON i.legacy_purchase_id=NEW.purchase_id
 WHERE p.id=NEW.party_id AND ((p.is_customer=1 AND s.document_type='SALE' AND s.debt_party_id=p.id AND NEW.purchase_id IS NULL)
 OR (p.is_supplier=1 AND i.supplier_id=p.id AND NEW.sale_id IS NULL)))
 THEN RAISE(ABORT,'El crédito no corresponde a su cuenta') END;
END
```

### account_credit_identity_immutable

Sobre `account_credits`
```sql
CREATE TRIGGER account_credit_identity_immutable BEFORE UPDATE OF party_id,sale_id,purchase_id ON account_credits
WHEN NEW.party_id<>OLD.party_id OR NEW.sale_id IS NOT OLD.sale_id OR NEW.purchase_id IS NOT OLD.purchase_id BEGIN
 SELECT RAISE(ABORT,'El origen y titular del crédito son inmutables');
END
```

### account_payment_identity_update

Sobre `account_payments`
```sql
CREATE TRIGGER account_payment_identity_update BEFORE UPDATE OF direction,party_id ON account_payments WHEN NEW.direction<>OLD.direction OR NEW.party_id IS NOT OLD.party_id BEGIN SELECT RAISE(ABORT,'El sentido y titular del pago son inmutables'); END
```

### account_payment_note_insert

Sobre `account_payments`
```sql
CREATE TRIGGER account_payment_note_insert BEFORE INSERT ON account_payments BEGIN SELECT CASE WHEN NEW.direction='OUT' AND NEW.note IS NOT NULL AND length(NEW.note) NOT BETWEEN 1 AND 240 THEN RAISE(ABORT,'La nota de pago es inválida') END; END
```

### account_payment_note_update

Sobre `account_payments`
```sql
CREATE TRIGGER account_payment_note_update BEFORE UPDATE ON account_payments BEGIN SELECT CASE WHEN NEW.direction='OUT' AND NEW.note IS NOT NULL AND length(NEW.note) NOT BETWEEN 1 AND 240 THEN RAISE(ABORT,'La nota de pago es inválida') END; END
```

### account_payment_party_insert

Sobre `account_payments`
```sql
CREATE TRIGGER account_payment_party_insert BEFORE INSERT ON account_payments BEGIN
 SELECT CASE WHEN NEW.advance_parent_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM account_payments parent
 WHERE parent.id=NEW.advance_parent_id AND parent.is_advance=1 AND parent.party_id=NEW.party_id AND parent.direction<>NEW.direction)
 THEN RAISE(ABORT,'El reintegro no corresponde al anticipo') END;
 SELECT CASE WHEN NEW.advance_parent_id IS NULL AND NEW.party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.party_id AND CASE NEW.direction WHEN 'IN' THEN is_customer ELSE is_supplier END=1)
 THEN RAISE(ABORT,'El pago requiere el tipo de contraparte correspondiente') END;
END
```

### advances_invoice_void_guard

Sobre `supplier_invoices`
```sql
CREATE TRIGGER advances_invoice_void_guard BEFORE UPDATE OF status ON supplier_invoices
WHEN NEW.status='REVERSED' AND OLD.status<>'REVERSED' AND EXISTS(
 SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id
 WHERE a.invoice_id=OLD.id AND a.reversed_at_utc IS NULL AND p.is_advance=1)
BEGIN SELECT RAISE(ABORT,'Revertí primero el anticipo aplicado a la factura'); END
```

### advances_sale_return_guard

Sobre `sales`
```sql
CREATE TRIGGER advances_sale_return_guard BEFORE INSERT ON sales
WHEN NEW.document_type='RETURN' AND EXISTS(
 SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id
 WHERE a.sale_id=NEW.original_sale_id AND a.reversed_at_utc IS NULL AND p.is_advance=1)
BEGIN SELECT RAISE(ABORT,'Revertí primero el anticipo aplicado a la venta'); END
```

### advances_sale_void_guard

Sobre `sales`
```sql
CREATE TRIGGER advances_sale_void_guard BEFORE UPDATE OF status ON sales
WHEN NEW.status='VOIDED' AND OLD.status<>'VOIDED' AND EXISTS(
 SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id
 WHERE a.sale_id=OLD.id AND a.reversed_at_utc IS NULL AND p.is_advance=1)
BEGIN SELECT RAISE(ABORT,'Revertí primero el anticipo aplicado a la venta'); END
```

### audit_history_immutable_delete

Sobre `audit_events`
```sql
CREATE TRIGGER audit_history_immutable_delete BEFORE DELETE ON audit_events BEGIN SELECT RAISE(ABORT,'El evento es inmutable'); END
```

### audit_history_immutable_update

Sobre `audit_events`
```sql
CREATE TRIGGER audit_history_immutable_update BEFORE UPDATE ON audit_events BEGIN SELECT RAISE(ABORT,'El evento es inmutable'); END
```

### commercial_effective_price

Sobre `products`
```sql
CREATE TRIGGER commercial_effective_price AFTER UPDATE OF price_cents ON products
WHEN OLD.price_cents<>NEW.price_cents BEGIN
 INSERT INTO commercial_price_events(product_id,before_cents,after_cents,created_at_utc)
 VALUES(NEW.id,OLD.price_cents,NEW.price_cents,NEW.updated_at_utc);
END
```

### commercial_plan_update

Sobre `commercial_plan`
```sql
CREATE TRIGGER commercial_plan_update INSTEAD OF UPDATE ON commercial_plan BEGIN
  UPDATE business_settings SET plan=NEW.plan,plan_revision=NEW.revision,plan_updated_at=NEW.updated_at_utc WHERE id=OLD.id;
END
```

### delivery_notes_immutable

Sobre `delivery_notes`
```sql
CREATE TRIGGER delivery_notes_immutable BEFORE UPDATE ON delivery_notes
WHEN NEW.id IS NOT OLD.id OR NEW.number IS NOT OLD.number OR NEW.kind IS NOT OLD.kind
 OR NEW.sale_id IS NOT OLD.sale_id OR NEW.purchase_id IS NOT OLD.purchase_id OR NEW.transfer_id IS NOT OLD.transfer_id
 OR NEW.supersedes_id IS NOT OLD.supersedes_id
 OR NEW.snapshot_json IS NOT OLD.snapshot_json OR NEW.operation_key IS NOT OLD.operation_key OR NEW.payload_hash IS NOT OLD.payload_hash
 OR NEW.actor_user_id IS NOT OLD.actor_user_id OR NEW.actor_name IS NOT OLD.actor_name OR NEW.created_at_utc IS NOT OLD.created_at_utc
BEGIN SELECT RAISE(ABORT,'El contenido emitido del remito es inmutable'); END
```

### delivery_notes_no_delete

Sobre `delivery_notes`
```sql
CREATE TRIGGER delivery_notes_no_delete BEFORE DELETE ON delivery_notes
BEGIN SELECT RAISE(ABORT,'Los remitos se anulan; no se eliminan'); END
```

### delivery_notes_source

Sobre `delivery_notes`
```sql
CREATE TRIGGER delivery_notes_source BEFORE INSERT ON delivery_notes BEGIN
 SELECT CASE WHEN NEW.kind='SALE' AND NOT EXISTS(SELECT 1 FROM sales WHERE id=NEW.sale_id AND document_type='SALE' AND status='COMPLETED') THEN RAISE(ABORT,'La venta no está vigente') END;
 SELECT CASE WHEN NEW.kind='PURCHASE' AND NOT EXISTS(SELECT 1 FROM purchases WHERE id=NEW.purchase_id AND status='RECEIVED') THEN RAISE(ABORT,'La compra no está vigente') END;
 SELECT CASE WHEN NEW.kind='TRANSFER' AND NOT EXISTS(SELECT 1 FROM stock_transfers WHERE id=NEW.transfer_id AND status IN ('IN_TRANSIT','RECEIVED')) THEN RAISE(ABORT,'El traslado no está vigente') END;
 SELECT CASE WHEN NEW.supersedes_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM delivery_notes n WHERE n.id=NEW.supersedes_id AND n.status='CANCELLED' AND n.kind=NEW.kind AND n.sale_id IS NEW.sale_id AND n.purchase_id IS NEW.purchase_id AND n.transfer_id IS NEW.transfer_id) THEN RAISE(ABORT,'El remito reemplazado no corresponde al mismo origen') END;
END
```

### delivery_notes_transition

Sobre `delivery_notes`
```sql
CREATE TRIGGER delivery_notes_transition BEFORE UPDATE ON delivery_notes BEGIN
 SELECT CASE WHEN OLD.status='CANCELLED' OR NEW.revision<>OLD.revision+1
  OR NOT ((OLD.status='ISSUED' AND NEW.status IN ('DELIVERED','CANCELLED')) OR (OLD.status='DELIVERED' AND NEW.status='CANCELLED'))
  THEN RAISE(ABORT,'Transición de remito inválida') END;
 SELECT CASE WHEN OLD.status='DELIVERED' AND (NEW.delivered_at_utc IS NOT OLD.delivered_at_utc
  OR NEW.delivered_by IS NOT OLD.delivered_by OR NEW.delivered_by_name IS NOT OLD.delivered_by_name
  OR NEW.delivery_reason IS NOT OLD.delivery_reason OR NEW.delivery_key IS NOT OLD.delivery_key OR NEW.delivery_hash IS NOT OLD.delivery_hash)
  THEN RAISE(ABORT,'La constancia de entrega es inmutable') END;
END
```

### fund_movements_no_delete

Sobre `fund_movements`
```sql
CREATE TRIGGER fund_movements_no_delete BEFORE DELETE ON fund_movements BEGIN SELECT RAISE(ABORT,'Movimiento inmutable'); END
```

### fund_movements_no_update

Sobre `fund_movements`
```sql
CREATE TRIGGER fund_movements_no_update BEFORE UPDATE ON fund_movements WHEN NEW.id IS NOT OLD.id OR NEW.account_id IS NOT OLD.account_id OR NEW.operation_key IS NOT OLD.operation_key OR NEW.payload_hash IS NOT OLD.payload_hash OR NEW.kind IS NOT OLD.kind OR NEW.amount_cents IS NOT OLD.amount_cents OR NEW.business_date IS NOT OLD.business_date OR NEW.actor_user_id IS NOT OLD.actor_user_id OR NEW.created_at_utc IS NOT OLD.created_at_utc OR NEW.reason IS NOT OLD.reason OR NEW.expense_id IS NOT OLD.expense_id OR NEW.account_payment_id IS NOT OLD.account_payment_id OR NEW.sale_payment_id IS NOT OLD.sale_payment_id OR NEW.sale_void_payment_id IS NOT OLD.sale_void_payment_id OR NEW.register_movement_id IS NOT OLD.register_movement_id OR NEW.reverses_id IS NOT OLD.reverses_id BEGIN SELECT RAISE(ABORT,'Movimiento inmutable'); END
```

### installment_adjustments_no_delete

Sobre `installment_adjustments`
```sql
CREATE TRIGGER installment_adjustments_no_delete BEFORE DELETE ON installment_adjustments BEGIN SELECT RAISE(ABORT,'El ajuste de cuota es inmutable'); END
```

### installment_adjustments_no_update

Sobre `installment_adjustments`
```sql
CREATE TRIGGER installment_adjustments_no_update BEFORE UPDATE ON installment_adjustments BEGIN SELECT RAISE(ABORT,'El ajuste de cuota es inmutable'); END
```

### installment_allocations_no_delete

Sobre `installment_allocations`
```sql
CREATE TRIGGER installment_allocations_no_delete BEFORE DELETE ON installment_allocations BEGIN SELECT RAISE(ABORT,'La imputación de cuota es inmutable'); END
```

### installment_allocations_no_update

Sobre `installment_allocations`
```sql
CREATE TRIGGER installment_allocations_no_update BEFORE UPDATE ON installment_allocations
WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR NEW.allocation_id IS NOT OLD.allocation_id OR NEW.installment_id IS NOT OLD.installment_id OR NEW.amount_cents IS NOT OLD.amount_cents OR NOT EXISTS(SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.id=OLD.allocation_id AND (a.reversed_at_utc IS NOT NULL OR (a.expense_id IS NOT NULL AND p.refund_operation_key IS NOT NULL)))
BEGIN SELECT RAISE(ABORT,'La imputación de cuota es inmutable'); END
```

### installment_credit_allocations_no_delete

Sobre `installment_credit_allocations`
```sql
CREATE TRIGGER installment_credit_allocations_no_delete BEFORE DELETE ON installment_credit_allocations BEGIN SELECT RAISE(ABORT,'La imputación de cuota es inmutable'); END
```

### installment_credit_allocations_update

Sobre `installment_credit_allocations`
```sql
CREATE TRIGGER installment_credit_allocations_update BEFORE UPDATE ON installment_credit_allocations
WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR NEW.installment_id IS NOT OLD.installment_id OR NEW.opening_credit_id IS NOT OLD.opening_credit_id OR NEW.return_settlement_id IS NOT OLD.return_settlement_id OR NEW.return_credit_application_id IS NOT OLD.return_credit_application_id OR NEW.amount_cents IS NOT OLD.amount_cents OR NOT (
 (OLD.opening_credit_id IS NOT NULL AND EXISTS(SELECT 1 FROM opening_credit_allocations WHERE id=OLD.opening_credit_id AND reversed_at_utc IS NOT NULL)) OR
 (OLD.return_credit_application_id IS NOT NULL AND EXISTS(SELECT 1 FROM supplier_return_credit_applications WHERE id=OLD.return_credit_application_id AND reversed_at_utc IS NOT NULL))
)
BEGIN SELECT RAISE(ABORT,'La imputación de cuota es inmutable'); END
```

### location_calendar_complete_insert

Sobre `locations`
```sql
CREATE TRIGGER location_calendar_complete_insert BEFORE INSERT ON locations BEGIN
 SELECT CASE WHEN NOT ((NEW.calendar_revision IS NULL AND NEW.weekdays_json IS NULL AND NEW.closed_dates_json IS NULL) OR (NEW.calendar_revision IS NOT NULL AND NEW.weekdays_json IS NOT NULL AND NEW.closed_dates_json IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### location_calendar_complete_update

Sobre `locations`
```sql
CREATE TRIGGER location_calendar_complete_update BEFORE UPDATE ON locations BEGIN
 SELECT CASE WHEN NOT ((NEW.calendar_revision IS NULL AND NEW.weekdays_json IS NULL AND NEW.closed_dates_json IS NULL) OR (NEW.calendar_revision IS NOT NULL AND NEW.weekdays_json IS NOT NULL AND NEW.closed_dates_json IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### lot_document_types_insert

Sobre `lot_movements`
```sql
CREATE TRIGGER lot_document_types_insert BEFORE INSERT ON lot_movements BEGIN
 SELECT CASE WHEN NEW.sale_item_id IS NOT NULL AND EXISTS(SELECT 1 FROM sale_items WHERE id=NEW.sale_item_id AND document_type<>'SALE') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.return_item_id IS NOT NULL AND EXISTS(SELECT 1 FROM sale_items WHERE id=NEW.return_item_id AND document_type<>'RETURN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
END
```

### lot_document_types_update

Sobre `lot_movements`
```sql
CREATE TRIGGER lot_document_types_update BEFORE UPDATE ON lot_movements BEGIN
 SELECT CASE WHEN NEW.sale_item_id IS NOT NULL AND EXISTS(SELECT 1 FROM sale_items WHERE id=NEW.sale_item_id AND document_type<>'SALE') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.return_item_id IS NOT NULL AND EXISTS(SELECT 1 FROM sale_items WHERE id=NEW.return_item_id AND document_type<>'RETURN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
END
```

### number_customer_receipt

Sobre `account_payments`
```sql
CREATE TRIGGER number_customer_receipt AFTER INSERT ON account_payments
WHEN NEW.direction='IN' AND NEW.party_id IS NOT NULL AND NEW.is_advance=0 AND NEW.advance_parent_id IS NULL BEGIN
  UPDATE account_payments SET receipt_number=(
    SELECT coalesce(max(receipt_number),0)+1 FROM account_payments WHERE receipt_number IS NOT NULL
  ) WHERE id=NEW.id;
END
```

### opening_allocation_immutable

Sobre `opening_balance_allocations`
```sql
CREATE TRIGGER opening_allocation_immutable BEFORE UPDATE ON opening_balance_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable');
END
```

### opening_allocation_matches_payment

Sobre `opening_balance_allocations`
```sql
CREATE TRIGGER opening_allocation_matches_payment BEFORE INSERT ON opening_balance_allocations BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM account_payments p JOIN opening_balances o ON o.id=NEW.opening_id
  WHERE p.id=NEW.payment_id AND p.party_id=o.party_id AND
   ((p.direction='IN' AND o.direction='RECEIVABLE') OR (p.direction='OUT' AND o.direction='PAYABLE'))
 ) THEN RAISE(ABORT,'La imputación no corresponde a la apertura') END;
END
```

### opening_allocation_no_delete

Sobre `opening_balance_allocations`
```sql
CREATE TRIGGER opening_allocation_no_delete BEFORE DELETE ON opening_balance_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable');
END
```

### opening_credit_allocation_immutable

Sobre `opening_credit_allocations`
```sql
CREATE TRIGGER opening_credit_allocation_immutable BEFORE UPDATE ON opening_credit_allocations BEGIN
 SELECT CASE WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR
 NEW.id IS NOT OLD.id OR NEW.operation_key IS NOT OLD.operation_key OR NEW.payload_hash IS NOT OLD.payload_hash OR
 NEW.credit_id IS NOT OLD.credit_id OR NEW.target_id IS NOT OLD.target_id OR NEW.invoice_id IS NOT OLD.invoice_id OR NEW.sale_id IS NOT OLD.sale_id OR NEW.amount_cents IS NOT OLD.amount_cents OR
 NEW.created_at_utc IS NOT OLD.created_at_utc
 THEN RAISE(ABORT,'La imputación es inmutable') END;
END
```

### opening_credit_allocation_no_delete

Sobre `opening_credit_allocations`
```sql
CREATE TRIGGER opening_credit_allocation_no_delete BEFORE DELETE ON opening_credit_allocations BEGIN
 SELECT RAISE(ABORT,'La imputación es inmutable');
END
```

### opening_credit_allocation_validate

Sobre `opening_credit_allocations`
```sql
CREATE TRIGGER opening_credit_allocation_validate BEFORE INSERT ON opening_credit_allocations WHEN NEW.target_id IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM opening_balances c JOIN opening_balances d ON d.id=NEW.target_id
  WHERE c.id=NEW.credit_id AND c.party_id=d.party_id AND
    ((c.direction='CUSTOMER_CREDIT' AND d.direction='RECEIVABLE') OR
     (c.direction='SUPPLIER_CREDIT' AND d.direction='PAYABLE'))
 ) THEN RAISE(ABORT,'El crédito no corresponde a la obligación') END;
END
```

### opening_credit_invoice_validate

Sobre `opening_credit_allocations`
```sql
CREATE TRIGGER opening_credit_invoice_validate BEFORE INSERT ON opening_credit_allocations WHEN NEW.invoice_id IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM opening_balances c JOIN supplier_invoices i ON i.id=NEW.invoice_id
  WHERE c.id=NEW.credit_id AND c.direction='SUPPLIER_CREDIT' AND c.party_id=i.supplier_id AND i.status='POSTED'
 ) THEN RAISE(ABORT,'El crédito no corresponde a la factura') END;
END
```

### opening_credit_sale_validate

Sobre `opening_credit_allocations`
```sql
CREATE TRIGGER opening_credit_sale_validate BEFORE INSERT ON opening_credit_allocations WHEN NEW.sale_id IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM opening_balances c JOIN sales s ON s.id=NEW.sale_id
  WHERE c.id=NEW.credit_id AND c.direction='CUSTOMER_CREDIT' AND c.party_id=s.debt_party_id AND s.debt_status='OPEN' AND s.status='COMPLETED'
 ) THEN RAISE(ABORT,'El crédito no corresponde a la venta') END;
END
```

### party_roles_immutable

Sobre `parties`
```sql
CREATE TRIGGER party_roles_immutable BEFORE UPDATE OF is_customer,is_supplier ON parties
WHEN NEW.is_customer<OLD.is_customer OR NEW.is_supplier<OLD.is_supplier BEGIN
 SELECT RAISE(ABORT,'No se puede retirar un rol histórico de la contraparte');
END
```

### prepared_order_unit_immutable

Sobre `prepared_orders`
```sql
CREATE TRIGGER prepared_order_unit_immutable BEFORE UPDATE OF business_unit_id,business_unit_name ON prepared_orders
WHEN NEW.business_unit_id IS NOT OLD.business_unit_id OR NEW.business_unit_name IS NOT OLD.business_unit_name
BEGIN SELECT RAISE(ABORT,'La unidad de una orden es inmutable'); END
```

### prepared_orders_immutable

Sobre `prepared_orders`
```sql
CREATE TRIGGER prepared_orders_immutable BEFORE UPDATE ON prepared_orders
WHEN NEW.id IS NOT OLD.id OR NEW.number IS NOT OLD.number OR NEW.operation_key IS NOT OLD.operation_key OR NEW.payload_hash IS NOT OLD.payload_hash
 OR NEW.checkout_key IS NOT OLD.checkout_key OR NEW.location_id IS NOT OLD.location_id OR NEW.customer_name IS NOT OLD.customer_name
 OR NEW.note IS NOT OLD.note OR NEW.body_json IS NOT OLD.body_json OR NEW.quote_json IS NOT OLD.quote_json OR NEW.items_json IS NOT OLD.items_json
 OR NEW.created_at_utc IS NOT OLD.created_at_utc OR NEW.prepared_by IS NOT OLD.prepared_by OR NEW.prepared_by_name IS NOT OLD.prepared_by_name
BEGIN SELECT RAISE(ABORT,'La orden preparada es inmutable'); END
```

### prepared_orders_no_delete

Sobre `prepared_orders`
```sql
CREATE TRIGGER prepared_orders_no_delete BEFORE DELETE ON prepared_orders
BEGIN SELECT RAISE(ABORT,'Las órdenes se cancelan; no se eliminan'); END
```

### prepared_orders_transition

Sobre `prepared_orders`
```sql
CREATE TRIGGER prepared_orders_transition BEFORE UPDATE ON prepared_orders BEGIN
 SELECT CASE WHEN OLD.status<>'READY' OR NEW.status NOT IN ('PAID','CANCELLED') OR NEW.revision<>OLD.revision+1 THEN RAISE(ABORT,'La orden ya fue resuelta') END;
 SELECT CASE WHEN NEW.status='PAID' AND NOT EXISTS(SELECT 1 FROM sales s WHERE s.id=NEW.sale_id AND s.document_type='SALE' AND s.status='COMPLETED' AND s.checkout_key=NEW.checkout_key) THEN RAISE(ABORT,'El cobro no corresponde a la orden') END;
END
```

### presentation_product_immutable

Sobre `product_presentations`
```sql
CREATE TRIGGER presentation_product_immutable BEFORE UPDATE OF product_id ON product_presentations
WHEN OLD.product_id <> NEW.product_id
BEGIN SELECT RAISE(ABORT,'No se puede cambiar el producto de una presentación'); END
```

### presentations_barcode_insert

Sobre `product_presentations`
```sql
CREATE TRIGGER presentations_barcode_insert BEFORE INSERT ON product_presentations
WHEN NEW.barcode IS NOT NULL AND EXISTS(SELECT 1 FROM products WHERE barcode=NEW.barcode OR internal_barcode=NEW.barcode)
BEGIN SELECT RAISE(ABORT,'Código ya utilizado por un producto'); END
```

### presentations_barcode_update

Sobre `product_presentations`
```sql
CREATE TRIGGER presentations_barcode_update BEFORE UPDATE OF barcode ON product_presentations
WHEN NEW.barcode IS NOT NULL AND EXISTS(SELECT 1 FROM products WHERE barcode=NEW.barcode OR internal_barcode=NEW.barcode)
BEGIN SELECT RAISE(ABORT,'Código ya utilizado por un producto'); END
```

### price_item_application_insert

Sobre `price_change_items`
```sql
CREATE TRIGGER price_item_application_insert BEFORE INSERT ON price_change_items BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM price_change_batches WHERE id=NEW.batch_id AND record_type<>'APPLIED') THEN RAISE(ABORT,'El detalle requiere un cambio aplicado') END;
END
```

### price_item_application_update

Sobre `price_change_items`
```sql
CREATE TRIGGER price_item_application_update BEFORE UPDATE ON price_change_items BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM price_change_batches WHERE id=NEW.batch_id AND record_type<>'APPLIED') THEN RAISE(ABORT,'El detalle requiere un cambio aplicado') END;
END
```

### price_list_item_presentation_insert

Sobre `price_list_items`
```sql
CREATE TRIGGER price_list_item_presentation_insert BEFORE INSERT ON price_list_items
WHEN NEW.presentation_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM product_presentations WHERE id=NEW.presentation_id AND product_id=NEW.product_id)
BEGIN SELECT RAISE(ABORT,'La presentación no pertenece al producto'); END
```

### price_list_item_presentation_update

Sobre `price_list_items`
```sql
CREATE TRIGGER price_list_item_presentation_update BEFORE UPDATE OF product_id,presentation_id ON price_list_items
WHEN NEW.presentation_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM product_presentations WHERE id=NEW.presentation_id AND product_id=NEW.product_id)
BEGIN SELECT RAISE(ABORT,'La presentación no pertenece al producto'); END
```

### price_preview_source_insert

Sobre `price_change_batches`
```sql
CREATE TRIGGER price_preview_source_insert BEFORE INSERT ON price_change_batches BEGIN
 SELECT CASE WHEN NEW.source_preview_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM price_change_batches WHERE id=NEW.source_preview_id AND record_type='PREVIEW') THEN RAISE(ABORT,'El origen debe ser una vista previa') END;
END
```

### price_preview_source_update

Sobre `price_change_batches`
```sql
CREATE TRIGGER price_preview_source_update BEFORE UPDATE ON price_change_batches BEGIN
 SELECT CASE WHEN NEW.source_preview_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM price_change_batches WHERE id=NEW.source_preview_id AND record_type='PREVIEW') THEN RAISE(ABORT,'El origen debe ser una vista previa') END;
END
```

### price_record_type_immutable

Sobre `price_change_batches`
```sql
CREATE TRIGGER price_record_type_immutable BEFORE UPDATE OF record_type ON price_change_batches WHEN NEW.record_type<>OLD.record_type BEGIN SELECT RAISE(ABORT,'El tipo de registro de precios es inmutable'); END
```

### product_replenishment_complete_insert

Sobre `products`
```sql
CREATE TRIGGER product_replenishment_complete_insert BEFORE INSERT ON products BEGIN
 SELECT CASE WHEN NOT ((NEW.replenishment_revision IS NULL AND NEW.purchase_multiple_base IS NULL) OR (NEW.replenishment_revision IS NOT NULL AND NEW.purchase_multiple_base IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### product_replenishment_complete_update

Sobre `products`
```sql
CREATE TRIGGER product_replenishment_complete_update BEFORE UPDATE ON products BEGIN
 SELECT CASE WHEN NOT ((NEW.replenishment_revision IS NULL AND NEW.purchase_multiple_base IS NULL) OR (NEW.replenishment_revision IS NOT NULL AND NEW.purchase_multiple_base IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### products_barcode_cross_insert

Sobre `products`
```sql
CREATE TRIGGER products_barcode_cross_insert
BEFORE INSERT ON products
WHEN (NEW.barcode IS NOT NULL AND EXISTS(SELECT 1 FROM products WHERE internal_barcode=NEW.barcode))
  OR (NEW.internal_barcode IS NOT NULL AND EXISTS(SELECT 1 FROM products WHERE barcode=NEW.internal_barcode))
BEGIN
  SELECT RAISE(ABORT, 'Un código no puede ser de fábrica e interno a la vez');
END
```

### products_barcode_cross_update

Sobre `products`
```sql
CREATE TRIGGER products_barcode_cross_update
BEFORE UPDATE OF barcode,internal_barcode ON products
WHEN (NEW.barcode IS NOT NULL AND EXISTS(SELECT 1 FROM products WHERE id<>NEW.id AND internal_barcode=NEW.barcode))
  OR (NEW.internal_barcode IS NOT NULL AND EXISTS(SELECT 1 FROM products WHERE id<>NEW.id AND barcode=NEW.internal_barcode))
BEGIN
  SELECT RAISE(ABORT, 'Un código no puede ser de fábrica e interno a la vez');
END
```

### products_presentation_barcode_insert

Sobre `products`
```sql
CREATE TRIGGER products_presentation_barcode_insert BEFORE INSERT ON products
WHEN EXISTS(SELECT 1 FROM product_presentations WHERE barcode=NEW.barcode OR barcode=NEW.internal_barcode)
BEGIN SELECT RAISE(ABORT,'Código ya utilizado por una presentación'); END
```

### products_presentation_barcode_update

Sobre `products`
```sql
CREATE TRIGGER products_presentation_barcode_update BEFORE UPDATE OF barcode,internal_barcode ON products
WHEN EXISTS(SELECT 1 FROM product_presentations WHERE barcode=NEW.barcode OR barcode=NEW.internal_barcode)
BEGIN SELECT RAISE(ABORT,'Código ya utilizado por una presentación'); END
```

### protect_assigned_terminal_id

Sobre `terminals`
```sql
CREATE TRIGGER protect_assigned_terminal_id BEFORE UPDATE OF id ON terminals
WHEN OLD.location_id IS NOT NULL AND OLD.id<>NEW.id BEGIN SELECT RAISE(ABORT,'La terminal tiene una ubicación asignada.'); END
```

### protect_configured_unit

Sobre `business_units`
```sql
CREATE TRIGGER protect_configured_unit BEFORE DELETE ON business_units WHEN OLD.fiscal_config IS NOT NULL BEGIN
  SELECT RAISE(ABORT,'La unidad tiene un perfil fiscal.');
END
```

### protect_configured_unit_id

Sobre `business_units`
```sql
CREATE TRIGGER protect_configured_unit_id BEFORE UPDATE OF id ON business_units
WHEN OLD.fiscal_config IS NOT NULL AND OLD.id<>NEW.id BEGIN SELECT RAISE(ABORT,'La unidad tiene un perfil fiscal.'); END
```

### protect_numbered_payment

Sobre `account_payments`
```sql
CREATE TRIGGER protect_numbered_payment BEFORE DELETE ON account_payments WHEN OLD.receipt_number IS NOT NULL BEGIN
  SELECT RAISE(ABORT,'El pago tiene un recibo numerado.');
END
```

### protect_receipt_identity

Sobre `account_payments`
```sql
CREATE TRIGGER protect_receipt_identity BEFORE UPDATE OF id,receipt_number ON account_payments
WHEN OLD.receipt_number IS NOT NULL AND (OLD.receipt_number IS NOT NEW.receipt_number OR OLD.id<>NEW.id) BEGIN
  SELECT RAISE(ABORT,'El número del recibo es inmutable.');
END
```

### protect_sourced_line

Sobre `commercial_lines`
```sql
CREATE TRIGGER protect_sourced_line BEFORE DELETE ON commercial_lines WHEN OLD.source_route IS NOT NULL BEGIN
  SELECT RAISE(ABORT,'El renglón tiene un origen asignado.');
END
```

### protect_sourced_line_id

Sobre `commercial_lines`
```sql
CREATE TRIGGER protect_sourced_line_id BEFORE UPDATE OF id ON commercial_lines
WHEN OLD.source_route IS NOT NULL AND OLD.id<>NEW.id BEGIN SELECT RAISE(ABORT,'El renglón tiene un origen asignado.'); END
```

### purchase_debt_owner_immutable

Sobre `purchases`
```sql
CREATE TRIGGER purchase_debt_owner_immutable BEFORE UPDATE OF debt_party_id ON purchases
WHEN OLD.debt_status IS NOT NULL AND NEW.debt_party_id IS NOT OLD.debt_party_id BEGIN
 SELECT RAISE(ABORT,'El titular histórico de la deuda es inmutable');
END
```

### purchase_supplier_role_insert

Sobre `purchases`
```sql
CREATE TRIGGER purchase_supplier_role_insert BEFORE INSERT ON purchases BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.supplier_id AND is_supplier=1) OR (NEW.debt_party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.debt_party_id AND is_supplier=1)) THEN RAISE(ABORT,'La compra requiere un proveedor') END;
END
```

### purchase_supplier_role_update

Sobre `purchases`
```sql
CREATE TRIGGER purchase_supplier_role_update BEFORE UPDATE OF supplier_id,debt_party_id ON purchases BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.supplier_id AND is_supplier=1) OR (NEW.debt_party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.debt_party_id AND is_supplier=1)) THEN RAISE(ABORT,'La compra requiere un proveedor') END;
END
```

### purchases_debt_complete_insert

Sobre `purchases`
```sql
CREATE TRIGGER purchases_debt_complete_insert BEFORE INSERT ON purchases BEGIN
 SELECT CASE WHEN NOT ((NEW.debt_party_id IS NULL AND NEW.debt_original_cents IS NULL AND NEW.debt_balance_cents IS NULL AND NEW.debt_status IS NULL AND NEW.debt_created_at_utc IS NULL AND NEW.debt_updated_at_utc IS NULL) OR (NEW.debt_party_id IS NOT NULL AND NEW.debt_original_cents IS NOT NULL AND NEW.debt_balance_cents IS NOT NULL AND NEW.debt_status IS NOT NULL AND NEW.debt_created_at_utc IS NOT NULL AND NEW.debt_updated_at_utc IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### purchases_debt_complete_update

Sobre `purchases`
```sql
CREATE TRIGGER purchases_debt_complete_update BEFORE UPDATE ON purchases BEGIN
 SELECT CASE WHEN NOT ((NEW.debt_party_id IS NULL AND NEW.debt_original_cents IS NULL AND NEW.debt_balance_cents IS NULL AND NEW.debt_status IS NULL AND NEW.debt_created_at_utc IS NULL AND NEW.debt_updated_at_utc IS NULL) OR (NEW.debt_party_id IS NOT NULL AND NEW.debt_original_cents IS NOT NULL AND NEW.debt_balance_cents IS NOT NULL AND NEW.debt_status IS NOT NULL AND NEW.debt_created_at_utc IS NOT NULL AND NEW.debt_updated_at_utc IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### register_account_types_insert

Sobre `register_movements`
```sql
CREATE TRIGGER register_account_types_insert BEFORE INSERT ON register_movements BEGIN
 SELECT CASE WHEN NEW.customer_collection_id IS NOT NULL AND EXISTS(SELECT 1 FROM account_payments WHERE id=NEW.customer_collection_id AND direction<>'IN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.supplier_payment_id IS NOT NULL AND EXISTS(SELECT 1 FROM account_payments WHERE id=NEW.supplier_payment_id AND direction<>'OUT') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
END
```

### register_account_types_update

Sobre `register_movements`
```sql
CREATE TRIGGER register_account_types_update BEFORE UPDATE ON register_movements BEGIN
 SELECT CASE WHEN NEW.customer_collection_id IS NOT NULL AND EXISTS(SELECT 1 FROM account_payments WHERE id=NEW.customer_collection_id AND direction<>'IN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.supplier_payment_id IS NOT NULL AND EXISTS(SELECT 1 FROM account_payments WHERE id=NEW.supplier_payment_id AND direction<>'OUT') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
END
```

### register_document_types_insert

Sobre `register_movements`
```sql
CREATE TRIGGER register_document_types_insert BEFORE INSERT ON register_movements BEGIN
 SELECT CASE WHEN NEW.sale_id IS NOT NULL AND EXISTS(SELECT 1 FROM sales WHERE id=NEW.sale_id AND document_type<>'SALE') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.return_id IS NOT NULL AND EXISTS(SELECT 1 FROM sales WHERE id=NEW.return_id AND document_type<>'RETURN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
END
```

### register_document_types_update

Sobre `register_movements`
```sql
CREATE TRIGGER register_document_types_update BEFORE UPDATE ON register_movements BEGIN
 SELECT CASE WHEN NEW.sale_id IS NOT NULL AND EXISTS(SELECT 1 FROM sales WHERE id=NEW.sale_id AND document_type<>'SALE') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.return_id IS NOT NULL AND EXISTS(SELECT 1 FROM sales WHERE id=NEW.return_id AND document_type<>'RETURN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
END
```

### register_shift_location_after_insert

Sobre `register_shifts`
```sql
CREATE TRIGGER register_shift_location_after_insert AFTER INSERT ON register_shifts
WHEN NEW.location_id IS NULL BEGIN
  UPDATE register_shifts SET location_id=COALESCE(
    (SELECT location_id FROM terminal_locations WHERE terminal_id=NEW.terminal_id),
    (SELECT id FROM locations WHERE is_default=1)
  ) WHERE id=NEW.id;
END
```

### replenishment_supplier_insert

Sobre `replenishment_orders`
```sql
CREATE TRIGGER replenishment_supplier_insert BEFORE INSERT ON replenishment_orders BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM parties WHERE id=NEW.supplier_id AND is_supplier<>1) THEN RAISE(ABORT,'El pedido requiere un proveedor') END;
END
```

### replenishment_supplier_update

Sobre `replenishment_orders`
```sql
CREATE TRIGGER replenishment_supplier_update BEFORE UPDATE OF supplier_id ON replenishment_orders BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM parties WHERE id=NEW.supplier_id AND is_supplier<>1) THEN RAISE(ABORT,'El pedido requiere un proveedor') END;
END
```

### returned_original_line_identity

Sobre `sale_items`
```sql
CREATE TRIGGER returned_original_line_identity BEFORE UPDATE OF document_type,sale_id,product_id,quantity_base ON sale_items
WHEN EXISTS(SELECT 1 FROM sale_items WHERE original_sale_item_id=OLD.id)
 AND (NEW.document_type<>OLD.document_type OR NEW.sale_id<>OLD.sale_id OR NEW.product_id<>OLD.product_id OR NEW.quantity_base<>OLD.quantity_base) BEGIN
 SELECT RAISE(ABORT,'La línea original de una devolución es inmutable');
END
```

### sale_customer_role_insert

Sobre `sales`
```sql
CREATE TRIGGER sale_customer_role_insert BEFORE INSERT ON sales BEGIN
 SELECT CASE WHEN (NEW.customer_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.customer_id AND is_customer=1)) OR (NEW.debt_party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.debt_party_id AND is_customer=1)) THEN RAISE(ABORT,'La venta requiere un cliente') END;
END
```

### sale_customer_role_update

Sobre `sales`
```sql
CREATE TRIGGER sale_customer_role_update BEFORE UPDATE OF customer_id,debt_party_id ON sales BEGIN
 SELECT CASE WHEN (NEW.customer_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.customer_id AND is_customer=1)) OR (NEW.debt_party_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM parties WHERE id=NEW.debt_party_id AND is_customer=1)) THEN RAISE(ABORT,'La venta requiere un cliente') END;
END
```

### sale_debt_owner_immutable

Sobre `sales`
```sql
CREATE TRIGGER sale_debt_owner_immutable BEFORE UPDATE OF debt_party_id ON sales
WHEN OLD.debt_status IS NOT NULL AND NEW.debt_party_id IS NOT OLD.debt_party_id BEGIN
 SELECT RAISE(ABORT,'El titular histórico de la deuda es inmutable');
END
```

### sale_event_document_insert

Sobre `sale_events`
```sql
CREATE TRIGGER sale_event_document_insert BEFORE INSERT ON sale_events BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM sales s WHERE s.id=NEW.sale_id AND s.document_type=CASE NEW.kind WHEN 'CONFIRMED' THEN 'RETURN' ELSE 'SALE' END) THEN RAISE(ABORT,'El evento no corresponde al tipo de documento') END;
END
```

### sale_event_identity_update

Sobre `sale_events`
```sql
CREATE TRIGGER sale_event_identity_update BEFORE UPDATE OF sale_id,kind ON sale_events WHEN NEW.sale_id<>OLD.sale_id OR NEW.kind<>OLD.kind BEGIN SELECT RAISE(ABORT,'El origen del evento es inmutable'); END
```

### sale_items_return_immutable

Sobre `sale_items`
```sql
CREATE TRIGGER sale_items_return_immutable BEFORE UPDATE ON sale_items WHEN OLD.document_type='RETURN' BEGIN
 SELECT RAISE(ABORT,'La línea devuelta es inmutable');
END
```

### sale_items_return_origin_insert

Sobre `sale_items`
```sql
CREATE TRIGGER sale_items_return_origin_insert BEFORE INSERT ON sale_items WHEN NEW.document_type='RETURN' BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM sale_items i JOIN sales r ON r.id=NEW.sale_id WHERE i.id=NEW.original_sale_item_id AND i.document_type='SALE' AND i.sale_id=r.original_sale_id AND i.product_id=NEW.product_id) THEN RAISE(ABORT,'La línea no corresponde a la venta original') END;
 SELECT CASE WHEN NEW.quantity_base+COALESCE((SELECT SUM(quantity_base) FROM sale_items WHERE original_sale_item_id=NEW.original_sale_item_id),0)>(SELECT quantity_base FROM sale_items WHERE id=NEW.original_sale_item_id) THEN RAISE(ABORT,'La devolución supera la cantidad vendida') END;
END
```

### sale_payment_document_insert

Sobre `sale_payments`
```sql
CREATE TRIGGER sale_payment_document_insert BEFORE INSERT ON sale_payments BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM sales s WHERE s.id=NEW.sale_id AND s.document_type=CASE NEW.direction WHEN 'PAYMENT' THEN 'SALE' ELSE 'RETURN' END) THEN RAISE(ABORT,'El pago no corresponde al tipo de documento') END;
END
```

### sale_payment_document_update

Sobre `sale_payments`
```sql
CREATE TRIGGER sale_payment_document_update BEFORE UPDATE OF sale_id,direction ON sale_payments BEGIN
 SELECT CASE WHEN NEW.sale_id<>OLD.sale_id OR NEW.direction<>OLD.direction THEN RAISE(ABORT,'El origen del pago es inmutable') END;
END
```

### sales_debt_complete_insert

Sobre `sales`
```sql
CREATE TRIGGER sales_debt_complete_insert BEFORE INSERT ON sales BEGIN
 SELECT CASE WHEN NOT ((NEW.debt_party_id IS NULL AND NEW.debt_original_cents IS NULL AND NEW.debt_balance_cents IS NULL AND NEW.debt_status IS NULL AND NEW.debt_created_at_utc IS NULL AND NEW.debt_updated_at_utc IS NULL) OR (NEW.debt_party_id IS NOT NULL AND NEW.debt_original_cents IS NOT NULL AND NEW.debt_balance_cents IS NOT NULL AND NEW.debt_status IS NOT NULL AND NEW.debt_created_at_utc IS NOT NULL AND NEW.debt_updated_at_utc IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### sales_debt_complete_update

Sobre `sales`
```sql
CREATE TRIGGER sales_debt_complete_update BEFORE UPDATE ON sales BEGIN
 SELECT CASE WHEN NOT ((NEW.debt_party_id IS NULL AND NEW.debt_original_cents IS NULL AND NEW.debt_balance_cents IS NULL AND NEW.debt_status IS NULL AND NEW.debt_created_at_utc IS NULL AND NEW.debt_updated_at_utc IS NULL) OR (NEW.debt_party_id IS NOT NULL AND NEW.debt_original_cents IS NOT NULL AND NEW.debt_balance_cents IS NOT NULL AND NEW.debt_status IS NOT NULL AND NEW.debt_created_at_utc IS NOT NULL AND NEW.debt_updated_at_utc IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### sales_document_identity_update

Sobre `sales`
```sql
CREATE TRIGGER sales_document_identity_update BEFORE UPDATE OF document_type,original_sale_id ON sales
WHEN NEW.document_type<>OLD.document_type OR NEW.original_sale_id IS NOT OLD.original_sale_id BEGIN
 SELECT RAISE(ABORT,'El tipo y origen del documento son inmutables');
END
```

### sales_return_origin_insert

Sobre `sales`
```sql
CREATE TRIGGER sales_return_origin_insert BEFORE INSERT ON sales WHEN NEW.document_type='RETURN' BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM sales s WHERE s.id=NEW.original_sale_id AND s.document_type='SALE') THEN RAISE(ABORT,'La devolución requiere una venta original') END;
END
```

### sales_unit_immutable

Sobre `sales`
```sql
CREATE TRIGGER sales_unit_immutable BEFORE UPDATE OF business_unit_id,business_unit_name ON sales
WHEN NEW.business_unit_id IS NOT OLD.business_unit_id OR NEW.business_unit_name IS NOT OLD.business_unit_name
BEGIN SELECT RAISE(ABORT,'La unidad de una venta es inmutable'); END
```

### shift_review_complete_insert

Sobre `register_shifts`
```sql
CREATE TRIGGER shift_review_complete_insert BEFORE INSERT ON register_shifts BEGIN
 SELECT CASE WHEN NOT ((NEW.review_revision IS NULL AND NEW.review_note IS NULL AND NEW.review_actor_user_id IS NULL AND NEW.review_actor_name IS NULL AND NEW.reviewed_at_utc IS NULL) OR (NEW.review_revision IS NOT NULL AND NEW.review_note IS NOT NULL AND NEW.review_actor_user_id IS NOT NULL AND NEW.review_actor_name IS NOT NULL AND NEW.reviewed_at_utc IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### shift_review_complete_update

Sobre `register_shifts`
```sql
CREATE TRIGGER shift_review_complete_update BEFORE UPDATE ON register_shifts BEGIN
 SELECT CASE WHEN NOT ((NEW.review_revision IS NULL AND NEW.review_note IS NULL AND NEW.review_actor_user_id IS NULL AND NEW.review_actor_name IS NULL AND NEW.reviewed_at_utc IS NULL) OR (NEW.review_revision IS NOT NULL AND NEW.review_note IS NOT NULL AND NEW.review_actor_user_id IS NOT NULL AND NEW.review_actor_name IS NOT NULL AND NEW.reviewed_at_utc IS NOT NULL)) THEN RAISE(ABORT,'El estado debe estar completo o ausente') END;
END
```

### snapshot_sale_vat

Sobre `sale_items`
```sql
CREATE TRIGGER snapshot_sale_vat AFTER INSERT ON sale_items
WHEN NEW.document_type='SALE' AND NEW.vat_rate_id IS NULL
BEGIN
  UPDATE sale_items SET vat_rate_id=(SELECT vat_rate_id FROM products WHERE id=NEW.product_id)
  WHERE id=NEW.id;
END
```

### stock_document_types_insert

Sobre `stock_movements`
```sql
CREATE TRIGGER stock_document_types_insert BEFORE INSERT ON stock_movements BEGIN
 SELECT CASE WHEN NEW.sale_id IS NOT NULL AND EXISTS(SELECT 1 FROM sales WHERE id=NEW.sale_id AND document_type<>'SALE') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.return_id IS NOT NULL AND EXISTS(SELECT 1 FROM sales WHERE id=NEW.return_id AND document_type<>'RETURN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.sale_item_id IS NOT NULL AND EXISTS(SELECT 1 FROM sale_items WHERE id=NEW.sale_item_id AND document_type<>'SALE') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.return_item_id IS NOT NULL AND EXISTS(SELECT 1 FROM sale_items WHERE id=NEW.return_item_id AND document_type<>'RETURN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
END
```

### stock_document_types_update

Sobre `stock_movements`
```sql
CREATE TRIGGER stock_document_types_update BEFORE UPDATE ON stock_movements BEGIN
 SELECT CASE WHEN NEW.sale_id IS NOT NULL AND EXISTS(SELECT 1 FROM sales WHERE id=NEW.sale_id AND document_type<>'SALE') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.return_id IS NOT NULL AND EXISTS(SELECT 1 FROM sales WHERE id=NEW.return_id AND document_type<>'RETURN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.sale_item_id IS NOT NULL AND EXISTS(SELECT 1 FROM sale_items WHERE id=NEW.sale_item_id AND document_type<>'SALE') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
 SELECT CASE WHEN NEW.return_item_id IS NOT NULL AND EXISTS(SELECT 1 FROM sale_items WHERE id=NEW.return_item_id AND document_type<>'RETURN') THEN RAISE(ABORT,'La referencia no corresponde al tipo de entidad') END;
END
```

### supplier_invoice_inventory_valuation_immutable

Sobre `supplier_invoice_inventory_valuations`
```sql
CREATE TRIGGER supplier_invoice_inventory_valuation_immutable BEFORE UPDATE ON supplier_invoice_inventory_valuations BEGIN
 SELECT RAISE(ABORT,'La valoración es inmutable');
END
```

### supplier_invoice_inventory_valuation_no_delete

Sobre `supplier_invoice_inventory_valuations`
```sql
CREATE TRIGGER supplier_invoice_inventory_valuation_no_delete BEFORE DELETE ON supplier_invoice_inventory_valuations BEGIN
 SELECT RAISE(ABORT,'La valoración es inmutable');
END
```

### supplier_invoice_period_adjustment_no_delete

Sobre `supplier_invoice_period_adjustments`
```sql
CREATE TRIGGER supplier_invoice_period_adjustment_no_delete BEFORE DELETE ON supplier_invoice_period_adjustments BEGIN
 SELECT RAISE(ABORT,'El ajuste es inmutable');
END
```

### supplier_invoice_period_adjustment_no_update

Sobre `supplier_invoice_period_adjustments`
```sql
CREATE TRIGGER supplier_invoice_period_adjustment_no_update BEFORE UPDATE ON supplier_invoice_period_adjustments BEGIN
 SELECT RAISE(ABORT,'El ajuste es inmutable');
END
```

### supplier_return_credit_application_insert_active

Sobre `supplier_return_credit_applications`
```sql
CREATE TRIGGER supplier_return_credit_application_insert_active BEFORE INSERT ON supplier_return_credit_applications
WHEN NEW.reversed_at_utc IS NOT NULL OR NEW.reversal_reason IS NOT NULL OR NEW.reversal_actor_user_id IS NOT NULL
BEGIN SELECT RAISE(ABORT,'La imputación debe comenzar activa'); END
```

### supplier_return_credit_application_no_delete

Sobre `supplier_return_credit_applications`
```sql
CREATE TRIGGER supplier_return_credit_application_no_delete BEFORE DELETE ON supplier_return_credit_applications BEGIN SELECT RAISE(ABORT,'La imputación es inmutable'); END
```

### supplier_return_credit_application_no_update

Sobre `supplier_return_credit_applications`
```sql
CREATE TRIGGER supplier_return_credit_application_no_update BEFORE UPDATE ON supplier_return_credit_applications
WHEN OLD.reversed_at_utc IS NOT NULL OR NEW.reversed_at_utc IS NULL OR NEW.reversal_reason IS NULL OR NEW.reversal_actor_user_id IS NULL
 OR NEW.id IS NOT OLD.id OR NEW.credit_id IS NOT OLD.credit_id OR NEW.invoice_id IS NOT OLD.invoice_id
 OR NEW.amount_cents IS NOT OLD.amount_cents OR NEW.operation_key IS NOT OLD.operation_key
 OR NEW.actor_user_id IS NOT OLD.actor_user_id OR NEW.created_at_utc IS NOT OLD.created_at_utc
BEGIN SELECT RAISE(ABORT,'La imputación es inmutable'); END
```

### supplier_return_replacement_no_invoice

Sobre `invoice_receipt_allocations`
```sql
CREATE TRIGGER supplier_return_replacement_no_invoice BEFORE INSERT ON invoice_receipt_allocations
WHEN EXISTS(SELECT 1 FROM supplier_return_settlements WHERE replacement_item_id=NEW.purchase_item_id) BEGIN
 SELECT RAISE(ABORT,'La reposición sin cargo no puede facturarse');
END
```

### supplier_return_replacement_no_void

Sobre `purchases`
```sql
CREATE TRIGGER supplier_return_replacement_no_void BEFORE UPDATE OF status ON purchases
WHEN NEW.status='VOIDED' AND EXISTS(SELECT 1 FROM supplier_return_settlements s JOIN purchase_items i ON i.id=s.replacement_item_id WHERE i.purchase_id=NEW.id) BEGIN
 SELECT RAISE(ABORT,'La reposición está vinculada a una devolución');
END
```

### supplier_return_settlement_no_delete

Sobre `supplier_return_settlements`
```sql
CREATE TRIGGER supplier_return_settlement_no_delete BEFORE DELETE ON supplier_return_settlements BEGIN
 SELECT RAISE(ABORT,'La resolución es inmutable');
END
```

### supplier_return_settlement_no_update

Sobre `supplier_return_settlements`
```sql
CREATE TRIGGER supplier_return_settlement_no_update BEFORE UPDATE ON supplier_return_settlements BEGIN
 SELECT RAISE(ABORT,'La resolución es inmutable');
END
```

### weekly_snapshot_immutable_delete

Sobre `weekly_snapshots`
```sql
CREATE TRIGGER weekly_snapshot_immutable_delete BEFORE DELETE ON weekly_snapshots BEGIN SELECT RAISE(ABORT,'El resumen es inmutable'); END
```

### weekly_snapshot_immutable_update

Sobre `weekly_snapshots`
```sql
CREATE TRIGGER weekly_snapshot_immutable_update BEFORE UPDATE ON weekly_snapshots BEGIN SELECT RAISE(ABORT,'El resumen es inmutable'); END
```
