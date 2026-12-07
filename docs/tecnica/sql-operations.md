# Consultas · operations

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-operations-cash-ts-1694"></a>

### detail · [worker/operations/cash.ts:42](../../src/worker/operations/cash.ts#L42)

```ts
this.db.prepare(shiftSql + ' WHERE id=?').get(id)
```


<a id="src-worker-operations-cash-ts-2154"></a>

### current · [worker/operations/cash.ts:52](../../src/worker/operations/cash.ts#L52)

```ts
this.db
      .prepare(shiftSql + " WHERE terminal_id=? AND status='OPEN'")
      .get(terminalId)
```


<a id="src-worker-operations-cash-ts-2631"></a>

### active · [worker/operations/cash.ts:65](../../src/worker/operations/cash.ts#L65)

```ts
this.db.prepare('SELECT active FROM terminals WHERE id=?').get(id)
```


<a id="src-worker-operations-cash-ts-3236"></a>

### replay · [worker/operations/cash.ts:83](../../src/worker/operations/cash.ts#L83)

```ts
this.db
            .prepare(
              'SELECT shift_id AS id,payload_hash AS hash FROM register_movements WHERE operation_key=?',
            )
            .get(key)
```


<a id="src-worker-operations-cash-ts-3418"></a>

### replay · [worker/operations/cash.ts:88](../../src/worker/operations/cash.ts#L88)

```ts
this.db
            .prepare(`SELECT id,${kind}_hash AS hash FROM register_shifts WHERE ${kind}_key=?`)
            .get(key)
```


<a id="src-worker-operations-cash-ts-3580"></a>

### replay · [worker/operations/cash.ts:92](../../src/worker/operations/cash.ts#L92)

```ts
this.db
        .prepare(
          'SELECT id FROM register_shifts WHERE open_key=? OR close_key=? UNION ALL SELECT id FROM register_movements WHERE operation_key=?',
        )
        .get(key, key, key)
```


<a id="src-worker-operations-cash-ts-4142"></a>

### replay · [worker/operations/cash.ts:105](../../src/worker/operations/cash.ts#L105)

```ts
this.db
          .prepare(
            'SELECT id,shift_id AS shiftId,kind,amount_cents AS amountCents,reason,actor_user_id AS actorUserId,created_at_utc AS createdAt FROM register_movements WHERE operation_key=?',
          )
          .get(key)
```


<a id="src-worker-operations-cash-ts-5140"></a>

### open · [worker/operations/cash.ts:127](../../src/worker/operations/cash.ts#L127)

```ts
this.db
          .prepare(
            "INSERT INTO register_shifts(id,terminal_id,status,opening_cash_cents,opened_by,opened_at_utc,open_key,open_hash) VALUES (?,?,'OPEN',?,?,?,?,?)",
          )
          .run(
            id,
            input.terminalId,
            input.openingCashCents,
            a.id,
            new Date().toISOString(),
            input.operationKey,
            h,
          )
```


<a id="src-worker-operations-cash-ts-5727"></a>

### expected · [worker/operations/cash.ts:147](../../src/worker/operations/cash.ts#L147)

```ts
this.db
        .prepare(
          "SELECT COALESCE(SUM(p.amount_cents),0) AS n FROM sale_order_payments p JOIN sale_orders s ON s.id=p.sale_id WHERE s.register_shift_id=? AND p.method='CASH'",
        )
        .get(s.id)
```


<a id="src-worker-operations-cash-ts-6007"></a>

### expected · [worker/operations/cash.ts:154](../../src/worker/operations/cash.ts#L154)

```ts
this.db
        .prepare(
          "SELECT COALESCE(SUM(CASE WHEN kind='IN' THEN amount_cents ELSE -amount_cents END),0) AS n FROM register_movements WHERE shift_id=?",
        )
        .get(s.id)
```


<a id="src-worker-operations-cash-ts-6994"></a>

### close · [worker/operations/cash.ts:177](../../src/worker/operations/cash.ts#L177)

```ts
this.db
          .prepare('SELECT body_json FROM checkout_drafts WHERE id=?')
          .get(s.openedBy)
```


<a id="src-worker-operations-cash-ts-7362"></a>

### close · [worker/operations/cash.ts:183](../../src/worker/operations/cash.ts#L183)

```ts
this.db
          .prepare(
            "UPDATE register_shifts SET status='CLOSED',closed_by=?,closed_at_utc=?,counted_cash_cents=?,expected_cash_cents=?,difference_cents=?,revision=revision+1,close_key=?,close_hash=? WHERE id=?",
          )
          .run(
            a.id,
            new Date().toISOString(),
            input.countedCashCents,
            expected,
            input.countedCashCents - expected,
            input.operationKey,
            h,
            s.id,
          )
```


<a id="src-worker-operations-cash-ts-8646"></a>

### movement · [worker/operations/cash.ts:224](../../src/worker/operations/cash.ts#L224)

```ts
this.db
          .prepare(
            'INSERT INTO register_movements(id,shift_id,kind,amount_cents,reason,actor_user_id,created_at_utc,operation_key,payload_hash) VALUES (?,?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.shiftId,
            input.kind,
            input.amountCents,
            input.reason,
            a.id,
            new Date().toISOString(),
            input.operationKey,
            h,
          )
```


<a id="src-worker-operations-cash-ts-9624"></a>

### supplierPayment · [worker/operations/cash.ts:256](../../src/worker/operations/cash.ts#L256)

```ts
this.db
      .prepare('SELECT id,shift_id AS shiftId FROM register_movements WHERE supplier_payment_id=?')
      .get(input.supplierPaymentId)
```


<a id="src-worker-operations-cash-ts-9936"></a>

### supplierPayment · [worker/operations/cash.ts:262](../../src/worker/operations/cash.ts#L262)

```ts
this.db
      .prepare(
        "INSERT INTO register_movements(id,shift_id,kind,amount_cents,reason,actor_user_id,created_at_utc,operation_key,payload_hash,supplier_payment_id) VALUES (?,?,'OUT',?,?,?,?,?,?,?)",
      )
      .run(
        id,
        shift.id,
        input.amountCents,
        `Pago a ${input.supplierName}`,
        a.id,
        new Date().toISOString(),
        input.operationKey,
        operationHash(input),
        input.supplierPaymentId,
      )
```


<a id="src-worker-operations-cash-ts-10864"></a>

### customerCollection · [worker/operations/cash.ts:291](../../src/worker/operations/cash.ts#L291)

```ts
this.db
      .prepare(
        'SELECT id,shift_id AS shiftId FROM register_movements WHERE customer_collection_id=?',
      )
      .get(input.customerCollectionId)
```


<a id="src-worker-operations-cash-ts-11195"></a>

### customerCollection · [worker/operations/cash.ts:299](../../src/worker/operations/cash.ts#L299)

```ts
this.db
      .prepare(
        "INSERT INTO register_movements(id,shift_id,kind,amount_cents,reason,actor_user_id,created_at_utc,operation_key,payload_hash,customer_collection_id) VALUES (?,?,'IN',?,?,?,?,?,?,?)",
      )
      .run(
        id,
        shift.id,
        input.amountCents,
        `Cobro de ${input.customerName}`,
        a.id,
        new Date().toISOString(),
        input.operationKey,
        operationHash(input),
        input.customerCollectionId,
      )
```


<a id="src-worker-operations-cash-ts-12095"></a>

### refund · [worker/operations/cash.ts:323](../../src/worker/operations/cash.ts#L323)

```ts
this.db
      .prepare('SELECT register_shift_id FROM sale_orders WHERE id=?')
      .get(sale.id)
```


<a id="src-worker-operations-cash-ts-12318"></a>

### refund · [worker/operations/cash.ts:327](../../src/worker/operations/cash.ts#L327)

```ts
this.db
      .prepare(
        "SELECT id,shift_id AS shiftId FROM register_movements WHERE sale_id=? AND kind='REFUND'",
      )
      .get(sale.id)
```


<a id="src-worker-operations-cash-ts-12586"></a>

### refund · [worker/operations/cash.ts:335](../../src/worker/operations/cash.ts#L335)

```ts
this.db
      .prepare(
        "INSERT INTO register_movements(id,shift_id,kind,amount_cents,reason,actor_user_id,created_at_utc,operation_key,payload_hash,sale_id) VALUES (?,?,'REFUND',?,?,?,?,?,?,?)",
      )
      .run(
        id,
        s.id,
        amount,
        'Reintegro de venta ' + sale.number,
        a.id,
        new Date().toISOString(),
        randomUUID(),
        operationHash({ saleId: sale.id, shiftId: s.id, amount }),
        sale.id,
      )
```


<a id="src-worker-operations-cash-ts-13446"></a>

### partialRefund · [worker/operations/cash.ts:357](../../src/worker/operations/cash.ts#L357)

```ts
this.db
      .prepare(
        "SELECT id,shift_id AS shiftId FROM register_movements WHERE return_id=? AND kind='REFUND'",
      )
      .get(saleReturn.id)
```


<a id="src-worker-operations-cash-ts-13773"></a>

### partialRefund · [worker/operations/cash.ts:365](../../src/worker/operations/cash.ts#L365)

```ts
this.db
      .prepare(
        "INSERT INTO register_movements(id,shift_id,kind,amount_cents,reason,actor_user_id,created_at_utc,operation_key,payload_hash,return_id) VALUES (?,?,'REFUND',?,?,?,?,?,?,?)",
      )
      .run(
        id,
        shift.id,
        saleReturn.refundCents,
        `Devolución N.º ${saleReturn.number} · Venta N.º ${saleReturn.saleNumber}`,
        a.id,
        new Date().toISOString(),
        saleReturn.input.operationKey,
        operationHash({
          returnId: saleReturn.id,
          shiftId: shift.id,
          amount: saleReturn.refundCents,
        }),
        saleReturn.id,
      )
```


<a id="src-worker-operations-cash-ts-14410"></a>

### partialRefund · [worker/operations/cash.ts:384](../../src/worker/operations/cash.ts#L384)

```ts
this.db
      .prepare(
        "UPDATE sale_payments SET register_shift_id=?,register_movement_id=? WHERE sale_id=? AND direction='REFUND'",
      )
      .run(shift.id, id, saleReturn.id)
```


<a id="src-worker-operations-export-ts-4096"></a>

### exportCsv · [worker/operations/export.ts:41](../../src/worker/operations/export.ts#L41)
[Expresión inicial](../../src/worker/operations/export.ts#L39)
```ts
queries[operation]
```


```ts
db.prepare(sql)
```


<a id="src-worker-operations-service-ts-2148"></a>

### execute · [worker/operations/service.ts:44](../../src/worker/operations/service.ts#L44)

```ts
this.db
              .prepare(
                'UPDATE business_settings SET business_name=?,currency=?,payment_methods_json=?,revision=revision+1,updated_at_utc=? WHERE id=1',
              )
              .run(
                input.businessName,
                input.currency,
                JSON.stringify(input.paymentMethods),
                new Date().toISOString(),
              )
```


<a id="src-worker-operations-service-ts-2848"></a>

### execute · [worker/operations/service.ts:61](../../src/worker/operations/service.ts#L61)

```ts
this.db
          .prepare(
            terminalSql +
              (operation === 'terminals.active' ? ' WHERE t.active=1' : '') +
              ' ORDER BY t.name,t.id',
          )
          .all()
```


<a id="src-worker-operations-service-ts-3581"></a>

### execute · [worker/operations/service.ts:80](../../src/worker/operations/service.ts#L80)

```ts
this.db.prepare('SELECT revision FROM terminals WHERE id=?').get(id)
```


<a id="src-worker-operations-service-ts-3999"></a>

### execute · [worker/operations/service.ts:87](../../src/worker/operations/service.ts#L87)

```ts
this.db
                  .prepare("SELECT id FROM register_shifts WHERE terminal_id=? AND status='OPEN'")
                  .get(id)
```


<a id="src-worker-operations-service-ts-4321"></a>

### execute · [worker/operations/service.ts:95](../../src/worker/operations/service.ts#L95)

```ts
this.db
                .prepare(
                  'UPDATE terminals SET name=?,active=?,revision=revision+1,updated_at_utc=? WHERE id=?',
                )
                .run(input.name, Number(input.active), now, id)
```


<a id="src-worker-operations-service-ts-4577"></a>

### execute · [worker/operations/service.ts:101](../../src/worker/operations/service.ts#L101)

```ts
this.db
                .prepare('INSERT INTO terminals VALUES (?,?,?,1,?,?)')
                .run(id, input.name, Number(input.active), now, now)
```


<a id="src-worker-operations-service-ts-4738"></a>

### execute · [worker/operations/service.ts:104](../../src/worker/operations/service.ts#L104)

```ts
this.db.prepare(`INSERT INTO terminal_locations(terminal_id,location_id,updated_at_utc)
              VALUES (?,(SELECT id FROM locations WHERE is_default=1),?)
              ON CONFLICT(terminal_id) DO NOTHING`).run(id,now)
```


<a id="src-worker-operations-service-ts-5044"></a>

### execute · [worker/operations/service.ts:108](../../src/worker/operations/service.ts#L108)

```ts
this.db.prepare(terminalSql + ' WHERE t.id=?').get(id)
```


<a id="src-worker-operations-service-ts-5887"></a>

### execute · [worker/operations/service.ts:129](../../src/worker/operations/service.ts#L129)

```ts
this.db
            .prepare(
              'SELECT id,kind,amount_cents AS amountCents,reason,actor_user_id AS actorUserId,created_at_utc AS createdAt,sale_id AS saleId FROM register_movements WHERE shift_id=? ORDER BY created_at_utc,id',
            )
            .all(shift.id)
```


<a id="src-worker-operations-service-ts-6450"></a>

### settings · [worker/operations/service.ts:145](../../src/worker/operations/service.ts#L145)

```ts
this.db
      .prepare(
        'SELECT business_name AS businessName,currency,payment_methods_json AS paymentMethods,revision,updated_at_utc AS updatedAt FROM business_settings WHERE id=1',
      )
      .get()
```


<a id="src-worker-operations-service-ts-8932"></a>

### page · [worker/operations/service.ts:212](../../src/worker/operations/service.ts#L212)

```ts
this.db
      .prepare(
        sql +
          (where.length ? ' WHERE ' + where.join(' AND ') : '') +
          ` ORDER BY ${date} DESC,id DESC LIMIT ?`,
      )
      .all(...args)
```
