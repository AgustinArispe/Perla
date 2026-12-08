# Consultas · supplier-returns

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-supplier-returns-service-ts-2065"></a>

### returnPhysical · [worker/supplier-returns/service.ts:48](../../src/worker/supplier-returns/service.ts#L48)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-2626"></a>

### returnPhysical · [worker/supplier-returns/service.ts:59](../../src/worker/supplier-returns/service.ts#L59)

```ts
this.db
          .prepare(
            `SELECT l.quantity_base,l.return_id,l.lot_id,l.purchase_item_id,
        pi.product_id,r.status,r.location_id FROM supplier_return_lines l
        JOIN supplier_returns r ON r.id=l.return_id JOIN purchase_items pi ON pi.id=l.purchase_item_id
        WHERE l.id=?`,
          )
          .get(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-3521"></a>

### returnPhysical · [worker/supplier-returns/service.ts:82](../../src/worker/supplier-returns/service.ts#L82)

```ts
this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED','RETURNED')",
          )
          .all(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-5832"></a>

### returnPhysical · [worker/supplier-returns/service.ts:136](../../src/worker/supplier-returns/service.ts#L136)

```ts
this.db
          .prepare(
            "INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,'RETURNED',?,?,?,?,?)",
          )
          .run(
            id,
            input.returnLineId,
            input.quantityBase,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          )
```


<a id="src-worker-supplier-returns-service-ts-6282"></a>

### returnPhysical · [worker/supplier-returns/service.ts:149](../../src/worker/supplier-returns/service.ts#L149)

```ts
this.db
          .prepare(
            "SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base>COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED','RETURNED')),0) LIMIT 1",
          )
          .get(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-6663"></a>

### returnPhysical · [worker/supplier-returns/service.ts:155](../../src/worker/supplier-returns/service.ts#L155)

```ts
this.db
            .prepare(
              "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
            )
            .run(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-6907"></a>

### returnPhysical · [worker/supplier-returns/service.ts:161](../../src/worker/supplier-returns/service.ts#L161)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(response), now)
```


<a id="src-worker-supplier-returns-service-ts-8207"></a>

### creditHistory · [worker/supplier-returns/service.ts:195](../../src/worker/supplier-returns/service.ts#L195)

```ts
this.db
      .prepare(
        `SELECT a.id,a.invoice_id invoiceId,i.number invoiceNumber,a.amount_cents amountCents,
      a.created_at_utc createdAt, CASE WHEN a.reversed_at_utc IS NULL THEN 0 ELSE 1 END reversed,a.reversal_reason reversalReason
      FROM supplier_return_credit_applications a JOIN supplier_invoices i ON i.id=a.invoice_id
      WHERE a.credit_id=@creditId ${cursor ? 'AND (a.created_at_utc<@createdAt OR (a.created_at_utc=@createdAt AND a.id<@id))' : ''}
      ORDER BY a.created_at_utc DESC,a.id DESC LIMIT @limit`,
      )
      .all({ creditId: input.creditId, ...(cursor ?? {}), limit: input.limit + 1 })
```


<a id="src-worker-supplier-returns-service-ts-9965"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:238](../../src/worker/supplier-returns/service.ts#L238)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-10590"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:252](../../src/worker/supplier-returns/service.ts#L252)

```ts
this.db
          .prepare(
            'SELECT credit_id,invoice_id,amount_cents FROM supplier_return_credit_applications WHERE id=?',
          )
          .get(input.applicationId)
```


<a id="src-worker-supplier-returns-service-ts-10913"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:260](../../src/worker/supplier-returns/service.ts#L260)

```ts
this.db
            .prepare(
              'SELECT 1 FROM supplier_return_credit_applications WHERE id=? AND reversed_at_utc IS NOT NULL',
            )
            .get(input.applicationId)
```


<a id="src-worker-supplier-returns-service-ts-11233"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:267](../../src/worker/supplier-returns/service.ts#L267)

```ts
this.db
          .prepare(
            "UPDATE supplier_invoices SET balance_cents=balance_cents+? WHERE id=? AND status='POSTED' AND balance_cents+?<=total_cents",
          )
          .run(application.amount_cents, application.invoice_id, application.amount_cents)
```


<a id="src-worker-supplier-returns-service-ts-11652"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:274](../../src/worker/supplier-returns/service.ts#L274)

```ts
this.db
          .prepare(
            'UPDATE supplier_return_credit_balances SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=amount_cents',
          )
          .run(application.amount_cents, application.credit_id, application.amount_cents)
```


<a id="src-worker-supplier-returns-service-ts-12089"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:282](../../src/worker/supplier-returns/service.ts#L282)

```ts
this.db
          .prepare(
            'UPDATE supplier_return_credit_applications SET reversal_reason=?,reversal_actor_user_id=?,reversed_at_utc=? WHERE id=? AND reversed_at_utc IS NULL',
          )
          .run(input.reason, actor.id, now, input.applicationId)
```


<a id="src-worker-supplier-returns-service-ts-12380"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:288](../../src/worker/supplier-returns/service.ts#L288)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
```


<a id="src-worker-supplier-returns-service-ts-12787"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:300](../../src/worker/supplier-returns/service.ts#L300)

```ts
this.db
            .prepare('SELECT balance_cents FROM supplier_return_credit_balances WHERE id=?')
            .get(application.credit_id)
```


<a id="src-worker-supplier-returns-service-ts-13030"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:305](../../src/worker/supplier-returns/service.ts#L305)

```ts
this.db
            .prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?')
            .get(application.invoice_id)
```


<a id="src-worker-supplier-returns-service-ts-13288"></a>

### reverseCreditApplication · [worker/supplier-returns/service.ts:310](../../src/worker/supplier-returns/service.ts#L310)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-returns-service-ts-14244"></a>

### resolveCreditBalance · [worker/supplier-returns/service.ts:337](../../src/worker/supplier-returns/service.ts#L337)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-14871"></a>

### resolveCreditBalance · [worker/supplier-returns/service.ts:352](../../src/worker/supplier-returns/service.ts#L352)

```ts
this.db
          .prepare(
            'SELECT l.quantity_base,l.return_id,r.status,r.supplier_id FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id WHERE l.id=?',
          )
          .get(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-15376"></a>

### resolveCreditBalance · [worker/supplier-returns/service.ts:361](../../src/worker/supplier-returns/service.ts#L361)

```ts
this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')",
          )
          .all(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-15876"></a>

### resolveCreditBalance · [worker/supplier-returns/service.ts:372](../../src/worker/supplier-returns/service.ts#L372)

```ts
this.db
          .prepare(
            "INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,amount_cents,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,'CREDIT',?,?,?,?,?,?)",
          )
          .run(
            id,
            input.returnLineId,
            input.quantityBase,
            input.amountCents,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          )
```


<a id="src-worker-supplier-returns-service-ts-16351"></a>

### resolveCreditBalance · [worker/supplier-returns/service.ts:386](../../src/worker/supplier-returns/service.ts#L386)

```ts
this.db
          .prepare(
            'INSERT INTO supplier_return_credit_balances(id,supplier_id,amount_cents,balance_cents) VALUES (?,?,?,?)',
          )
          .run(id, line.supplier_id, input.amountCents, input.amountCents)
```


<a id="src-worker-supplier-returns-service-ts-16613"></a>

### resolveCreditBalance · [worker/supplier-returns/service.ts:391](../../src/worker/supplier-returns/service.ts#L391)

```ts
this.db
          .prepare(
            "SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base > COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')),0) LIMIT 1",
          )
          .get(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-16985"></a>

### resolveCreditBalance · [worker/supplier-returns/service.ts:397](../../src/worker/supplier-returns/service.ts#L397)

```ts
this.db
            .prepare(
              "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
            )
            .run(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-17259"></a>

### resolveCreditBalance · [worker/supplier-returns/service.ts:403](../../src/worker/supplier-returns/service.ts#L403)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-returns-service-ts-18150"></a>

### applyCreditBalance · [worker/supplier-returns/service.ts:425](../../src/worker/supplier-returns/service.ts#L425)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-18838"></a>

### applyCreditBalance · [worker/supplier-returns/service.ts:443](../../src/worker/supplier-returns/service.ts#L443)

```ts
this.db
          .prepare(
            'SELECT supplier_id,balance_cents FROM supplier_return_credit_balances WHERE id=?',
          )
          .get(input.creditId)
```


<a id="src-worker-supplier-returns-service-ts-19241"></a>

### applyCreditBalance · [worker/supplier-returns/service.ts:450](../../src/worker/supplier-returns/service.ts#L450)

```ts
this.db
          .prepare(
            "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND supplier_id=? AND status='POSTED' AND balance_cents>=?",
          )
          .run(input.amountCents, input.invoiceId, credit.supplier_id, input.amountCents)
```


<a id="src-worker-supplier-returns-service-ts-19709"></a>

### applyCreditBalance · [worker/supplier-returns/service.ts:460](../../src/worker/supplier-returns/service.ts#L460)

```ts
this.db
          .prepare(
            'UPDATE supplier_return_credit_balances SET balance_cents=balance_cents-? WHERE id=?',
          )
          .run(input.amountCents, input.creditId)
```


<a id="src-worker-supplier-returns-service-ts-19982"></a>

### applyCreditBalance · [worker/supplier-returns/service.ts:467](../../src/worker/supplier-returns/service.ts#L467)

```ts
this.db
          .prepare(
            'INSERT INTO supplier_return_credit_applications(id,credit_id,invoice_id,amount_cents,operation_key,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.creditId,
            input.invoiceId,
            input.amountCents,
            input.operationKey,
            actor.id,
            now,
          )
```


<a id="src-worker-supplier-returns-service-ts-20416"></a>

### applyCreditBalance · [worker/supplier-returns/service.ts:481](../../src/worker/supplier-returns/service.ts#L481)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
```


<a id="src-worker-supplier-returns-service-ts-20832"></a>

### applyCreditBalance · [worker/supplier-returns/service.ts:493](../../src/worker/supplier-returns/service.ts#L493)

```ts
this.db
          .prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?')
          .get(input.invoiceId)
```


<a id="src-worker-supplier-returns-service-ts-21163"></a>

### applyCreditBalance · [worker/supplier-returns/service.ts:501](../../src/worker/supplier-returns/service.ts#L501)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-returns-service-ts-23096"></a>

### list · [worker/supplier-returns/service.ts:560](../../src/worker/supplier-returns/service.ts#L560)

```ts
this.db
      .prepare(
        `SELECT id,supplier_id supplierId,status,reason,created_at_utc createdAt,revision FROM supplier_returns
      WHERE supplier_id=@supplierId ${input.status ? 'AND status=@status' : ''}
      ${cursor ? 'AND (created_at_utc < @createdAt OR (created_at_utc=@createdAt AND id<@id))' : ''}
      ORDER BY created_at_utc DESC,id DESC LIMIT @limit`,
      )
      .all({
        supplierId: input.supplierId,
        ...(input.status ? { status: input.status } : {}),
        ...(cursor ? { createdAt: cursor.createdAt, id: cursor.id } : {}),
        limit: limit + 1,
      })
```


<a id="src-worker-supplier-returns-service-ts-25035"></a>

### detail · [worker/supplier-returns/service.ts:627](../../src/worker/supplier-returns/service.ts#L627)

```ts
this.db
      .prepare(
        'SELECT id,supplier_id supplierId,status,reason,revision FROM supplier_returns WHERE id=?',
      )
      .get(id)
```


<a id="src-worker-supplier-returns-service-ts-25393"></a>

### detail · [worker/supplier-returns/service.ts:635](../../src/worker/supplier-returns/service.ts#L635)

```ts
this.db
      .prepare(
        `SELECT l.id,l.purchase_item_id purchaseItemId,pi.product_id productId,pi.name,pi.unit,l.lot_id lotId,l.quantity_base quantityBase,
      l.quantity_base-COALESCE(SUM(CASE WHEN s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED') THEN s.quantity_base ELSE 0 END),0) remainingBase
      FROM supplier_return_lines l JOIN purchase_items pi ON pi.id=l.purchase_item_id LEFT JOIN supplier_return_settlements s ON s.return_line_id=l.id
      WHERE l.return_id=? GROUP BY l.id ORDER BY l.id`,
      )
      .all(id)
```


<a id="src-worker-supplier-returns-service-ts-26178"></a>

### detail · [worker/supplier-returns/service.ts:652](../../src/worker/supplier-returns/service.ts#L652)

```ts
this.db
      .prepare(
        `SELECT s.id,s.return_line_id returnLineId,s.kind,s.quantity_base quantityBase,s.amount_cents amountCents,s.invoice_id invoiceId,s.replacement_item_id replacementItemId,s.reason,s.created_at_utc createdAt
      FROM supplier_return_settlements s JOIN supplier_return_lines l ON l.id=s.return_line_id
      WHERE l.return_id=? ORDER BY s.created_at_utc DESC,s.id DESC LIMIT 101`,
      )
      .all(id)
```


<a id="src-worker-supplier-returns-service-ts-27501"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:685](../../src/worker/supplier-returns/service.ts#L685)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-28106"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:699](../../src/worker/supplier-returns/service.ts#L699)

```ts
this.db
          .prepare(
            'SELECT l.quantity_base,l.return_id,r.status,r.supplier_id,pi.product_id FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id JOIN purchase_items pi ON pi.id=l.purchase_item_id WHERE l.id=?',
          )
          .get(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-28782"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:714](../../src/worker/supplier-returns/service.ts#L714)

```ts
this.db
          .prepare(
            'SELECT pi.quantity_base,pi.product_id,p.supplier_id,p.status,p.stock_applied,p.receipt_only FROM purchase_items pi JOIN purchases p ON p.id=pi.purchase_id WHERE pi.id=?',
          )
          .get(input.replacementItemId)
```


<a id="src-worker-supplier-returns-service-ts-29885"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:742](../../src/worker/supplier-returns/service.ts#L742)

```ts
this.db
            .prepare('SELECT 1 FROM invoice_receipt_allocations WHERE purchase_item_id=?')
            .get(input.replacementItemId)
```


<a id="src-worker-supplier-returns-service-ts-30039"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:745](../../src/worker/supplier-returns/service.ts#L745)

```ts
this.db
            .prepare('SELECT 1 FROM supplier_return_settlements WHERE replacement_item_id=?')
            .get(input.replacementItemId)
```


<a id="src-worker-supplier-returns-service-ts-30312"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:750](../../src/worker/supplier-returns/service.ts#L750)

```ts
this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')",
          )
          .all(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-30813"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:761](../../src/worker/supplier-returns/service.ts#L761)

```ts
this.db
          .prepare(
            "INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,replacement_item_id,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,'REPLACEMENT',?,?,?,?,?,?)",
          )
          .run(
            id,
            input.returnLineId,
            input.quantityBase,
            input.replacementItemId,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          )
```


<a id="src-worker-supplier-returns-service-ts-31325"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:775](../../src/worker/supplier-returns/service.ts#L775)

```ts
this.db
          .prepare(
            "SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base > COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')),0) LIMIT 1",
          )
          .get(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-31697"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:781](../../src/worker/supplier-returns/service.ts#L781)

```ts
this.db
            .prepare(
              "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
            )
            .run(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-31950"></a>

### resolveReplacement · [worker/supplier-returns/service.ts:787](../../src/worker/supplier-returns/service.ts#L787)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-returns-service-ts-32908"></a>

### resolveCredit · [worker/supplier-returns/service.ts:810](../../src/worker/supplier-returns/service.ts#L810)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-33543"></a>

### resolveCredit · [worker/supplier-returns/service.ts:825](../../src/worker/supplier-returns/service.ts#L825)

```ts
this.db
          .prepare(
            'SELECT l.quantity_base,l.return_id,r.status,r.supplier_id FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id WHERE l.id=?',
          )
          .get(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-34048"></a>

### resolveCredit · [worker/supplier-returns/service.ts:834](../../src/worker/supplier-returns/service.ts#L834)

```ts
this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')",
          )
          .all(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-34490"></a>

### resolveCredit · [worker/supplier-returns/service.ts:843](../../src/worker/supplier-returns/service.ts#L843)

```ts
this.db
          .prepare(
            "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND supplier_id=? AND status='POSTED' AND balance_cents>=?",
          )
          .run(input.amountCents, input.invoiceId, line.supplier_id, input.amountCents)
```


<a id="src-worker-supplier-returns-service-ts-34977"></a>

### resolveCredit · [worker/supplier-returns/service.ts:853](../../src/worker/supplier-returns/service.ts#L853)

```ts
this.db
          .prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?')
          .get(input.invoiceId)
```


<a id="src-worker-supplier-returns-service-ts-35207"></a>

### resolveCredit · [worker/supplier-returns/service.ts:858](../../src/worker/supplier-returns/service.ts#L858)

```ts
this.db
          .prepare(
            "INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,amount_cents,invoice_id,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,'CREDIT',?,?,?,?,?,?,?)",
          )
          .run(
            id,
            input.returnLineId,
            input.quantityBase,
            input.amountCents,
            input.invoiceId,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          )
```


<a id="src-worker-supplier-returns-service-ts-35739"></a>

### resolveCredit · [worker/supplier-returns/service.ts:874](../../src/worker/supplier-returns/service.ts#L874)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
```


<a id="src-worker-supplier-returns-service-ts-36150"></a>

### resolveCredit · [worker/supplier-returns/service.ts:886](../../src/worker/supplier-returns/service.ts#L886)

```ts
this.db
          .prepare(
            "SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base > COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')),0) LIMIT 1",
          )
          .get(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-36522"></a>

### resolveCredit · [worker/supplier-returns/service.ts:892](../../src/worker/supplier-returns/service.ts#L892)

```ts
this.db
            .prepare(
              "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
            )
            .run(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-36819"></a>

### resolveCredit · [worker/supplier-returns/service.ts:898](../../src/worker/supplier-returns/service.ts#L898)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-returns-service-ts-37812"></a>

### resolveNonfinancial · [worker/supplier-returns/service.ts:919](../../src/worker/supplier-returns/service.ts#L919)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-38417"></a>

### resolveNonfinancial · [worker/supplier-returns/service.ts:933](../../src/worker/supplier-returns/service.ts#L933)

```ts
this.db
          .prepare(
            'SELECT l.quantity_base,l.return_id,r.status FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id WHERE l.id=?',
          )
          .get(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-38875"></a>

### resolveNonfinancial · [worker/supplier-returns/service.ts:941](../../src/worker/supplier-returns/service.ts#L941)

```ts
this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')",
          )
          .all(input.returnLineId)
```


<a id="src-worker-supplier-returns-service-ts-39577"></a>

### resolveNonfinancial · [worker/supplier-returns/service.ts:955](../../src/worker/supplier-returns/service.ts#L955)

```ts
this.db
          .prepare(
            'INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.returnLineId,
            input.kind,
            input.quantityBase,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          )
```


<a id="src-worker-supplier-returns-service-ts-40100"></a>

### resolveNonfinancial · [worker/supplier-returns/service.ts:970](../../src/worker/supplier-returns/service.ts#L970)

```ts
this.db
            .prepare(
              `SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base > COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')),0) LIMIT 1`,
            )
            .get(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-40484"></a>

### resolveNonfinancial · [worker/supplier-returns/service.ts:976](../../src/worker/supplier-returns/service.ts#L976)

```ts
this.db
              .prepare(
                "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
              )
              .run(line.return_id)
```


<a id="src-worker-supplier-returns-service-ts-40755"></a>

### resolveNonfinancial · [worker/supplier-returns/service.ts:983](../../src/worker/supplier-returns/service.ts#L983)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now)
```


<a id="src-worker-supplier-returns-service-ts-41590"></a>

### send · [worker/supplier-returns/service.ts:1002](../../src/worker/supplier-returns/service.ts#L1002)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-42163"></a>

### send · [worker/supplier-returns/service.ts:1013](../../src/worker/supplier-returns/service.ts#L1013)

```ts
this.db
          .prepare('SELECT status,revision,reason FROM supplier_returns WHERE id=?')
          .get(input.returnId)
```


<a id="src-worker-supplier-returns-service-ts-42577"></a>

### send · [worker/supplier-returns/service.ts:1019](../../src/worker/supplier-returns/service.ts#L1019)

```ts
this.db.prepare('SELECT 1 FROM locations WHERE id=? AND active=1').get(input.locationId)
```


<a id="src-worker-supplier-returns-service-ts-42781"></a>

### send · [worker/supplier-returns/service.ts:1022](../../src/worker/supplier-returns/service.ts#L1022)

```ts
this.db
          .prepare(
            `SELECT l.id,l.quantity_base,l.lot_id,l.purchase_item_id,pi.product_id,pi.quantity_base received,p.status purchase_status
         FROM supplier_return_lines l JOIN purchase_items pi ON pi.id=l.purchase_item_id JOIN purchases p ON p.id=pi.purchase_id WHERE l.return_id=? ORDER BY l.id`,
          )
          .all(input.returnId)
```


<a id="src-worker-supplier-returns-service-ts-44138"></a>

### send · [worker/supplier-returns/service.ts:1051](../../src/worker/supplier-returns/service.ts#L1051)

```ts
this.db
              .prepare('SELECT 1 FROM lot_product_settings WHERE product_id=? AND enabled=1')
              .get(product.id)
```


<a id="src-worker-supplier-returns-service-ts-44508"></a>

### send · [worker/supplier-returns/service.ts:1060](../../src/worker/supplier-returns/service.ts#L1060)

```ts
this.db
            .prepare(
              `SELECT COALESCE(SUM(l.quantity_base - COALESCE((SELECT SUM(s.quantity_base)
                FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind='RETURNED'),0)),0) n
               FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id
               WHERE l.purchase_item_id=? AND r.status IN ('SENT','CLOSED')`,
            )
            .get(line.purchase_item_id)
```


<a id="src-worker-supplier-returns-service-ts-47033"></a>

### send · [worker/supplier-returns/service.ts:1115](../../src/worker/supplier-returns/service.ts#L1115)

```ts
this.db
          .prepare(
            "UPDATE supplier_returns SET status='SENT',location_id=?,revision=revision+1 WHERE id=?",
          )
          .run(input.locationId, input.returnId)
```


<a id="src-worker-supplier-returns-service-ts-47382"></a>

### send · [worker/supplier-returns/service.ts:1125](../../src/worker/supplier-returns/service.ts#L1125)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), new Date().toISOString())
```


<a id="src-worker-supplier-returns-service-ts-48250"></a>

### cancelDraft · [worker/supplier-returns/service.ts:1144](../../src/worker/supplier-returns/service.ts#L1144)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-supplier-returns-service-ts-48835"></a>

### cancelDraft · [worker/supplier-returns/service.ts:1158](../../src/worker/supplier-returns/service.ts#L1158)

```ts
this.db
          .prepare(
            "UPDATE supplier_returns SET status='CANCELLED',cancellation_reason=?,revision=revision+1 WHERE id=? AND status='DRAFT' AND revision=?",
          )
          .run(input.reason, input.returnId, input.expectedRevision)
```


<a id="src-worker-supplier-returns-service-ts-49432"></a>

### cancelDraft · [worker/supplier-returns/service.ts:1173](../../src/worker/supplier-returns/service.ts#L1173)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), new Date().toISOString())
```


<a id="src-worker-supplier-returns-service-ts-50238"></a>

### createDraft · [worker/supplier-returns/service.ts:1191](../../src/worker/supplier-returns/service.ts#L1191)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM supplier_returns WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-supplier-returns-service-ts-51086"></a>

### createDraft · [worker/supplier-returns/service.ts:1209](../../src/worker/supplier-returns/service.ts#L1209)

```ts
this.db
            .prepare(
              'SELECT pi.quantity_base,p.supplier_id,p.status FROM purchase_items pi JOIN purchases p ON p.id=pi.purchase_id WHERE pi.id=?',
            )
            .get(line.purchaseItemId)
```


<a id="src-worker-supplier-returns-service-ts-51957"></a>

### createDraft · [worker/supplier-returns/service.ts:1225](../../src/worker/supplier-returns/service.ts#L1225)

```ts
this.db
              .prepare(
                'SELECT 1 FROM lot_movements WHERE purchase_item_id=? AND lot_id=? AND delta_base>0',
              )
              .get(line.purchaseItemId, line.lotId)
```


<a id="src-worker-supplier-returns-service-ts-52322"></a>

### createDraft · [worker/supplier-returns/service.ts:1234](../../src/worker/supplier-returns/service.ts#L1234)

```ts
this.db
          .prepare(
            "INSERT INTO supplier_returns(id,supplier_id,status,reason,operation_key,payload_hash,actor_user_id,created_at_utc) VALUES (?,?,'DRAFT',?,?,?,?,?)",
          )
          .run(
            id,
            input.supplierId,
            input.reason,
            input.operationKey,
            hash,
            actor.id,
            new Date().toISOString(),
          )
```


<a id="src-worker-supplier-returns-service-ts-52757"></a>

### createDraft · [worker/supplier-returns/service.ts:1247](../../src/worker/supplier-returns/service.ts#L1247)

```ts
this.db.prepare(
          'INSERT INTO supplier_return_lines(id,return_id,purchase_item_id,lot_id,quantity_base) VALUES (?,?,?,?,?)',
        )
```
