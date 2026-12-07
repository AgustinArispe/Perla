# Consultas · customers

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-customers-service-ts-1909"></a>

### hasOpenings · [worker/customers/service.ts:68](../../src/worker/customers/service.ts#L68)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get()
```


<a id="src-worker-customers-service-ts-2121"></a>

### assertNoOpeningCredit · [worker/customers/service.ts:74](../../src/worker/customers/service.ts#L74)

```ts
this.db
      .prepare(
        "SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_credit_allocations'",
      )
      .get()
```


<a id="src-worker-customers-service-ts-2301"></a>

### assertNoOpeningCredit · [worker/customers/service.ts:81](../../src/worker/customers/service.ts#L81)

```ts
this.db
        .prepare(
          'SELECT 1 FROM opening_credit_allocations WHERE sale_id=? AND reversed_at_utc IS NULL LIMIT 1',
        )
        .get(saleId)
```


<a id="src-worker-customers-service-ts-2864"></a>

### save · [worker/customers/service.ts:99](../../src/worker/customers/service.ts#L99)

```ts
this.db.prepare('SELECT revision FROM customers WHERE id=?').get(id)
```


<a id="src-worker-customers-service-ts-3234"></a>

### save · [worker/customers/service.ts:104](../../src/worker/customers/service.ts#L104)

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


<a id="src-worker-customers-service-ts-3688"></a>

### save · [worker/customers/service.ts:118](../../src/worker/customers/service.ts#L118)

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


<a id="src-worker-customers-service-ts-4242"></a>

### get · [worker/customers/service.ts:137](../../src/worker/customers/service.ts#L137)

```ts
this.db.prepare('SELECT * FROM customers WHERE id=?').get(id)
```


<a id="src-worker-customers-service-ts-4441"></a>

### get · [worker/customers/service.ts:141](../../src/worker/customers/service.ts#L141)

```ts
this.db
        .prepare(
          "SELECT COALESCE(SUM(balance_cents),0) n FROM customer_receivables WHERE customer_id=? AND status='OPEN'",
        )
        .get(id)
```


<a id="src-worker-customers-service-ts-4696"></a>

### get · [worker/customers/service.ts:149](../../src/worker/customers/service.ts#L149)

```ts
this.db
            .prepare(
              "SELECT COALESCE(SUM(balance_cents),0) n FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE'",
            )
            .get(id)
```


<a id="src-worker-customers-service-ts-5707"></a>

### search · [worker/customers/service.ts:176](../../src/worker/customers/service.ts#L176)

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


<a id="src-worker-customers-service-ts-6113"></a>

### search · [worker/customers/service.ts:188](../../src/worker/customers/service.ts#L188)

```ts
this.db
        .prepare(
          `SELECT COUNT(*) n FROM customers WHERE ${where}(search_name LIKE ? OR phone LIKE ? OR email LIKE ?)`,
        )
        .get(q, q, q)
```


<a id="src-worker-customers-service-ts-6427"></a>

### search · [worker/customers/service.ts:197](../../src/worker/customers/service.ts#L197)

```ts
this.db
          .prepare(
            `SELECT customer_id, SUM(balance_cents) balance FROM customer_receivables WHERE status='OPEN' AND customer_id IN (${page.map(() => '?').join(',')}) GROUP BY customer_id`,
          )
          .all(...page.map((row) => row.id))
```


<a id="src-worker-customers-service-ts-6913"></a>

### search · [worker/customers/service.ts:205](../../src/worker/customers/service.ts#L205)

```ts
this.db
        .prepare(
          `SELECT party_id, SUM(balance_cents) balance FROM opening_balances WHERE direction='RECEIVABLE' AND party_id IN (${page.map(() => '?').join(',')}) GROUP BY party_id`,
        )
        .all(...page.map((row) => row.id))
```


<a id="src-worker-customers-service-ts-8232"></a>

### setCredit · [worker/customers/service.ts:231](../../src/worker/customers/service.ts#L231)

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


<a id="src-worker-customers-service-ts-9057"></a>

### setActive · [worker/customers/service.ts:253](../../src/worker/customers/service.ts#L253)

```ts
this.db
      .prepare(
        'UPDATE parties SET active=?,revision=revision+1,updated_at_utc=? WHERE is_customer=1 AND id=?',
      )
      .run(Number(input.active), new Date().toISOString(), input.customerId)
```


<a id="src-worker-customers-service-ts-10501"></a>

### recordSale · [worker/customers/service.ts:284](../../src/worker/customers/service.ts#L284)

```ts
this.db
      .prepare(
        "UPDATE sales SET debt_party_id=?,debt_original_cents=?,debt_balance_cents=?,debt_status='OPEN',debt_created_at_utc=?,debt_updated_at_utc=? WHERE id=? AND debt_status IS NULL",
      )
      .run(sale.customerId, sale.amountCents, sale.amountCents, now, now, sale.id)
```


<a id="src-worker-customers-service-ts-11035"></a>

### reverseSale · [worker/customers/service.ts:294](../../src/worker/customers/service.ts#L294)

```ts
this.db
      .prepare(
        'SELECT customer_id,original_cents,balance_cents,status FROM customer_receivables WHERE sale_id=?',
      )
      .get(saleId)
```


<a id="src-worker-customers-service-ts-11456"></a>

### reverseSale · [worker/customers/service.ts:307](../../src/worker/customers/service.ts#L307)

```ts
this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'")
      .get()
```


<a id="src-worker-customers-service-ts-11634"></a>

### reverseSale · [worker/customers/service.ts:312](../../src/worker/customers/service.ts#L312)

```ts
this.db
            .prepare(
              "SELECT COALESCE(SUM(a.amount_cents),0) AS amount FROM installment_adjustments a JOIN obligation_installments i ON i.id=a.installment_id WHERE i.sale_id=? AND a.kind='SALE_RETURN'",
            )
            .get(saleId)
```


<a id="src-worker-customers-service-ts-12064"></a>

### reverseSale · [worker/customers/service.ts:321](../../src/worker/customers/service.ts#L321)

```ts
this.db
      .prepare(
        "UPDATE sales SET debt_balance_cents=0,debt_status='VOIDED',debt_updated_at_utc=? WHERE id=? AND debt_status IS NOT NULL",
      )
      .run(now, saleId)
```


<a id="src-worker-customers-service-ts-12267"></a>

### reverseSale · [worker/customers/service.ts:327](../../src/worker/customers/service.ts#L327)

```ts
this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'",
        )
        .get()
```


<a id="src-worker-customers-service-ts-12588"></a>

### reverseSale · [worker/customers/service.ts:339](../../src/worker/customers/service.ts#L339)

```ts
this.db
        .prepare(
          'INSERT INTO account_credits(id,party_id,sale_id,amount_cents,reason,created_at_utc) VALUES (?,?,?,?,?,?)',
        )
        .run(randomUUID(), row.customer_id, saleId, collected, reason, now)
```


<a id="src-worker-customers-service-ts-13039"></a>

### applyReturn · [worker/customers/service.ts:348](../../src/worker/customers/service.ts#L348)

```ts
this.db
      .prepare('SELECT balance_cents,status FROM customer_receivables WHERE sale_id=?')
      .get(saleId)
```


<a id="src-worker-customers-service-ts-13416"></a>

### applyReturn · [worker/customers/service.ts:354](../../src/worker/customers/service.ts#L354)

```ts
this.db
      .prepare(
        "UPDATE sales SET debt_balance_cents=?,debt_status=CASE WHEN ?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_balance_cents=?",
      )
      .run(next, next, new Date().toISOString(), saleId, row.balance_cents)
```


<a id="src-worker-customers-service-ts-13701"></a>

### applyReturn · [worker/customers/service.ts:360](../../src/worker/customers/service.ts#L360)

```ts
this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'",
        )
        .get()
```


<a id="src-worker-customers-service-ts-14220"></a>

### collect · [worker/customers/service.ts:374](../../src/worker/customers/service.ts#L374)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM customer_collections WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-customers-service-ts-15018"></a>

### collect · [worker/customers/service.ts:390](../../src/worker/customers/service.ts#L390)

```ts
this.db
          .prepare(
            "SELECT sale_id,balance_cents,created_at_utc FROM customer_receivables WHERE customer_id=? AND status='OPEN' ORDER BY created_at_utc,sale_id",
          )
          .all(input.customerId)
```


<a id="src-worker-customers-service-ts-16707"></a>

### collect · [worker/customers/service.ts:427](../../src/worker/customers/service.ts#L427)

```ts
this.db
                .prepare(
                  "SELECT id,balance_cents,business_date FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE' AND balance_cents>0 ORDER BY business_date,id",
                )
                .all(input.customerId)
```


<a id="src-worker-customers-service-ts-18307"></a>

### collect · [worker/customers/service.ts:468](../../src/worker/customers/service.ts#L468)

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


<a id="src-worker-customers-service-ts-18969"></a>

### collect · [worker/customers/service.ts:487](../../src/worker/customers/service.ts#L487)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
```


<a id="src-worker-customers-service-ts-19209"></a>

### collect · [worker/customers/service.ts:494](../../src/worker/customers/service.ts#L494)

```ts
this.db
            .prepare(
              'INSERT INTO account_payment_allocations(payment_id,sale_id,amount_cents) VALUES (?,?,?)',
            )
            .run(id, a.saleId, a.amountCents)
```


<a id="src-worker-customers-service-ts-19431"></a>

### collect · [worker/customers/service.ts:499](../../src/worker/customers/service.ts#L499)

```ts
this.db
            .prepare(
              "UPDATE sales SET debt_balance_cents=debt_balance_cents-?,debt_status=CASE WHEN debt_balance_cents-?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_status='OPEN' AND debt_balance_cents>=?",
            )
            .run(a.amountCents, a.amountCents, now, a.saleId, a.amountCents)
```


<a id="src-worker-customers-service-ts-20203"></a>

### collect · [worker/customers/service.ts:515](../../src/worker/customers/service.ts#L515)

```ts
this.db
            .prepare(
              'INSERT INTO opening_balance_allocations(payment_id,opening_id,amount_cents) VALUES (?,?,?)',
            )
            .run(id, a.openingId, a.amountCents)
```


<a id="src-worker-customers-service-ts-20431"></a>

### collect · [worker/customers/service.ts:520](../../src/worker/customers/service.ts#L520)

```ts
this.db
            .prepare(
              "UPDATE opening_balances SET balance_cents=balance_cents-? WHERE id=? AND party_id=? AND direction='RECEIVABLE' AND balance_cents>=?",
            )
            .run(a.amountCents, a.openingId, input.customerId, a.amountCents)
```


<a id="src-worker-customers-service-ts-21284"></a>

### collect · [worker/customers/service.ts:542](../../src/worker/customers/service.ts#L542)

```ts
this.db
            .prepare(
              "UPDATE account_payments SET register_movement_id=? WHERE direction='IN' AND id=?",
            )
            .run(movement.id, id)
```


<a id="src-worker-customers-service-ts-23066"></a>

### register · [worker/customers/service.ts:576](../../src/worker/customers/service.ts#L576)

```ts
this.db
      .prepare(
        `SELECT * FROM (${source}) WHERE instr(lower(customer||' '||document),lower(?))>0 ORDER BY date DESC,id DESC LIMIT 51 OFFSET ?`,
      )
      .all(input.filter ?? null, input.filter ?? null, input.query, input.offset)
```


<a id="src-worker-customers-service-ts-23484"></a>

### detail · [worker/customers/service.ts:584](../../src/worker/customers/service.ts#L584)

```ts
this.db.prepare("SELECT count(*) n FROM sqlite_master WHERE name IN ('fiscal_invoices','delivery_notes')").get()
```


<a id="src-worker-customers-service-ts-23997"></a>

### detail · [worker/customers/service.ts:587](../../src/worker/customers/service.ts#L587)

```ts
this.db
        .prepare(
          `SELECT ${documentLabel} document,r.sale_id,s.number,s.business_date,r.original_cents,r.balance_cents,r.status FROM customer_receivables r JOIN sale_orders s ON s.id=r.sale_id WHERE r.customer_id=? ORDER BY s.business_date,s.number`,
        )
        .all(customerId)
```


<a id="src-worker-customers-service-ts-24791"></a>

### detail · [worker/customers/service.ts:609](../../src/worker/customers/service.ts#L609)

```ts
this.db
      .prepare(
        'SELECT id FROM customer_collections WHERE customer_id=? ORDER BY business_date DESC,created_at_utc DESC,id DESC',
      )
      .all(customerId)
```


<a id="src-worker-customers-service-ts-25018"></a>

### detail · [worker/customers/service.ts:615](../../src/worker/customers/service.ts#L615)

```ts
this.db
        .prepare(
          'SELECT c.id,c.sale_id,s.number,c.amount_cents,c.reason,c.created_at_utc FROM customer_credits c JOIN sale_orders s ON s.id=c.sale_id WHERE c.customer_id=? ORDER BY c.created_at_utc DESC',
        )
        .all(customerId)
```


<a id="src-worker-customers-service-ts-25905"></a>

### detail · [worker/customers/service.ts:642](../../src/worker/customers/service.ts#L642)

```ts
this.db
            .prepare(
              "SELECT id,business_date businessDate,amount_cents originalCents,balance_cents balanceCents,due_on dueOn FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE' ORDER BY business_date,id",
            )
            .all(customerId)
```


<a id="src-worker-customers-service-ts-26299"></a>

### detail · [worker/customers/service.ts:649](../../src/worker/customers/service.ts#L649)

```ts
this.db
            .prepare(
              "SELECT id,business_date businessDate,amount_cents originalCents,balance_cents balanceCents FROM opening_balances WHERE party_id=? AND direction='CUSTOMER_CREDIT' ORDER BY business_date,id",
            )
            .all(customerId)
```


<a id="src-worker-customers-service-ts-26771"></a>

### hasReceiptNumbers · [worker/customers/service.ts:659](../../src/worker/customers/service.ts#L659)

```ts
this.db.prepare("SELECT 1 FROM sqlite_master WHERE name='collection_numbers'").get()
```


<a id="src-worker-customers-service-ts-26927"></a>

### collection · [worker/customers/service.ts:661](../../src/worker/customers/service.ts#L661)

```ts
this.db
      .prepare(
        'SELECT id,customer_id,business_date,method,amount_cents,note,actor_name,shift_id,created_at_utc FROM customer_collections WHERE id=?',
      )
      .get(id)
```


<a id="src-worker-customers-service-ts-27559"></a>

### collection · [worker/customers/service.ts:680](../../src/worker/customers/service.ts#L680)

```ts
this.db
        .prepare(
          'SELECT a.sale_id,s.number,a.amount_cents FROM customer_collection_allocations a JOIN sale_orders s ON s.id=a.sale_id WHERE a.collection_id=? ORDER BY s.business_date,s.number',
        )
        .all(id)
```


<a id="src-worker-customers-service-ts-28015"></a>

### collection · [worker/customers/service.ts:687](../../src/worker/customers/service.ts#L687)

```ts
this.db.prepare('SELECT number FROM collection_numbers WHERE payment_id=?').get(id)
```


<a id="src-worker-customers-service-ts-28465"></a>

### collection · [worker/customers/service.ts:699](../../src/worker/customers/service.ts#L699)

```ts
this.db
            .prepare(
              'SELECT opening_id openingId,amount_cents amountCents FROM opening_balance_allocations WHERE payment_id=? ORDER BY opening_id',
            )
            .all(id)
```
