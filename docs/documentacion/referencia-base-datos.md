# Diccionario completo de la base de datos

Referencia generada desde el código del repositorio. Corte documental: 6 de diciembre de 2026. Esquema 64. No contiene datos del comercio.

[Volver al índice](README.md)

Se reconstruyeron las 63 migraciones en SQLite en memoria. Se documentan 100 tablas con columnas, claves foráneas, índices y DDL final. La fila PK muestra la posición dentro de una clave primaria compuesta. Un NOT NULL=No no implica que una PK admita nulos en todos los modos de SQLite; leer también el DDL.

- [account_credits](#account-credits)
- [account_payment_allocations](#account-payment-allocations)
- [account_payments](#account-payments)
- [app_settings](#app-settings)
- [audit_events](#audit-events)
- [auth_attempts](#auth-attempts)
- [auth_sessions](#auth-sessions)
- [barcode_sequences](#barcode-sequences)
- [business_features](#business-features)
- [business_settings](#business-settings)
- [business_units](#business-units)
- [collection_numbers](#collection-numbers)
- [commercial_documents](#commercial-documents)
- [commercial_lines](#commercial-lines)
- [commercial_plan](#commercial-plan)
- [commercial_price_events](#commercial-price-events)
- [commercial_price_reviews](#commercial-price-reviews)
- [control_count_lines](#control-count-lines)
- [control_count_sessions](#control-count-sessions)
- [delivery_notes](#delivery-notes)
- [drafts](#drafts)
- [expenses](#expenses)
- [fiscal_invoices](#fiscal-invoices)
- [fiscal_profiles](#fiscal-profiles)
- [fund_accounts](#fund-accounts)
- [fund_movements](#fund-movements)
- [import_batches](#import-batches)
- [installment_adjustments](#installment-adjustments)
- [installment_allocations](#installment-allocations)
- [installment_credit_allocations](#installment-credit-allocations)
- [internal_notes](#internal-notes)
- [inventory_balances](#inventory-balances)
- [inventory_lots](#inventory-lots)
- [invoice_receipt_allocations](#invoice-receipt-allocations)
- [location_inventory_balances](#location-inventory-balances)
- [location_lot_balances](#location-lot-balances)
- [locations](#locations)
- [lot_movements](#lot-movements)
- [notification_reads](#notification-reads)
- [obligation_installments](#obligation-installments)
- [opening_balance_allocations](#opening-balance-allocations)
- [opening_balances](#opening-balances)
- [opening_credit_allocations](#opening-credit-allocations)
- [operation_results](#operation-results)
- [order_sources](#order-sources)
- [parties](#parties)
- [prepared_orders](#prepared-orders)
- [price_change_batches](#price-change-batches)
- [price_change_items](#price-change-items)
- [price_list_items](#price-list-items)
- [price_lists](#price-lists)
- [product_brands](#product-brands)
- [product_categories](#product-categories)
- [product_cost_events](#product-cost-events)
- [product_labels](#product-labels)
- [product_presentations](#product-presentations)
- [products](#products)
- [promotions](#promotions)
- [purchase_events](#purchase-events)
- [purchase_items](#purchase-items)
- [purchases](#purchases)
- [register_movements](#register-movements)
- [register_shifts](#register-shifts)
- [replenishment_events](#replenishment-events)
- [replenishment_order_lines](#replenishment-order-lines)
- [replenishment_orders](#replenishment-orders)
- [replenishment_receipt_observations](#replenishment-receipt-observations)
- [sale_events](#sale-events)
- [sale_item_lots](#sale-item-lots)
- [sale_items](#sale-items)
- [sale_payments](#sale-payments)
- [sale_promotion_allocations](#sale-promotion-allocations)
- [sale_promotions](#sale-promotions)
- [sale_receipts](#sale-receipts)
- [sales](#sales)
- [saved_views](#saved-views)
- [schema_migrations](#schema-migrations)
- [stock_movements](#stock-movements)
- [stock_reservations](#stock-reservations)
- [stock_transfer_events](#stock-transfer-events)
- [stock_transfer_item_lots](#stock-transfer-item-lots)
- [stock_transfer_items](#stock-transfer-items)
- [stock_transfer_request_lines](#stock-transfer-request-lines)
- [stock_transfer_requests](#stock-transfer-requests)
- [stock_transfers](#stock-transfers)
- [supplier_invoice_inventory_valuations](#supplier-invoice-inventory-valuations)
- [supplier_invoice_lines](#supplier-invoice-lines)
- [supplier_invoice_period_adjustments](#supplier-invoice-period-adjustments)
- [supplier_invoices](#supplier-invoices)
- [supplier_quotations](#supplier-quotations)
- [supplier_return_credit_applications](#supplier-return-credit-applications)
- [supplier_return_credit_balances](#supplier-return-credit-balances)
- [supplier_return_lines](#supplier-return-lines)
- [supplier_return_settlements](#supplier-return-settlements)
- [supplier_returns](#supplier-returns)
- [terminal_locations](#terminal-locations)
- [terminals](#terminals)
- [user_operating_locations](#user-operating-locations)
- [users](#users)
- [weekly_snapshots](#weekly-snapshots)

## account-credits

Nombre SQL: `account_credits`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| party_id | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |
| amount_cents | INTEGER | Sí | — | — |
| reason | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `account_credits_party_date`: no único; columnas: party_id, created_at_utc, id; completo. SQL: `CREATE INDEX account_credits_party_date ON account_credits(party_id,created_at_utc DESC,id)`
- `sqlite_autoindex_account_credits_3`: único; columnas: purchase_id; completo.
- `sqlite_autoindex_account_credits_2`: único; columnas: sale_id; completo.
- `sqlite_autoindex_account_credits_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE account_credits (
 id TEXT PRIMARY KEY NOT NULL,party_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 sale_id TEXT UNIQUE REFERENCES sales(id) ON DELETE RESTRICT,purchase_id TEXT UNIQUE REFERENCES purchases(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),reason TEXT NOT NULL,created_at_utc TEXT NOT NULL,
 CHECK((sale_id IS NOT NULL)+(purchase_id IS NOT NULL)=1),CHECK(purchase_id IS NULL OR length(reason) BETWEEN 3 AND 240)
) STRICT;
```

## account-payment-allocations

Nombre SQL: `account_payment_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| payment_id | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| expense_id | TEXT | No | — | — |
| invoice_id | TEXT | No | — | — |
| amount_cents | INTEGER | Sí | — | — |
| reversal_key | TEXT | No | — | — |
| reversal_hash | TEXT | No | — | — |
| reversal_reason | TEXT | No | — | — |
| reversed_at_utc | TEXT | No | — | — |

**Relaciones**

- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `expense_id` → `expenses.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `account_allocations_active_payment`: no único; columnas: payment_id; parcial. SQL: `CREATE INDEX account_allocations_active_payment ON account_payment_allocations(payment_id) WHERE reversed_at_utc IS NULL`
- `account_allocations_invoice`: no único; columnas: invoice_id, payment_id; parcial. SQL: `CREATE INDEX account_allocations_invoice ON account_payment_allocations(invoice_id,payment_id) WHERE invoice_id IS NOT NULL`
- `account_allocations_expense`: no único; columnas: expense_id, payment_id; parcial. SQL: `CREATE INDEX account_allocations_expense ON account_payment_allocations(expense_id,payment_id) WHERE expense_id IS NOT NULL`
- `account_allocations_sale`: no único; columnas: sale_id, payment_id; parcial. SQL: `CREATE INDEX account_allocations_sale ON account_payment_allocations(sale_id,payment_id) WHERE sale_id IS NOT NULL`
- `allocation_reversal_key`: único; columnas: reversal_key; parcial. SQL: `CREATE UNIQUE INDEX allocation_reversal_key ON account_payment_allocations(reversal_key) WHERE reversal_key IS NOT NULL`
- `allocation_active_expense`: único; columnas: payment_id, expense_id; parcial. SQL: `CREATE UNIQUE INDEX allocation_active_expense ON account_payment_allocations(payment_id,expense_id) WHERE expense_id IS NOT NULL AND reversed_at_utc IS NULL`
- `allocation_active_invoice`: único; columnas: payment_id, invoice_id; parcial. SQL: `CREATE UNIQUE INDEX allocation_active_invoice ON account_payment_allocations(payment_id,invoice_id) WHERE invoice_id IS NOT NULL AND reversed_at_utc IS NULL`
- `allocation_active_sale`: único; columnas: payment_id, sale_id; parcial. SQL: `CREATE UNIQUE INDEX allocation_active_sale ON account_payment_allocations(payment_id,sale_id) WHERE sale_id IS NOT NULL AND reversed_at_utc IS NULL`

**Definición efectiva**

```sql
CREATE TABLE "account_payment_allocations" (
 id INTEGER PRIMARY KEY, payment_id TEXT NOT NULL REFERENCES account_payments(id) ON DELETE RESTRICT,
 sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, expense_id TEXT REFERENCES expenses(id) ON DELETE RESTRICT,
 invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
 reversal_key TEXT, reversal_hash TEXT, reversal_reason TEXT, reversed_at_utc TEXT,
 CHECK((sale_id IS NOT NULL)+(invoice_id IS NOT NULL)+(expense_id IS NOT NULL)=1),
 CHECK((reversal_key IS NULL AND reversal_hash IS NULL AND reversal_reason IS NULL AND reversed_at_utc IS NULL)
    OR (reversal_key IS NOT NULL AND reversal_hash IS NOT NULL AND length(reversal_reason) BETWEEN 3 AND 240 AND reversed_at_utc IS NOT NULL))
) STRICT;
```

## account-payments

Nombre SQL: `account_payments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| party_id | TEXT | No | — | — |
| business_date | TEXT | Sí | — | — |
| method | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| note | TEXT | No | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| shift_id | TEXT | No | — | — |
| register_movement_id | TEXT | No | — | — |
| created_at_utc | TEXT | Sí | — | — |
| direction | TEXT | Sí | — | — |
| refund_operation_key | TEXT | No | — | — |
| refund_payload_hash | TEXT | No | — | — |
| refund_business_date | TEXT | No | — | — |
| refund_reason | TEXT | No | — | — |
| refund_actor_user_id | TEXT | No | — | — |
| refund_shift_id | TEXT | No | — | — |
| refund_movement_id | TEXT | No | — | — |
| is_advance | INTEGER | Sí | 0 | — |
| advance_parent_id | TEXT | No | — | — |

**Relaciones**

- `advance_parent_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `refund_movement_id` → `register_movements.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `refund_shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `refund_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `fund_unlinked_payments_date`: no único; columnas: business_date, id; parcial. SQL: `CREATE INDEX fund_unlinked_payments_date ON account_payments(business_date DESC,id DESC) WHERE method<>'CASH'`
- `account_payments_advance_page`: no único; columnas: party_id, direction, created_at_utc, id; parcial. SQL: `CREATE INDEX account_payments_advance_page ON account_payments(party_id,direction,created_at_utc DESC,id DESC) WHERE is_advance=1`
- `account_payments_advance_party`: no único; columnas: party_id, direction, id; parcial. SQL: `CREATE INDEX account_payments_advance_party ON account_payments(party_id,direction,id) WHERE is_advance=1`
- `account_payments_advance_parent`: no único; columnas: advance_parent_id; parcial. SQL: `CREATE INDEX account_payments_advance_parent ON account_payments(advance_parent_id) WHERE advance_parent_id IS NOT NULL`
- `account_payments_refund_key`: único; columnas: refund_operation_key; parcial. SQL: `CREATE UNIQUE INDEX account_payments_refund_key ON account_payments(refund_operation_key) WHERE refund_operation_key IS NOT NULL`
- `account_payments_party_date`: no único; columnas: direction, party_id, business_date, created_at_utc, id; completo. SQL: `CREATE INDEX account_payments_party_date ON account_payments(direction,party_id,business_date DESC,created_at_utc DESC,id)`
- `sqlite_autoindex_account_payments_2`: único; columnas: direction, operation_key; completo.
- `sqlite_autoindex_account_payments_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "account_payments" (
 id TEXT PRIMARY KEY NOT NULL, operation_key TEXT NOT NULL, payload_hash TEXT NOT NULL,
 party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT,
 business_date TEXT NOT NULL, method TEXT NOT NULL CHECK(method IN ('CASH','DEBIT','CREDIT','TRANSFER','OTHER')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999), note TEXT,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT NOT NULL,
 shift_id TEXT REFERENCES register_shifts(id) ON DELETE RESTRICT, register_movement_id TEXT,
 created_at_utc TEXT NOT NULL, direction TEXT NOT NULL CHECK(direction IN ('IN','OUT')), refund_operation_key TEXT, refund_payload_hash TEXT, refund_business_date TEXT, refund_reason TEXT, refund_actor_user_id TEXT REFERENCES users(id), refund_shift_id TEXT REFERENCES register_shifts(id), refund_movement_id TEXT REFERENCES register_movements(id), is_advance INTEGER NOT NULL DEFAULT 0 CHECK(is_advance IN (0,1)), advance_parent_id TEXT REFERENCES account_payments(id) ON DELETE RESTRICT,
 UNIQUE(direction,operation_key), CHECK(direction='OUT' OR party_id IS NOT NULL),
 CHECK((method='CASH' AND shift_id IS NOT NULL) OR (method<>'CASH' AND shift_id IS NULL))
) STRICT;
```

## app-settings

Nombre SQL: `app_settings`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| key | TEXT | Sí | — | 1 |
| value_json | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | '' | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_app_settings_1`: único; columnas: key; completo.

**Definición efectiva**

```sql
CREATE TABLE app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value_json TEXT NOT NULL
    , updated_at_utc TEXT NOT NULL DEFAULT '') STRICT;
```

## audit-events

Nombre SQL: `audit_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 2 |
| event_type | TEXT | Sí | 'ACTION' | 1 |
| operation | TEXT | Sí | — | — |
| entity_type | TEXT | No | — | — |
| entity_id | TEXT | No | — | — |
| before_json | TEXT | No | — | — |
| after_json | TEXT | No | — | — |
| reason | TEXT | No | — | — |
| note | TEXT | No | — | — |
| revision | INTEGER | No | — | — |
| shift_id | TEXT | No | — | — |
| sale_id | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |
| obligation_kind | TEXT | No | — | — |
| previous_due_on | TEXT | No | — | — |
| due_on | TEXT | No | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `audit_due_purchase`: no único; columnas: obligation_kind, purchase_id, revision; parcial. SQL: `CREATE INDEX audit_due_purchase ON audit_events(obligation_kind,purchase_id,revision) WHERE event_type='DUE_DATE'`
- `audit_due_sale`: no único; columnas: obligation_kind, sale_id, revision; parcial. SQL: `CREATE INDEX audit_due_sale ON audit_events(obligation_kind,sale_id,revision) WHERE event_type='DUE_DATE'`
- `audit_entity`: no único; columnas: event_type, entity_type, entity_id, created_at_utc; completo. SQL: `CREATE INDEX audit_entity ON audit_events(event_type,entity_type,entity_id,created_at_utc)`
- `audit_events_date`: no único; columnas: event_type, created_at_utc, id; completo. SQL: `CREATE INDEX audit_events_date ON audit_events(event_type,created_at_utc,id)`
- `sqlite_autoindex_audit_events_1`: único; columnas: event_type, id; completo.

**Definición efectiva**

```sql
CREATE TABLE "audit_events" (
 id TEXT NOT NULL,event_type TEXT NOT NULL DEFAULT 'ACTION' CHECK(event_type IN ('ACTION','DETAIL','CASH_REVIEW','DUE_DATE')),
 operation TEXT NOT NULL,entity_type TEXT,entity_id TEXT,
 before_json TEXT CHECK(before_json IS NULL OR json_valid(before_json)),after_json TEXT CHECK(after_json IS NULL OR json_valid(after_json)),
 reason TEXT,note TEXT,revision INTEGER,
 shift_id TEXT REFERENCES register_shifts(id),sale_id TEXT REFERENCES sales(id),purchase_id TEXT REFERENCES purchases(id),
 obligation_kind TEXT CHECK(obligation_kind IN ('CUSTOMER','SUPPLIER')),previous_due_on TEXT,due_on TEXT,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,actor_name TEXT NOT NULL,created_at_utc TEXT NOT NULL,
 PRIMARY KEY(event_type,id),
 CHECK(event_type<>'DETAIL' OR (entity_type IS NOT NULL AND entity_id IS NOT NULL AND before_json IS NOT NULL AND after_json IS NOT NULL AND reason IS NOT NULL)),
 CHECK(event_type<>'CASH_REVIEW' OR (shift_id IS NOT NULL AND revision IS NOT NULL AND note IS NOT NULL)),
 CHECK(event_type<>'DUE_DATE' OR (revision IS NOT NULL AND reason IS NOT NULL AND ((obligation_kind='CUSTOMER' AND sale_id IS NOT NULL AND purchase_id IS NULL) OR (obligation_kind='SUPPLIER' AND purchase_id IS NOT NULL AND sale_id IS NULL))))
) STRICT;
```

## auth-attempts

Nombre SQL: `auth_attempts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| username | TEXT | Sí | — | 1 |
| failures | INTEGER | Sí | — | — |
| blocked_until_ms | INTEGER | Sí | — | — |
| updated_at_ms | INTEGER | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_auth_attempts_1`: único; columnas: username; completo.

**Definición efectiva**

```sql
CREATE TABLE auth_attempts (username TEXT PRIMARY KEY NOT NULL,failures INTEGER NOT NULL,blocked_until_ms INTEGER NOT NULL,updated_at_ms INTEGER NOT NULL) STRICT;
```

## auth-sessions

Nombre SQL: `auth_sessions`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| token_hash | TEXT | Sí | — | 1 |
| user_id | TEXT | Sí | — | — |
| user_revision | INTEGER | Sí | — | — |
| expires_at_ms | INTEGER | Sí | — | — |
| last_seen_ms | INTEGER | Sí | 0 | — |
| terminal_id | TEXT | No | — | — |

**Relaciones**

- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `auth_sessions_user`: no único; columnas: user_id; completo. SQL: `CREATE INDEX auth_sessions_user ON auth_sessions(user_id)`
- `sqlite_autoindex_auth_sessions_1`: único; columnas: token_hash; completo.

**Definición efectiva**

```sql
CREATE TABLE auth_sessions (token_hash TEXT PRIMARY KEY NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,user_revision INTEGER NOT NULL,expires_at_ms INTEGER NOT NULL, last_seen_ms INTEGER NOT NULL DEFAULT 0, terminal_id TEXT REFERENCES terminals(id)) STRICT;
```

## barcode-sequences

Nombre SQL: `barcode_sequences`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| namespace | TEXT | Sí | — | 1 |
| next_value | INTEGER | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_barcode_sequences_1`: único; columnas: namespace; completo.

**Definición efectiva**

```sql
CREATE TABLE barcode_sequences (
  namespace TEXT PRIMARY KEY NOT NULL,
  next_value INTEGER NOT NULL CHECK(next_value BETWEEN 1 AND 999999999)
) STRICT;
```

## business-features

Nombre SQL: `business_features`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| feature_key | TEXT | Sí | — | 1 |
| enabled | INTEGER | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| mode | TEXT | Sí | 'OFF' | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_business_features_1`: único; columnas: feature_key; completo.

**Definición efectiva**

```sql
CREATE TABLE business_features (
  feature_key TEXT PRIMARY KEY NOT NULL,
  enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
  updated_at_utc TEXT NOT NULL
, mode TEXT NOT NULL DEFAULT 'OFF' CHECK(mode IN ('ACTIVE','CLOSING','OFF'))) STRICT;
```

## business-settings

Nombre SQL: `business_settings`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| business_name | TEXT | Sí | — | — |
| currency | TEXT | Sí | — | — |
| payment_methods_json | TEXT | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| features_revision | INTEGER | Sí | 1 | — |
| margin_basis_points | INTEGER | Sí | 2000 | — |
| stale_days | INTEGER | Sí | 60 | — |
| commercial_revision | INTEGER | Sí | 1 | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

Sin índices adicionales.

**Definición efectiva**

```sql
CREATE TABLE business_settings (
 id INTEGER PRIMARY KEY CHECK(id=1), business_name TEXT NOT NULL, currency TEXT NOT NULL CHECK(currency='ARS'),
 payment_methods_json TEXT NOT NULL CHECK(json_valid(payment_methods_json)), revision INTEGER NOT NULL CHECK(revision>0),
 updated_at_utc TEXT NOT NULL
, features_revision INTEGER NOT NULL DEFAULT 1 CHECK(features_revision>0), margin_basis_points INTEGER NOT NULL DEFAULT 2000, stale_days INTEGER NOT NULL DEFAULT 60, commercial_revision INTEGER NOT NULL DEFAULT 1) STRICT;
```

## business-units

Nombre SQL: `business_units`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| secondary | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_business_units_2`: único; columnas: secondary; completo.
- `sqlite_autoindex_business_units_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE business_units (
 id TEXT PRIMARY KEY NOT NULL,
 name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 100),
 secondary INTEGER NOT NULL UNIQUE CHECK(secondary IN (0,1)),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)
) STRICT;
```

## collection-numbers

Nombre SQL: `collection_numbers`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| number | INTEGER | No | — | 1 |
| payment_id | TEXT | Sí | — | — |

**Relaciones**

- `payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_collection_numbers_1`: único; columnas: payment_id; completo.

**Definición efectiva**

```sql
CREATE TABLE collection_numbers (
  number INTEGER PRIMARY KEY,
  payment_id TEXT NOT NULL UNIQUE REFERENCES account_payments(id) ON DELETE RESTRICT
) STRICT;
```

## commercial-documents

Nombre SQL: `commercial_documents`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| kind | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| customer_id | TEXT | No | — | — |
| valid_until | TEXT | No | — | — |
| conditions | TEXT | No | — | — |
| source_quote_id | TEXT | No | — | — |
| source_version_id | TEXT | No | — | — |
| created_at_utc | TEXT | Sí | — | — |
| actor_id | TEXT | Sí | — | — |
| customer_reference | TEXT | No | — | — |
| is_orc | INTEGER | Sí | 0 | — |
| origin_id | TEXT | No | — | — |
| selling_unit_id | TEXT | No | — | — |

**Relaciones**

- `selling_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `origin_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `actor_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `source_version_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `source_quote_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `customer_id` → `parties.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `commercial_kind_page`: no único; columnas: kind, is_orc, created_at_utc, id; completo. SQL: `CREATE INDEX commercial_kind_page ON commercial_documents(kind,is_orc,created_at_utc DESC,id DESC)`
- `commercial_origin`: no único; columnas: origin_id; completo. SQL: `CREATE INDEX commercial_origin ON commercial_documents(origin_id)`
- `commercial_customer_reference`: único; columnas: customer_id, customer_reference; parcial. SQL: `CREATE UNIQUE INDEX commercial_customer_reference
      ON commercial_documents(customer_id, customer_reference COLLATE NOCASE)
      WHERE customer_reference IS NOT NULL`
- `commercial_documents_listing`: no único; columnas: kind, created_at_utc, id; completo. SQL: `CREATE INDEX commercial_documents_listing ON commercial_documents(kind,created_at_utc DESC,id DESC)`
- `sqlite_autoindex_commercial_documents_3`: único; columnas: source_quote_id; completo.
- `sqlite_autoindex_commercial_documents_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_commercial_documents_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE commercial_documents (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('QUOTE','ORDER')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SENT','ACCEPTED','REJECTED','EXPIRED','CONFIRMED','PARTIAL','FULFILLED','CANCELLED')),
 revision INTEGER NOT NULL DEFAULT 1, operation_key TEXT NOT NULL UNIQUE, payload_hash TEXT NOT NULL,
 customer_id TEXT REFERENCES parties(id), valid_until TEXT, conditions TEXT CHECK(conditions IS NULL OR length(conditions)<=2000), source_quote_id TEXT UNIQUE REFERENCES commercial_documents(id),
 source_version_id TEXT REFERENCES commercial_documents(id),
 created_at_utc TEXT NOT NULL, actor_id TEXT NOT NULL REFERENCES users(id)
, customer_reference TEXT, is_orc INTEGER NOT NULL DEFAULT 0 CHECK(is_orc IN(0,1)), origin_id TEXT REFERENCES commercial_documents(id), selling_unit_id TEXT REFERENCES business_units(id)) STRICT;
```

## commercial-lines

Nombre SQL: `commercial_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| document_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| product_name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| unit_price_cents | INTEGER | Sí | — | — |
| origin_line_id | TEXT | No | — | — |
| presentation | TEXT | No | — | — |

**Relaciones**

- `origin_line_id` → `commercial_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `document_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `commercial_line_origin`: no único; columnas: origin_line_id; completo. SQL: `CREATE INDEX commercial_line_origin ON commercial_lines(origin_line_id)`
- `commercial_lines_product`: no único; columnas: product_id, id; completo. SQL: `CREATE INDEX commercial_lines_product ON commercial_lines(product_id,id)`
- `commercial_lines_document`: no único; columnas: document_id, position; completo. SQL: `CREATE INDEX commercial_lines_document ON commercial_lines(document_id,position)`
- `sqlite_autoindex_commercial_lines_2`: único; columnas: document_id, position; completo.
- `sqlite_autoindex_commercial_lines_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE commercial_lines (
 id TEXT PRIMARY KEY, document_id TEXT NOT NULL REFERENCES commercial_documents(id), position INTEGER NOT NULL,
 product_id TEXT NOT NULL REFERENCES products(id), product_name TEXT NOT NULL, unit TEXT NOT NULL,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0), unit_price_cents INTEGER NOT NULL CHECK(unit_price_cents>=0), origin_line_id TEXT REFERENCES commercial_lines(id), presentation TEXT,
 UNIQUE(document_id,position)
) STRICT;
```

## commercial-plan

Nombre SQL: `commercial_plan`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| plan | TEXT | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

Sin índices adicionales.

**Definición efectiva**

```sql
CREATE TABLE commercial_plan (
  id INTEGER PRIMARY KEY CHECK(id=1),
  plan TEXT NOT NULL CHECK(plan IN ('LEGACY','NEGRA','NACAR','DORADA')),
  revision INTEGER NOT NULL CHECK(revision>0),
  updated_at_utc TEXT NOT NULL
) STRICT;
```

## commercial-price-events

Nombre SQL: `commercial_price_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| product_id | TEXT | Sí | — | — |
| before_cents | INTEGER | Sí | — | — |
| after_cents | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `commercial_events_product_time`: no único; columnas: product_id, created_at_utc; completo. SQL: `CREATE INDEX commercial_events_product_time ON commercial_price_events(product_id,created_at_utc DESC)`
- `commercial_events_product_version`: no único; columnas: product_id, id; completo. SQL: `CREATE INDEX commercial_events_product_version ON commercial_price_events(product_id,id DESC)`

**Definición efectiva**

```sql
CREATE TABLE commercial_price_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT, product_id TEXT NOT NULL REFERENCES products(id),
 before_cents INTEGER NOT NULL, after_cents INTEGER NOT NULL, created_at_utc TEXT NOT NULL
) STRICT;
```

## commercial-price-reviews

Nombre SQL: `commercial_price_reviews`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| price_cents | INTEGER | Sí | — | — |
| price_version | INTEGER | Sí | — | — |
| cost_revision | INTEGER | No | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `commercial_reviews_product`: no único; columnas: product_id, created_at_utc, id; completo. SQL: `CREATE INDEX commercial_reviews_product ON commercial_price_reviews(product_id,created_at_utc DESC,id)`
- `sqlite_autoindex_commercial_price_reviews_2`: único; columnas: operation_key, product_id; completo.
- `sqlite_autoindex_commercial_price_reviews_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE commercial_price_reviews (
 id TEXT PRIMARY KEY, operation_key TEXT NOT NULL, product_id TEXT NOT NULL REFERENCES products(id),
 price_cents INTEGER NOT NULL, price_version INTEGER NOT NULL, cost_revision INTEGER, actor_user_id TEXT NOT NULL REFERENCES users(id),
 actor_name TEXT NOT NULL, created_at_utc TEXT NOT NULL, UNIQUE(operation_key,product_id)
) STRICT;
```

## control-count-lines

Nombre SQL: `control_count_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| session_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | 2 |
| counted_base | INTEGER | No | — | — |
| observed_base | INTEGER | No | — | — |
| stock_revision | INTEGER | No | — | — |
| product_revision | INTEGER | No | — | — |
| counted_at_utc | TEXT | No | — | — |
| applied_at_utc | TEXT | No | — | — |
| lot_counts_json | TEXT | No | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `session_id` → `control_count_sessions.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_control_count_lines_1`: único; columnas: session_id, product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE control_count_lines (
 session_id TEXT NOT NULL REFERENCES control_count_sessions(id), product_id TEXT NOT NULL REFERENCES products(id),
 counted_base INTEGER CHECK(counted_base IS NULL OR counted_base BETWEEN 0 AND 1000000000), observed_base INTEGER,
 stock_revision INTEGER, product_revision INTEGER, counted_at_utc TEXT, applied_at_utc TEXT,
 lot_counts_json TEXT CHECK(lot_counts_json IS NULL OR json_valid(lot_counts_json)),
 PRIMARY KEY(session_id,product_id)
) STRICT;
```

## control-count-sessions

Nombre SQL: `control_count_sessions`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| location_id | TEXT | Sí | — | — |
| category_id | TEXT | No | — | — |
| revision | INTEGER | Sí | 1 | — |
| status | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `control_counts_location_date`: no único; columnas: location_id, updated_at_utc; completo. SQL: `CREATE INDEX control_counts_location_date ON control_count_sessions(location_id,updated_at_utc DESC)`
- `sqlite_autoindex_control_count_sessions_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE control_count_sessions (
 id TEXT PRIMARY KEY NOT NULL, location_id TEXT NOT NULL REFERENCES locations(id), category_id TEXT,
 revision INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL CHECK(status IN ('DRAFT','APPLIED')),
 actor_user_id TEXT NOT NULL REFERENCES users(id), actor_name TEXT NOT NULL, created_at_utc TEXT NOT NULL, updated_at_utc TEXT NOT NULL
) STRICT;
```

## delivery-notes

Nombre SQL: `delivery_notes`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| kind | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |
| transfer_id | TEXT | No | — | — |
| supersedes_id | TEXT | No | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| snapshot_json | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |
| created_at_utc | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| delivered_at_utc | TEXT | No | — | — |
| delivered_by | TEXT | No | — | — |
| delivered_by_name | TEXT | No | — | — |
| delivery_reason | TEXT | No | — | — |
| delivery_key | TEXT | No | — | — |
| delivery_hash | TEXT | No | — | — |
| cancelled_at_utc | TEXT | No | — | — |
| cancelled_by | TEXT | No | — | — |
| cancelled_by_name | TEXT | No | — | — |
| cancel_reason | TEXT | No | — | — |
| cancel_key | TEXT | No | — | — |
| cancel_hash | TEXT | No | — | — |

**Relaciones**

- `cancelled_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `delivered_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supersedes_id` → `delivery_notes.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_id` → `stock_transfers.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `delivery_notes_transfer_active`: único; columnas: transfer_id; parcial. SQL: `CREATE UNIQUE INDEX delivery_notes_transfer_active ON delivery_notes(transfer_id) WHERE status<>'CANCELLED'`
- `delivery_notes_purchase_active`: único; columnas: purchase_id; parcial. SQL: `CREATE UNIQUE INDEX delivery_notes_purchase_active ON delivery_notes(purchase_id) WHERE status<>'CANCELLED'`
- `delivery_notes_sale_active`: único; columnas: sale_id; parcial. SQL: `CREATE UNIQUE INDEX delivery_notes_sale_active ON delivery_notes(sale_id) WHERE status<>'CANCELLED'`
- `delivery_notes_status_number`: no único; columnas: status, number; completo. SQL: `CREATE INDEX delivery_notes_status_number ON delivery_notes(status,number DESC)`
- `delivery_notes_kind_number`: no único; columnas: kind, number; completo. SQL: `CREATE INDEX delivery_notes_kind_number ON delivery_notes(kind,number DESC)`
- `sqlite_autoindex_delivery_notes_6`: único; columnas: cancel_key; completo.
- `sqlite_autoindex_delivery_notes_5`: único; columnas: delivery_key; completo.
- `sqlite_autoindex_delivery_notes_4`: único; columnas: operation_key; completo.
- `sqlite_autoindex_delivery_notes_3`: único; columnas: supersedes_id; completo.
- `sqlite_autoindex_delivery_notes_2`: único; columnas: number; completo.
- `sqlite_autoindex_delivery_notes_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE delivery_notes (
 id TEXT PRIMARY KEY NOT NULL,
 number INTEGER NOT NULL UNIQUE CHECK(number>0),
 kind TEXT NOT NULL CHECK(kind IN ('SALE','PURCHASE','TRANSFER')),
 sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
 purchase_id TEXT REFERENCES purchases(id) ON DELETE RESTRICT,
 transfer_id TEXT REFERENCES stock_transfers(id) ON DELETE RESTRICT,
 supersedes_id TEXT UNIQUE REFERENCES delivery_notes(id) ON DELETE RESTRICT,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
 status TEXT NOT NULL CHECK(status IN ('ISSUED','DELIVERED','CANCELLED')),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 created_at_utc TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 actor_name TEXT NOT NULL,
 delivered_at_utc TEXT,
 delivered_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
 delivered_by_name TEXT,
 delivery_reason TEXT,
 delivery_key TEXT UNIQUE,
 delivery_hash TEXT,
 cancelled_at_utc TEXT,
 cancelled_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
 cancelled_by_name TEXT,
 cancel_reason TEXT,
 cancel_key TEXT UNIQUE,
 cancel_hash TEXT,
 CHECK((kind='SALE' AND sale_id IS NOT NULL AND purchase_id IS NULL AND transfer_id IS NULL)
 OR (kind='PURCHASE' AND purchase_id IS NOT NULL AND sale_id IS NULL AND transfer_id IS NULL)
 OR (kind='TRANSFER' AND transfer_id IS NOT NULL AND sale_id IS NULL AND purchase_id IS NULL)),
 CHECK((status='ISSUED' AND delivered_at_utc IS NULL AND cancelled_at_utc IS NULL)
 OR (status='DELIVERED' AND delivered_at_utc IS NOT NULL AND delivered_by IS NOT NULL AND cancelled_at_utc IS NULL)
 OR (status='CANCELLED' AND cancelled_at_utc IS NOT NULL AND cancelled_by IS NOT NULL AND cancel_reason IS NOT NULL))
) STRICT;
```

## drafts

Nombre SQL: `drafts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| document_type | TEXT | Sí | — | 1 |
| id | TEXT | Sí | — | 2 |
| owner_user_id | TEXT | No | — | — |
| terminal_id | TEXT | No | — | — |
| revision | INTEGER | Sí | — | — |
| body_json | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: SET NULL.
- `owner_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_drafts_2`: único; columnas: document_type, owner_user_id; completo.
- `sqlite_autoindex_drafts_1`: único; columnas: document_type, id; completo.

**Definición efectiva**

```sql
CREATE TABLE drafts (
 document_type TEXT NOT NULL CHECK(document_type IN ('SALE','PURCHASE')),id TEXT NOT NULL,
 owner_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,terminal_id TEXT REFERENCES terminals(id) ON DELETE SET NULL,
 revision INTEGER NOT NULL CHECK(revision>0),body_json TEXT NOT NULL CHECK(json_valid(body_json)),updated_at_utc TEXT NOT NULL,
 PRIMARY KEY(document_type,id),UNIQUE(document_type,owner_user_id),CHECK(document_type='SALE' OR (owner_user_id IS NOT NULL AND owner_user_id=id))
) STRICT;
```

## expenses

Nombre SQL: `expenses`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| category | TEXT | Sí | — | — |
| description | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |
| party_id | TEXT | No | — | — |
| reference | TEXT | No | — | — |
| status | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| reversed_at_utc | TEXT | No | — | — |
| reverse_reason | TEXT | No | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |
| location_id | TEXT | No | — | — |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `expenses_location_date`: no único; columnas: location_id, business_date; parcial. SQL: `CREATE INDEX expenses_location_date ON expenses(location_id,business_date) WHERE status='POSTED'`
- `expenses_due`: no único; columnas: status, due_on, id; completo. SQL: `CREATE INDEX expenses_due ON expenses(status,due_on,id)`
- `expenses_date_status`: no único; columnas: business_date, status, id; completo. SQL: `CREATE INDEX expenses_date_status ON expenses(business_date,status,id)`
- `sqlite_autoindex_expenses_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_expenses_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
  reverse_reason TEXT, due_on TEXT, due_revision INTEGER NOT NULL DEFAULT 1 CHECK(due_revision>0), location_id TEXT REFERENCES locations(id),
  CHECK((status='POSTED' AND reversed_at_utc IS NULL AND reverse_reason IS NULL) OR
        (status='REVERSED' AND reversed_at_utc IS NOT NULL AND reverse_reason IS NOT NULL))
) STRICT;
```

## fiscal-invoices

Nombre SQL: `fiscal_invoices`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| unit_id | TEXT | Sí | — | — |
| source_id | TEXT | Sí | — | — |
| environment | TEXT | Sí | — | — |
| cuit | TEXT | Sí | — | — |
| point | INTEGER | Sí | — | — |
| type | INTEGER | Sí | — | — |
| number | INTEGER | No | — | — |
| payload | TEXT | Sí | — | — |
| state | TEXT | Sí | — | — |
| cae | TEXT | No | — | — |
| expires | TEXT | No | — | — |
| message | TEXT | No | — | — |
| actor_id | TEXT | Sí | — | — |

**Relaciones**

- `actor_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `source_id` → `sales.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `fiscal_unit_issue_date`: no único; columnas: unit_id, (expresión); completo. SQL: `CREATE INDEX fiscal_unit_issue_date ON fiscal_invoices(unit_id,json_extract(payload,'$.date'))`
- `fiscal_pending_series`: único; columnas: environment, cuit, point, type; parcial. SQL: `CREATE UNIQUE INDEX fiscal_pending_series ON fiscal_invoices(environment,cuit,point,type) WHERE state='PENDIENTE'`
- `sqlite_autoindex_fiscal_invoices_3`: único; columnas: environment, cuit, point, type, number; completo.
- `sqlite_autoindex_fiscal_invoices_2`: único; columnas: source_id, environment; completo.
- `sqlite_autoindex_fiscal_invoices_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE fiscal_invoices(
 id TEXT PRIMARY KEY,unit_id TEXT NOT NULL REFERENCES business_units(id),source_id TEXT NOT NULL REFERENCES sales(id),
 environment TEXT NOT NULL, cuit TEXT NOT NULL,point INTEGER NOT NULL,type INTEGER NOT NULL,number INTEGER,
 payload TEXT NOT NULL CHECK(json_valid(payload)),state TEXT NOT NULL CHECK(state IN('BORRADOR','PENDIENTE','AUTORIZADA','RECHAZADA')),
 cae TEXT, expires TEXT,message TEXT,actor_id TEXT NOT NULL REFERENCES users(id),
 UNIQUE(source_id,environment), UNIQUE(environment,cuit,point,type,number)
) STRICT;
```

## fiscal-profiles

Nombre SQL: `fiscal_profiles`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| unit_id | TEXT | Sí | — | 1 |
| config | TEXT | Sí | — | — |

**Relaciones**

- `unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_fiscal_profiles_1`: único; columnas: unit_id; completo.

**Definición efectiva**

```sql
CREATE TABLE fiscal_profiles(unit_id TEXT PRIMARY KEY REFERENCES business_units(id), config TEXT NOT NULL CHECK(json_valid(config))) STRICT;
```

## fund-accounts

Nombre SQL: `fund_accounts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| active | INTEGER | Sí | 1 | — |
| opening_date | TEXT | Sí | — | — |
| opening_cents | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_fund_accounts_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE fund_accounts (
  id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  opening_date TEXT NOT NULL, opening_cents INTEGER NOT NULL CHECK(opening_cents>=0),
  created_at_utc TEXT NOT NULL, actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT
) STRICT;
```

## fund-movements

Nombre SQL: `fund_movements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| account_id | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| reconcile_reference | TEXT | No | — | — |
| reconcile_date | TEXT | No | — | — |
| reconcile_revision | INTEGER | Sí | 0 | — |
| reason | TEXT | No | — | — |
| expense_id | TEXT | No | — | — |
| account_payment_id | TEXT | No | — | — |
| sale_payment_id | TEXT | No | — | — |
| sale_void_payment_id | TEXT | No | — | — |
| register_movement_id | TEXT | No | — | — |
| reverses_id | TEXT | No | — | — |

**Relaciones**

- `reverses_id` → `fund_movements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `register_movement_id` → `register_movements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_void_payment_id` → `sale_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_payment_id` → `sale_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `account_payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `expense_id` → `expenses.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `account_id` → `fund_accounts.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `fund_movements_account_date`: no único; columnas: account_id, business_date, id; completo. SQL: `CREATE INDEX fund_movements_account_date ON fund_movements(account_id,business_date DESC,id DESC)`
- `sqlite_autoindex_fund_movements_8`: único; columnas: operation_key, kind; completo.
- `sqlite_autoindex_fund_movements_7`: único; columnas: reverses_id; completo.
- `sqlite_autoindex_fund_movements_6`: único; columnas: register_movement_id; completo.
- `sqlite_autoindex_fund_movements_5`: único; columnas: sale_void_payment_id; completo.
- `sqlite_autoindex_fund_movements_4`: único; columnas: sale_payment_id; completo.
- `sqlite_autoindex_fund_movements_3`: único; columnas: account_payment_id; completo.
- `sqlite_autoindex_fund_movements_2`: único; columnas: expense_id; completo.
- `sqlite_autoindex_fund_movements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## import-batches

Nombre SQL: `import_batches`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| source_name | TEXT | Sí | — | — |
| source_hash | TEXT | Sí | — | — |
| preview_token | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| rows_applied | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| opening_total_rows | INTEGER | No | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_import_batches_4`: único; columnas: operation_key; completo.
- `sqlite_autoindex_import_batches_3`: único; columnas: preview_token; completo.
- `sqlite_autoindex_import_batches_2`: único; columnas: source_hash; completo.
- `sqlite_autoindex_import_batches_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE import_batches (
  id TEXT PRIMARY KEY NOT NULL,
  source_name TEXT NOT NULL,
  source_hash TEXT UNIQUE NOT NULL,
  preview_token TEXT UNIQUE NOT NULL,
  operation_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL CHECK(status='APPLIED'),
  rows_applied INTEGER NOT NULL CHECK(rows_applied>0),
  created_at_utc TEXT NOT NULL
, opening_total_rows INTEGER
  CHECK(opening_total_rows IS NULL OR (opening_total_rows > 0 AND rows_applied <= opening_total_rows))) STRICT;
```

## installment-adjustments

Nombre SQL: `installment_adjustments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| installment_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `installment_id` → `obligation_installments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `installment_adjustments_item`: no único; columnas: installment_id, id; completo. SQL: `CREATE INDEX installment_adjustments_item ON installment_adjustments(installment_id,id)`
- `sqlite_autoindex_installment_adjustments_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE installment_adjustments (
 id TEXT PRIMARY KEY NOT NULL,
 installment_id TEXT NOT NULL REFERENCES obligation_installments(id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('SALE_RETURN','SALE_VOID','INVOICE_VOID')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 created_at_utc TEXT NOT NULL
) STRICT;
```

## installment-allocations

Nombre SQL: `installment_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| allocation_id | INTEGER | Sí | — | 1 |
| installment_id | TEXT | Sí | — | 2 |
| amount_cents | INTEGER | Sí | — | — |
| reversed_at_utc | TEXT | No | — | — |

**Relaciones**

- `installment_id` → `obligation_installments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `allocation_id` → `account_payment_allocations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `installment_allocations_installment`: no único; columnas: installment_id, allocation_id; completo. SQL: `CREATE INDEX installment_allocations_installment ON installment_allocations(installment_id,allocation_id)`
- `sqlite_autoindex_installment_allocations_1`: único; columnas: allocation_id, installment_id; completo.

**Definición efectiva**

```sql
CREATE TABLE installment_allocations (
  allocation_id INTEGER NOT NULL REFERENCES account_payment_allocations(id) ON DELETE RESTRICT,
  installment_id TEXT NOT NULL REFERENCES obligation_installments(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  reversed_at_utc TEXT,
  PRIMARY KEY(allocation_id,installment_id)
) STRICT;
```

## installment-credit-allocations

Nombre SQL: `installment_credit_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| installment_id | TEXT | Sí | — | — |
| opening_credit_id | TEXT | No | — | — |
| return_settlement_id | TEXT | No | — | — |
| return_credit_application_id | TEXT | No | — | — |
| amount_cents | INTEGER | Sí | — | — |
| reversed_at_utc | TEXT | No | — | — |

**Relaciones**

- `return_credit_application_id` → `supplier_return_credit_applications.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_settlement_id` → `supplier_return_settlements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `opening_credit_id` → `opening_credit_allocations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `installment_id` → `obligation_installments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `installment_credit_allocations_installment`: no único; columnas: installment_id, id; completo. SQL: `CREATE INDEX installment_credit_allocations_installment ON installment_credit_allocations(installment_id,id)`
- `installment_return_credit_unique`: único; columnas: return_credit_application_id, installment_id; parcial. SQL: `CREATE UNIQUE INDEX installment_return_credit_unique ON installment_credit_allocations(return_credit_application_id,installment_id) WHERE return_credit_application_id IS NOT NULL`
- `installment_return_settlement_unique`: único; columnas: return_settlement_id, installment_id; parcial. SQL: `CREATE UNIQUE INDEX installment_return_settlement_unique ON installment_credit_allocations(return_settlement_id,installment_id) WHERE return_settlement_id IS NOT NULL`
- `installment_opening_credit_unique`: único; columnas: opening_credit_id, installment_id; parcial. SQL: `CREATE UNIQUE INDEX installment_opening_credit_unique ON installment_credit_allocations(opening_credit_id,installment_id) WHERE opening_credit_id IS NOT NULL`

**Definición efectiva**

```sql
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
```

## internal-notes

Nombre SQL: `internal_notes`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| number | INTEGER | No | — | 1 |
| kind | TEXT | Sí | — | — |
| sale_id | TEXT | Sí | — | — |
| order_id | TEXT | Sí | — | — |
| source_unit_id | TEXT | Sí | — | — |
| seller_id | TEXT | Sí | — | — |
| source_name | TEXT | Sí | — | — |
| seller_name | TEXT | Sí | — | — |
| location_name | TEXT | Sí | — | — |

**Relaciones**

- `seller_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `source_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `order_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_internal_notes_1`: único; columnas: sale_id, kind; completo.

**Definición efectiva**

```sql
CREATE TABLE internal_notes (
 number INTEGER PRIMARY KEY,
 kind TEXT NOT NULL CHECK(kind IN ('REM','REE','RDT')),
 sale_id TEXT NOT NULL REFERENCES sales(id),
 order_id TEXT NOT NULL REFERENCES commercial_documents(id),
 source_unit_id TEXT NOT NULL REFERENCES business_units(id),
 seller_id TEXT NOT NULL REFERENCES business_units(id),
 source_name TEXT NOT NULL, seller_name TEXT NOT NULL,
 location_name TEXT NOT NULL,
 UNIQUE(sale_id,kind), CHECK(source_unit_id<>seller_id)
) STRICT;
```

## inventory-balances

Nombre SQL: `inventory_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| product_id | TEXT | Sí | — | 1 |
| quantity_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_inventory_balances_1`: único; columnas: product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE inventory_balances (
  product_id TEXT PRIMARY KEY NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN -1000000000 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision >= 1)
) STRICT;
```

## inventory-lots

Nombre SQL: `inventory_lots`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| code | TEXT | Sí | — | — |
| expires_on | TEXT | No | — | — |
| status | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `inventory_lots_fefo`: no único; columnas: product_id, status, expires_on, created_at_utc, id; completo. SQL: `CREATE INDEX inventory_lots_fefo ON inventory_lots(product_id,status,expires_on,created_at_utc,id)`
- `sqlite_autoindex_inventory_lots_2`: único; columnas: product_id, code; completo.
- `sqlite_autoindex_inventory_lots_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE inventory_lots (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  expires_on TEXT,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','BLOCKED')),
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN 0 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision>0),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL,
  UNIQUE(product_id,code)
) STRICT;
```

## invoice-receipt-allocations

Nombre SQL: `invoice_receipt_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| invoice_line_id | TEXT | Sí | — | — |
| purchase_item_id | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |

**Relaciones**

- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_line_id` → `supplier_invoice_lines.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `invoice_receipt_by_receipt`: no único; columnas: purchase_item_id; completo. SQL: `CREATE INDEX invoice_receipt_by_receipt ON invoice_receipt_allocations(purchase_item_id)`
- `invoice_receipt_by_invoice`: no único; columnas: invoice_line_id; completo. SQL: `CREATE INDEX invoice_receipt_by_invoice ON invoice_receipt_allocations(invoice_line_id)`
- `sqlite_autoindex_invoice_receipt_allocations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE invoice_receipt_allocations (
 id TEXT PRIMARY KEY NOT NULL,
 invoice_line_id TEXT NOT NULL REFERENCES supplier_invoice_lines(id) ON DELETE RESTRICT,
 purchase_item_id TEXT NOT NULL REFERENCES purchase_items(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>=0)
) STRICT;
```

## location-inventory-balances

Nombre SQL: `location_inventory_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| location_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | 2 |
| quantity_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `location_balances_location_quantity`: no único; columnas: location_id, quantity_base, product_id; completo. SQL: `CREATE INDEX location_balances_location_quantity ON location_inventory_balances(location_id,quantity_base,product_id)`
- `location_balances_product`: no único; columnas: product_id, location_id; completo. SQL: `CREATE INDEX location_balances_product ON location_inventory_balances(product_id,location_id)`
- `sqlite_autoindex_location_inventory_balances_1`: único; columnas: location_id, product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE location_inventory_balances (
  location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN -1000000000 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision>0),
  PRIMARY KEY(location_id,product_id)
) STRICT;
```

## location-lot-balances

Nombre SQL: `location_lot_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| location_id | TEXT | Sí | — | 1 |
| lot_id | TEXT | Sí | — | 2 |
| quantity_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_location_lot_balances_1`: único; columnas: location_id, lot_id; completo.

**Definición efectiva**

```sql
CREATE TABLE location_lot_balances (
  location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  lot_id TEXT NOT NULL REFERENCES inventory_lots(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN 0 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision>0),
  PRIMARY KEY(location_id,lot_id)
) STRICT;
```

## locations

Nombre SQL: `locations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| code | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| is_default | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| calendar_revision | INTEGER | No | — | — |
| weekdays_json | TEXT | No | — | — |
| closed_dates_json | TEXT | No | — | — |
| kind | TEXT | Sí | 'STORE' | — |
| requests_enabled | INTEGER | Sí | 0 | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `one_default_location`: único; columnas: is_default; parcial. SQL: `CREATE UNIQUE INDEX one_default_location ON locations(is_default) WHERE is_default=1`
- `sqlite_autoindex_locations_3`: único; columnas: code; completo.
- `sqlite_autoindex_locations_2`: único; columnas: name; completo.
- `sqlite_autoindex_locations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE locations (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  code TEXT NOT NULL COLLATE NOCASE UNIQUE,
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  is_default INTEGER NOT NULL CHECK(is_default IN (0,1)),
  revision INTEGER NOT NULL CHECK(revision>0),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
, calendar_revision INTEGER CHECK(calendar_revision>0), weekdays_json TEXT CHECK(weekdays_json IS NULL OR json_valid(weekdays_json)), closed_dates_json TEXT CHECK(closed_dates_json IS NULL OR json_valid(closed_dates_json)), kind TEXT NOT NULL DEFAULT 'STORE' CHECK(kind IN ('STORE','WAREHOUSE')), requests_enabled INTEGER NOT NULL DEFAULT 0 CHECK(requests_enabled IN (0,1))) STRICT;
```

## lot-movements

Nombre SQL: `lot_movements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sequence | INTEGER | No | — | 1 |
| id | TEXT | Sí | — | — |
| lot_id | TEXT | Sí | — | — |
| delta_base | INTEGER | Sí | — | — |
| balance_after_base | INTEGER | Sí | — | — |
| kind | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| sale_item_id | TEXT | No | — | — |
| purchase_item_id | TEXT | No | — | — |
| return_item_id | TEXT | No | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| operation_scope | TEXT | Sí | 'LOTS' | — |
| location_id | TEXT | No | — | — |

**Relaciones**

- `operation_scope` → `operation_results.scope`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `operation_key` → `operation_results.operation_key`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `lot_movements_purchase_item`: no único; columnas: purchase_item_id, sequence; parcial. SQL: `CREATE INDEX lot_movements_purchase_item ON lot_movements(purchase_item_id,sequence) WHERE purchase_item_id IS NOT NULL`
- `lot_movements_trace_location`: no único; columnas: lot_id, location_id, created_at_utc, sequence; completo. SQL: `CREATE INDEX lot_movements_trace_location ON lot_movements(lot_id,location_id,created_at_utc,sequence)`
- `lot_movements_sale_item`: no único; columnas: sale_item_id, sequence; completo. SQL: `CREATE INDEX lot_movements_sale_item ON lot_movements(sale_item_id,sequence)`
- `lot_movements_lot_sequence`: no único; columnas: lot_id, sequence; completo. SQL: `CREATE INDEX lot_movements_lot_sequence ON lot_movements(lot_id,sequence DESC)`
- `sqlite_autoindex_lot_movements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "lot_movements" (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  lot_id TEXT NOT NULL REFERENCES inventory_lots(id) ON DELETE RESTRICT,
  delta_base INTEGER NOT NULL CHECK(delta_base!=0),
  balance_after_base INTEGER NOT NULL CHECK(balance_after_base BETWEEN 0 AND 1000000000),
  kind TEXT NOT NULL CHECK(kind IN ('RECEIPT','SALE','RETURN','VOID','WASTE','ADJUSTMENT')),
  reason TEXT NOT NULL,
  operation_key TEXT NOT NULL ,
  sale_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT,
  purchase_item_id TEXT REFERENCES purchase_items(id) ON DELETE RESTRICT,
  return_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL
,operation_scope TEXT NOT NULL DEFAULT 'LOTS' CHECK(operation_scope='LOTS'), location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT,FOREIGN KEY(operation_scope,operation_key) REFERENCES operation_results(scope,operation_key) ON DELETE RESTRICT) STRICT;
```

## notification-reads

Nombre SQL: `notification_reads`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| user_id | TEXT | Sí | — | 1 |
| notification_key | TEXT | Sí | — | 2 |
| signature | TEXT | Sí | — | — |
| read_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `user_id` → `users.id`; al actualizar: NO ACTION; al borrar: CASCADE.

**Índices**

- `sqlite_autoindex_notification_reads_1`: único; columnas: user_id, notification_key; completo.

**Definición efectiva**

```sql
CREATE TABLE notification_reads (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notification_key TEXT NOT NULL,
  signature TEXT NOT NULL,
  read_at_utc TEXT NOT NULL,
  PRIMARY KEY(user_id,notification_key)
) STRICT;
```

## obligation-installments

Nombre SQL: `obligation_installments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | No | — | — |
| invoice_id | TEXT | No | — | — |
| expense_id | TEXT | No | — | — |
| position | INTEGER | Sí | — | — |
| due_on | TEXT | Sí | — | — |
| original_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |

**Relaciones**

- `expense_id` → `expenses.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `installments_due`: no único; columnas: due_on, id; parcial. SQL: `CREATE INDEX installments_due ON obligation_installments(due_on,id) WHERE balance_cents > 0`
- `installments_expense_position`: único; columnas: expense_id, position; parcial. SQL: `CREATE UNIQUE INDEX installments_expense_position ON obligation_installments(expense_id,position) WHERE expense_id IS NOT NULL`
- `installments_invoice_position`: único; columnas: invoice_id, position; parcial. SQL: `CREATE UNIQUE INDEX installments_invoice_position ON obligation_installments(invoice_id,position) WHERE invoice_id IS NOT NULL`
- `installments_sale_position`: único; columnas: sale_id, position; parcial. SQL: `CREATE UNIQUE INDEX installments_sale_position ON obligation_installments(sale_id,position) WHERE sale_id IS NOT NULL`
- `sqlite_autoindex_obligation_installments_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## opening-balance-allocations

Nombre SQL: `opening_balance_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| payment_id | TEXT | Sí | — | 1 |
| opening_id | TEXT | Sí | — | 2 |
| amount_cents | INTEGER | Sí | — | — |

**Relaciones**

- `opening_id` → `opening_balances.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `opening_allocations_opening`: no único; columnas: opening_id, payment_id; completo. SQL: `CREATE INDEX opening_allocations_opening ON opening_balance_allocations(opening_id,payment_id)`
- `sqlite_autoindex_opening_balance_allocations_1`: único; columnas: payment_id, opening_id; completo.

**Definición efectiva**

```sql
CREATE TABLE opening_balance_allocations (
  payment_id TEXT NOT NULL REFERENCES account_payments(id) ON DELETE RESTRICT,
  opening_id TEXT NOT NULL REFERENCES opening_balances(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  PRIMARY KEY(payment_id,opening_id)
) STRICT;
```

## opening-balances

Nombre SQL: `opening_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| batch_id | TEXT | Sí | — | — |
| row_number | INTEGER | Sí | — | — |
| party_id | TEXT | Sí | — | — |
| direction | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |

**Relaciones**

- `party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `batch_id` → `import_batches.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `opening_balances_pending`: no único; columnas: direction, business_date, id; parcial. SQL: `CREATE INDEX opening_balances_pending ON opening_balances(direction,business_date,id) WHERE balance_cents>0`
- `opening_balances_party`: no único; columnas: party_id, direction, business_date, id; completo. SQL: `CREATE INDEX opening_balances_party ON opening_balances(party_id,direction,business_date,id)`
- `sqlite_autoindex_opening_balances_2`: único; columnas: batch_id, row_number; completo.
- `sqlite_autoindex_opening_balances_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## opening-credit-allocations

Nombre SQL: `opening_credit_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| credit_id | TEXT | Sí | — | — |
| target_id | TEXT | No | — | — |
| invoice_id | TEXT | No | — | — |
| sale_id | TEXT | No | — | — |
| amount_cents | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| reversal_operation_key | TEXT | No | — | — |
| reversal_payload_hash | TEXT | No | — | — |
| reversed_at_utc | TEXT | No | — | — |
| reversal_reason | TEXT | No | — | — |

**Relaciones**

- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `target_id` → `opening_balances.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `credit_id` → `opening_balances.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `opening_credit_allocations_target`: no único; columnas: target_id; completo. SQL: `CREATE INDEX opening_credit_allocations_target ON opening_credit_allocations(target_id)`
- `opening_credit_allocations_credit`: no único; columnas: credit_id; completo. SQL: `CREATE INDEX opening_credit_allocations_credit ON opening_credit_allocations(credit_id)`
- `sqlite_autoindex_opening_credit_allocations_3`: único; columnas: reversal_operation_key; completo.
- `sqlite_autoindex_opening_credit_allocations_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_opening_credit_allocations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## operation-results

Nombre SQL: `operation_results`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| scope | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | 2 |
| payload_hash | TEXT | Sí | — | — |
| kind | TEXT | No | — | — |
| result_json | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_operation_results_1`: único; columnas: scope, operation_key; completo.

**Definición efectiva**

```sql
CREATE TABLE operation_results (
 scope TEXT NOT NULL CHECK(scope IN ('LOTS','CONTROL')),operation_key TEXT NOT NULL,payload_hash TEXT NOT NULL,
 kind TEXT CHECK(kind IN ('RECEIPT','ALLOCATION','RECONCILIATION','VOID')),result_json TEXT NOT NULL CHECK(json_valid(result_json)),created_at_utc TEXT NOT NULL,
 PRIMARY KEY(scope,operation_key),CHECK(scope<>'LOTS' OR kind IS NOT NULL)
) STRICT;
```

## order-sources

Nombre SQL: `order_sources`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| line_id | TEXT | Sí | — | 1 |
| unit_id | TEXT | Sí | — | — |
| location_id | TEXT | Sí | — | — |
| route | TEXT | Sí | — | — |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `line_id` → `commercial_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_order_sources_1`: único; columnas: line_id; completo.

**Definición efectiva**

```sql
CREATE TABLE order_sources (
 line_id TEXT PRIMARY KEY REFERENCES commercial_lines(id),
 unit_id TEXT NOT NULL REFERENCES business_units(id),
 location_id TEXT NOT NULL REFERENCES locations(id),
 route TEXT NOT NULL CHECK(route IN ('REM','RDT'))
) STRICT;
```

## parties

Nombre SQL: `parties`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| search_name | TEXT | Sí | — | — |
| phone | TEXT | No | — | — |
| email | TEXT | No | — | — |
| contact_name | TEXT | No | — | — |
| address | TEXT | No | — | — |
| notes | TEXT | No | — | — |
| active | INTEGER | Sí | 1 | — |
| revision | INTEGER | Sí | 1 | — |
| credit_enabled | INTEGER | Sí | 0 | — |
| credit_limit_cents | INTEGER | Sí | 0 | — |
| is_customer | INTEGER | Sí | 0 | — |
| is_supplier | INTEGER | Sí | 0 | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| default_price_list_id | TEXT | No | — | — |

**Relaciones**

- `default_price_list_id` → `price_lists.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `parties_supplier_name`: no único; columnas: is_supplier, search_name, id; completo. SQL: `CREATE INDEX parties_supplier_name ON parties(is_supplier,search_name,id)`
- `parties_supplier_search`: no único; columnas: is_supplier, active, search_name, id; completo. SQL: `CREATE INDEX parties_supplier_search ON parties(is_supplier,active,search_name,id)`
- `parties_customer_search`: no único; columnas: is_customer, active, search_name, id; completo. SQL: `CREATE INDEX parties_customer_search ON parties(is_customer,active,search_name,id)`
- `sqlite_autoindex_parties_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE parties (
 id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 140), search_name TEXT NOT NULL,
 phone TEXT,email TEXT,contact_name TEXT CHECK(contact_name IS NULL OR length(contact_name) BETWEEN 1 AND 120),
 address TEXT CHECK(address IS NULL OR length(address) BETWEEN 1 AND 240), notes TEXT,
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)), revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 credit_enabled INTEGER NOT NULL DEFAULT 0 CHECK(credit_enabled IN (0,1)), credit_limit_cents INTEGER NOT NULL DEFAULT 0 CHECK(credit_limit_cents BETWEEN 0 AND 9999999999),
 is_customer INTEGER NOT NULL DEFAULT 0 CHECK(is_customer IN (0,1)), is_supplier INTEGER NOT NULL DEFAULT 0 CHECK(is_supplier IN (0,1)),
 created_at_utc TEXT NOT NULL,updated_at_utc TEXT NOT NULL, default_price_list_id TEXT REFERENCES price_lists(id) ON DELETE RESTRICT,
 CHECK(is_customer=1 OR is_supplier=1),
 CHECK(is_supplier=0 OR ((phone IS NULL OR length(phone) BETWEEN 1 AND 40) AND (notes IS NULL OR length(notes) BETWEEN 1 AND 1000)))
) STRICT;
```

## prepared-orders

Nombre SQL: `prepared_orders`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| status | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| checkout_key | TEXT | Sí | — | — |
| location_id | TEXT | Sí | — | — |
| customer_name | TEXT | Sí | — | — |
| note | TEXT | Sí | — | — |
| body_json | TEXT | Sí | — | — |
| quote_json | TEXT | Sí | — | — |
| items_json | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| prepared_by | TEXT | Sí | — | — |
| prepared_by_name | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| paid_at_utc | TEXT | No | — | — |
| paid_by | TEXT | No | — | — |
| paid_by_name | TEXT | No | — | — |
| cancelled_at_utc | TEXT | No | — | — |
| cancelled_by | TEXT | No | — | — |
| cancelled_by_name | TEXT | No | — | — |
| cancel_reason | TEXT | No | — | — |
| cancel_key | TEXT | No | — | — |
| cancel_hash | TEXT | No | — | — |
| business_unit_id | TEXT | No | — | — |
| business_unit_name | TEXT | Sí | 'Unidad principal' | — |

**Relaciones**

- `business_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `cancelled_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `paid_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `prepared_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `prepared_orders_status_number`: no único; columnas: status, number; completo. SQL: `CREATE INDEX prepared_orders_status_number ON prepared_orders(status,number DESC)`
- `sqlite_autoindex_prepared_orders_6`: único; columnas: cancel_key; completo.
- `sqlite_autoindex_prepared_orders_5`: único; columnas: sale_id; completo.
- `sqlite_autoindex_prepared_orders_4`: único; columnas: checkout_key; completo.
- `sqlite_autoindex_prepared_orders_3`: único; columnas: operation_key; completo.
- `sqlite_autoindex_prepared_orders_2`: único; columnas: number; completo.
- `sqlite_autoindex_prepared_orders_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE prepared_orders (
 id TEXT PRIMARY KEY NOT NULL,
 number INTEGER NOT NULL UNIQUE CHECK(number>0),
 status TEXT NOT NULL CHECK(status IN ('READY','PAID','CANCELLED')),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 checkout_key TEXT NOT NULL UNIQUE,
 location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
 customer_name TEXT NOT NULL,
 note TEXT NOT NULL,
 body_json TEXT NOT NULL CHECK(json_valid(body_json)),
 quote_json TEXT NOT NULL CHECK(json_valid(quote_json)),
 items_json TEXT NOT NULL CHECK(json_valid(items_json)),
 created_at_utc TEXT NOT NULL,
 prepared_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 prepared_by_name TEXT NOT NULL,
 sale_id TEXT UNIQUE REFERENCES sales(id) ON DELETE RESTRICT,
 paid_at_utc TEXT,
 paid_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
 paid_by_name TEXT,
 cancelled_at_utc TEXT,
 cancelled_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
 cancelled_by_name TEXT,
 cancel_reason TEXT,
 cancel_key TEXT UNIQUE,
 cancel_hash TEXT, business_unit_id TEXT REFERENCES business_units(id) ON DELETE RESTRICT, business_unit_name TEXT NOT NULL DEFAULT 'Unidad principal',
 CHECK((status='READY' AND sale_id IS NULL AND paid_at_utc IS NULL AND cancelled_at_utc IS NULL)
 OR (status='PAID' AND sale_id IS NOT NULL AND paid_at_utc IS NOT NULL AND paid_by IS NOT NULL AND cancelled_at_utc IS NULL)
 OR (status='CANCELLED' AND sale_id IS NULL AND paid_at_utc IS NULL AND cancelled_at_utc IS NOT NULL AND cancelled_by IS NOT NULL AND cancel_reason IS NOT NULL))
) STRICT;
```

## price-change-batches

Nombre SQL: `price_change_batches`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | No | — | — |
| payload_hash | TEXT | No | — | — |
| change_json | TEXT | No | — | — |
| item_count | INTEGER | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |
| created_at_utc | TEXT | No | — | — |
| record_type | TEXT | Sí | 'APPLIED' | — |
| input_json | TEXT | No | — | — |
| result_json | TEXT | No | — | — |
| expires_at_ms | INTEGER | No | — | — |
| source_preview_id | TEXT | No | — | — |

**Relaciones**

- `source_preview_id` → `price_change_batches.id`; al actualizar: NO ACTION; al borrar: SET NULL.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `price_preview_source`: no único; columnas: source_preview_id; parcial. SQL: `CREATE INDEX price_preview_source ON price_change_batches(source_preview_id) WHERE source_preview_id IS NOT NULL`
- `price_preview_expiry`: no único; columnas: expires_at_ms; parcial. SQL: `CREATE INDEX price_preview_expiry ON price_change_batches(expires_at_ms) WHERE record_type='PREVIEW'`
- `sqlite_autoindex_price_change_batches_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_price_change_batches_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "price_change_batches" (
  id TEXT PRIMARY KEY NOT NULL,
  operation_key TEXT UNIQUE,
  payload_hash TEXT,
  change_json TEXT CHECK(json_valid(change_json)),
  item_count INTEGER CHECK(item_count>0),
  actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT,
  created_at_utc TEXT
,record_type TEXT NOT NULL DEFAULT 'APPLIED' CHECK(record_type IN ('PREVIEW','APPLIED')),
 input_json TEXT CHECK(input_json IS NULL OR json_valid(input_json)),result_json TEXT CHECK(result_json IS NULL OR json_valid(result_json)),expires_at_ms INTEGER,
 source_preview_id TEXT REFERENCES price_change_batches(id) ON DELETE SET NULL,
 CHECK((record_type='PREVIEW' AND input_json IS NOT NULL AND result_json IS NOT NULL AND expires_at_ms IS NOT NULL AND operation_key IS NULL)
 OR (record_type='APPLIED' AND operation_key IS NOT NULL AND payload_hash IS NOT NULL AND change_json IS NOT NULL AND item_count IS NOT NULL AND actor_user_id IS NOT NULL AND actor_name IS NOT NULL AND created_at_utc IS NOT NULL))
) STRICT;
```

## price-change-items

Nombre SQL: `price_change_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| batch_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | 2 |
| product_name | TEXT | Sí | — | — |
| before_cents | INTEGER | Sí | — | — |
| after_cents | INTEGER | Sí | — | — |
| before_revision | INTEGER | Sí | — | — |
| after_revision | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `batch_id` → `price_change_batches.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `price_change_items_product`: no único; columnas: product_id, batch_id; completo. SQL: `CREATE INDEX price_change_items_product ON price_change_items(product_id,batch_id)`
- `sqlite_autoindex_price_change_items_1`: único; columnas: batch_id, product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE price_change_items (
  batch_id TEXT NOT NULL REFERENCES price_change_batches(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  before_cents INTEGER NOT NULL CHECK(before_cents>0),
  after_cents INTEGER NOT NULL CHECK(after_cents>0),
  before_revision INTEGER NOT NULL CHECK(before_revision>0),
  after_revision INTEGER NOT NULL CHECK(after_revision>0),
  PRIMARY KEY(batch_id,product_id)
) STRICT;
```

## price-list-items

Nombre SQL: `price_list_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| list_id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| presentation_id | TEXT | No | — | — |
| price_cents | INTEGER | Sí | — | — |

**Relaciones**

- `presentation_id` → `product_presentations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `list_id` → `price_lists.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `price_list_presentation_unique`: único; columnas: list_id, product_id, presentation_id; parcial. SQL: `CREATE UNIQUE INDEX price_list_presentation_unique ON price_list_items(list_id,product_id,presentation_id) WHERE presentation_id IS NOT NULL`
- `price_list_items_page`: no único; columnas: list_id, id; completo. SQL: `CREATE INDEX price_list_items_page ON price_list_items(list_id,id)`
- `price_list_base_unique`: único; columnas: list_id, product_id; parcial. SQL: `CREATE UNIQUE INDEX price_list_base_unique ON price_list_items(list_id,product_id) WHERE presentation_id IS NULL`
- `sqlite_autoindex_price_list_items_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE price_list_items (
  id TEXT PRIMARY KEY NOT NULL,
  list_id TEXT NOT NULL REFERENCES price_lists(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT,
  price_cents INTEGER NOT NULL CHECK(price_cents BETWEEN 1 AND 9999999999)
) STRICT;
```

## price-lists

Nombre SQL: `price_lists`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| valid_from | TEXT | No | — | — |
| valid_until | TEXT | No | — | — |
| allow_promotion | INTEGER | Sí | 0 | — |
| revision | INTEGER | Sí | 1 | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `price_lists_name_id`: no único; columnas: name, id; completo. SQL: `CREATE INDEX price_lists_name_id ON price_lists(name,id)`
- `sqlite_autoindex_price_lists_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## product-brands

Nombre SQL: `product_brands`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| search_name | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_product_brands_2`: único; columnas: name; completo.
- `sqlite_autoindex_product_brands_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_brands (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  search_name TEXT NOT NULL,
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  revision INTEGER NOT NULL CHECK(revision>=1),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
) STRICT;
```

## product-categories

Nombre SQL: `product_categories`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| search_name | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_product_categories_2`: único; columnas: name; completo.
- `sqlite_autoindex_product_categories_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_categories (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  search_name TEXT NOT NULL,
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  revision INTEGER NOT NULL CHECK(revision>=1),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
) STRICT;
```

## product-cost-events

Nombre SQL: `product_cost_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| before_method | TEXT | No | — | — |
| before_rate_micros_per_base | INTEGER | No | — | — |
| before_covered_quantity_base | INTEGER | No | — | — |
| before_revision | INTEGER | No | — | — |
| after_method | TEXT | No | — | — |
| after_rate_micros_per_base | INTEGER | No | — | — |
| after_covered_quantity_base | INTEGER | No | — | — |
| after_revision | INTEGER | No | — | — |
| purchase_id | TEXT | No | — | — |
| purchase_item_id | TEXT | No | — | — |
| reason | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `product_cost_event_purchase_kind`: único; columnas: purchase_item_id, kind; parcial. SQL: `CREATE UNIQUE INDEX product_cost_event_purchase_kind ON product_cost_events(purchase_item_id,kind)
  WHERE purchase_item_id IS NOT NULL`
- `product_cost_events_product_time`: no único; columnas: product_id, created_at_utc, id; completo. SQL: `CREATE INDEX product_cost_events_product_time ON product_cost_events(product_id,created_at_utc,id)`
- `sqlite_autoindex_product_cost_events_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_cost_events (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK(kind IN ('REFERENCE','RECEIPT','VOID','INVALIDATED')),
  before_method TEXT CHECK(before_method IS NULL OR before_method IN ('WEIGHTED_AVERAGE','REFERENCE')),
  before_rate_micros_per_base INTEGER,
  before_covered_quantity_base INTEGER,
  before_revision INTEGER,
  after_method TEXT CHECK(after_method IS NULL OR after_method IN ('WEIGHTED_AVERAGE','REFERENCE')),
  after_rate_micros_per_base INTEGER,
  after_covered_quantity_base INTEGER,
  after_revision INTEGER,
  purchase_id TEXT REFERENCES purchases(id) ON DELETE RESTRICT,
  purchase_item_id TEXT REFERENCES purchase_items(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL
) STRICT;
```

## product-labels

Nombre SQL: `product_labels`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| barcode | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| printed_at_utc | TEXT | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `product_labels_product`: no único; columnas: product_id, created_at_utc; completo. SQL: `CREATE INDEX product_labels_product ON product_labels(product_id,created_at_utc)`
- `product_labels_status_created`: no único; columnas: status, created_at_utc, id; completo. SQL: `CREATE INDEX product_labels_status_created ON product_labels(status,created_at_utc,id)`
- `sqlite_autoindex_product_labels_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_labels (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id),
  barcode TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('PENDING','PRINTED')),
  created_at_utc TEXT NOT NULL,
  printed_at_utc TEXT,
  actor_user_id TEXT REFERENCES users(id),
  actor_name TEXT,
  CHECK((status='PENDING' AND printed_at_utc IS NULL) OR (status='PRINTED' AND printed_at_utc IS NOT NULL))
) STRICT;
```

## product-presentations

Nombre SQL: `product_presentations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| name | TEXT | Sí | — | — |
| barcode | TEXT | No | — | — |
| factor_base | INTEGER | Sí | — | — |
| price_cents | INTEGER | No | — | — |
| active | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `product_presentations_listing`: no único; columnas: product_id, name, id; completo. SQL: `CREATE INDEX product_presentations_listing ON product_presentations(product_id,name,id)`
- `product_presentations_product`: no único; columnas: product_id, active, id; completo. SQL: `CREATE INDEX product_presentations_product ON product_presentations(product_id,active,id)`
- `sqlite_autoindex_product_presentations_2`: único; columnas: barcode; completo.
- `sqlite_autoindex_product_presentations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## products

Nombre SQL: `products`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sku | TEXT | Sí | — | — |
| barcode | TEXT | No | — | — |
| name | TEXT | Sí | — | — |
| search_name | TEXT | Sí | — | — |
| category | TEXT | No | — | — |
| sale_unit | TEXT | Sí | — | — |
| price_cents | INTEGER | Sí | — | — |
| active | INTEGER | Sí | — | — |
| track_stock | INTEGER | Sí | — | — |
| stock_initialized | INTEGER | Sí | 0 | — |
| min_stock_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| category_id | TEXT | No | — | — |
| brand_id | TEXT | No | — | — |
| internal_barcode | TEXT | No | — | — |
| cost_method | TEXT | No | — | — |
| cost_rate_micros_per_base | INTEGER | No | — | — |
| cost_covered_quantity_base | INTEGER | No | — | — |
| cost_revision | INTEGER | No | — | — |
| cost_effective_at_utc | TEXT | No | — | — |
| cost_actor_user_id | TEXT | No | — | — |
| cost_actor_name | TEXT | No | — | — |
| lots_enabled | INTEGER | No | — | — |
| lots_reconciled | INTEGER | No | — | — |
| lots_revision | INTEGER | No | — | — |
| lots_updated_at_utc | TEXT | No | — | — |
| lots_actor_user_id | TEXT | No | — | — |
| lots_actor_name | TEXT | No | — | — |
| replenishment_revision | INTEGER | No | — | — |
| purchase_multiple_base | INTEGER | No | — | — |
| vat_rate_id | INTEGER | No | — | — |

**Relaciones**

- `lots_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `cost_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `products_internal_barcode_unique`: único; columnas: internal_barcode; parcial. SQL: `CREATE UNIQUE INDEX products_internal_barcode_unique ON products(internal_barcode) WHERE internal_barcode IS NOT NULL`
- `products_brand_search_idx`: no único; columnas: brand_id, search_name, id; completo. SQL: `CREATE INDEX products_brand_search_idx ON products(brand_id,search_name,id)`
- `products_category_search_idx`: no único; columnas: category_id, search_name, id; completo. SQL: `CREATE INDEX products_category_search_idx ON products(category_id,search_name,id)`
- `products_active_search`: no único; columnas: active, search_name, id; completo. SQL: `CREATE INDEX products_active_search ON products(active,search_name,id)`
- `products_search`: no único; columnas: search_name, id; completo. SQL: `CREATE INDEX products_search ON products(search_name,id)`
- `sqlite_autoindex_products_3`: único; columnas: barcode; completo.
- `sqlite_autoindex_products_2`: único; columnas: sku; completo.
- `sqlite_autoindex_products_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  barcode TEXT UNIQUE,
  name TEXT NOT NULL,
  search_name TEXT NOT NULL,
  category TEXT,
  sale_unit TEXT NOT NULL CHECK(sale_unit IN ('UNIT','KG')),
  price_cents INTEGER NOT NULL CHECK(price_cents BETWEEN 1 AND 9999999999),
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  track_stock INTEGER NOT NULL CHECK(track_stock IN (0,1)),
  stock_initialized INTEGER NOT NULL DEFAULT 0 CHECK(stock_initialized IN (0,1)),
  min_stock_base INTEGER NOT NULL CHECK(min_stock_base BETWEEN 0 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision >= 1),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
, category_id TEXT, brand_id TEXT, internal_barcode TEXT, cost_method TEXT CHECK(cost_method IN ('WEIGHTED_AVERAGE','REFERENCE')), cost_rate_micros_per_base INTEGER CHECK(cost_rate_micros_per_base>0), cost_covered_quantity_base INTEGER CHECK(cost_covered_quantity_base>=0), cost_revision INTEGER CHECK(cost_revision>0), cost_effective_at_utc TEXT, cost_actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, cost_actor_name TEXT CHECK(
 (cost_method IS NULL AND cost_rate_micros_per_base IS NULL AND cost_covered_quantity_base IS NULL AND cost_revision IS NULL AND cost_effective_at_utc IS NULL AND cost_actor_user_id IS NULL AND cost_actor_name IS NULL)
 OR (cost_method IS NOT NULL AND cost_rate_micros_per_base IS NOT NULL AND cost_covered_quantity_base IS NOT NULL AND cost_revision IS NOT NULL AND cost_effective_at_utc IS NOT NULL AND cost_actor_user_id IS NOT NULL AND cost_actor_name IS NOT NULL)), lots_enabled INTEGER CHECK(lots_enabled IN (0,1)), lots_reconciled INTEGER CHECK(lots_reconciled IN (0,1)), lots_revision INTEGER CHECK(lots_revision>0), lots_updated_at_utc TEXT, lots_actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, lots_actor_name TEXT CHECK(
 (lots_enabled IS NULL AND lots_reconciled IS NULL AND lots_revision IS NULL AND lots_updated_at_utc IS NULL AND lots_actor_user_id IS NULL AND lots_actor_name IS NULL)
 OR (lots_enabled IS NOT NULL AND lots_reconciled IS NOT NULL AND lots_revision IS NOT NULL AND lots_updated_at_utc IS NOT NULL AND lots_actor_user_id IS NOT NULL AND lots_actor_name IS NOT NULL)), replenishment_revision INTEGER CHECK(replenishment_revision>0), purchase_multiple_base INTEGER CHECK(purchase_multiple_base BETWEEN 1 AND 1000000000), vat_rate_id INTEGER CHECK(vat_rate_id IN (3,4,5,6,8,9))) STRICT;
```

## promotions

Nombre SQL: `promotions`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| type | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| priority | INTEGER | Sí | — | — |
| starts_at_utc | TEXT | No | — | — |
| ends_at_utc | TEXT | No | — | — |
| rule_json | TEXT | Sí | — | — |
| targets_json | TEXT | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `promotions_active_window`: no único; columnas: status, starts_at_utc, ends_at_utc, priority; completo. SQL: `CREATE INDEX promotions_active_window ON promotions(status,starts_at_utc,ends_at_utc,priority)`
- `sqlite_autoindex_promotions_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE promotions (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('PERCENT','X_FOR_Y','QUANTITY_PRICE','COMBO_PRICE')),
  status TEXT NOT NULL CHECK(status IN ('DRAFT','ACTIVE','PAUSED')),
  priority INTEGER NOT NULL CHECK(priority BETWEEN 0 AND 100),
  starts_at_utc TEXT,
  ends_at_utc TEXT,
  rule_json TEXT NOT NULL CHECK(json_valid(rule_json)),
  targets_json TEXT NOT NULL CHECK(json_valid(targets_json)),
  revision INTEGER NOT NULL CHECK(revision>0),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL,
  CHECK(ends_at_utc IS NULL OR starts_at_utc IS NULL OR ends_at_utc>starts_at_utc)
) STRICT;
```

## purchase-events

Nombre SQL: `purchase_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| purchase_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| result_json | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `purchase_events_purchase`: no único; columnas: purchase_id, created_at_utc; completo. SQL: `CREATE INDEX purchase_events_purchase ON purchase_events(purchase_id,created_at_utc)`
- `sqlite_autoindex_purchase_events_3`: único; columnas: purchase_id, kind; completo.
- `sqlite_autoindex_purchase_events_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_purchase_events_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE purchase_events (
  id TEXT PRIMARY KEY NOT NULL,
  purchase_id TEXT NOT NULL REFERENCES purchases(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK(kind IN ('RECEIVED','VOIDED')),
  reason TEXT NOT NULL,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  result_json TEXT NOT NULL CHECK(json_valid(result_json)),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL,
  UNIQUE(purchase_id,kind)
) STRICT;
```

## purchase-items

Nombre SQL: `purchase_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| purchase_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| line_id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| sku | TEXT | Sí | — | — |
| barcode | TEXT | No | — | — |
| name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| unit_cost_cents | INTEGER | Sí | — | — |
| subtotal_cents | INTEGER | Sí | — | — |
| product_revision | INTEGER | Sí | — | — |
| replenishment_order_line_id | TEXT | No | — | — |
| replenishment_received_base | INTEGER | No | — | — |
| presentation_id | TEXT | No | — | — |
| presentation_revision | INTEGER | No | — | — |
| presentation_factor_base | INTEGER | No | — | — |
| presentation_count | INTEGER | No | — | — |
| presentation_price_cents | INTEGER | No | — | — |

**Relaciones**

- `presentation_id` → `product_presentations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `replenishment_order_line_id` → `replenishment_order_lines.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `purchase_items_replenishment_line`: no único; columnas: replenishment_order_line_id; parcial. SQL: `CREATE INDEX purchase_items_replenishment_line ON purchase_items(replenishment_order_line_id) WHERE replenishment_order_line_id IS NOT NULL`
- `purchase_items_product_purchase`: no único; columnas: product_id, purchase_id; completo. SQL: `CREATE INDEX purchase_items_product_purchase ON purchase_items(product_id,purchase_id)`
- `sqlite_autoindex_purchase_items_4`: único; columnas: purchase_id, product_id; completo.
- `sqlite_autoindex_purchase_items_3`: único; columnas: purchase_id, line_id; completo.
- `sqlite_autoindex_purchase_items_2`: único; columnas: purchase_id, position; completo.
- `sqlite_autoindex_purchase_items_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE purchase_items (
  id TEXT PRIMARY KEY NOT NULL,
  purchase_id TEXT NOT NULL REFERENCES purchases(id) ON DELETE RESTRICT,
  position INTEGER NOT NULL CHECK(position>=0),
  line_id TEXT NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  sku TEXT NOT NULL,
  barcode TEXT,
  name TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN 1 AND 1000000000),
  unit_cost_cents INTEGER NOT NULL CHECK(unit_cost_cents BETWEEN 1 AND 9999999999),
  subtotal_cents INTEGER NOT NULL CHECK(subtotal_cents BETWEEN 0 AND 9999999999),
  product_revision INTEGER NOT NULL CHECK(product_revision>0), replenishment_order_line_id TEXT REFERENCES replenishment_order_lines(id) ON DELETE RESTRICT, replenishment_received_base INTEGER CHECK((replenishment_order_line_id IS NULL AND replenishment_received_base IS NULL) OR (replenishment_order_line_id IS NOT NULL AND replenishment_received_base IS NOT NULL AND replenishment_received_base>0)), presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT, presentation_revision INTEGER CHECK(presentation_revision > 0), presentation_factor_base INTEGER CHECK(presentation_factor_base > 0), presentation_count INTEGER CHECK(presentation_count > 0), presentation_price_cents INTEGER CHECK(presentation_price_cents > 0),
  UNIQUE(purchase_id,position),
  UNIQUE(purchase_id,line_id),
  UNIQUE(purchase_id,product_id)
) STRICT;
```

## purchases

Nombre SQL: `purchases`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| receipt_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| supplier_id | TEXT | Sí | — | — |
| supplier_name | TEXT | Sí | — | — |
| supplier_phone | TEXT | No | — | — |
| status | TEXT | Sí | — | — |
| received_at_utc | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| total_cents | INTEGER | Sí | — | — |
| stock_applied | INTEGER | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| debt_party_id | TEXT | No | — | — |
| debt_original_cents | INTEGER | No | — | — |
| debt_balance_cents | INTEGER | No | — | — |
| debt_status | TEXT | No | — | — |
| debt_created_at_utc | TEXT | No | — | — |
| debt_updated_at_utc | TEXT | No | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |
| receipt_only | INTEGER | Sí | 0 | — |

**Relaciones**

- `debt_party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `purchases_supplier_date`: no único; columnas: supplier_id, business_date, number; completo. SQL: `CREATE INDEX purchases_supplier_date ON purchases(supplier_id,business_date DESC,number DESC)`
- `purchases_status_number`: no único; columnas: status, number; completo. SQL: `CREATE INDEX purchases_status_number ON purchases(status,number DESC)`
- `purchases_debt_party`: no único; columnas: debt_party_id, debt_status, debt_created_at_utc, id; completo. SQL: `CREATE INDEX purchases_debt_party ON purchases(debt_party_id,debt_status,debt_created_at_utc,id)`
- `purchases_debt_due`: no único; columnas: debt_status, due_on, id; completo. SQL: `CREATE INDEX purchases_debt_due ON purchases(debt_status,due_on,id)`
- `purchases_date_number`: no único; columnas: business_date, number; completo. SQL: `CREATE INDEX purchases_date_number ON purchases(business_date,number DESC)`
- `sqlite_autoindex_purchases_3`: único; columnas: receipt_key; completo.
- `sqlite_autoindex_purchases_2`: único; columnas: number; completo.
- `sqlite_autoindex_purchases_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "purchases" (
  id TEXT PRIMARY KEY NOT NULL,
  number INTEGER NOT NULL UNIQUE CHECK(number>0),
  receipt_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
  supplier_name TEXT NOT NULL,
  supplier_phone TEXT,
  status TEXT NOT NULL CHECK(status IN ('RECEIVED','VOIDED')),
  received_at_utc TEXT NOT NULL,
  business_date TEXT NOT NULL,
  total_cents INTEGER NOT NULL CHECK(total_cents BETWEEN 0 AND 9999999999),
  stock_applied INTEGER NOT NULL CHECK(stock_applied IN (0,1)),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL
, debt_party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT, debt_original_cents INTEGER CHECK(debt_original_cents BETWEEN 1 AND 9999999999), debt_balance_cents INTEGER CHECK(debt_balance_cents BETWEEN 0 AND debt_original_cents), debt_status TEXT CHECK(debt_status IN ('OPEN','PAID','VOIDED')), debt_created_at_utc TEXT, debt_updated_at_utc TEXT, due_on TEXT, due_revision INTEGER NOT NULL DEFAULT 1, receipt_only INTEGER NOT NULL DEFAULT 0 CHECK(receipt_only IN (0,1))) STRICT;
```

## register-movements

Nombre SQL: `register_movements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| shift_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| reason | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| return_id | TEXT | No | — | — |
| supplier_payment_id | TEXT | No | — | — |
| customer_collection_id | TEXT | No | — | — |

**Relaciones**

- `customer_collection_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supplier_payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `register_supplier_payment`: único; columnas: supplier_payment_id; parcial. SQL: `CREATE UNIQUE INDEX register_supplier_payment ON register_movements(supplier_payment_id)
  WHERE supplier_payment_id IS NOT NULL`
- `register_return_refund`: único; columnas: return_id; parcial. SQL: `CREATE UNIQUE INDEX register_return_refund ON register_movements(return_id)
  WHERE return_id IS NOT NULL`
- `register_movements_shift`: no único; columnas: shift_id; completo. SQL: `CREATE INDEX register_movements_shift ON register_movements(shift_id)`
- `register_customer_collection`: único; columnas: customer_collection_id; parcial. SQL: `CREATE UNIQUE INDEX register_customer_collection ON register_movements(customer_collection_id) WHERE customer_collection_id IS NOT NULL`
- `one_cash_refund_per_sale`: único; columnas: sale_id; parcial. SQL: `CREATE UNIQUE INDEX one_cash_refund_per_sale ON register_movements(sale_id) WHERE kind='REFUND'`
- `sqlite_autoindex_register_movements_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_register_movements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "register_movements" (
 id TEXT PRIMARY KEY NOT NULL, shift_id TEXT NOT NULL REFERENCES register_shifts(id),
 kind TEXT NOT NULL CHECK(kind IN ('IN','OUT','REFUND')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999), reason TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id), created_at_utc TEXT NOT NULL,
 operation_key TEXT NOT NULL UNIQUE, payload_hash TEXT NOT NULL,
 sale_id TEXT REFERENCES sales(id)
, return_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, supplier_payment_id TEXT REFERENCES account_payments(id) ON DELETE RESTRICT, customer_collection_id TEXT REFERENCES account_payments(id) ON DELETE RESTRICT) STRICT;
```

## register-shifts

Nombre SQL: `register_shifts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| terminal_id | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| opening_cash_cents | INTEGER | Sí | — | — |
| opened_by | TEXT | Sí | — | — |
| opened_at_utc | TEXT | Sí | — | — |
| closed_by | TEXT | No | — | — |
| closed_at_utc | TEXT | No | — | — |
| counted_cash_cents | INTEGER | No | — | — |
| expected_cash_cents | INTEGER | No | — | — |
| difference_cents | INTEGER | No | — | — |
| revision | INTEGER | Sí | 1 | — |
| open_key | TEXT | Sí | — | — |
| open_hash | TEXT | Sí | — | — |
| close_key | TEXT | No | — | — |
| close_hash | TEXT | No | — | — |
| review_revision | INTEGER | No | — | — |
| review_note | TEXT | No | — | — |
| review_actor_user_id | TEXT | No | — | — |
| review_actor_name | TEXT | No | — | — |
| reviewed_at_utc | TEXT | No | — | — |
| location_id | TEXT | No | — | — |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `review_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `closed_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `opened_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `shifts_date`: no único; columnas: opened_at_utc, id; completo. SQL: `CREATE INDEX shifts_date ON register_shifts(opened_at_utc,id)`
- `one_open_shift_per_terminal`: único; columnas: terminal_id; parcial. SQL: `CREATE UNIQUE INDEX one_open_shift_per_terminal ON register_shifts(terminal_id) WHERE status='OPEN'`
- `sqlite_autoindex_register_shifts_3`: único; columnas: close_key; completo.
- `sqlite_autoindex_register_shifts_2`: único; columnas: open_key; completo.
- `sqlite_autoindex_register_shifts_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE register_shifts (
 id TEXT PRIMARY KEY NOT NULL, terminal_id TEXT NOT NULL REFERENCES terminals(id),
 status TEXT NOT NULL CHECK(status IN ('OPEN','CLOSED')),
 opening_cash_cents INTEGER NOT NULL CHECK(opening_cash_cents BETWEEN 0 AND 9999999999),
 opened_by TEXT NOT NULL REFERENCES users(id), opened_at_utc TEXT NOT NULL,
 closed_by TEXT REFERENCES users(id), closed_at_utc TEXT,
 counted_cash_cents INTEGER, expected_cash_cents INTEGER, difference_cents INTEGER,
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 open_key TEXT NOT NULL UNIQUE, open_hash TEXT NOT NULL,
 close_key TEXT UNIQUE, close_hash TEXT, review_revision INTEGER, review_note TEXT, review_actor_user_id TEXT REFERENCES users(id), review_actor_name TEXT, reviewed_at_utc TEXT, location_id TEXT REFERENCES locations(id),
 CHECK((status='OPEN' AND closed_at_utc IS NULL) OR (status='CLOSED' AND closed_at_utc IS NOT NULL))
) STRICT;
```

## replenishment-events

Nombre SQL: `replenishment_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| operation_key | TEXT | Sí | — | 1 |
| order_id | TEXT | Sí | — | — |
| action | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| result_json | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `order_id` → `replenishment_orders.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_replenishment_events_1`: único; columnas: operation_key; completo.

**Definición efectiva**

```sql
CREATE TABLE replenishment_events (
  operation_key TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES replenishment_orders(id), action TEXT NOT NULL,
  payload_hash TEXT NOT NULL, result_json TEXT NOT NULL CHECK(json_valid(result_json)), actor_user_id TEXT NOT NULL REFERENCES users(id),
  created_at_utc TEXT NOT NULL
) STRICT;
```

## replenishment-order-lines

Nombre SQL: `replenishment_order_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| order_id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| product_revision | INTEGER | Sí | — | — |
| stock_revision | INTEGER | Sí | — | — |
| ordered_base | INTEGER | Sí | — | — |
| received_base | INTEGER | Sí | 0 | — |
| cancelled_base | INTEGER | Sí | 0 | — |
| estimated_cost_cents | INTEGER | No | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `order_id` → `replenishment_orders.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `replenishment_lines_product`: no único; columnas: product_id, order_id; completo. SQL: `CREATE INDEX replenishment_lines_product ON replenishment_order_lines(product_id,order_id)`
- `sqlite_autoindex_replenishment_order_lines_2`: único; columnas: order_id, product_id; completo.
- `sqlite_autoindex_replenishment_order_lines_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE replenishment_order_lines (
  id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES replenishment_orders(id), product_id TEXT NOT NULL REFERENCES products(id),
  name TEXT NOT NULL, unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')), product_revision INTEGER NOT NULL CHECK(product_revision>0), stock_revision INTEGER NOT NULL CHECK(stock_revision>=0),
  ordered_base INTEGER NOT NULL CHECK(ordered_base BETWEEN 1 AND 1000000000), received_base INTEGER NOT NULL DEFAULT 0 CHECK(received_base>=0),
  cancelled_base INTEGER NOT NULL DEFAULT 0 CHECK(cancelled_base>=0), estimated_cost_cents INTEGER CHECK(estimated_cost_cents BETWEEN 0 AND 9999999999),
  CHECK(received_base+cancelled_base<=ordered_base), UNIQUE(order_id,product_id)
) STRICT;
```

## replenishment-orders

Nombre SQL: `replenishment_orders`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| supplier_id | TEXT | Sí | — | — |
| location_id | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| expected_date | TEXT | No | — | — |
| revision | INTEGER | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `replenishment_orders_pending`: no único; columnas: location_id, status, expected_date; completo. SQL: `CREATE INDEX replenishment_orders_pending ON replenishment_orders(location_id,status,expected_date)`
- `sqlite_autoindex_replenishment_orders_2`: único; columnas: number; completo.
- `sqlite_autoindex_replenishment_orders_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "replenishment_orders" (
  id TEXT PRIMARY KEY, number INTEGER NOT NULL UNIQUE CHECK(number>0), supplier_id TEXT NOT NULL REFERENCES parties(id),
  location_id TEXT NOT NULL REFERENCES locations(id), status TEXT NOT NULL CHECK(status IN ('DRAFT','ORDERED','PARTIAL','RECEIVED','CANCELLED')),
  expected_date TEXT, revision INTEGER NOT NULL CHECK(revision>0), actor_user_id TEXT NOT NULL REFERENCES users(id), created_at_utc TEXT NOT NULL
) STRICT;
```

## replenishment-receipt-observations

Nombre SQL: `replenishment_receipt_observations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| line_id | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| unit_cost_cents | INTEGER | Sí | — | — |
| lot_code | TEXT | Sí | — | — |
| expires_on | TEXT | No | — | — |
| reason | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| created_by | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| state | TEXT | Sí | 'HELD' | — |
| resolution | TEXT | No | — | — |
| resolved_by | TEXT | No | — | — |
| resolved_at_utc | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |

**Relaciones**

- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `resolved_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `created_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `line_id` → `replenishment_order_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `replenishment_receipt_observations_line`: no único; columnas: line_id, state; completo. SQL: `CREATE INDEX replenishment_receipt_observations_line ON replenishment_receipt_observations(line_id,state)`
- `sqlite_autoindex_replenishment_receipt_observations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE replenishment_receipt_observations (
  id TEXT PRIMARY KEY,
  line_id TEXT NOT NULL REFERENCES replenishment_order_lines(id),
  quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
  unit_cost_cents INTEGER NOT NULL CHECK(unit_cost_cents>0),
  lot_code TEXT NOT NULL,
  expires_on TEXT,
  reason TEXT NOT NULL,
  business_date TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at_utc TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'HELD' CHECK(state IN ('HELD','ACCEPTED','REJECTED')),
  resolution TEXT,
  resolved_by TEXT REFERENCES users(id),
  resolved_at_utc TEXT,
  purchase_id TEXT REFERENCES purchases(id)
) STRICT;
```

## sale-events

Nombre SQL: `sale_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| operation_key | TEXT | No | — | — |
| payload_hash | TEXT | No | — | — |
| created_at_utc | TEXT | Sí | — | — |
| clock_warning | TEXT | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sale_events_clock`: no único; columnas: created_at_utc; completo. SQL: `CREATE INDEX sale_events_clock ON sale_events(created_at_utc)`
- `sqlite_autoindex_sale_events_3`: único; columnas: sale_id, kind; completo.
- `sqlite_autoindex_sale_events_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_sale_events_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "sale_events" (
 id TEXT PRIMARY KEY NOT NULL, sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('COMPLETED','VOIDED','CONFIRMED')), reason TEXT NOT NULL,
 operation_key TEXT UNIQUE, payload_hash TEXT, created_at_utc TEXT NOT NULL, clock_warning TEXT, actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT,
 CHECK(kind='CONFIRMED' OR (operation_key IS NOT NULL AND payload_hash IS NOT NULL)),
 UNIQUE(sale_id,kind)
) STRICT;
```

## sale-item-lots

Nombre SQL: `sale_item_lots`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sale_item_id | TEXT | Sí | — | 1 |
| lot_id | TEXT | Sí | — | 2 |
| quantity_base | INTEGER | Sí | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_sale_item_lots_1`: único; columnas: sale_item_id, lot_id; completo.

**Definición efectiva**

```sql
CREATE TABLE sale_item_lots (
  sale_item_id TEXT NOT NULL REFERENCES sale_items(id) ON DELETE RESTRICT,
  lot_id TEXT NOT NULL REFERENCES inventory_lots(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
  PRIMARY KEY(sale_item_id,lot_id)
) STRICT;
```

## sale-items

Nombre SQL: `sale_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| line_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| sku | TEXT | Sí | — | — |
| barcode | TEXT | No | — | — |
| name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| unit_price_cents | INTEGER | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| gross_cents | INTEGER | Sí | — | — |
| discount_cents | INTEGER | Sí | — | — |
| net_cents | INTEGER | Sí | — | — |
| cost_method | TEXT | No | — | — |
| cost_rate_micros_per_base | INTEGER | No | — | — |
| cost_cents | INTEGER | No | — | — |
| cost_effective_at_utc | TEXT | No | — | — |
| category_name | TEXT | No | — | — |
| promotion_discount_cents | INTEGER | Sí | 0 | — |
| manual_discount_cents | INTEGER | Sí | 0 | — |
| document_type | TEXT | Sí | 'SALE' | — |
| original_sale_item_id | TEXT | No | — | — |
| disposition | TEXT | No | — | — |
| commercial_line_id | TEXT | No | — | — |
| presentation_id | TEXT | No | — | — |
| presentation_revision | INTEGER | No | — | — |
| presentation_factor_base | INTEGER | No | — | — |
| presentation_count | INTEGER | No | — | — |
| presentation_price_cents | INTEGER | No | — | — |
| vat_rate_id | INTEGER | No | — | — |

**Relaciones**

- `document_type` → `sales.document_type`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `presentation_id` → `product_presentations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `commercial_line_id` → `commercial_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `original_sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sale_items_commercial_line`: no único; columnas: commercial_line_id; parcial. SQL: `CREATE INDEX sale_items_commercial_line ON sale_items(commercial_line_id) WHERE commercial_line_id IS NOT NULL`
- `sale_items_original`: no único; columnas: original_sale_item_id, sale_id; parcial. SQL: `CREATE INDEX sale_items_original ON sale_items(original_sale_item_id,sale_id) WHERE original_sale_item_id IS NOT NULL`
- `sale_items_product`: no único; columnas: product_id, sale_id; completo. SQL: `CREATE INDEX sale_items_product ON sale_items(product_id,sale_id)`
- `sqlite_autoindex_sale_items_4`: único; columnas: sale_id, position; completo.
- `sqlite_autoindex_sale_items_3`: único; columnas: sale_id, line_id; completo.
- `sqlite_autoindex_sale_items_2`: único; columnas: sale_id, original_sale_item_id; completo.
- `sqlite_autoindex_sale_items_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "sale_items" (
 id TEXT PRIMARY KEY NOT NULL, sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
 line_id TEXT NOT NULL, position INTEGER NOT NULL, product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
 sku TEXT NOT NULL, barcode TEXT, name TEXT NOT NULL, unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
 unit_price_cents INTEGER NOT NULL CHECK(unit_price_cents BETWEEN 1 AND 9999999999),
 quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN 1 AND 1000000000),
 gross_cents INTEGER NOT NULL CHECK(gross_cents BETWEEN 0 AND 9999999999),
 discount_cents INTEGER NOT NULL CHECK(discount_cents BETWEEN 0 AND gross_cents),
 net_cents INTEGER NOT NULL CHECK(net_cents = gross_cents - discount_cents), cost_method TEXT CHECK(cost_method IS NULL OR cost_method IN ('WEIGHTED_AVERAGE','REFERENCE')), cost_rate_micros_per_base INTEGER CHECK(cost_rate_micros_per_base IS NULL OR cost_rate_micros_per_base>0), cost_cents INTEGER CHECK(cost_cents IS NULL OR cost_cents>=0), cost_effective_at_utc TEXT, category_name TEXT, promotion_discount_cents INTEGER NOT NULL DEFAULT 0 CHECK(promotion_discount_cents>=0), manual_discount_cents INTEGER NOT NULL DEFAULT 0 CHECK(manual_discount_cents>=0),
 document_type TEXT NOT NULL DEFAULT 'SALE' CHECK(document_type IN ('SALE','RETURN')),
 original_sale_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT,
 disposition TEXT CHECK(disposition IN ('RESTOCK','WASTE','NONE')), commercial_line_id TEXT REFERENCES commercial_lines(id), presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT, presentation_revision INTEGER CHECK(presentation_revision > 0), presentation_factor_base INTEGER CHECK(presentation_factor_base > 0), presentation_count INTEGER CHECK(presentation_count > 0), presentation_price_cents INTEGER CHECK(presentation_price_cents > 0), vat_rate_id INTEGER CHECK(vat_rate_id IN (3,4,5,6,8,9)),
 FOREIGN KEY(document_type,sale_id) REFERENCES sales(document_type,id) ON DELETE RESTRICT,
 CHECK((document_type='SALE' AND original_sale_item_id IS NULL AND disposition IS NULL) OR (document_type='RETURN' AND original_sale_item_id IS NOT NULL AND disposition IS NOT NULL)),
 UNIQUE(sale_id,original_sale_item_id),
 UNIQUE(sale_id,line_id), UNIQUE(sale_id,position)
) STRICT;
```

## sale-payments

Nombre SQL: `sale_payments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| method | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| tendered_cents | INTEGER | No | — | — |
| change_cents | INTEGER | Sí | — | — |
| direction | TEXT | Sí | 'PAYMENT' | — |
| register_shift_id | TEXT | No | — | — |
| register_movement_id | TEXT | No | — | — |

**Relaciones**

- `register_movement_id` → `register_movements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `register_shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `one_refund_per_return`: único; columnas: sale_id; parcial. SQL: `CREATE UNIQUE INDEX one_refund_per_return ON sale_payments(sale_id) WHERE direction='REFUND'`
- `sqlite_autoindex_sale_payments_2`: único; columnas: sale_id, position; completo.
- `sqlite_autoindex_sale_payments_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "sale_payments" (
 id TEXT PRIMARY KEY NOT NULL, sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
 position INTEGER NOT NULL, method TEXT NOT NULL CHECK(method IN ('CASH','DEBIT','CREDIT','TRANSFER','OTHER')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 0 AND 9999999999),
 tendered_cents INTEGER CHECK(tendered_cents BETWEEN amount_cents AND 9999999999),
 change_cents INTEGER NOT NULL CHECK(change_cents >= 0),
 direction TEXT NOT NULL DEFAULT 'PAYMENT' CHECK(direction IN ('PAYMENT','REFUND')),
 register_shift_id TEXT REFERENCES register_shifts(id) ON DELETE RESTRICT,
 register_movement_id TEXT REFERENCES register_movements(id) ON DELETE RESTRICT,
 CHECK(direction='REFUND' OR amount_cents>0),
 CHECK(method = 'CASH' OR (tendered_cents IS NULL AND change_cents = 0)),
 CHECK(change_cents = COALESCE(tendered_cents,amount_cents) - amount_cents), UNIQUE(sale_id,position)
) STRICT;
```

## sale-promotion-allocations

Nombre SQL: `sale_promotion_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sale_promotion_id | TEXT | Sí | — | 1 |
| sale_item_id | TEXT | Sí | — | 2 |
| quantity_base | INTEGER | Sí | — | — |
| discount_cents | INTEGER | Sí | — | — |

**Relaciones**

- `sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_promotion_id` → `sale_promotions.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_sale_promotion_allocations_1`: único; columnas: sale_promotion_id, sale_item_id; completo.

**Definición efectiva**

```sql
CREATE TABLE sale_promotion_allocations (
  sale_promotion_id TEXT NOT NULL REFERENCES sale_promotions(id) ON DELETE RESTRICT,
  sale_item_id TEXT NOT NULL REFERENCES sale_items(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
  discount_cents INTEGER NOT NULL CHECK(discount_cents>0),
  PRIMARY KEY(sale_promotion_id,sale_item_id)
) STRICT;
```

## sale-promotions

Nombre SQL: `sale_promotions`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| promotion_id | TEXT | Sí | — | — |
| promotion_name | TEXT | Sí | — | — |
| promotion_revision | INTEGER | Sí | — | — |
| discount_cents | INTEGER | Sí | — | — |
| snapshot_json | TEXT | Sí | — | — |

**Relaciones**

- `promotion_id` → `promotions.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_sale_promotions_2`: único; columnas: sale_id, promotion_id, promotion_revision; completo.
- `sqlite_autoindex_sale_promotions_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE sale_promotions (
  id TEXT PRIMARY KEY NOT NULL,
  sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
  promotion_id TEXT NOT NULL REFERENCES promotions(id) ON DELETE RESTRICT,
  promotion_name TEXT NOT NULL,
  promotion_revision INTEGER NOT NULL,
  discount_cents INTEGER NOT NULL CHECK(discount_cents>0),
  snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
  UNIQUE(sale_id,promotion_id,promotion_revision)
) STRICT;
```

## sale-receipts

Nombre SQL: `sale_receipts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| sale_number | INTEGER | Sí | — | — |
| format | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| snapshot_json | TEXT | Sí | — | — |
| reprint_reason | TEXT | No | — | — |
| requested_by | TEXT | No | — | — |
| requested_by_name | TEXT | No | — | — |
| created_at_utc | TEXT | Sí | — | — |
| printed_at_utc | TEXT | No | — | — |

**Relaciones**

- `requested_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sale_receipts_status`: no único; columnas: status, created_at_utc; completo. SQL: `CREATE INDEX sale_receipts_status ON sale_receipts(status,created_at_utc)`
- `sale_receipts_sale`: no único; columnas: sale_id, created_at_utc; completo. SQL: `CREATE INDEX sale_receipts_sale ON sale_receipts(sale_id,created_at_utc)`
- `sqlite_autoindex_sale_receipts_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE sale_receipts (
  id TEXT PRIMARY KEY NOT NULL,
  sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
  sale_number INTEGER NOT NULL,
  format TEXT NOT NULL CHECK(format IN ('THERMAL_58','THERMAL_80','A4')),
  status TEXT NOT NULL CHECK(status IN ('PENDING','PRINTED')),
  snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
  reprint_reason TEXT,
  requested_by TEXT REFERENCES users(id),
  requested_by_name TEXT,
  created_at_utc TEXT NOT NULL,
  printed_at_utc TEXT,
  CHECK((status='PENDING' AND printed_at_utc IS NULL) OR (status='PRINTED' AND printed_at_utc IS NOT NULL))
) STRICT;
```

## sales

Nombre SQL: `sales`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| checkout_key | TEXT | No | — | — |
| payload_hash | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| local_month | TEXT | Sí | — | — |
| subtotal_cents | INTEGER | No | — | — |
| discount_cents | INTEGER | No | — | — |
| total_cents | INTEGER | Sí | — | — |
| discount_json | TEXT | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |
| terminal_id | TEXT | No | — | — |
| register_shift_id | TEXT | No | — | — |
| promotions_json | TEXT | Sí | '[]' | — |
| customer_id | TEXT | No | — | — |
| customer_name | TEXT | No | — | — |
| on_account_cents | INTEGER | Sí | 0 | — |
| location_id | TEXT | No | — | — |
| debt_party_id | TEXT | No | — | — |
| debt_original_cents | INTEGER | No | — | — |
| debt_balance_cents | INTEGER | No | — | — |
| debt_status | TEXT | No | — | — |
| debt_created_at_utc | TEXT | No | — | — |
| debt_updated_at_utc | TEXT | No | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |
| document_type | TEXT | Sí | 'SALE' | — |
| original_sale_id | TEXT | No | — | — |
| operation_key | TEXT | No | — | — |
| input_json | TEXT | No | — | — |
| reason | TEXT | No | — | — |
| cost_cents | INTEGER | No | — | — |
| business_unit_id | TEXT | No | — | — |
| business_unit_name | TEXT | Sí | 'Unidad principal' | — |

**Relaciones**

- `business_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `original_sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `debt_party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `customer_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `register_shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sales_fiscal_sources`: no único; columnas: business_unit_id, created_at_utc, id; parcial. SQL: `CREATE INDEX sales_fiscal_sources ON sales(business_unit_id, created_at_utc DESC, id DESC)
WHERE status IN ('CONFIRMED','COMPLETED') AND total_cents>0`
- `sales_unit_date`: no único; columnas: business_unit_id, business_date, number; completo. SQL: `CREATE INDEX sales_unit_date ON sales(business_unit_id,business_date,number DESC)`
- `sales_status_number`: no único; columnas: status, number; completo. SQL: `CREATE INDEX sales_status_number ON sales(status,number DESC)`
- `sales_status_business_date`: no único; columnas: status, business_date; completo. SQL: `CREATE INDEX sales_status_business_date ON sales(status,business_date)`
- `sales_shift`: no único; columnas: register_shift_id, status; completo. SQL: `CREATE INDEX sales_shift ON sales(register_shift_id,status)`
- `sales_original`: no único; columnas: original_sale_id, number; parcial. SQL: `CREATE INDEX sales_original ON sales(original_sale_id,number) WHERE document_type='RETURN'`
- `sales_month`: no único; columnas: local_month, status; completo. SQL: `CREATE INDEX sales_month ON sales(local_month,status)`
- `sales_location_date`: no único; columnas: location_id, business_date, status; completo. SQL: `CREATE INDEX sales_location_date ON sales(location_id,business_date,status)`
- `sales_debt_party`: no único; columnas: debt_party_id, debt_status, debt_created_at_utc, id; completo. SQL: `CREATE INDEX sales_debt_party ON sales(debt_party_id,debt_status,debt_created_at_utc,id)`
- `sales_debt_due`: no único; columnas: debt_status, due_on, id; completo. SQL: `CREATE INDEX sales_debt_due ON sales(debt_status,due_on,id)`
- `sales_date_number`: no único; columnas: business_date, number; completo. SQL: `CREATE INDEX sales_date_number ON sales(business_date,number DESC)`
- `sales_customer_date`: no único; columnas: customer_id, created_at_utc; parcial. SQL: `CREATE INDEX sales_customer_date ON sales(customer_id,created_at_utc DESC) WHERE customer_id IS NOT NULL`
- `sqlite_autoindex_sales_5`: único; columnas: document_type, id; completo.
- `sqlite_autoindex_sales_4`: único; columnas: document_type, number; completo.
- `sqlite_autoindex_sales_3`: único; columnas: operation_key; completo.
- `sqlite_autoindex_sales_2`: único; columnas: checkout_key; completo.
- `sqlite_autoindex_sales_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "sales" (
 id TEXT PRIMARY KEY NOT NULL, number INTEGER NOT NULL CHECK(number > 0),
 checkout_key TEXT UNIQUE, payload_hash TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('COMPLETED','VOIDED','CONFIRMED')),
 created_at_utc TEXT NOT NULL, business_date TEXT NOT NULL, local_month TEXT NOT NULL,
 subtotal_cents INTEGER CHECK(subtotal_cents BETWEEN 0 AND 9999999999),
 discount_cents INTEGER CHECK(discount_cents BETWEEN 0 AND subtotal_cents),
 total_cents INTEGER NOT NULL CHECK(total_cents BETWEEN 0 AND 9999999999 AND (total_cents = subtotal_cents - discount_cents)),
 discount_json TEXT CHECK(json_valid(discount_json))
, actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT, terminal_id TEXT REFERENCES terminals(id), register_shift_id TEXT REFERENCES register_shifts(id), promotions_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(promotions_json)), customer_id TEXT REFERENCES parties(id) ON DELETE RESTRICT, customer_name TEXT, on_account_cents INTEGER NOT NULL DEFAULT 0 CHECK(on_account_cents BETWEEN 0 AND total_cents), location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT, debt_party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT, debt_original_cents INTEGER CHECK(debt_original_cents BETWEEN 1 AND 9999999999), debt_balance_cents INTEGER CHECK(debt_balance_cents BETWEEN 0 AND debt_original_cents), debt_status TEXT CHECK(debt_status IN ('OPEN','PAID','VOIDED')), debt_created_at_utc TEXT, debt_updated_at_utc TEXT, due_on TEXT, due_revision INTEGER NOT NULL DEFAULT 1,
document_type TEXT NOT NULL DEFAULT 'SALE' CHECK(document_type IN ('SALE','RETURN')),
 original_sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
 operation_key TEXT UNIQUE, input_json TEXT CHECK(input_json IS NULL OR json_valid(input_json)), reason TEXT,
 cost_cents INTEGER CHECK(cost_cents BETWEEN 0 AND 9999999999), business_unit_id TEXT REFERENCES business_units(id) ON DELETE RESTRICT, business_unit_name TEXT NOT NULL DEFAULT 'Unidad principal',
 UNIQUE(document_type,number), UNIQUE(document_type,id),
 CHECK((document_type='SALE' AND status IN ('COMPLETED','VOIDED') AND original_sale_id IS NULL AND checkout_key IS NOT NULL AND subtotal_cents IS NOT NULL AND discount_cents IS NOT NULL AND discount_json IS NOT NULL)
 OR (document_type='RETURN' AND status='CONFIRMED' AND original_sale_id IS NOT NULL AND operation_key IS NOT NULL AND input_json IS NOT NULL AND reason IS NOT NULL AND actor_user_id IS NOT NULL AND actor_name IS NOT NULL AND debt_status IS NULL))
) STRICT;
```

## saved-views

Nombre SQL: `saved_views`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| user_id | TEXT | Sí | — | — |
| module | TEXT | Sí | — | — |
| name | TEXT | Sí | — | — |
| filters_json | TEXT | Sí | — | — |
| dates | TEXT | Sí | — | — |
| filter_schema_version | INTEGER | Sí | 1 | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `user_id` → `users.id`; al actualizar: NO ACTION; al borrar: CASCADE.

**Índices**

- `saved_views_user`: no único; columnas: user_id, module, name, id; completo. SQL: `CREATE INDEX saved_views_user ON saved_views(user_id,module,name,id)`
- `sqlite_autoindex_saved_views_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE saved_views (
 id TEXT PRIMARY KEY NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 module TEXT NOT NULL,name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 60),
 filters_json TEXT NOT NULL CHECK(json_valid(filters_json)),dates TEXT NOT NULL CHECK(dates IN ('FIXED','WEEK','MONTH')),
 filter_schema_version INTEGER NOT NULL DEFAULT 1,revision INTEGER NOT NULL CHECK(revision>0),
 created_at_utc TEXT NOT NULL,updated_at_utc TEXT NOT NULL
) STRICT;
```

## schema-migrations

Nombre SQL: `schema_migrations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| version | INTEGER | No | — | 1 |
| applied_at | TEXT | Sí | — | — |
| checksum | TEXT | No | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

Sin índices adicionales.

**Definición efectiva**

```sql
CREATE TABLE schema_migrations (
    version INTEGER PRIMARY KEY,
    applied_at TEXT NOT NULL,
    checksum TEXT
  ) STRICT;
```

## stock-movements

Nombre SQL: `stock_movements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sequence | INTEGER | No | — | 1 |
| id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| delta_base | INTEGER | Sí | — | — |
| balance_after_base | INTEGER | Sí | — | — |
| kind | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| result_json | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| sale_item_id | TEXT | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |
| purchase_item_id | TEXT | No | — | — |
| return_id | TEXT | No | — | — |
| return_item_id | TEXT | No | — | — |
| location_id | TEXT | No | — | — |
| transfer_id | TEXT | No | — | — |
| transfer_item_id | TEXT | No | — | — |

**Relaciones**

- `transfer_item_id` → `stock_transfer_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_id` → `stock_transfers.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `stock_sale_sequence`: no único; columnas: sale_id, sequence; completo. SQL: `CREATE INDEX stock_sale_sequence ON stock_movements(sale_id,sequence)`
- `stock_sale_item_kind`: único; columnas: sale_item_id, kind; parcial. SQL: `CREATE UNIQUE INDEX stock_sale_item_kind ON stock_movements(sale_item_id,kind) WHERE sale_item_id IS NOT NULL`
- `stock_return_sequence`: no único; columnas: return_id, sequence; completo. SQL: `CREATE INDEX stock_return_sequence ON stock_movements(return_id,sequence)`
- `stock_return_item_kind`: único; columnas: return_item_id, kind; parcial. SQL: `CREATE UNIQUE INDEX stock_return_item_kind ON stock_movements(return_item_id,kind)
  WHERE return_item_id IS NOT NULL`
- `stock_purchase_sequence`: no único; columnas: purchase_id, sequence; completo. SQL: `CREATE INDEX stock_purchase_sequence ON stock_movements(purchase_id,sequence)`
- `stock_purchase_item_kind`: único; columnas: purchase_item_id, kind; parcial. SQL: `CREATE UNIQUE INDEX stock_purchase_item_kind ON stock_movements(purchase_item_id,kind)
  WHERE purchase_item_id IS NOT NULL`
- `stock_movements_product_sequence`: no único; columnas: product_id, sequence; completo. SQL: `CREATE INDEX stock_movements_product_sequence ON stock_movements(product_id, sequence DESC)`
- `stock_movements_product_date`: no único; columnas: product_id, business_date, sequence; completo. SQL: `CREATE INDEX stock_movements_product_date ON stock_movements(product_id, business_date, sequence DESC)`
- `stock_movements_clock`: no único; columnas: created_at_utc; completo. SQL: `CREATE INDEX stock_movements_clock ON stock_movements(created_at_utc)`
- `sqlite_autoindex_stock_movements_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_stock_movements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "stock_movements" (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  delta_base INTEGER NOT NULL CHECK(delta_base BETWEEN -2000000000 AND 2000000000),
  balance_after_base INTEGER NOT NULL CHECK(balance_after_base BETWEEN -1000000000 AND 1000000000),
  kind TEXT NOT NULL CHECK(kind IN ('OPENING','RECEIPT','WASTE','ADJUSTMENT','SALE','VOID')),
  reason TEXT NOT NULL,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  result_json TEXT NOT NULL CHECK(json_valid(result_json)),
  created_at_utc TEXT NOT NULL,
  business_date TEXT NOT NULL, sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, sale_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT, actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT, purchase_id TEXT REFERENCES purchases(id) ON DELETE RESTRICT, purchase_item_id TEXT REFERENCES purchase_items(id) ON DELETE RESTRICT, return_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, return_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT, location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT, transfer_id TEXT REFERENCES stock_transfers(id) ON DELETE RESTRICT, transfer_item_id TEXT REFERENCES stock_transfer_items(id) ON DELETE RESTRICT,
  CHECK(delta_base != 0 OR kind IN ('OPENING','ADJUSTMENT')),
  CHECK(kind != 'RECEIPT' OR delta_base > 0),
  CHECK(kind != 'WASTE' OR delta_base < 0)
) STRICT;
```

## stock-reservations

Nombre SQL: `stock_reservations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| line_id | TEXT | Sí | — | — |
| location_id | TEXT | Sí | — | — |
| lot_id | TEXT | No | — | — |
| quantity_base | INTEGER | Sí | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `line_id` → `commercial_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `stock_reservations_location_lot`: no único; columnas: location_id, lot_id; parcial. SQL: `CREATE INDEX stock_reservations_location_lot ON stock_reservations(location_id,lot_id) WHERE lot_id IS NOT NULL`
- `stock_reservations_line_location_lot`: único; columnas: line_id, location_id, lot_id; parcial. SQL: `CREATE UNIQUE INDEX stock_reservations_line_location_lot ON stock_reservations(line_id,location_id,lot_id) WHERE lot_id IS NOT NULL`
- `stock_reservations_line_location_unassigned`: único; columnas: line_id, location_id; parcial. SQL: `CREATE UNIQUE INDEX stock_reservations_line_location_unassigned ON stock_reservations(line_id,location_id) WHERE lot_id IS NULL`
- `stock_reservations_location_line`: no único; columnas: location_id, line_id; completo. SQL: `CREATE INDEX stock_reservations_location_line ON stock_reservations(location_id,line_id)`
- `sqlite_autoindex_stock_reservations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_reservations (
 id TEXT PRIMARY KEY, line_id TEXT NOT NULL REFERENCES commercial_lines(id),
 location_id TEXT NOT NULL REFERENCES locations(id), lot_id TEXT REFERENCES inventory_lots(id), quantity_base INTEGER NOT NULL CHECK(quantity_base>0)
) STRICT;
```

## stock-transfer-events

Nombre SQL: `stock_transfer_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sequence | INTEGER | No | — | 1 |
| id | TEXT | Sí | — | — |
| transfer_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| result_json | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_id` → `stock_transfers.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `stock_transfer_events_transfer`: no único; columnas: transfer_id, sequence; completo. SQL: `CREATE INDEX stock_transfer_events_transfer ON stock_transfer_events(transfer_id,sequence)`
- `sqlite_autoindex_stock_transfer_events_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_stock_transfer_events_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_events (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  transfer_id TEXT NOT NULL REFERENCES stock_transfers(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK(kind IN ('DISPATCHED','RECEIVED','CANCELLED')),
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  result_json TEXT NOT NULL CHECK(json_valid(result_json)),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL
) STRICT;
```

## stock-transfer-item-lots

Nombre SQL: `stock_transfer_item_lots`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| transfer_item_id | TEXT | Sí | — | 1 |
| lot_id | TEXT | Sí | — | 2 |
| dispatched_base | INTEGER | Sí | — | — |
| received_base | INTEGER | No | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_item_id` → `stock_transfer_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `stock_transfer_item_lots_lot`: no único; columnas: lot_id, transfer_item_id; completo. SQL: `CREATE INDEX stock_transfer_item_lots_lot ON stock_transfer_item_lots(lot_id,transfer_item_id)`
- `sqlite_autoindex_stock_transfer_item_lots_1`: único; columnas: transfer_item_id, lot_id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_item_lots (
  transfer_item_id TEXT NOT NULL REFERENCES stock_transfer_items(id) ON DELETE RESTRICT,
  lot_id TEXT NOT NULL REFERENCES inventory_lots(id) ON DELETE RESTRICT,
  dispatched_base INTEGER NOT NULL CHECK(dispatched_base>0),
  received_base INTEGER CHECK(received_base IS NULL OR received_base>=0),
  PRIMARY KEY(transfer_item_id,lot_id)
) STRICT;
```

## stock-transfer-items

Nombre SQL: `stock_transfer_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| transfer_id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| sku | TEXT | Sí | — | — |
| product_name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| dispatched_base | INTEGER | Sí | — | — |
| received_base | INTEGER | No | — | — |
| difference_base | INTEGER | No | — | — |
| cost_method | TEXT | No | — | — |
| cost_rate_micros_per_base | INTEGER | No | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_id` → `stock_transfers.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_stock_transfer_items_2`: único; columnas: transfer_id, product_id; completo.
- `sqlite_autoindex_stock_transfer_items_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_items (
  id TEXT PRIMARY KEY NOT NULL,
  transfer_id TEXT NOT NULL REFERENCES stock_transfers(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  sku TEXT NOT NULL,
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
  dispatched_base INTEGER NOT NULL CHECK(dispatched_base>0),
  received_base INTEGER CHECK(received_base IS NULL OR received_base>=0),
  difference_base INTEGER CHECK(difference_base IS NULL OR difference_base>=0),
  cost_method TEXT,
  cost_rate_micros_per_base INTEGER,
  UNIQUE(transfer_id,product_id)
) STRICT;
```

## stock-transfer-request-lines

Nombre SQL: `stock_transfer_request_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| request_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | 2 |
| product_name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| requested_base | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `request_id` → `stock_transfer_requests.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_stock_transfer_request_lines_1`: único; columnas: request_id, product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_request_lines (
  request_id TEXT NOT NULL REFERENCES stock_transfer_requests(id),
  product_id TEXT NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
  requested_base INTEGER NOT NULL CHECK(requested_base>0),
  PRIMARY KEY(request_id,product_id)
) STRICT;
```

## stock-transfer-requests

Nombre SQL: `stock_transfer_requests`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| from_location_id | TEXT | Sí | — | — |
| to_location_id | TEXT | Sí | — | — |
| note | TEXT | Sí | — | — |
| created_by | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| closed_at_utc | TEXT | No | — | — |
| closed_by | TEXT | No | — | — |
| close_reason | TEXT | No | — | — |

**Relaciones**

- `closed_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `created_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `to_location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `from_location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `stock_transfer_requests_route`: no único; columnas: to_location_id, from_location_id, number; completo. SQL: `CREATE INDEX stock_transfer_requests_route ON stock_transfer_requests(to_location_id,from_location_id,number)`
- `sqlite_autoindex_stock_transfer_requests_3`: único; columnas: operation_key; completo.
- `sqlite_autoindex_stock_transfer_requests_2`: único; columnas: number; completo.
- `sqlite_autoindex_stock_transfer_requests_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_requests (
  id TEXT PRIMARY KEY,
  number INTEGER NOT NULL UNIQUE,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  from_location_id TEXT NOT NULL REFERENCES locations(id),
  to_location_id TEXT NOT NULL REFERENCES locations(id),
  note TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at_utc TEXT NOT NULL,
  closed_at_utc TEXT,
  closed_by TEXT REFERENCES users(id),
  close_reason TEXT,
  CHECK(from_location_id<>to_location_id)
) STRICT;
```

## stock-transfers

Nombre SQL: `stock_transfers`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| from_location_id | TEXT | Sí | — | — |
| to_location_id | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| note | TEXT | Sí | — | — |
| dispatched_by | TEXT | Sí | — | — |
| dispatched_by_name | TEXT | Sí | — | — |
| dispatched_at_utc | TEXT | Sí | — | — |
| received_by | TEXT | No | — | — |
| received_by_name | TEXT | No | — | — |
| received_at_utc | TEXT | No | — | — |
| cancelled_by | TEXT | No | — | — |
| cancelled_by_name | TEXT | No | — | — |
| cancelled_at_utc | TEXT | No | — | — |
| cancel_reason | TEXT | No | — | — |
| revision | INTEGER | Sí | — | — |
| request_id | TEXT | No | — | — |

**Relaciones**

- `request_id` → `stock_transfer_requests.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `cancelled_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `received_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `dispatched_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `to_location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `from_location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `stock_transfers_request`: no único; columnas: request_id, status; completo. SQL: `CREATE INDEX stock_transfers_request ON stock_transfers(request_id,status)`
- `stock_transfers_to_status`: no único; columnas: to_location_id, status; completo. SQL: `CREATE INDEX stock_transfers_to_status ON stock_transfers(to_location_id,status)`
- `stock_transfers_from_status`: no único; columnas: from_location_id, status; completo. SQL: `CREATE INDEX stock_transfers_from_status ON stock_transfers(from_location_id,status)`
- `stock_transfers_status_time`: no único; columnas: status, dispatched_at_utc, id; completo. SQL: `CREATE INDEX stock_transfers_status_time ON stock_transfers(status,dispatched_at_utc DESC,id)`
- `sqlite_autoindex_stock_transfers_2`: único; columnas: number; completo.
- `sqlite_autoindex_stock_transfers_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfers (
  id TEXT PRIMARY KEY NOT NULL,
  number INTEGER NOT NULL UNIQUE CHECK(number>0),
  from_location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  to_location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK(status IN ('IN_TRANSIT','RECEIVED','CANCELLED')),
  note TEXT NOT NULL,
  dispatched_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  dispatched_by_name TEXT NOT NULL,
  dispatched_at_utc TEXT NOT NULL,
  received_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
  received_by_name TEXT,
  received_at_utc TEXT,
  cancelled_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
  cancelled_by_name TEXT,
  cancelled_at_utc TEXT,
  cancel_reason TEXT,
  revision INTEGER NOT NULL CHECK(revision>0), request_id TEXT REFERENCES stock_transfer_requests(id),
  CHECK(from_location_id<>to_location_id)
) STRICT;
```

## supplier-invoice-inventory-valuations

Nombre SQL: `supplier_invoice_inventory_valuations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| invoice_line_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| difference_cents | INTEGER | Sí | — | — |
| inventory_part_cents | INTEGER | Sí | — | — |
| period_part_cents | INTEGER | Sí | — | — |
| stock_quantity_base | INTEGER | Sí | — | — |
| stock_revision | INTEGER | Sí | — | — |
| confirmed_inventory_value_cents | INTEGER | Sí | — | — |
| resulting_rate_micros | INTEGER | No | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_line_id` → `supplier_invoice_lines.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_supplier_invoice_inventory_valuations_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_invoice_inventory_valuations_1`: único; columnas: invoice_line_id; completo.

**Definición efectiva**

```sql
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
```

## supplier-invoice-lines

Nombre SQL: `supplier_invoice_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| invoice_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| product_id | TEXT | No | — | — |
| quantity_base | INTEGER | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_supplier_invoice_lines_2`: único; columnas: invoice_id, position; completo.
- `sqlite_autoindex_supplier_invoice_lines_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_invoice_lines (
 id TEXT PRIMARY KEY NOT NULL,
 invoice_id TEXT NOT NULL REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 position INTEGER NOT NULL CHECK(position>=0),
 product_id TEXT REFERENCES products(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>=0),
 UNIQUE(invoice_id,position)
) STRICT;
```

## supplier-invoice-period-adjustments

Nombre SQL: `supplier_invoice_period_adjustments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| invoice_line_id | TEXT | Sí | — | 1 |
| business_date | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_line_id` → `supplier_invoice_inventory_valuations.invoice_line_id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_invoice_period_date`: no único; columnas: business_date, invoice_line_id; completo. SQL: `CREATE INDEX supplier_invoice_period_date ON supplier_invoice_period_adjustments(business_date,invoice_line_id)`
- `sqlite_autoindex_supplier_invoice_period_adjustments_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_invoice_period_adjustments_1`: único; columnas: invoice_line_id; completo.

**Definición efectiva**

```sql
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
```

## supplier-invoices

Nombre SQL: `supplier_invoices`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| supplier_id | TEXT | Sí | — | — |
| external_type | TEXT | No | — | — |
| external_number | TEXT | No | — | — |
| business_date | TEXT | Sí | — | — |
| total_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |
| status | TEXT | Sí | — | — |
| legacy_purchase_id | TEXT | No | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `legacy_purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_invoices_supplier_number`: no único; columnas: supplier_id, number; completo. SQL: `CREATE INDEX supplier_invoices_supplier_number ON supplier_invoices(supplier_id,number DESC)`
- `supplier_invoices_supplier_date`: no único; columnas: supplier_id, business_date, id; completo. SQL: `CREATE INDEX supplier_invoices_supplier_date ON supplier_invoices(supplier_id,business_date DESC,id)`
- `supplier_invoices_external`: único; columnas: supplier_id, external_type, external_number; parcial. SQL: `CREATE UNIQUE INDEX supplier_invoices_external ON supplier_invoices(supplier_id,external_type,external_number)
 WHERE external_type IS NOT NULL AND external_number IS NOT NULL`
- `sqlite_autoindex_supplier_invoices_4`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_invoices_3`: único; columnas: legacy_purchase_id; completo.
- `sqlite_autoindex_supplier_invoices_2`: único; columnas: number; completo.
- `sqlite_autoindex_supplier_invoices_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## supplier-quotations

Nombre SQL: `supplier_quotations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| order_id | TEXT | Sí | — | 1 |
| supplier_id | TEXT | Sí | — | — |
| reference | TEXT | Sí | — | — |

**Relaciones**

- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `order_id` → `replenishment_orders.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_supplier_quotations_2`: único; columnas: supplier_id, reference; completo.
- `sqlite_autoindex_supplier_quotations_1`: único; columnas: order_id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_quotations (
      order_id TEXT PRIMARY KEY REFERENCES replenishment_orders(id),
      supplier_id TEXT NOT NULL REFERENCES parties(id),
      reference TEXT NOT NULL COLLATE NOCASE,
      UNIQUE(supplier_id, reference)
    ) STRICT;
```

## supplier-return-credit-applications

Nombre SQL: `supplier_return_credit_applications`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| credit_id | TEXT | Sí | — | — |
| invoice_id | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| reversed_at_utc | TEXT | No | — | — |
| reversal_reason | TEXT | No | — | — |
| reversal_actor_user_id | TEXT | No | — | — |

**Relaciones**

- `reversal_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `credit_id` → `supplier_return_credit_balances.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_return_credit_application_history`: no único; columnas: credit_id, created_at_utc, id; completo. SQL: `CREATE INDEX supplier_return_credit_application_history ON supplier_return_credit_applications(credit_id,created_at_utc DESC,id DESC)`
- `supplier_return_credit_application_invoice`: no único; columnas: invoice_id, credit_id; completo. SQL: `CREATE INDEX supplier_return_credit_application_invoice ON supplier_return_credit_applications(invoice_id,credit_id)`
- `sqlite_autoindex_supplier_return_credit_applications_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_return_credit_applications_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## supplier-return-credit-balances

Nombre SQL: `supplier_return_credit_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| supplier_id | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |

**Relaciones**

- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `id` → `supplier_return_settlements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_return_credit_supplier`: no único; columnas: supplier_id, balance_cents, id; completo. SQL: `CREATE INDEX supplier_return_credit_supplier ON supplier_return_credit_balances(supplier_id,balance_cents,id)`
- `sqlite_autoindex_supplier_return_credit_balances_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_return_credit_balances (
 id TEXT PRIMARY KEY NOT NULL REFERENCES supplier_return_settlements(id) ON DELETE RESTRICT,
 supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 balance_cents INTEGER NOT NULL CHECK(balance_cents>=0 AND balance_cents<=amount_cents)
) STRICT;
```

## supplier-return-lines

Nombre SQL: `supplier_return_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| return_id | TEXT | Sí | — | — |
| purchase_item_id | TEXT | Sí | — | — |
| lot_id | TEXT | No | — | — |
| quantity_base | INTEGER | Sí | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_id` → `supplier_returns.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_return_lines_purchase`: no único; columnas: purchase_item_id, return_id; completo. SQL: `CREATE INDEX supplier_return_lines_purchase ON supplier_return_lines(purchase_item_id,return_id)`
- `sqlite_autoindex_supplier_return_lines_2`: único; columnas: return_id, purchase_item_id, lot_id; completo.
- `sqlite_autoindex_supplier_return_lines_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_return_lines (
 id TEXT PRIMARY KEY NOT NULL,
 return_id TEXT NOT NULL REFERENCES supplier_returns(id) ON DELETE RESTRICT,
 purchase_item_id TEXT NOT NULL REFERENCES purchase_items(id) ON DELETE RESTRICT,
 lot_id TEXT REFERENCES inventory_lots(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 UNIQUE(return_id,purchase_item_id,lot_id)
) STRICT;
```

## supplier-return-settlements

Nombre SQL: `supplier_return_settlements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| return_line_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| amount_cents | INTEGER | Sí | 0 | — |
| invoice_id | TEXT | No | — | — |
| replacement_item_id | TEXT | No | — | — |
| reason | TEXT | No | — | — |
| operation_key | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `replacement_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_line_id` → `supplier_return_lines.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_return_replacement_item`: único; columnas: replacement_item_id; parcial. SQL: `CREATE UNIQUE INDEX supplier_return_replacement_item ON supplier_return_settlements(replacement_item_id) WHERE replacement_item_id IS NOT NULL`
- `supplier_return_settlements_line`: no único; columnas: return_line_id; completo. SQL: `CREATE INDEX supplier_return_settlements_line ON supplier_return_settlements(return_line_id)`
- `sqlite_autoindex_supplier_return_settlements_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_return_settlements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## supplier-returns

Nombre SQL: `supplier_returns`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| supplier_id | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| cancellation_reason | TEXT | No | — | — |
| location_id | TEXT | No | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_returns_supplier_date`: no único; columnas: supplier_id, created_at_utc, id; completo. SQL: `CREATE INDEX supplier_returns_supplier_date ON supplier_returns(supplier_id,created_at_utc DESC,id DESC)`
- `supplier_returns_supplier_status`: no único; columnas: supplier_id, status, created_at_utc, id; completo. SQL: `CREATE INDEX supplier_returns_supplier_status ON supplier_returns(supplier_id,status,created_at_utc DESC,id)`
- `sqlite_autoindex_supplier_returns_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_returns_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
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
```

## terminal-locations

Nombre SQL: `terminal_locations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| terminal_id | TEXT | Sí | — | 1 |
| location_id | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: CASCADE.

**Índices**

- `sqlite_autoindex_terminal_locations_1`: único; columnas: terminal_id; completo.

**Definición efectiva**

```sql
CREATE TABLE terminal_locations (
  terminal_id TEXT PRIMARY KEY NOT NULL REFERENCES terminals(id) ON DELETE CASCADE,
  location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  updated_at_utc TEXT NOT NULL
) STRICT;
```

## terminals

Nombre SQL: `terminals`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_terminals_2`: único; columnas: name; completo.
- `sqlite_autoindex_terminals_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE terminals (
 id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL UNIQUE, active INTEGER NOT NULL CHECK(active IN (0,1)),
 revision INTEGER NOT NULL CHECK(revision>0), created_at_utc TEXT NOT NULL, updated_at_utc TEXT NOT NULL
) STRICT;
```

## user-operating-locations

Nombre SQL: `user_operating_locations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| user_id | TEXT | Sí | — | 1 |
| location_id | TEXT | Sí | — | 2 |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_user_operating_locations_1`: único; columnas: user_id, location_id; completo.

**Definición efectiva**

```sql
CREATE TABLE user_operating_locations (
  user_id TEXT NOT NULL REFERENCES users(id),
  location_id TEXT NOT NULL REFERENCES locations(id),
  PRIMARY KEY(user_id,location_id)
) STRICT;
```

## users

Nombre SQL: `users`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| username | TEXT | Sí | — | — |
| name | TEXT | Sí | — | — |
| role | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| password_hash | TEXT | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| system_admin | INTEGER | Sí | 0 | — |
| start_module | TEXT | No | — | — |
| business_unit_id | TEXT | No | — | — |

**Relaciones**

- `business_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_users_2`: único; columnas: username; completo.
- `sqlite_autoindex_users_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "users" (
 id TEXT PRIMARY KEY NOT NULL,
 username TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('SELLER','SUPERVISOR','OWNER','CONSULTANT')),
 active INTEGER NOT NULL CHECK(active IN (0,1)),
 password_hash TEXT NOT NULL,
 revision INTEGER NOT NULL CHECK(revision>0),
 created_at_utc TEXT NOT NULL,
 updated_at_utc TEXT NOT NULL,
 system_admin INTEGER NOT NULL DEFAULT 0 CHECK(system_admin IN (0,1)),
 start_module TEXT,
 business_unit_id TEXT REFERENCES business_units(id) ON DELETE RESTRICT,
 CHECK(system_admin=0 OR role='OWNER')
) STRICT;
```

## weekly-snapshots

Nombre SQL: `weekly_snapshots`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| week_start | TEXT | Sí | — | — |
| version | INTEGER | Sí | — | — |
| operation_key | TEXT | No | — | — |
| generated_at_utc | TEXT | Sí | — | — |
| body_json | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_weekly_snapshots_3`: único; columnas: week_start, version; completo.
- `sqlite_autoindex_weekly_snapshots_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_weekly_snapshots_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE weekly_snapshots (
 id TEXT PRIMARY KEY, week_start TEXT NOT NULL, version INTEGER NOT NULL,
 operation_key TEXT UNIQUE, generated_at_utc TEXT NOT NULL, body_json TEXT NOT NULL CHECK(json_valid(body_json)),
 UNIQUE(week_start,version)
) STRICT;
```

## Secuencia de migraciones

| Versión | Primera sentencia (orientación) |
|---|---|
| 1 | CREATE TABLE app_settings (       key TEXT PRIMARY KEY NOT NULL,       value TEXT NOT NULL     ) STRICT |
| 2 | ALTER TABLE app_settings RENAME COLUMN value TO value_json |
| 3 | CREATE TABLE inventory_balances (   product_id TEXT PRIMARY KEY NOT NULL REFERENCES products(id) ON DELETE RESTRICT,   quantity_base INTEGER NOT NULL  |
| 4 | CREATE TABLE sales (  id TEXT PRIMARY KEY NOT NULL, number INTEGER NOT NULL UNIQUE CHECK(number > 0),  checkout_key TEXT NOT NULL UNIQUE, payload_hash |
| 5 | CREATE TABLE users (  id TEXT PRIMARY KEY NOT NULL, username TEXT NOT NULL UNIQUE, name TEXT NOT NULL,  role TEXT NOT NULL CHECK(role IN ('SELLER','SU |
| 6 | CREATE TABLE terminals (  id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL UNIQUE, active INTEGER NOT NULL CHECK(active IN (0,1)),  revision INTEGER N |
| 7 | ALTER TABLE users ADD COLUMN system_admin INTEGER NOT NULL DEFAULT 0 CHECK(system_admin IN (0,1)) |
| 8 | CREATE TABLE product_categories (   id TEXT PRIMARY KEY NOT NULL,   name TEXT NOT NULL COLLATE NOCASE UNIQUE,   search_name TEXT NOT NULL,   active IN |
| 9 | ALTER TABLE products ADD COLUMN internal_barcode TEXT |
| 10 | CREATE TABLE printer_profiles (   id TEXT PRIMARY KEY NOT NULL,   terminal_id TEXT REFERENCES terminals(id),   name TEXT NOT NULL,   format TEXT NOT N |
| 11 | UPDATE business_settings SET business_name='El Perla', revision=revision+1,     updated_at_utc=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE business_nam |
| 12 | UPDATE business_settings SET business_name='Perla Negra', revision=revision+1,     updated_at_utc=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE business_ |
| 13 | ALTER TABLE business_settings ADD COLUMN features_revision INTEGER NOT NULL DEFAULT 1 CHECK(features_revision>0) |
| 14 | CREATE TABLE suppliers (   id TEXT PRIMARY KEY NOT NULL,   name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 140),   search_name TEXT NOT NULL,   ph |
| 15 | CREATE TABLE product_cost_states (   product_id TEXT PRIMARY KEY NOT NULL REFERENCES products(id) ON DELETE RESTRICT,   method TEXT NOT NULL CHECK(met |
| 16 | CREATE TABLE sale_returns (   id TEXT PRIMARY KEY NOT NULL,   number INTEGER NOT NULL UNIQUE CHECK(number>0),   sale_id TEXT NOT NULL REFERENCES sales |
| 17 | CREATE TABLE lot_product_settings (   product_id TEXT PRIMARY KEY NOT NULL REFERENCES products(id) ON DELETE RESTRICT,   enabled INTEGER NOT NULL CHEC |
| 18 | CREATE TABLE price_change_previews (   id TEXT PRIMARY KEY NOT NULL,   input_json TEXT NOT NULL CHECK(json_valid(input_json)),   result_json TEXT NOT  |
| 19 | CREATE TABLE notification_reads (   user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,   notification_key TEXT NOT NULL,   signature TEXT N |
| 20 | CREATE TABLE supplier_payables (   purchase_id TEXT PRIMARY KEY NOT NULL REFERENCES purchases(id) ON DELETE RESTRICT,   supplier_id TEXT NOT NULL REFE |
| 21 | CREATE TABLE customers (   id TEXT PRIMARY KEY NOT NULL,   name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 140),   search_name TEXT NOT NULL,   ph |
| 22 | CREATE TABLE locations (   id TEXT PRIMARY KEY NOT NULL,   name TEXT NOT NULL COLLATE NOCASE UNIQUE,   code TEXT NOT NULL COLLATE NOCASE UNIQUE,   act |
| 23 | CREATE INDEX stock_transfers_from_status ON stock_transfers(from_location_id,status) |
| 24 | CREATE TABLE saved_views (  id TEXT PRIMARY KEY NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,  module TEXT NOT NULL,name TEXT |
| 25 | CREATE TABLE replenishment_calendars (   location_id TEXT PRIMARY KEY REFERENCES locations(id), revision INTEGER NOT NULL CHECK(revision>0),   weekday |
| 26 | CREATE TABLE commercial_price_reviews (  id TEXT PRIMARY KEY, operation_key TEXT NOT NULL, product_id TEXT NOT NULL REFERENCES products(id),  price_ce |
| 27 | CREATE TABLE control_count_sessions (  id TEXT PRIMARY KEY NOT NULL, location_id TEXT NOT NULL REFERENCES locations(id), category_id TEXT,  revision I |
| 28 | ALTER TABLE customer_receivables ADD COLUMN due_on TEXT |
| 29 | CREATE TABLE weekly_snapshots (  id TEXT PRIMARY KEY, week_start TEXT NOT NULL, version INTEGER NOT NULL,  operation_key TEXT UNIQUE, generated_at_utc |
| 30 | CREATE INDEX commercial_events_product_version ON commercial_price_events(product_id,id DESC) |
| 31 | ALTER TABLE users ADD COLUMN start_module TEXT |
| 32 | ALTER TABLE products ADD COLUMN cost_method TEXT CHECK(cost_method IN ('WEIGHTED_AVERAGE','REFERENCE')) |
| 33 | PRAGMA legacy_alter_table=ON |
| 34 | PRAGMA legacy_alter_table=ON |
| 35 | PRAGMA legacy_alter_table=ON |
| 36 | INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES  ('DELIVERY_NOTES_SALES',0,strftime('%Y-%m-%dT%H:%M:%fZ','now')),  ('DELIVERY |
| 37 | INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('PREPARED_ORDERS',0,strftime('%Y-%m-%dT%H:%M:%fZ','now')) |
| 38 | CREATE TABLE business_units (  id TEXT PRIMARY KEY NOT NULL,  name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 100),  secondary INTEGER NOT NULL UN |
| 39 | CREATE TABLE expenses (   id TEXT PRIMARY KEY NOT NULL,   operation_key TEXT NOT NULL UNIQUE,   payload_hash TEXT NOT NULL,   business_date TEXT NOT N |
| 40 | ALTER TABLE business_features ADD COLUMN mode TEXT NOT NULL DEFAULT 'OFF' CHECK(mode IN ('ACTIVE','CLOSING','OFF')) |
| 41 | PRAGMA legacy_alter_table=ON |
| 42 | ALTER TABLE lot_movements ADD COLUMN location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT |
| 43 | ALTER TABLE account_payments ADD COLUMN refund_operation_key TEXT |
| 44 | ALTER TABLE expenses ADD COLUMN due_on TEXT |
| 45 | ALTER TABLE purchases ADD COLUMN receipt_only INTEGER NOT NULL DEFAULT 0 CHECK(receipt_only IN (0,1)) |
| 47 | ALTER TABLE import_batches ADD COLUMN opening_total_rows INTEGER   CHECK(opening_total_rows IS NULL OR (opening_total_rows > 0 AND rows_applied <= ope |
| 48 | PRAGMA legacy_alter_table=ON |
| 49 | CREATE TABLE commercial_documents (  id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('QUOTE','ORDER')),  status TEXT NOT NULL CHECK(status IN ( |
| 50 | ALTER TABLE account_payments ADD COLUMN is_advance INTEGER NOT NULL DEFAULT 0 CHECK(is_advance IN (0,1)) |
| 51 | CREATE TABLE supplier_returns (  id TEXT PRIMARY KEY NOT NULL,  supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,  status TEXT NOT  |
| 52 | CREATE TABLE product_presentations (   id TEXT PRIMARY KEY NOT NULL,   product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,   name TEX |
| 53 | CREATE TABLE fund_accounts (   id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),   opening_d |
| 54 | CREATE TABLE commercial_plan (   id INTEGER PRIMARY KEY CHECK(id=1),   plan TEXT NOT NULL CHECK(plan IN ('LEGACY','NEGRA','NACAR','DORADA')),   revisi |
| 55 | ALTER TABLE locations ADD COLUMN kind TEXT NOT NULL DEFAULT 'STORE' CHECK(kind IN ('STORE','WAREHOUSE')) |
| 56 | CREATE TABLE replenishment_receipt_observations (   id TEXT PRIMARY KEY,   line_id TEXT NOT NULL REFERENCES replenishment_order_lines(id),   quantity_ |
| 57 | ALTER TABLE commercial_documents ADD COLUMN customer_reference TEXT |
| 58 | CREATE TABLE supplier_quotations (       order_id TEXT PRIMARY KEY REFERENCES replenishment_orders(id),       supplier_id TEXT NOT NULL REFERENCES par |
| 59 | CREATE TABLE fiscal_profiles(unit_id TEXT PRIMARY KEY REFERENCES business_units(id), config TEXT NOT NULL CHECK(json_valid(config))) STRICT |
| 60 | ALTER TABLE commercial_documents ADD COLUMN is_orc INTEGER NOT NULL DEFAULT 0 CHECK(is_orc IN(0,1)) |
| 61 | CREATE TABLE collection_numbers (   number INTEGER PRIMARY KEY,   payment_id TEXT NOT NULL UNIQUE REFERENCES account_payments(id) ON DELETE RESTRICT ) |
| 62 | ALTER TABLE commercial_documents ADD COLUMN selling_unit_id TEXT REFERENCES business_units(id) |
| 63 | ALTER TABLE products ADD COLUMN vat_rate_id INTEGER CHECK(vat_rate_id IN (3,4,5,6,8,9)) |
| 64 | CREATE INDEX sales_fiscal_sources ON sales(business_unit_id, created_at_utc DESC, id DESC) WHERE status IN ('CONFIRMED','COMPLETED') AND total_cents>0 |
