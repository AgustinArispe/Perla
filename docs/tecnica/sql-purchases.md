# Consultas · purchases

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-purchases-repository-ts-953"></a>

### openingSum · [worker/purchases/repository.ts:35](../../src/worker/purchases/repository.ts#L35)

```ts
this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
      .get()
```


<a id="src-worker-purchases-repository-ts-1289"></a>

### supplier · [worker/purchases/repository.ts:44](../../src/worker/purchases/repository.ts#L44)

```ts
this.db
      .prepare(
        `SELECT s.*, (SELECT MAX(received_at_utc) FROM purchases p WHERE p.supplier_id=s.id) AS last_purchase_at,
          COALESCE((SELECT SUM(balance_cents) FROM supplier_payables sp WHERE sp.supplier_id=s.id AND sp.status='OPEN'),0) ${this.openingSum('PAYABLE')} AS balance_cents,
          COALESCE((SELECT SUM(amount_cents) FROM supplier_credits sc WHERE sc.supplier_id=s.id),0) ${this.openingSum('SUPPLIER_CREDIT')} AS credit_cents
         FROM suppliers s WHERE s.id=?`,
      )
      .get(id)
```


<a id="src-worker-purchases-repository-ts-2321"></a>

### saveSupplier · [worker/purchases/repository.ts:69](../../src/worker/purchases/repository.ts#L69)

```ts
this.db
        .prepare(
          'INSERT INTO parties(is_supplier,id,name,search_name,phone,contact_name,address,notes,active,revision,created_at_utc,updated_at_utc) VALUES (1,?,?,?,?,?,?,?,1,1,?,?)',
        )
        .run(id, ...fields.slice(0, 6), now, now)
```


<a id="src-worker-purchases-repository-ts-2644"></a>

### saveSupplier · [worker/purchases/repository.ts:76](../../src/worker/purchases/repository.ts#L76)

```ts
this.db
      .prepare(
        'UPDATE parties SET name=?,search_name=?,phone=?,contact_name=?,address=?,notes=?,revision=revision+1,updated_at_utc=? WHERE is_supplier=1 AND id=? AND revision=?',
      )
      .run(...fields, input.id, input.expectedRevision)
```


<a id="src-worker-purchases-repository-ts-3224"></a>

### setSupplierActive · [worker/purchases/repository.ts:92](../../src/worker/purchases/repository.ts#L92)

```ts
this.db
      .prepare(
        'UPDATE parties SET active=?,revision=revision+1,updated_at_utc=? WHERE is_supplier=1 AND id=? AND revision=?',
      )
      .run(
        Number(input.active),
        new Date().toISOString(),
        input.supplierId,
        input.expectedRevision,
      )
```


<a id="src-worker-purchases-repository-ts-4961"></a>

### searchSuppliers · [worker/purchases/repository.ts:139](../../src/worker/purchases/repository.ts#L139)

```ts
this.db
        .prepare(`SELECT COUNT(*) AS n FROM suppliers s WHERE ${where}`)
        .get(...(after ? params.slice(0, -3) : params))
```


<a id="src-worker-purchases-repository-ts-5141"></a>

### searchSuppliers · [worker/purchases/repository.ts:143](../../src/worker/purchases/repository.ts#L143)

```ts
this.db
      .prepare(
        `SELECT s.*, (SELECT MAX(received_at_utc) FROM purchases p WHERE p.supplier_id=s.id) AS last_purchase_at,
          COALESCE((SELECT SUM(balance_cents) FROM supplier_payables sp WHERE sp.supplier_id=s.id AND sp.status='OPEN'),0) ${this.openingSum('PAYABLE')} AS balance_cents,
          COALESCE((SELECT SUM(amount_cents) FROM supplier_credits sc WHERE sc.supplier_id=s.id),0) ${this.openingSum('SUPPLIER_CREDIT')} AS credit_cents
         FROM suppliers s WHERE ${where}${after} ORDER BY s.search_name,s.id LIMIT ?`,
      )
      .all(...params, (input.limit ?? 20) + 1)
```


<a id="src-worker-purchases-service-ts-3854"></a>

### getDraft · [worker/purchases/service.ts:116](../../src/worker/purchases/service.ts#L116)

```ts
this.db.prepare('SELECT * FROM purchase_drafts WHERE user_id=?').get(userId)
```


<a id="src-worker-purchases-service-ts-4720"></a>

### saveDraft · [worker/purchases/service.ts:138](../../src/worker/purchases/service.ts#L138)

```ts
this.db
          .prepare(
            `WITH input(owner,terminal,rev,body,updated) AS (VALUES (?,?,?,?,?)) INSERT INTO drafts(document_type,id,owner_user_id,terminal_id,revision,body_json,updated_at_utc) SELECT 'PURCHASE',owner,owner,terminal,rev,body,updated FROM input WHERE true ON CONFLICT(document_type,id) DO UPDATE SET terminal_id=excluded.terminal_id,revision=excluded.revision,body_json=excluded.body_json,updated_at_utc=excluded.updated_at_utc`,
          )
          .run(userId, terminalId, input.expectedRevision + 1, JSON.stringify(input.body), now)
```


<a id="src-worker-purchases-service-ts-5731"></a>

### cancelDraft · [worker/purchases/service.ts:157](../../src/worker/purchases/service.ts#L157)

```ts
this.db.prepare("DELETE FROM drafts WHERE document_type='PURCHASE' AND id=?").run(userId)
```


<a id="src-worker-purchases-service-ts-6209"></a>

### receive · [worker/purchases/service.ts:172](../../src/worker/purchases/service.ts#L172)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM purchases WHERE receipt_key=?')
          .get(input.receiptKey)
```


<a id="src-worker-purchases-service-ts-7502"></a>

### receive · [worker/purchases/service.ts:198](../../src/worker/purchases/service.ts#L198)

```ts
this.db
              .prepare(
                "SELECT enabled FROM business_features WHERE feature_key='PRODUCT_PRESENTATIONS'",
              )
              .get()
```


<a id="src-worker-purchases-service-ts-7925"></a>

### receive · [worker/purchases/service.ts:205](../../src/worker/purchases/service.ts#L205)

```ts
this.db
              .prepare(
                'SELECT product_id,factor_base,revision,active FROM product_presentations WHERE id=?',
              )
              .get(line.presentation.id)
```


<a id="src-worker-purchases-service-ts-10668"></a>

### receive · [worker/purchases/service.ts:274](../../src/worker/purchases/service.ts#L274)

```ts
this.db.prepare('SELECT COALESCE(MAX(number),0)+1 AS n FROM purchases').get()
```


<a id="src-worker-purchases-service-ts-10886"></a>

### receive · [worker/purchases/service.ts:280](../../src/worker/purchases/service.ts#L280)

```ts
this.db
          .prepare(
            "INSERT INTO purchases (id,number,receipt_key,payload_hash,supplier_id,supplier_name,supplier_phone,status,received_at_utc,business_date,total_cents,stock_applied,actor_user_id,actor_name) VALUES (?,?,?,?,?,?,?,'RECEIVED',?,?,?,?,?,?)",
          )
          .run(
            id,
            number,
            input.receiptKey,
            hash,
            supplier.id,
            supplier.name,
            supplier.phone,
            now,
            input.businessDate,
            totalCents,
            Number(stockApplied),
            actor.id,
            actor.name,
          )
```


<a id="src-worker-purchases-service-ts-11568"></a>

### receive · [worker/purchases/service.ts:300](../../src/worker/purchases/service.ts#L300)

```ts
this.db.prepare('UPDATE purchases SET receipt_only=1 WHERE id=?').run(id)
```


<a id="src-worker-purchases-service-ts-11670"></a>

### receive · [worker/purchases/service.ts:301](../../src/worker/purchases/service.ts#L301)

```ts
this.db.prepare(
          'INSERT INTO purchase_items (id,purchase_id,position,line_id,product_id,sku,barcode,name,unit,quantity_base,unit_cost_cents,subtotal_cents,product_revision) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
        )
```


<a id="src-worker-purchases-service-ts-13592"></a>

### receive · [worker/purchases/service.ts:352](../../src/worker/purchases/service.ts#L352)

```ts
this.db
              .prepare(
                'UPDATE stock_movements SET purchase_id=?,purchase_item_id=? WHERE operation_key=?',
              )
              .run(id, item.id, item.id)
```


<a id="src-worker-purchases-service-ts-15022"></a>

### receive · [worker/purchases/service.ts:388](../../src/worker/purchases/service.ts#L388)

```ts
this.db
          .prepare(
            "INSERT INTO purchase_events (id,purchase_id,kind,reason,operation_key,payload_hash,result_json,actor_user_id,actor_name,created_at_utc) VALUES (?,?,'RECEIVED',?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            id,
            'Mercadería recibida',
            input.receiptKey,
            hash,
            JSON.stringify(result),
            actor.id,
            actor.name,
            now,
          )
```


<a id="src-worker-purchases-service-ts-15569"></a>

### receive · [worker/purchases/service.ts:404](../../src/worker/purchases/service.ts#L404)

```ts
this.db
            .prepare("DELETE FROM drafts WHERE document_type='PURCHASE' AND id=?")
            .run(actor.id)
```


<a id="src-worker-purchases-service-ts-15834"></a>

### findByReceiptKey · [worker/purchases/service.ts:413](../../src/worker/purchases/service.ts#L413)

```ts
this.db.prepare('SELECT id FROM purchases WHERE receipt_key=?').get(receiptKey)
```


<a id="src-worker-purchases-service-ts-16049"></a>

### lastCost · [worker/purchases/service.ts:419](../../src/worker/purchases/service.ts#L419)

```ts
this.db
      .prepare(
        `SELECT i.unit_cost_cents,p.id AS purchase_id,p.received_at_utc
         FROM purchase_items i JOIN purchases p ON p.id=i.purchase_id
         WHERE i.product_id=? AND p.status='RECEIVED'
         ORDER BY p.received_at_utc DESC,p.number DESC LIMIT 1`,
      )
      .get(productId)
```


<a id="src-worker-purchases-service-ts-16760"></a>

### linkedInvoices · [worker/purchases/service.ts:439](../../src/worker/purchases/service.ts#L439)

```ts
this.db.prepare(
      `SELECT f.id,f.number,f.external_number AS externalNumber,f.business_date AS businessDate,
        f.total_cents AS totalCents,f.balance_cents AS balanceCents,f.status
        FROM supplier_invoices f WHERE f.legacy_purchase_id=? OR f.id IN (
          SELECT l.invoice_id FROM purchase_items p JOIN invoice_receipt_allocations a ON a.purchase_item_id=p.id
          JOIN supplier_invoice_lines l ON l.id=a.invoice_line_id WHERE p.purchase_id=?
        ) ORDER BY f.business_date DESC,f.number DESC`,
    ).all(purchaseId, purchaseId)
```


<a id="src-worker-purchases-service-ts-17428"></a>

### detail · [worker/purchases/service.ts:450](../../src/worker/purchases/service.ts#L450)

```ts
this.db.prepare('SELECT * FROM purchases WHERE id=?').get(id)
```


<a id="src-worker-purchases-service-ts-17616"></a>

### detail · [worker/purchases/service.ts:453](../../src/worker/purchases/service.ts#L453)

```ts
this.db
      .prepare('SELECT * FROM purchase_items WHERE purchase_id=? ORDER BY position')
      .all(id)
```


<a id="src-worker-purchases-service-ts-18042"></a>

### detail · [worker/purchases/service.ts:468](../../src/worker/purchases/service.ts#L468)

```ts
this.db
      .prepare(
        'SELECT id,kind,reason,actor_user_id,actor_name,created_at_utc FROM purchase_events WHERE purchase_id=? ORDER BY created_at_utc,id',
      )
      .all(id)
```


<a id="src-worker-purchases-service-ts-20199"></a>

### list · [worker/purchases/service.ts:540](../../src/worker/purchases/service.ts#L540)

```ts
this.db.prepare(`SELECT COUNT(*) AS n FROM purchases WHERE ${where}`).get(...countParams)
```


<a id="src-worker-purchases-service-ts-21089"></a>

### list · [worker/purchases/service.ts:564](../../src/worker/purchases/service.ts#L564)

```ts
this.db
      .prepare(
        `SELECT id FROM purchases WHERE ${where} ORDER BY business_date DESC,number DESC LIMIT ?`,
      )
      .all(...params, input.limit + 1)
```


<a id="src-worker-purchases-service-ts-23389"></a>

### previewVoid · [worker/purchases/service.ts:630](../../src/worker/purchases/service.ts#L630)

```ts
this.db
          .prepare(
            "SELECT sequence FROM stock_movements WHERE purchase_item_id=? AND kind='RECEIPT'",
          )
          .get(item.id)
```


<a id="src-worker-purchases-service-ts-23640"></a>

### previewVoid · [worker/purchases/service.ts:636](../../src/worker/purchases/service.ts#L636)

```ts
this.db
          .prepare(
            "SELECT kind FROM stock_movements WHERE product_id=? AND sequence>? AND kind IN ('SALE','WASTE','ADJUSTMENT','OPENING') LIMIT 1",
          )
          .get(item.productId, receipt.sequence)
```


<a id="src-worker-purchases-service-ts-24551"></a>

### void · [worker/purchases/service.ts:658](../../src/worker/purchases/service.ts#L658)

```ts
this.db
          .prepare('SELECT purchase_id,payload_hash FROM purchase_events WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-purchases-service-ts-25666"></a>

### void · [worker/purchases/service.ts:681](../../src/worker/purchases/service.ts#L681)

```ts
this.db
            .prepare("SELECT id FROM stock_movements WHERE purchase_item_id=? AND kind='RECEIPT'")
            .get(item.id)
```


<a id="src-worker-purchases-service-ts-26443"></a>

### void · [worker/purchases/service.ts:698](../../src/worker/purchases/service.ts#L698)

```ts
this.db.prepare("UPDATE purchases SET status='VOIDED' WHERE id=?").run(purchase.id)
```


<a id="src-worker-purchases-service-ts-26585"></a>

### void · [worker/purchases/service.ts:700](../../src/worker/purchases/service.ts#L700)

```ts
this.db
          .prepare(
            "INSERT INTO purchase_events (id,purchase_id,kind,reason,operation_key,payload_hash,result_json,actor_user_id,actor_name,created_at_utc) VALUES (?,?,'VOIDED',?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            purchase.id,
            input.reason,
            input.operationKey,
            hash,
            JSON.stringify(result),
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```
