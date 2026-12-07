# Consultas · supplier-accounts

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-supplier-accounts-service-v45-draft-ts-1039"></a>

### hasOpenings · [worker/supplier-accounts/service-v45-draft.ts:34](../../src/worker/supplier-accounts/service-v45-draft.ts#L34)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get()
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-1464"></a>

### recordPurchase · [worker/supplier-accounts/service-v45-draft.ts:45](../../src/worker/supplier-accounts/service-v45-draft.ts#L45)

```ts
this.db
      .prepare(
        "INSERT INTO supplier_invoices(id,number,supplier_id,business_date,total_cents,balance_cents,status,legacy_purchase_id,operation_key,payload_hash,actor_user_id,created_at_utc) SELECT id,(SELECT COALESCE(MAX(number),0)+1 FROM supplier_invoices),supplier_id,business_date,total_cents,total_cents,'POSTED',id,'legacy-purchase:'||id,payload_hash,actor_user_id,? FROM purchases WHERE id=? AND supplier_id=?",
      )
      .run(now, purchase.id, purchase.supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-1963"></a>

### recordPurchase · [worker/supplier-accounts/service-v45-draft.ts:50](../../src/worker/supplier-accounts/service-v45-draft.ts#L50)

```ts
this.db
      .prepare(
        `INSERT INTO supplier_invoice_lines(id,invoice_id,position,product_id,quantity_base,amount_cents)
      SELECT 'legacy-line:'||id,purchase_id,position,product_id,quantity_base,subtotal_cents FROM purchase_items WHERE purchase_id=?`,
      )
      .run(purchase.id)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-2265"></a>

### recordPurchase · [worker/supplier-accounts/service-v45-draft.ts:56](../../src/worker/supplier-accounts/service-v45-draft.ts#L56)

```ts
this.db
      .prepare(
        `INSERT INTO invoice_receipt_allocations(id,invoice_line_id,purchase_item_id,quantity_base,amount_cents)
      SELECT 'legacy-match:'||id,'legacy-line:'||id,id,quantity_base,subtotal_cents FROM purchase_items WHERE purchase_id=?`,
      )
      .run(purchase.id)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-2796"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:69](../../src/worker/supplier-accounts/service-v45-draft.ts#L69)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM supplier_payments WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-3347"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:81](../../src/worker/supplier-accounts/service-v45-draft.ts#L81)

```ts
this.db
          .prepare('SELECT name FROM suppliers WHERE id=?')
          .get(input.supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-5240"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:116](../../src/worker/supplier-accounts/service-v45-draft.ts#L116)

```ts
this.db
                  .prepare(
                    "SELECT id,balance_cents,business_date FROM opening_balances WHERE party_id=? AND direction='PAYABLE' AND balance_cents>0 ORDER BY business_date,id",
                  )
                  .all(input.supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-7129"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:162](../../src/worker/supplier-accounts/service-v45-draft.ts#L162)

```ts
this.db
          .prepare(
            "INSERT INTO account_payments(direction,id,operation_key,payload_hash,party_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc) VALUES ('OUT',?,?,?,?,?,?,?,?,?,?,?,NULL,?)",
          )
          .run(
            id,
            input.operationKey,
            hash,
            input.supplierId,
            input.businessDate,
            input.method,
            input.amountCents,
            input.note ?? null,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            now,
          )
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-7783"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:180](../../src/worker/supplier-accounts/service-v45-draft.ts#L180)

```ts
this.db.prepare(
          'INSERT INTO account_payment_allocations(payment_id,invoice_id,amount_cents) VALUES (?,?,?)',
        )
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-7938"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:183](../../src/worker/supplier-accounts/service-v45-draft.ts#L183)

```ts
this.db.prepare(
          "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND status='POSTED' AND balance_cents>=?",
        )
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-8141"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:187](../../src/worker/supplier-accounts/service-v45-draft.ts#L187)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-9060"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:211](../../src/worker/supplier-accounts/service-v45-draft.ts#L211)

```ts
this.db
            .prepare(
              'INSERT INTO opening_balance_allocations(payment_id,opening_id,amount_cents) VALUES (?,?,?)',
            )
            .run(id, allocation.openingId, allocation.amountCents)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-9306"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:216](../../src/worker/supplier-accounts/service-v45-draft.ts#L216)

```ts
this.db
            .prepare(
              "UPDATE opening_balances SET balance_cents=balance_cents-? WHERE id=? AND party_id=? AND direction='PAYABLE' AND balance_cents>=?",
            )
            .run(
              allocation.amountCents,
              allocation.openingId,
              input.supplierId,
              allocation.amountCents,
            )
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-10247"></a>

### pay · [worker/supplier-accounts/service-v45-draft.ts:243](../../src/worker/supplier-accounts/service-v45-draft.ts#L243)

```ts
this.db
            .prepare(
              "UPDATE account_payments SET register_movement_id=? WHERE direction='OUT' AND id=?",
            )
            .run(movement.id, id)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-10818"></a>

### reversePurchase · [worker/supplier-accounts/service-v45-draft.ts:259](../../src/worker/supplier-accounts/service-v45-draft.ts#L259)

```ts
this.db
      .prepare(
        'SELECT supplier_id,original_cents,balance_cents,status FROM supplier_payables WHERE purchase_id=?',
      )
      .get(purchaseId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-11320"></a>

### reversePurchase · [worker/supplier-accounts/service-v45-draft.ts:274](../../src/worker/supplier-accounts/service-v45-draft.ts#L274)

```ts
this.db
      .prepare(
        "UPDATE supplier_invoices SET balance_cents=0,status='REVERSED' WHERE id=? AND status='POSTED'",
      )
      .run(purchaseId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-11505"></a>

### reversePurchase · [worker/supplier-accounts/service-v45-draft.ts:280](../../src/worker/supplier-accounts/service-v45-draft.ts#L280)

```ts
this.db
        .prepare(
          'INSERT INTO account_credits(id,party_id,purchase_id,amount_cents,reason,created_at_utc) VALUES (?,?,?,?,?,?)',
        )
        .run(randomUUID(), row.supplier_id, purchaseId, paid, reason, now)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-11813"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:288](../../src/worker/supplier-accounts/service-v45-draft.ts#L288)

```ts
this.db.prepare('SELECT name FROM suppliers WHERE id=?').get(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-12028"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:291](../../src/worker/supplier-accounts/service-v45-draft.ts#L291)

```ts
this.db
      .prepare(
        `SELECT sp.purchase_id,p.number AS purchase_number,p.business_date,sp.original_cents,sp.balance_cents,sp.status
         FROM supplier_payables sp JOIN supplier_invoices p ON p.id=sp.purchase_id
         WHERE sp.supplier_id=? ORDER BY p.business_date,p.number`,
      )
      .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-12395"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:298](../../src/worker/supplier-accounts/service-v45-draft.ts#L298)

```ts
this.db
      .prepare(
        `SELECT id,supplier_id,business_date,method,amount_cents,note,actor_name,created_at_utc,shift_id
         FROM supplier_payments WHERE supplier_id=? ORDER BY business_date DESC,created_at_utc DESC,id DESC`,
      )
      .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-12964"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:314](../../src/worker/supplier-accounts/service-v45-draft.ts#L314)

```ts
this.db.prepare(
      `SELECT a.purchase_id,p.number AS purchase_number,a.amount_cents
       FROM supplier_payment_allocations a JOIN supplier_invoices p ON p.id=a.purchase_id
       WHERE a.payment_id=? ORDER BY p.business_date,p.number`,
    )
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-13233"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:319](../../src/worker/supplier-accounts/service-v45-draft.ts#L319)

```ts
this.db
      .prepare(
        `SELECT c.id,c.purchase_id,p.number AS purchase_number,c.amount_cents,c.reason,c.created_at_utc
         FROM supplier_credits c JOIN purchases p ON p.id=c.purchase_id
         WHERE c.supplier_id=? ORDER BY c.created_at_utc DESC,c.id DESC`,
      )
      .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-13926"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:340](../../src/worker/supplier-accounts/service-v45-draft.ts#L340)

```ts
this.db
                .prepare(
                  "SELECT COALESCE(SUM(balance_cents),0) n FROM opening_balances WHERE party_id=? AND direction='PAYABLE'",
                )
                .get(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-14319"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:349](../../src/worker/supplier-accounts/service-v45-draft.ts#L349)

```ts
this.db
            .prepare(
              "SELECT id,business_date businessDate,amount_cents originalCents,balance_cents balanceCents,due_on dueOn FROM opening_balances WHERE party_id=? AND direction='PAYABLE' ORDER BY business_date,id",
            )
            .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-14720"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:356](../../src/worker/supplier-accounts/service-v45-draft.ts#L356)

```ts
this.db
            .prepare(
              "SELECT id,business_date businessDate,amount_cents originalCents,balance_cents balanceCents FROM opening_balances WHERE party_id=? AND direction='SUPPLIER_CREDIT' ORDER BY business_date,id",
            )
            .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-15748"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:381](../../src/worker/supplier-accounts/service-v45-draft.ts#L381)

```ts
this.db
              .prepare(
                'SELECT opening_id openingId,amount_cents amountCents FROM opening_balance_allocations WHERE payment_id=? ORDER BY opening_id',
              )
              .all(row.id)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-16727"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:407](../../src/worker/supplier-accounts/service-v45-draft.ts#L407)

```ts
this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_return_settlements'",
        )
        .get()
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-16888"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:412](../../src/worker/supplier-accounts/service-v45-draft.ts#L412)

```ts
this.db
            .prepare(
              `SELECT s.id,r.id returnId,i.id invoiceId,i.number invoiceNumber,s.amount_cents amountCents,s.reason,s.created_at_utc createdAt
            FROM supplier_return_settlements s JOIN supplier_return_lines l ON l.id=s.return_line_id
            JOIN supplier_returns r ON r.id=l.return_id JOIN supplier_invoices i ON i.id=s.invoice_id
            WHERE r.supplier_id=? AND s.kind='CREDIT' ORDER BY s.created_at_utc DESC,s.id DESC`,
            )
            .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-17495"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:421](../../src/worker/supplier-accounts/service-v45-draft.ts#L421)

```ts
this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_return_credit_balances'",
        )
        .get()
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-17660"></a>

### detail · [worker/supplier-accounts/service-v45-draft.ts:426](../../src/worker/supplier-accounts/service-v45-draft.ts#L426)

```ts
this.db
            .prepare(
              `SELECT b.id,r.id returnId,b.amount_cents originalCents,b.balance_cents balanceCents,
          s.reason,s.created_at_utc createdAt FROM supplier_return_credit_balances b
          JOIN supplier_return_settlements s ON s.id=b.id
          JOIN supplier_return_lines l ON l.id=s.return_line_id
          JOIN supplier_returns r ON r.id=l.return_id
          WHERE b.supplier_id=? ORDER BY s.created_at_utc DESC,b.id DESC`,
            )
            .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-18322"></a>

### openPayables · [worker/supplier-accounts/service-v45-draft.ts:441](../../src/worker/supplier-accounts/service-v45-draft.ts#L441)

```ts
this.db
      .prepare(
        `SELECT sp.purchase_id,p.number AS purchase_number,p.business_date,sp.original_cents,sp.balance_cents,sp.status
         FROM supplier_payables sp JOIN supplier_invoices p ON p.id=sp.purchase_id
         WHERE sp.supplier_id=? AND sp.status='OPEN' AND sp.balance_cents>0
         ORDER BY p.business_date,p.number`,
      )
      .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-18803"></a>

### payment · [worker/supplier-accounts/service-v45-draft.ts:453](../../src/worker/supplier-accounts/service-v45-draft.ts#L453)

```ts
this.db.prepare('SELECT supplier_id FROM supplier_payments WHERE id=?').get(id)
```


<a id="src-worker-supplier-accounts-service-ts-1283"></a>

### recordPurchase · [worker/supplier-accounts/service.ts:37](../../src/worker/supplier-accounts/service.ts#L37)

```ts
this.db
      .prepare(
        "UPDATE purchases SET debt_party_id=?,debt_original_cents=?,debt_balance_cents=?,debt_status='OPEN',debt_created_at_utc=?,debt_updated_at_utc=? WHERE id=? AND debt_status IS NULL",
      )
      .run(purchase.supplierId, purchase.totalCents, purchase.totalCents, now, now, purchase.id)
```


<a id="src-worker-supplier-accounts-service-ts-1837"></a>

### pay · [worker/supplier-accounts/service.ts:49](../../src/worker/supplier-accounts/service.ts#L49)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM supplier_payments WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-supplier-accounts-service-ts-2388"></a>

### pay · [worker/supplier-accounts/service.ts:61](../../src/worker/supplier-accounts/service.ts#L61)

```ts
this.db
          .prepare('SELECT name FROM suppliers WHERE id=?')
          .get(input.supplierId)
```


<a id="src-worker-supplier-accounts-service-ts-4673"></a>

### pay · [worker/supplier-accounts/service.ts:110](../../src/worker/supplier-accounts/service.ts#L110)

```ts
this.db
          .prepare(
            "INSERT INTO account_payments(direction,id,operation_key,payload_hash,party_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc) VALUES ('OUT',?,?,?,?,?,?,?,?,?,?,?,NULL,?)",
          )
          .run(
            id,
            input.operationKey,
            hash,
            input.supplierId,
            input.businessDate,
            input.method,
            input.amountCents,
            input.note ?? null,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            now,
          )
```


<a id="src-worker-supplier-accounts-service-ts-5327"></a>

### pay · [worker/supplier-accounts/service.ts:128](../../src/worker/supplier-accounts/service.ts#L128)

```ts
this.db.prepare(
          'INSERT INTO account_payment_allocations(payment_id,purchase_id,amount_cents) VALUES (?,?,?)',
        )
```


<a id="src-worker-supplier-accounts-service-ts-5483"></a>

### pay · [worker/supplier-accounts/service.ts:131](../../src/worker/supplier-accounts/service.ts#L131)

```ts
this.db.prepare(
          "UPDATE purchases SET debt_balance_cents=debt_balance_cents-?,debt_status=CASE WHEN debt_balance_cents-?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_status='OPEN' AND debt_balance_cents>=?",
        )
```


<a id="src-worker-supplier-accounts-service-ts-6661"></a>

### pay · [worker/supplier-accounts/service.ts:160](../../src/worker/supplier-accounts/service.ts#L160)

```ts
this.db
            .prepare(
              "UPDATE account_payments SET register_movement_id=? WHERE direction='OUT' AND id=?",
            )
            .run(movement.id, id)
```


<a id="src-worker-supplier-accounts-service-ts-7232"></a>

### reversePurchase · [worker/supplier-accounts/service.ts:176](../../src/worker/supplier-accounts/service.ts#L176)

```ts
this.db
      .prepare(
        'SELECT supplier_id,original_cents,balance_cents,status FROM supplier_payables WHERE purchase_id=?',
      )
      .get(purchaseId)
```


<a id="src-worker-supplier-accounts-service-ts-7734"></a>

### reversePurchase · [worker/supplier-accounts/service.ts:191](../../src/worker/supplier-accounts/service.ts#L191)

```ts
this.db
      .prepare(
        "UPDATE purchases SET debt_balance_cents=0,debt_status='VOIDED',debt_updated_at_utc=? WHERE id=? AND debt_status IS NOT NULL",
      )
      .run(now, purchaseId)
```


<a id="src-worker-supplier-accounts-service-ts-7954"></a>

### reversePurchase · [worker/supplier-accounts/service.ts:197](../../src/worker/supplier-accounts/service.ts#L197)

```ts
this.db
        .prepare(
          'INSERT INTO account_credits(id,party_id,purchase_id,amount_cents,reason,created_at_utc) VALUES (?,?,?,?,?,?)',
        )
        .run(randomUUID(), row.supplier_id, purchaseId, paid, reason, now)
```


<a id="src-worker-supplier-accounts-service-ts-8262"></a>

### detail · [worker/supplier-accounts/service.ts:205](../../src/worker/supplier-accounts/service.ts#L205)

```ts
this.db.prepare('SELECT name FROM suppliers WHERE id=?').get(supplierId)
```


<a id="src-worker-supplier-accounts-service-ts-8477"></a>

### detail · [worker/supplier-accounts/service.ts:208](../../src/worker/supplier-accounts/service.ts#L208)

```ts
this.db
      .prepare(
        `SELECT sp.purchase_id,p.number AS purchase_number,p.business_date,sp.original_cents,sp.balance_cents,sp.status
         FROM supplier_payables sp JOIN purchases p ON p.id=sp.purchase_id
         WHERE sp.supplier_id=? ORDER BY p.business_date,p.number`,
      )
      .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-ts-8836"></a>

### detail · [worker/supplier-accounts/service.ts:215](../../src/worker/supplier-accounts/service.ts#L215)

```ts
this.db
      .prepare(
        `SELECT id,supplier_id,business_date,method,amount_cents,note,actor_name,created_at_utc,shift_id
         FROM supplier_payments WHERE supplier_id=? ORDER BY business_date DESC,created_at_utc DESC,id DESC`,
      )
      .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-ts-9405"></a>

### detail · [worker/supplier-accounts/service.ts:231](../../src/worker/supplier-accounts/service.ts#L231)

```ts
this.db.prepare(
      `SELECT a.purchase_id,p.number AS purchase_number,a.amount_cents
       FROM supplier_payment_allocations a JOIN purchases p ON p.id=a.purchase_id
       WHERE a.payment_id=? ORDER BY p.business_date,p.number`,
    )
```


<a id="src-worker-supplier-accounts-service-ts-9666"></a>

### detail · [worker/supplier-accounts/service.ts:236](../../src/worker/supplier-accounts/service.ts#L236)

```ts
this.db
      .prepare(
        `SELECT c.id,c.purchase_id,p.number AS purchase_number,c.amount_cents,c.reason,c.created_at_utc
         FROM supplier_credits c JOIN purchases p ON p.id=c.purchase_id
         WHERE c.supplier_id=? ORDER BY c.created_at_utc DESC,c.id DESC`,
      )
      .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-ts-11751"></a>

### openPayables · [worker/supplier-accounts/service.ts:297](../../src/worker/supplier-accounts/service.ts#L297)

```ts
this.db
      .prepare(
        `SELECT sp.purchase_id,p.number AS purchase_number,p.business_date,sp.original_cents,sp.balance_cents,sp.status
         FROM supplier_payables sp JOIN purchases p ON p.id=sp.purchase_id
         WHERE sp.supplier_id=? AND sp.status='OPEN' AND sp.balance_cents>0
         ORDER BY p.business_date,p.number`,
      )
      .all(supplierId)
```


<a id="src-worker-supplier-accounts-service-ts-12224"></a>

### payment · [worker/supplier-accounts/service.ts:309](../../src/worker/supplier-accounts/service.ts#L309)

```ts
this.db.prepare('SELECT supplier_id FROM supplier_payments WHERE id=?').get(id)
```
