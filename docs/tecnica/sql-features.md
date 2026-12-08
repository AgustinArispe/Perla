# Consultas · features

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-features-service-ts-948"></a>

### planService · [worker/features/service.ts:28](../../src/worker/features/service.ts#L28)

```ts
this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type IN ('view','table') AND name='commercial_plan'")
      .get()
```


<a id="src-worker-features-service-ts-9717"></a>

### preview · [worker/features/service.ts:241](../../src/worker/features/service.ts#L241)

```ts
this.db.prepare(sql).get()
```


<a id="src-worker-features-service-ts-11555"></a>

### pendingSupplierReturns · [worker/features/service.ts:293](../../src/worker/features/service.ts#L293)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_returns'")
        .get()
```


<a id="src-worker-features-service-ts-11714"></a>

### pendingSupplierReturns · [worker/features/service.ts:299](../../src/worker/features/service.ts#L299)

```ts
this.db
        .prepare(
          `SELECT (SELECT COUNT(*) FROM supplier_returns WHERE status IN ('DRAFT','SENT')) +
      (SELECT COUNT(*) FROM supplier_return_credit_balances WHERE balance_cents>0) n`,
        )
        .get()
```


<a id="src-worker-features-service-ts-12034"></a>

### pendingReservations · [worker/features/service.ts:310](../../src/worker/features/service.ts#L310)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'")
        .get()
```


<a id="src-worker-features-service-ts-12195"></a>

### pendingReservations · [worker/features/service.ts:316](../../src/worker/features/service.ts#L316)

```ts
this.db.prepare('SELECT COUNT(*) n FROM stock_reservations WHERE quantity_base>0').get()
```


<a id="src-worker-features-service-ts-12392"></a>

### pendingCommercialOrders · [worker/features/service.ts:324](../../src/worker/features/service.ts#L324)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'")
        .get()
```


<a id="src-worker-features-service-ts-12555"></a>

### pendingCommercialOrders · [worker/features/service.ts:330](../../src/worker/features/service.ts#L330)

```ts
this.db
        .prepare(
          `SELECT COUNT(*) n FROM commercial_documents d
      WHERE d.kind='ORDER' AND (d.status IN ('DRAFT','CONFIRMED','PARTIAL') OR EXISTS (
        SELECT 1 FROM commercial_lines l JOIN stock_reservations r ON r.line_id=l.id
        WHERE l.document_id=d.id AND r.quantity_base>0
      ))`,
        )
        .get()
```


<a id="src-worker-features-service-ts-12987"></a>

### pendingOpenings · [worker/features/service.ts:344](../../src/worker/features/service.ts#L344)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get()
```


<a id="src-worker-features-service-ts-13146"></a>

### pendingOpenings · [worker/features/service.ts:350](../../src/worker/features/service.ts#L350)

```ts
this.db.prepare('SELECT COUNT(*) n FROM opening_balances WHERE balance_cents>0').get()
```


<a id="src-worker-features-service-ts-13356"></a>

### pendingAdvances · [worker/features/service.ts:358](../../src/worker/features/service.ts#L358)

```ts
this.db
        .prepare("SELECT 1 FROM pragma_table_info('account_payments') WHERE name='is_advance'")
        .get()
```


<a id="src-worker-features-service-ts-13516"></a>

### pendingAdvances · [worker/features/service.ts:364](../../src/worker/features/service.ts#L364)

```ts
this.db
        .prepare(
          `SELECT COUNT(*) n FROM account_payments p WHERE p.is_advance=1 AND p.direction=?
      AND p.amount_cents > COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0)
      + COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0)`,
        )
        .get(direction)
```


<a id="src-worker-features-service-ts-14046"></a>

### pendingSeparateReceipts · [worker/features/service.ts:376](../../src/worker/features/service.ts#L376)

```ts
this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_return_settlements'",
        )
        .get()
```


<a id="src-worker-features-service-ts-14223"></a>

### pendingSeparateReceipts · [worker/features/service.ts:383](../../src/worker/features/service.ts#L383)

```ts
this.db
        .prepare(
          `SELECT COUNT(*) n FROM purchases p
      WHERE p.receipt_only=1 AND p.status='RECEIVED' AND EXISTS (
        SELECT 1 FROM purchase_items pi WHERE pi.purchase_id=p.id
        AND pi.quantity_base > COALESCE((SELECT SUM(a.quantity_base) FROM invoice_receipt_allocations a WHERE a.purchase_item_id=pi.id),0)
        ${hasReturns ? 'AND NOT EXISTS (SELECT 1 FROM supplier_return_settlements s WHERE s.replacement_item_id=pi.id)' : ''}
      )`,
        )
        .get()
```


<a id="src-worker-features-service-ts-14823"></a>

### pendingSupplierInvoices · [worker/features/service.ts:398](../../src/worker/features/service.ts#L398)

```ts
this.db
        .prepare(
          `SELECT COUNT(*) n FROM supplier_invoices i
      WHERE i.status='POSTED' AND (i.balance_cents>0 OR EXISTS (
        SELECT 1 FROM supplier_invoice_lines l WHERE l.invoice_id=i.id AND l.product_id IS NOT NULL
        AND l.quantity_base > COALESCE((SELECT SUM(a.quantity_base) FROM invoice_receipt_allocations a WHERE a.invoice_line_id=l.id),0)
      ))`,
        )
        .get()
```


<a id="src-worker-features-service-ts-15374"></a>

### schemaAvailability · [worker/features/service.ts:413](../../src/worker/features/service.ts#L413)

```ts
this.db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()
```


<a id="src-worker-features-service-ts-15566"></a>

### schemaAvailability · [worker/features/service.ts:419](../../src/worker/features/service.ts#L419)

```ts
this.db.prepare('SELECT version FROM schema_migrations').all()
```


<a id="src-worker-features-service-ts-17774"></a>

### status · [worker/features/service.ts:488](../../src/worker/features/service.ts#L488)

```ts
this.db.prepare('SELECT features_revision FROM business_settings WHERE id=1').get()
```


<a id="src-worker-features-service-ts-17948"></a>

### status · [worker/features/service.ts:492](../../src/worker/features/service.ts#L492)

```ts
this.db
      .prepare('SELECT feature_key,enabled,mode FROM business_features')
      .all()
```


<a id="src-worker-features-service-ts-19733"></a>

### assertOperation · [worker/features/service.ts:538](../../src/worker/features/service.ts#L538)

```ts
this.db.prepare('SELECT 1 FROM commercial_documents LIMIT 1').get()
```


<a id="src-worker-features-service-ts-35298"></a>

### change · [worker/features/service.ts:887](../../src/worker/features/service.ts#L887)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoices'",
              )
              .get()
```


<a id="src-worker-features-service-ts-36591"></a>

### change · [worker/features/service.ts:920](../../src/worker/features/service.ts#L920)

```ts
this.db.prepare('SELECT COUNT(*) n FROM products WHERE lots_enabled=1').get()
```


<a id="src-worker-features-service-ts-37272"></a>

### change · [worker/features/service.ts:936](../../src/worker/features/service.ts#L936)

```ts
this.db
                .prepare(`SELECT COUNT(*) n FROM account_credits WHERE ${column} IS NOT NULL`)
                .get()
```


<a id="src-worker-features-service-ts-37796"></a>

### change · [worker/features/service.ts:949](../../src/worker/features/service.ts#L949)

```ts
this.db
              .prepare("SELECT COUNT(*) n FROM expenses WHERE status='POSTED' AND balance_cents>0")
              .get()
```


<a id="src-worker-features-service-ts-42122"></a>

### change · [worker/features/service.ts:1035](../../src/worker/features/service.ts#L1035)

```ts
this.db
              .prepare(
                "SELECT COUNT(*) n FROM replenishment_orders WHERE status IN ('ORDERED','PARTIAL')",
              )
              .get()
```


<a id="src-worker-features-service-ts-42614"></a>

### change · [worker/features/service.ts:1048](../../src/worker/features/service.ts#L1048)

```ts
this.db.prepare("SELECT 1 FROM sqlite_master WHERE type='view' AND name='stock_transfer_request_balances'").get()
```


<a id="src-worker-features-service-ts-42745"></a>

### change · [worker/features/service.ts:1049](../../src/worker/features/service.ts#L1049)

```ts
this.db.prepare(`SELECT 1 FROM stock_transfer_requests r JOIN stock_transfer_request_balances b ON b.request_id=r.id
                WHERE r.closed_at_utc IS NULL AND b.covered_base<b.requested_base LIMIT 1`).get()
```


<a id="src-worker-features-service-ts-43138"></a>

### change · [worker/features/service.ts:1053](../../src/worker/features/service.ts#L1053)

```ts
this.db
              .prepare("SELECT COUNT(*) n FROM stock_transfers WHERE status='IN_TRANSIT'")
              .get()
```


<a id="src-worker-features-service-ts-43663"></a>

### change · [worker/features/service.ts:1065](../../src/worker/features/service.ts#L1065)

```ts
this.db
              .prepare(
                "SELECT COUNT(*) n FROM customer_receivables WHERE status='OPEN' AND balance_cents>0",
              )
              .get()
```


<a id="src-worker-features-service-ts-44226"></a>

### change · [worker/features/service.ts:1079](../../src/worker/features/service.ts#L1079)

```ts
this.db
              .prepare(
                "SELECT COUNT(*) AS n FROM supplier_payables WHERE status='OPEN' AND balance_cents>0",
              )
              .get()
```


<a id="src-worker-features-service-ts-45232"></a>

### change · [worker/features/service.ts:1104](../../src/worker/features/service.ts#L1104)

```ts
this.db.prepare(
          `INSERT INTO business_features(enabled,updated_at_utc,feature_key,mode) VALUES (?,?,?,?)
           ON CONFLICT(feature_key) DO UPDATE SET enabled=excluded.enabled,updated_at_utc=excluded.updated_at_utc,mode=excluded.mode`,
        )
```


<a id="src-worker-features-service-ts-47542"></a>

### change · [worker/features/service.ts:1151](../../src/worker/features/service.ts#L1151)

```ts
this.db
            .prepare(
              'UPDATE products SET stock_initialized=0,revision=revision+1,updated_at_utc=? WHERE track_stock=1',
            )
            .run(now)
```


<a id="src-worker-features-service-ts-47731"></a>

### change · [worker/features/service.ts:1156](../../src/worker/features/service.ts#L1156)

```ts
this.db
          .prepare(
            'UPDATE business_settings SET features_revision=features_revision+1,updated_at_utc=? WHERE id=1',
          )
          .run(now)
```
