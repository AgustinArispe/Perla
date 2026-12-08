# Consultas · customers

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-customers-service-ts-2013"></a>

### collectionsWithNumbers · [worker/customers/service.ts:69](../../src/worker/customers/service.ts#L69)

```ts
this.db.prepare(
      "SELECT name FROM sqlite_schema WHERE name IN ('numbered_customer_collections','collection_numbers')",
    ).pluck()
```


<a id="src-worker-customers-service-ts-2645"></a>

### hasOpenings · [worker/customers/service.ts:80](../../src/worker/customers/service.ts#L80)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get()
```


<a id="src-worker-customers-service-ts-2857"></a>

### assertNoOpeningCredit · [worker/customers/service.ts:86](../../src/worker/customers/service.ts#L86)

```ts
this.db
      .prepare(
        "SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_credit_allocations'",
      )
      .get()
```


<a id="src-worker-customers-service-ts-3037"></a>

### assertNoOpeningCredit · [worker/customers/service.ts:93](../../src/worker/customers/service.ts#L93)

```ts
this.db
        .prepare(
          'SELECT 1 FROM opening_credit_allocations WHERE sale_id=? AND reversed_at_utc IS NULL LIMIT 1',
        )
        .get(saleId)
```


<a id="src-worker-customers-service-ts-3600"></a>

### save · [worker/customers/service.ts:111](../../src/worker/customers/service.ts#L111)

```ts
this.db.prepare('SELECT revision FROM customers WHERE id=?').get(id)
```


<a id="src-worker-customers-service-ts-3970"></a>

### save · [worker/customers/service.ts:116](../../src/worker/customers/service.ts#L116)

```ts
this.db
            .prepare(
              'UPDATE parties SET name=?,search_name=?,phone=?,email=?,notes=?,revision=revision+1,updated_at_utc=? WHERE is_customer=1 AND id=?',
            )
            .run(
              input.name,
              normalize(input.name),
              input.phone || null,
              input.email || null,
              input.notes || null,
              now,
              id,
            )
```


<a id="src-worker-customers-service-ts-4424"></a>

### save · [worker/customers/service.ts:130](../../src/worker/customers/service.ts#L130)

```ts
this.db
            .prepare(
              'INSERT INTO parties(is_customer,id,name,search_name,phone,email,notes,created_at_utc,updated_at_utc) VALUES (1,?,?,?,?,?,?,?,?)',
            )
            .run(
              id,
              input.name,
              normalize(input.name),
              input.phone || null,
              input.email || null,
              input.notes || null,
              now,
              now,
            )
```


<a id="src-worker-customers-service-ts-4978"></a>

### get · [worker/customers/service.ts:149](../../src/worker/customers/service.ts#L149)

```ts
this.db.prepare('SELECT * FROM customers WHERE id=?').get(id)
```


<a id="src-worker-customers-service-ts-5177"></a>

### get · [worker/customers/service.ts:153](../../src/worker/customers/service.ts#L153)

```ts
this.db
        .prepare(
          "SELECT COALESCE(SUM(balance_cents),0) n FROM customer_receivables WHERE customer_id=? AND status='OPEN'",
        )
        .get(id)
```


<a id="src-worker-customers-service-ts-5432"></a>

### get · [worker/customers/service.ts:161](../../src/worker/customers/service.ts#L161)

```ts
this.db
            .prepare(
              "SELECT COALESCE(SUM(balance_cents),0) n FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE'",
            )
            .get(id)
```


<a id="src-worker-customers-service-ts-6443"></a>

### search · [worker/customers/service.ts:188](../../src/worker/customers/service.ts#L188)

```ts
this.db
      .prepare(
        `SELECT * FROM customers WHERE ${where}(search_name LIKE ? OR phone LIKE ? OR email LIKE ?) ${cursor ? 'AND (name > ? OR (name = ? AND id > ?))' : ''} ORDER BY name,id LIMIT ?`,
      )
      .all(
        q,
        q,
        q,
        ...(cursor ? [cursor.name, cursor.name, cursor.id] : []),
        input.limit + 1,
      )
```


<a id="src-worker-customers-service-ts-6849"></a>

### search · [worker/customers/service.ts:200](../../src/worker/customers/service.ts#L200)

```ts
this.db
        .prepare(
          `SELECT COUNT(*) n FROM customers WHERE ${where}(search_name LIKE ? OR phone LIKE ? OR email LIKE ?)`,
        )
        .get(q, q, q)
```


<a id="src-worker-customers-service-ts-7163"></a>

### search · [worker/customers/service.ts:209](../../src/worker/customers/service.ts#L209)

```ts
this.db
          .prepare(
            `SELECT customer_id, SUM(balance_cents) balance FROM customer_receivables WHERE status='OPEN' AND customer_id IN (${page.map(() => '?').join(',')}) GROUP BY customer_id`,
          )
          .all(...page.map((row) => row.id))
```


<a id="src-worker-customers-service-ts-7649"></a>

### search · [worker/customers/service.ts:217](../../src/worker/customers/service.ts#L217)

```ts
this.db
        .prepare(
          `SELECT party_id, SUM(balance_cents) balance FROM opening_balances WHERE direction='RECEIVABLE' AND party_id IN (${page.map(() => '?').join(',')}) GROUP BY party_id`,
        )
        .all(...page.map((row) => row.id))
```


<a id="src-worker-customers-service-ts-8968"></a>

### setCredit · [worker/customers/service.ts:243](../../src/worker/customers/service.ts#L243)

```ts
this.db
      .prepare(
        'UPDATE parties SET credit_enabled=?,credit_limit_cents=?,revision=revision+1,updated_at_utc=? WHERE is_customer=1 AND id=?',
      )
      .run(
        Number(input.creditEnabled),
        input.creditLimitCents,
        new Date().toISOString(),
        input.customerId,
      )
```


<a id="src-worker-customers-service-ts-9793"></a>

### setActive · [worker/customers/service.ts:265](../../src/worker/customers/service.ts#L265)

```ts
this.db
      .prepare(
        'UPDATE parties SET active=?,revision=revision+1,updated_at_utc=? WHERE is_customer=1 AND id=?',
      )
      .run(Number(input.active), new Date().toISOString(), input.customerId)
```


<a id="src-worker-customers-service-ts-11237"></a>

### recordSale · [worker/customers/service.ts:296](../../src/worker/customers/service.ts#L296)

```ts
this.db
      .prepare(
        "UPDATE sales SET debt_party_id=?,debt_original_cents=?,debt_balance_cents=?,debt_status='OPEN',debt_created_at_utc=?,debt_updated_at_utc=? WHERE id=? AND debt_status IS NULL",
      )
      .run(sale.customerId, sale.amountCents, sale.amountCents, now, now, sale.id)
```


<a id="src-worker-customers-service-ts-11771"></a>

### reverseSale · [worker/customers/service.ts:306](../../src/worker/customers/service.ts#L306)

```ts
this.db
      .prepare(
        'SELECT customer_id,original_cents,balance_cents,status FROM customer_receivables WHERE sale_id=?',
      )
      .get(saleId)
```


<a id="src-worker-customers-service-ts-12192"></a>

### reverseSale · [worker/customers/service.ts:319](../../src/worker/customers/service.ts#L319)

```ts
this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'")
      .get()
```


<a id="src-worker-customers-service-ts-12370"></a>

### reverseSale · [worker/customers/service.ts:324](../../src/worker/customers/service.ts#L324)

```ts
this.db
            .prepare(
              "SELECT COALESCE(SUM(a.amount_cents),0) AS amount FROM installment_adjustments a JOIN obligation_installments i ON i.id=a.installment_id WHERE i.sale_id=? AND a.kind='SALE_RETURN'",
            )
            .get(saleId)
```


<a id="src-worker-customers-service-ts-12800"></a>

### reverseSale · [worker/customers/service.ts:333](../../src/worker/customers/service.ts#L333)

```ts
this.db
      .prepare(
        "UPDATE sales SET debt_balance_cents=0,debt_status='VOIDED',debt_updated_at_utc=? WHERE id=? AND debt_status IS NOT NULL",
      )
      .run(now, saleId)
```


<a id="src-worker-customers-service-ts-13003"></a>

### reverseSale · [worker/customers/service.ts:339](../../src/worker/customers/service.ts#L339)

```ts
this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'",
        )
        .get()
```


<a id="src-worker-customers-service-ts-13324"></a>

### reverseSale · [worker/customers/service.ts:351](../../src/worker/customers/service.ts#L351)

```ts
this.db
        .prepare(
          'INSERT INTO account_credits(id,party_id,sale_id,amount_cents,reason,created_at_utc) VALUES (?,?,?,?,?,?)',
        )
        .run(randomUUID(), row.customer_id, saleId, collected, reason, now)
```


<a id="src-worker-customers-service-ts-13775"></a>

### applyReturn · [worker/customers/service.ts:360](../../src/worker/customers/service.ts#L360)

```ts
this.db
      .prepare('SELECT balance_cents,status FROM customer_receivables WHERE sale_id=?')
      .get(saleId)
```


<a id="src-worker-customers-service-ts-14152"></a>

### applyReturn · [worker/customers/service.ts:366](../../src/worker/customers/service.ts#L366)

```ts
this.db
      .prepare(
        "UPDATE sales SET debt_balance_cents=?,debt_status=CASE WHEN ?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_balance_cents=?",
      )
      .run(next, next, new Date().toISOString(), saleId, row.balance_cents)
```


<a id="src-worker-customers-service-ts-14437"></a>

### applyReturn · [worker/customers/service.ts:372](../../src/worker/customers/service.ts#L372)

```ts
this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'",
        )
        .get()
```


<a id="src-worker-customers-service-ts-14956"></a>

### collect · [worker/customers/service.ts:386](../../src/worker/customers/service.ts#L386)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM customer_collections WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-customers-service-ts-15754"></a>

### collect · [worker/customers/service.ts:402](../../src/worker/customers/service.ts#L402)

```ts
this.db
          .prepare(
            "SELECT sale_id,balance_cents,created_at_utc FROM customer_receivables WHERE customer_id=? AND status='OPEN' ORDER BY created_at_utc,sale_id",
          )
          .all(input.customerId)
```


<a id="src-worker-customers-service-ts-17443"></a>

### collect · [worker/customers/service.ts:439](../../src/worker/customers/service.ts#L439)

```ts
this.db
                .prepare(
                  "SELECT id,balance_cents,business_date FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE' AND balance_cents>0 ORDER BY business_date,id",
                )
                .all(input.customerId)
```


<a id="src-worker-customers-service-ts-19043"></a>

### collect · [worker/customers/service.ts:480](../../src/worker/customers/service.ts#L480)

```ts
this.db
          .prepare(
            "INSERT INTO account_payments(direction,id,operation_key,payload_hash,party_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,created_at_utc) VALUES ('IN',?,?,?,?,?,?,?,?,?,?,?,?)",
          )
          .run(
            id,
            input.operationKey,
            payloadHash,
            input.customerId,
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


<a id="src-worker-customers-service-ts-19705"></a>

### collect · [worker/customers/service.ts:499](../../src/worker/customers/service.ts#L499)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
```


<a id="src-worker-customers-service-ts-19945"></a>

### collect · [worker/customers/service.ts:506](../../src/worker/customers/service.ts#L506)

```ts
this.db
            .prepare(
              'INSERT INTO account_payment_allocations(payment_id,sale_id,amount_cents) VALUES (?,?,?)',
            )
            .run(id, a.saleId, a.amountCents)
```


<a id="src-worker-customers-service-ts-20167"></a>

### collect · [worker/customers/service.ts:511](../../src/worker/customers/service.ts#L511)

```ts
this.db
            .prepare(
              "UPDATE sales SET debt_balance_cents=debt_balance_cents-?,debt_status=CASE WHEN debt_balance_cents-?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_status='OPEN' AND debt_balance_cents>=?",
            )
            .run(a.amountCents, a.amountCents, now, a.saleId, a.amountCents)
```


<a id="src-worker-customers-service-ts-20939"></a>

### collect · [worker/customers/service.ts:527](../../src/worker/customers/service.ts#L527)

```ts
this.db
            .prepare(
              'INSERT INTO opening_balance_allocations(payment_id,opening_id,amount_cents) VALUES (?,?,?)',
            )
            .run(id, a.openingId, a.amountCents)
```


<a id="src-worker-customers-service-ts-21167"></a>

### collect · [worker/customers/service.ts:532](../../src/worker/customers/service.ts#L532)

```ts
this.db
            .prepare(
              "UPDATE opening_balances SET balance_cents=balance_cents-? WHERE id=? AND party_id=? AND direction='RECEIVABLE' AND balance_cents>=?",
            )
            .run(a.amountCents, a.openingId, input.customerId, a.amountCents)
```


<a id="src-worker-customers-service-ts-22020"></a>

### collect · [worker/customers/service.ts:554](../../src/worker/customers/service.ts#L554)

```ts
this.db
            .prepare(
              "UPDATE account_payments SET register_movement_id=? WHERE direction='IN' AND id=?",
            )
            .run(movement.id, id)
```


<a id="src-worker-customers-service-ts-23789"></a>

### register · [worker/customers/service.ts:588](../../src/worker/customers/service.ts#L588)

```ts
this.db
      .prepare(
        `SELECT * FROM (${source}) WHERE instr(lower(customer||' '||document),lower(?))>0 ORDER BY date DESC,id DESC LIMIT 51 OFFSET ?`,
      )
      .all(input.filter ?? null, input.filter ?? null, input.query, input.offset)
```


<a id="src-worker-customers-service-ts-24207"></a>

### detail · [worker/customers/service.ts:596](../../src/worker/customers/service.ts#L596)

```ts
this.db.prepare("SELECT count(*) n FROM sqlite_master WHERE name IN ('fiscal_invoices','delivery_notes')").get()
```


<a id="src-worker-customers-service-ts-24720"></a>

### detail · [worker/customers/service.ts:599](../../src/worker/customers/service.ts#L599)

```ts
this.db
        .prepare(
          `SELECT ${documentLabel} document,r.sale_id,s.number,s.business_date,r.original_cents,r.balance_cents,r.status FROM customer_receivables r JOIN sale_orders s ON s.id=r.sale_id WHERE r.customer_id=? ORDER BY s.business_date,s.number`,
        )
        .all(customerId)
```


<a id="src-worker-customers-service-ts-25514"></a>

### detail · [worker/customers/service.ts:621](../../src/worker/customers/service.ts#L621)

```ts
this.db
      .prepare(
        'SELECT id FROM customer_collections WHERE customer_id=? ORDER BY business_date DESC,created_at_utc DESC,id DESC',
      )
      .all(customerId)
```


<a id="src-worker-customers-service-ts-25741"></a>

### detail · [worker/customers/service.ts:627](../../src/worker/customers/service.ts#L627)

```ts
this.db
        .prepare(
          'SELECT c.id,c.sale_id,s.number,c.amount_cents,c.reason,c.created_at_utc FROM customer_credits c JOIN sale_orders s ON s.id=c.sale_id WHERE c.customer_id=? ORDER BY c.created_at_utc DESC',
        )
        .all(customerId)
```


<a id="src-worker-customers-service-ts-26628"></a>

### detail · [worker/customers/service.ts:654](../../src/worker/customers/service.ts#L654)

```ts
this.db
            .prepare(
              "SELECT id,business_date businessDate,amount_cents originalCents,balance_cents balanceCents,due_on dueOn FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE' ORDER BY business_date,id",
            )
            .all(customerId)
```


<a id="src-worker-customers-service-ts-27022"></a>

### detail · [worker/customers/service.ts:661](../../src/worker/customers/service.ts#L661)

```ts
this.db
            .prepare(
              "SELECT id,business_date businessDate,amount_cents originalCents,balance_cents balanceCents FROM opening_balances WHERE party_id=? AND direction='CUSTOMER_CREDIT' ORDER BY business_date,id",
            )
            .all(customerId)
```


<a id="src-worker-customers-service-ts-27518"></a>

### collection · [worker/customers/service.ts:672](../../src/worker/customers/service.ts#L672)

```ts
this.db
      .prepare(
        `SELECT * FROM ${this.collectionsWithNumbers()} WHERE id=?`,
      )
      .get(id)
```


<a id="src-worker-customers-service-ts-28109"></a>

### collection · [worker/customers/service.ts:692](../../src/worker/customers/service.ts#L692)

```ts
this.db
        .prepare(
          'SELECT a.sale_id,s.number,a.amount_cents FROM customer_collection_allocations a JOIN sale_orders s ON s.id=a.sale_id WHERE a.collection_id=? ORDER BY s.business_date,s.number',
        )
        .all(id)
```


<a id="src-worker-customers-service-ts-28910"></a>

### collection · [worker/customers/service.ts:711](../../src/worker/customers/service.ts#L711)

```ts
this.db
            .prepare(
              'SELECT opening_id openingId,amount_cents amountCents FROM opening_balance_allocations WHERE payment_id=? ORDER BY opening_id',
            )
            .all(id)
```
