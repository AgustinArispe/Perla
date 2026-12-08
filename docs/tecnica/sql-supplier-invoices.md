# Consultas · supplier-invoices

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-supplier-invoices-linked-receipt-ts-979"></a>

### receiveForSupplierInvoices · [worker/supplier-invoices/linked-receipt.ts:24](../../src/worker/supplier-invoices/linked-receipt.ts#L24)

```ts
db
        .prepare(
          "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
        )
        .get(key)
```


<a id="src-worker-supplier-invoices-linked-receipt-ts-2337"></a>

### receiveForSupplierInvoices · [worker/supplier-invoices/linked-receipt.ts:52](../../src/worker/supplier-invoices/linked-receipt.ts#L52)

```ts
db
        .prepare('SELECT id,line_id FROM purchase_items WHERE purchase_id=?')
        .all(received.id)
```


<a id="src-worker-supplier-invoices-linked-receipt-ts-2924"></a>

### receiveForSupplierInvoices · [worker/supplier-invoices/linked-receipt.ts:68](../../src/worker/supplier-invoices/linked-receipt.ts#L68)

```ts
db.prepare(
        "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
      ).run(key, hash, JSON.stringify({ id: received.id }), new Date().toISOString())
```


<a id="src-worker-supplier-invoices-matching-ts-946"></a>

### matchSupplierInvoiceLines · [worker/supplier-invoices/matching.ts:23](../../src/worker/supplier-invoices/matching.ts#L23)

```ts
db.prepare(`SELECT l.id, i.supplier_id supplierId, l.product_id productId,
    l.quantity_base quantityBase, COALESCE(SUM(a.quantity_base),0) matchedBase,
    l.amount_cents amountCents, COALESCE(SUM(a.amount_cents),0) matchedCents
    FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id
    LEFT JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id
    WHERE l.id IN (${invoiceIds.map(() => '?').join(',')}) AND i.status='POSTED' AND l.product_id IS NOT NULL GROUP BY l.id`)
```


<a id="src-worker-supplier-invoices-matching-ts-1482"></a>

### matchSupplierInvoiceLines · [worker/supplier-invoices/matching.ts:30](../../src/worker/supplier-invoices/matching.ts#L30)

```ts
db.prepare(`SELECT l.id, p.supplier_id supplierId, l.product_id productId, p.receipt_only receiptOnly,
    l.quantity_base quantityBase, COALESCE(SUM(a.quantity_base),0) matchedBase
    FROM purchase_items l JOIN purchases p ON p.id=l.purchase_id
    LEFT JOIN invoice_receipt_allocations a ON a.purchase_item_id=l.id
    WHERE l.id IN (${receiptIds.map(() => '?').join(',')}) AND p.status='RECEIVED' GROUP BY l.id`)
```


<a id="src-worker-supplier-invoices-matching-ts-2980"></a>

### matchSupplierInvoiceLines · [worker/supplier-invoices/matching.ts:61](../../src/worker/supplier-invoices/matching.ts#L61)

```ts
db.prepare(`INSERT INTO invoice_receipt_allocations
    (id,invoice_line_id,purchase_item_id,quantity_base,amount_cents) VALUES (?,?,?,?,?)`)
```


<a id="src-worker-supplier-invoices-pending-adjustments-ts-252"></a>

### countPendingSupplierCostAdjustments · [worker/supplier-invoices/pending-adjustments.ts:8](../../src/worker/supplier-invoices/pending-adjustments.ts#L8)

```ts
db
    .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoices'")
    .get()
```


<a id="src-worker-supplier-invoices-pending-adjustments-ts-462"></a>

### countPendingSupplierCostAdjustments · [worker/supplier-invoices/pending-adjustments.ts:13](../../src/worker/supplier-invoices/pending-adjustments.ts#L13)

```ts
db.prepare(`SELECT COUNT(*) n FROM (
    SELECT l.id FROM supplier_invoice_lines l
    JOIN supplier_invoices i ON i.id=l.invoice_id
    JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id
    JOIN purchase_items p ON p.id=a.purchase_item_id
    LEFT JOIN supplier_invoice_period_adjustments pa ON pa.invoice_line_id=l.id ${through ? 'AND pa.business_date<=?' : ''}
    WHERE i.status='POSTED' ${dateClause}
      AND pa.invoice_line_id IS NULL
    GROUP BY l.id HAVING SUM(a.amount_cents) <> SUM(CASE WHEN p.unit='UNIT'
      THEN a.quantity_base*p.unit_cost_cents
      ELSE (a.quantity_base*p.unit_cost_cents+500)/1000 END)
  )`)
```


<a id="src-worker-supplier-invoices-service-ts-1659"></a>

### recognizePeriodAdjustment · [worker/supplier-invoices/service.ts:38](../../src/worker/supplier-invoices/service.ts#L38)

```ts
this.db
          .prepare(
            'SELECT invoice_line_id,payload_hash,amount_cents,business_date FROM supplier_invoice_period_adjustments WHERE operation_key=?',
          )
          .get(input.operationKey)
```


<a id="src-worker-supplier-invoices-service-ts-2572"></a>

### recognizePeriodAdjustment · [worker/supplier-invoices/service.ts:63](../../src/worker/supplier-invoices/service.ts#L63)

```ts
this.db
          .prepare(
            `SELECT v.period_part_cents amount,i.business_date date,i.status FROM supplier_invoice_inventory_valuations v
        JOIN supplier_invoice_lines l ON l.id=v.invoice_line_id JOIN supplier_invoices i ON i.id=l.invoice_id WHERE v.invoice_line_id=?`,
          )
          .get(input.invoiceLineId)
```


<a id="src-worker-supplier-invoices-service-ts-3294"></a>

### recognizePeriodAdjustment · [worker/supplier-invoices/service.ts:74](../../src/worker/supplier-invoices/service.ts#L74)

```ts
this.db
            .prepare('SELECT 1 FROM supplier_invoice_period_adjustments WHERE invoice_line_id=?')
            .get(input.invoiceLineId)
```


<a id="src-worker-supplier-invoices-service-ts-3591"></a>

### recognizePeriodAdjustment · [worker/supplier-invoices/service.ts:80](../../src/worker/supplier-invoices/service.ts#L80)

```ts
this.db
          .prepare(
            'INSERT INTO supplier_invoice_period_adjustments(invoice_line_id,business_date,amount_cents,operation_key,payload_hash,reason,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?)',
          )
          .run(
            input.invoiceLineId,
            input.businessDate,
            valuation.amount,
            input.operationKey,
            hash,
            input.reason,
            actor.id,
            now,
          )
```


<a id="src-worker-supplier-invoices-service-ts-4073"></a>

### recognizePeriodAdjustment · [worker/supplier-invoices/service.ts:94](../../src/worker/supplier-invoices/service.ts#L94)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.periodAdjustment','SUPPLIER_INVOICE_LINE',?,'{}',?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceLineId,
            JSON.stringify({ amountCents: valuation.amount, businessDate: input.businessDate }),
            input.reason,
            actor.id,
            actor.name,
            now,
          )
```


<a id="src-worker-supplier-invoices-service-ts-4896"></a>

### pendingInventoryGroup · [worker/supplier-invoices/service.ts:117](../../src/worker/supplier-invoices/service.ts#L117)

```ts
this.db
      .prepare(
        `SELECT l.id invoiceLineId, i.id invoiceId, i.number invoiceNumber,
      SUM(a.amount_cents)-SUM(CASE WHEN p.unit='UNIT' THEN a.quantity_base*p.unit_cost_cents ELSE (a.quantity_base*p.unit_cost_cents+500)/1000 END) differenceCents,
      EXISTS(SELECT 1 FROM audit_events e WHERE e.event_type='DETAIL' AND e.operation='supplierInvoices.costReview' AND e.entity_type='SUPPLIER_INVOICE_LINE' AND e.entity_id=l.id) reviewed
      FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id
      JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id JOIN purchase_items p ON p.id=a.purchase_item_id
      LEFT JOIN supplier_invoice_inventory_valuations v ON v.invoice_line_id=l.id
      WHERE l.product_id=? AND i.status='POSTED' AND v.invoice_line_id IS NULL
      GROUP BY l.id HAVING differenceCents<>0 ORDER BY i.business_date,i.number,l.position LIMIT 101`,
      )
      .all(productId)
```


<a id="src-worker-supplier-invoices-service-ts-7551"></a>

### settleInventoryGroup · [worker/supplier-invoices/service.ts:179](../../src/worker/supplier-invoices/service.ts#L179)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-invoices-service-ts-8477"></a>

### settleInventoryGroup · [worker/supplier-invoices/service.ts:199](../../src/worker/supplier-invoices/service.ts#L199)

```ts
this.db
          .prepare(
            `SELECT l.id FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id
        JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id JOIN purchase_items p ON p.id=a.purchase_item_id
        LEFT JOIN supplier_invoice_inventory_valuations v ON v.invoice_line_id=l.id
        WHERE l.product_id=? AND i.status='POSTED' AND v.invoice_line_id IS NULL
        GROUP BY l.id HAVING SUM(a.amount_cents)<>SUM(CASE WHEN p.unit='UNIT' THEN a.quantity_base*p.unit_cost_cents ELSE (a.quantity_base*p.unit_cost_cents+500)/1000 END)`,
          )
          .all(input.productId)
```


<a id="src-worker-supplier-invoices-service-ts-10190"></a>

### settleInventoryGroup · [worker/supplier-invoices/service.ts:234](../../src/worker/supplier-invoices/service.ts#L234)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), new Date().toISOString())
```


<a id="src-worker-supplier-invoices-service-ts-11632"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:279](../../src/worker/supplier-invoices/service.ts#L279)

```ts
this.db
          .prepare(
            'SELECT invoice_line_id,payload_hash FROM supplier_invoice_inventory_valuations WHERE operation_key=?',
          )
          .get(input.operationKey)
```


<a id="src-worker-supplier-invoices-service-ts-12364"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:297](../../src/worker/supplier-invoices/service.ts#L297)

```ts
this.db
            .prepare('SELECT 1 FROM supplier_invoice_inventory_valuations WHERE invoice_line_id=?')
            .get(input.invoiceLineId)
```


<a id="src-worker-supplier-invoices-service-ts-12638"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:302](../../src/worker/supplier-invoices/service.ts#L302)

```ts
this.db
          .prepare(
            "SELECT l.invoice_id,l.position,l.product_id FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id WHERE l.id=? AND i.status='POSTED'",
          )
          .get(input.invoiceLineId)
```


<a id="src-worker-supplier-invoices-service-ts-13625"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:323](../../src/worker/supplier-invoices/service.ts#L323)

```ts
this.db
          .prepare('SELECT quantity_base,revision FROM inventory_balances WHERE product_id=?')
          .get(meta.product_id)
```


<a id="src-worker-supplier-invoices-service-ts-14623"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:345](../../src/worker/supplier-invoices/service.ts#L345)

```ts
this.db
          .prepare(
            `SELECT 1 FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id
        JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id JOIN purchase_items p ON p.id=a.purchase_item_id
        LEFT JOIN supplier_invoice_inventory_valuations v ON v.invoice_line_id=l.id
        WHERE l.product_id=? AND l.id<>? AND i.status='POSTED' AND v.invoice_line_id IS NULL
        GROUP BY l.id HAVING SUM(a.amount_cents)<>SUM(CASE WHEN p.unit='UNIT' THEN a.quantity_base*p.unit_cost_cents ELSE (a.quantity_base*p.unit_cost_cents+500)/1000 END) LIMIT 1`,
          )
          .get(meta.product_id, input.invoiceLineId)
```


<a id="src-worker-supplier-invoices-service-ts-16043"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:373](../../src/worker/supplier-invoices/service.ts#L373)

```ts
this.db
          .prepare(
            `INSERT INTO supplier_invoice_inventory_valuations(invoice_line_id,product_id,difference_cents,inventory_part_cents,period_part_cents,stock_quantity_base,stock_revision,confirmed_inventory_value_cents,resulting_rate_micros,operation_key,payload_hash,reason,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          )
          .run(
            input.invoiceLineId,
            meta.product_id,
            line.differenceCents,
            line.costReview.inventoryCents,
            line.costReview.periodCents,
            balance.quantity_base,
            balance.revision,
            input.confirmedInventoryValueCents,
            rate,
            input.operationKey,
            hash,
            input.reason,
            actor.id,
            now,
          )
```


<a id="src-worker-supplier-invoices-service-ts-16929"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:394](../../src/worker/supplier-invoices/service.ts#L394)

```ts
this.db
            .prepare(
              'SELECT COALESCE(MAX(after_revision),0) n FROM product_cost_events WHERE product_id=?',
            )
            .get(meta.product_id)
```


<a id="src-worker-supplier-invoices-service-ts-17207"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:400](../../src/worker/supplier-invoices/service.ts#L400)

```ts
this.db
            .prepare(
              `UPDATE products SET cost_method='WEIGHTED_AVERAGE',cost_rate_micros_per_base=?,cost_covered_quantity_base=?,cost_revision=?,cost_effective_at_utc=?,cost_actor_user_id=?,cost_actor_name=? WHERE id=?`,
            )
            .run(rate, balance.quantity_base, revision, now, actor.id, actor.name, meta.product_id)
```


<a id="src-worker-supplier-invoices-service-ts-17585"></a>

### settleInventoryValueInternal · [worker/supplier-invoices/service.ts:406](../../src/worker/supplier-invoices/service.ts#L406)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.inventoryValuation','SUPPLIER_INVOICE_LINE',?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceLineId,
            JSON.stringify({ cost }),
            JSON.stringify({
              stockQuantityBase: balance.quantity_base,
              valueCents: input.confirmedInventoryValueCents,
              rate,
              periodCents: line.costReview.periodCents,
            }),
            input.reason,
            actor.id,
            actor.name,
            now,
          )
```


<a id="src-worker-supplier-invoices-service-ts-19219"></a>

### recordCostReview · [worker/supplier-invoices/service.ts:452](../../src/worker/supplier-invoices/service.ts#L452)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-invoices-service-ts-19840"></a>

### recordCostReview · [worker/supplier-invoices/service.ts:468](../../src/worker/supplier-invoices/service.ts#L468)

```ts
this.db
          .prepare(
            'SELECT l.invoice_id,l.position,i.status FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id WHERE l.id=?',
          )
          .get(input.invoiceLineId)
```


<a id="src-worker-supplier-invoices-service-ts-20260"></a>

### recordCostReview · [worker/supplier-invoices/service.ts:476](../../src/worker/supplier-invoices/service.ts#L476)

```ts
this.db
            .prepare('SELECT 1 FROM supplier_invoice_inventory_valuations WHERE invoice_line_id=?')
            .get(input.invoiceLineId)
```


<a id="src-worker-supplier-invoices-service-ts-21903"></a>

### recordCostReview · [worker/supplier-invoices/service.ts:515](../../src/worker/supplier-invoices/service.ts#L515)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.costReview','SUPPLIER_INVOICE_LINE',?,'{}',?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceLineId,
            JSON.stringify({
              differenceCents: line.differenceCents,
              inventoryCents: input.inventoryCents,
              periodCents: input.periodCents,
              reason: input.reason,
              status: result.status,
            }),
            input.reason,
            actor.id,
            actor.name,
            now,
          )
```


<a id="src-worker-supplier-invoices-service-ts-22645"></a>

### recordCostReview · [worker/supplier-invoices/service.ts:534](../../src/worker/supplier-invoices/service.ts#L534)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-invoices-service-ts-23363"></a>

### match · [worker/supplier-invoices/service.ts:552](../../src/worker/supplier-invoices/service.ts#L552)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-invoices-service-ts-24173"></a>

### match · [worker/supplier-invoices/service.ts:571](../../src/worker/supplier-invoices/service.ts#L571)

```ts
this.db
          .prepare(
            `SELECT i.business_date date FROM supplier_invoices i
          JOIN supplier_invoice_lines l ON l.invoice_id=i.id WHERE l.id IN (SELECT value FROM json_each(?))
          UNION SELECT p.business_date date FROM purchases p JOIN purchase_items l ON l.purchase_id=p.id
          WHERE l.id IN (SELECT value FROM json_each(?))`,
          )
          .all(lineIds, receiptIds)
```


<a id="src-worker-supplier-invoices-service-ts-24967"></a>

### match · [worker/supplier-invoices/service.ts:585](../../src/worker/supplier-invoices/service.ts#L585)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-invoices-service-ts-25204"></a>

### match · [worker/supplier-invoices/service.ts:590](../../src/worker/supplier-invoices/service.ts#L590)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.match','SUPPLIER_INVOICE_LINE',?,'{}',?,'Conciliación',?,?,?)",
          )
          .run(
            randomUUID(),
            input.allocations[0]!.invoiceLineId,
            JSON.stringify(input.allocations),
            actor.id,
            actor.name,
            now,
          )
```


<a id="src-worker-supplier-invoices-service-ts-26003"></a>

### invalidateUncertainCosts · [worker/supplier-invoices/service.ts:612](../../src/worker/supplier-invoices/service.ts#L612)

```ts
this.db
      .prepare(
        `SELECT id,product_id productId,unit,unit_cost_cents unitCostCents
      FROM purchase_items WHERE id IN (${receiptIds.map(() => '?').join(',')})`,
      )
      .all(...receiptIds)
```


<a id="src-worker-supplier-invoices-service-ts-27213"></a>

### detail · [worker/supplier-invoices/service.ts:642](../../src/worker/supplier-invoices/service.ts#L642)

```ts
this.db
      .prepare(
        'SELECT id,number,supplier_id supplierId,business_date businessDate,external_type externalType,external_number externalNumber,total_cents totalCents,balance_cents balanceCents,due_on dueOn,due_revision dueRevision,status FROM supplier_invoices WHERE id=?',
      )
      .get(id)
```


<a id="src-worker-supplier-invoices-service-ts-27667"></a>

### detail · [worker/supplier-invoices/service.ts:648](../../src/worker/supplier-invoices/service.ts#L648)

```ts
this.db
      .prepare(
        `SELECT l.id,l.position,l.product_id productId,p.name productName,p.sale_unit productUnit,l.quantity_base quantityBase,l.amount_cents amountCents,COALESCE(SUM(a.quantity_base),0) matchedBase,COALESCE(SUM(a.amount_cents),0) matchedCents,(SELECT e.after_json FROM audit_events e WHERE e.event_type='DETAIL' AND e.operation='supplierInvoices.costReview' AND e.entity_type='SUPPLIER_INVOICE_LINE' AND e.entity_id=l.id ORDER BY e.rowid DESC LIMIT 1) costReviewJson, EXISTS(SELECT 1 FROM supplier_invoice_inventory_valuations v WHERE v.invoice_line_id=l.id) inventoryValued, EXISTS(SELECT 1 FROM supplier_invoice_period_adjustments pa WHERE pa.invoice_line_id=l.id) periodRecognized FROM supplier_invoice_lines l LEFT JOIN products p ON p.id=l.product_id LEFT JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id WHERE l.invoice_id=? AND l.position>? GROUP BY l.id ORDER BY l.position LIMIT 101`,
      )
      .all(id, cursor)
```


<a id="src-worker-supplier-invoices-service-ts-29081"></a>

### detail · [worker/supplier-invoices/service.ts:668](../../src/worker/supplier-invoices/service.ts#L668)

```ts
this.db
          .prepare(
            `SELECT a.invoice_line_id lineId,a.quantity_base quantityBase,
          p.unit,p.unit_cost_cents unitCostCents FROM invoice_receipt_allocations a
          JOIN purchase_items p ON p.id=a.purchase_item_id
          WHERE a.invoice_line_id IN (${page.map(() => '?').join(',')})`,
          )
          .all(...page.map((line) => line.id))
```


<a id="src-worker-supplier-invoices-service-ts-32226"></a>

### list · [worker/supplier-invoices/service.ts:755](../../src/worker/supplier-invoices/service.ts#L755)

```ts
this.db
      .prepare(
        `SELECT id,number,supplier_id supplierId,business_date businessDate,external_type externalType,external_number externalNumber,total_cents totalCents,balance_cents balanceCents,due_on dueOn,due_revision dueRevision,status FROM supplier_invoices ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY number DESC LIMIT ?`,
      )
      .all(...args)
```


<a id="src-worker-supplier-invoices-service-ts-33683"></a>

### reverse · [worker/supplier-invoices/service.ts:790](../../src/worker/supplier-invoices/service.ts#L790)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-invoices-service-ts-34254"></a>

### reverse · [worker/supplier-invoices/service.ts:803](../../src/worker/supplier-invoices/service.ts#L803)

```ts
this.db
          .prepare(
            'SELECT total_cents,balance_cents,status,legacy_purchase_id,business_date FROM supplier_invoices WHERE id=?',
          )
          .get(input.invoiceId)
```


<a id="src-worker-supplier-invoices-service-ts-35274"></a>

### reverse · [worker/supplier-invoices/service.ts:825](../../src/worker/supplier-invoices/service.ts#L825)

```ts
this.db
            .prepare(
              'SELECT 1 FROM invoice_receipt_allocations a JOIN supplier_invoice_lines l ON l.id=a.invoice_line_id WHERE l.invoice_id=? LIMIT 1',
            )
            .get(input.invoiceId)
```


<a id="src-worker-supplier-invoices-service-ts-35608"></a>

### reverse · [worker/supplier-invoices/service.ts:832](../../src/worker/supplier-invoices/service.ts#L832)

```ts
this.db
          .prepare("UPDATE supplier_invoices SET status='REVERSED',balance_cents=0 WHERE id=?")
          .run(input.invoiceId)
```


<a id="src-worker-supplier-invoices-service-ts-35768"></a>

### reverse · [worker/supplier-invoices/service.ts:836](../../src/worker/supplier-invoices/service.ts#L836)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'",
            )
            .get()
```


<a id="src-worker-supplier-invoices-service-ts-36247"></a>

### reverse · [worker/supplier-invoices/service.ts:849](../../src/worker/supplier-invoices/service.ts#L849)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.reverse','SUPPLIER_INVOICE',?,?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceId,
            JSON.stringify({ status: 'POSTED', balanceCents: invoice.balance_cents }),
            JSON.stringify(result),
            input.reason,
            1,
            actor.id,
            actor.name,
            now,
          )
```


<a id="src-worker-supplier-invoices-service-ts-36854"></a>

### reverse · [worker/supplier-invoices/service.ts:864](../../src/worker/supplier-invoices/service.ts#L864)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-invoices-service-ts-37212"></a>

### assertReceiptCancelable · [worker/supplier-invoices/service.ts:875](../../src/worker/supplier-invoices/service.ts#L875)

```ts
this.db
      .prepare(
        `SELECT 1 FROM invoice_receipt_allocations a
      JOIN purchase_items pi ON pi.id=a.purchase_item_id
      JOIN supplier_invoice_lines il ON il.id=a.invoice_line_id
      JOIN supplier_invoices i ON i.id=il.invoice_id
      WHERE pi.purchase_id=? AND i.status='POSTED'
        AND (i.legacy_purchase_id IS NULL OR i.legacy_purchase_id<>?) LIMIT 1`,
      )
      .get(purchaseId, purchaseId)
```


<a id="src-worker-supplier-invoices-service-ts-38528"></a>

### setDueDate · [worker/supplier-invoices/service.ts:915](../../src/worker/supplier-invoices/service.ts#L915)

```ts
this.db
          .prepare(
            "SELECT balance_cents,due_on,due_revision FROM supplier_invoices WHERE id=? AND status='POSTED'",
          )
          .get(input.invoiceId)
```


<a id="src-worker-supplier-invoices-service-ts-39199"></a>

### setDueDate · [worker/supplier-invoices/service.ts:928](../../src/worker/supplier-invoices/service.ts#L928)

```ts
this.db
          .prepare('UPDATE supplier_invoices SET due_on=?,due_revision=? WHERE id=?')
          .run(input.dueOn, revision, input.invoiceId)
```


<a id="src-worker-supplier-invoices-service-ts-39357"></a>

### setDueDate · [worker/supplier-invoices/service.ts:931](../../src/worker/supplier-invoices/service.ts#L931)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.dueDate','SUPPLIER_INVOICE',?,?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceId,
            JSON.stringify({ dueOn: invoice.due_on }),
            JSON.stringify({ dueOn: input.dueOn }),
            input.reason,
            revision,
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-supplier-invoices-service-ts-40800"></a>

### create · [worker/supplier-invoices/service.ts:968](../../src/worker/supplier-invoices/service.ts#L968)

```ts
this.db
          .prepare(
            'SELECT id,payload_hash,total_cents FROM supplier_invoices WHERE operation_key=?',
          )
          .get(input.operationKey)
```


<a id="src-worker-supplier-invoices-service-ts-41378"></a>

### create · [worker/supplier-invoices/service.ts:982](../../src/worker/supplier-invoices/service.ts#L982)

```ts
this.db
          .prepare("SELECT mode FROM business_features WHERE feature_key='PURCHASE_INVOICING'")
          .get()
```


<a id="src-worker-supplier-invoices-service-ts-42258"></a>

### create · [worker/supplier-invoices/service.ts:1003](../../src/worker/supplier-invoices/service.ts#L1003)

```ts
this.db.prepare(
            "SELECT 1 FROM purchase_items i JOIN purchases p ON p.id=i.purchase_id WHERE i.id=? AND p.receipt_only=1 AND p.status='RECEIVED'",
          )
```


<a id="src-worker-supplier-invoices-service-ts-42866"></a>

### create · [worker/supplier-invoices/service.ts:1017](../../src/worker/supplier-invoices/service.ts#L1017)

```ts
this.db
          .prepare('SELECT id FROM parties WHERE id=? AND is_supplier=1 AND active=1')
          .get(input.supplierId)
```


<a id="src-worker-supplier-invoices-service-ts-43119"></a>

### create · [worker/supplier-invoices/service.ts:1021](../../src/worker/supplier-invoices/service.ts#L1021)

```ts
this.db
          .prepare(
            'SELECT id FROM supplier_invoices WHERE supplier_id=? AND external_type=? AND external_number=?',
          )
          .get(input.supplierId, input.externalType, input.externalNumber)
```


<a id="src-worker-supplier-invoices-service-ts-43537"></a>

### create · [worker/supplier-invoices/service.ts:1030](../../src/worker/supplier-invoices/service.ts#L1030)

```ts
this.db.prepare('SELECT COALESCE(MAX(number),0)+1 n FROM supplier_invoices').get()
```


<a id="src-worker-supplier-invoices-service-ts-43681"></a>

### create · [worker/supplier-invoices/service.ts:1034](../../src/worker/supplier-invoices/service.ts#L1034)

```ts
this.db
          .prepare(
            "INSERT INTO supplier_invoices(id,number,supplier_id,external_type,external_number,business_date,due_on,total_cents,balance_cents,status,operation_key,payload_hash,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?,'POSTED',?,?,?,?)",
          )
          .run(
            id,
            number,
            input.supplierId,
            input.externalType,
            input.externalNumber,
            input.businessDate,
            input.dueOn ?? null,
            input.amountCents,
            input.amountCents,
            input.operationKey,
            hash,
            actor.id,
            new Date().toISOString(),
          )
```


<a id="src-worker-supplier-invoices-service-ts-44423"></a>

### create · [worker/supplier-invoices/service.ts:1054](../../src/worker/supplier-invoices/service.ts#L1054)

```ts
this.db.prepare(
            'INSERT INTO supplier_invoice_lines(id,invoice_id,position,product_id,quantity_base,amount_cents) VALUES (?,?,?,?,?,?)',
          )
```


<a id="src-worker-supplier-invoices-service-ts-45288"></a>

### create · [worker/supplier-invoices/service.ts:1074](../../src/worker/supplier-invoices/service.ts#L1074)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.create','SUPPLIER_INVOICE',?,'{}',?,'Registro de factura',1,?,?,?)",
          )
          .run(
            randomUUID(),
            id,
            JSON.stringify({ supplierId: input.supplierId, totalCents: input.amountCents }),
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```
