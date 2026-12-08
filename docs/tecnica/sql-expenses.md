# Consultas · expenses

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-expenses-service-ts-1231"></a>

### categories · [worker/expenses/service.ts:32](../../src/worker/expenses/service.ts#L32)

```ts
this.db
      .prepare("SELECT value_json value FROM app_settings WHERE key='expense_categories'")
      .get()
```


<a id="src-worker-expenses-service-ts-2662"></a>

### saveCategories · [worker/expenses/service.ts:61](../../src/worker/expenses/service.ts#L61)

```ts
this.db
          .prepare(
            "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('expense_categories',?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at_utc=excluded.updated_at_utc",
          )
          .run(JSON.stringify(next), new Date().toISOString())
```


<a id="src-worker-expenses-service-ts-3235"></a>

### payments · [worker/expenses/service.ts:73](../../src/worker/expenses/service.ts#L73)

```ts
this.db
      .prepare(
        `SELECT p.id,p.business_date businessDate,p.method,p.amount_cents amountCents,p.refund_business_date refundDate,p.refund_reason refundReason,p.created_at_utc createdAt FROM account_payments p JOIN account_payment_allocations a ON a.payment_id=p.id WHERE a.expense_id=? AND (? IS NULL OR (p.created_at_utc,p.id)<(?,?)) ORDER BY p.created_at_utc DESC,p.id DESC LIMIT 101`,
      )
      .all(
        expenseId,
        cursor?.cursorAt ?? null,
        cursor?.cursorAt ?? null,
        cursor?.cursorId ?? null,
      )
```


<a id="src-worker-expenses-service-ts-4447"></a>

### refundPayment · [worker/expenses/service.ts:104](../../src/worker/expenses/service.ts#L104)

```ts
this.db
          .prepare(
            'SELECT id,refund_payload_hash FROM account_payments WHERE refund_operation_key=?',
          )
          .get(input.operationKey)
```


<a id="src-worker-expenses-service-ts-4886"></a>

### refundPayment · [worker/expenses/service.ts:111](../../src/worker/expenses/service.ts#L111)

```ts
this.db
          .prepare(
            `SELECT p.id,p.business_date businessDate,p.method,p.amount_cents amountCents,p.refund_operation_key refundKey,a.expense_id expenseId,a.id allocationId FROM account_payments p JOIN account_payment_allocations a ON a.payment_id=p.id WHERE p.id=? AND a.expense_id IS NOT NULL`,
          )
          .get(input.paymentId)
```


<a id="src-worker-expenses-service-ts-5707"></a>

### refundPayment · [worker/expenses/service.ts:129](../../src/worker/expenses/service.ts#L129)

```ts
this.db
            .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='fund_movements'")
            .get()
```


<a id="src-worker-expenses-service-ts-5844"></a>

### refundPayment · [worker/expenses/service.ts:132](../../src/worker/expenses/service.ts#L132)

```ts
this.db
            .prepare(
              `SELECT 1 FROM fund_movements original JOIN account_payments p ON p.id=?
          WHERE (original.account_payment_id=p.id OR (original.expense_id=? AND original.operation_key=p.operation_key))
          AND NOT EXISTS (
            SELECT 1 FROM fund_movements reversal WHERE reversal.reverses_id=original.id AND reversal.operation_key=? AND reversal.kind='REFUND_IN'
          )`,
            )
            .get(payment.id, payment.expenseId, input.operationKey)
```


<a id="src-worker-expenses-service-ts-8255"></a>

### refundPayment · [worker/expenses/service.ts:186](../../src/worker/expenses/service.ts#L186)

```ts
this.db
          .prepare(
            'UPDATE account_payments SET refund_operation_key=?,refund_payload_hash=?,refund_business_date=?,refund_reason=?,refund_actor_user_id=?,refund_shift_id=?,refund_movement_id=? WHERE id=?',
          )
          .run(
            input.operationKey,
            hash,
            input.businessDate,
            input.reason,
            actor.id,
            input.shiftId ?? null,
            movementId,
            payment.id,
          )
```


<a id="src-worker-expenses-service-ts-8745"></a>

### refundPayment · [worker/expenses/service.ts:200](../../src/worker/expenses/service.ts#L200)

```ts
this.db
          .prepare(
            'UPDATE expenses SET balance_cents=balance_cents+?,revision=revision+1 WHERE id=?',
          )
          .run(payment.amountCents, expense.id)
```


<a id="src-worker-expenses-service-ts-8953"></a>

### refundPayment · [worker/expenses/service.ts:206](../../src/worker/expenses/service.ts#L206)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
```


<a id="src-worker-expenses-service-ts-9128"></a>

### refundPayment · [worker/expenses/service.ts:211](../../src/worker/expenses/service.ts#L211)

```ts
this.db
            .prepare('SELECT 1 FROM installment_allocations WHERE allocation_id=?')
            .get(payment.allocationId)
```


<a id="src-worker-expenses-service-ts-9559"></a>

### get · [worker/expenses/service.ts:222](../../src/worker/expenses/service.ts#L222)

```ts
this.db.prepare(`${select} WHERE id=?`).get(id)
```


<a id="src-worker-expenses-service-ts-9812"></a>

### list · [worker/expenses/service.ts:228](../../src/worker/expenses/service.ts#L228)

```ts
this.db
      .prepare(
        `${select} WHERE business_date BETWEEN ? AND ? AND (? IS NULL OR business_date < ? OR (business_date = ? AND id < ?)) ORDER BY business_date DESC,id DESC LIMIT 51`,
      )
      .all(
        input.from,
        input.to,
        input.cursorDate ?? null,
        input.cursorDate ?? null,
        input.cursorDate ?? null,
        input.cursorId ?? null,
      )
```


<a id="src-worker-expenses-service-ts-10666"></a>

### post · [worker/expenses/service.ts:253](../../src/worker/expenses/service.ts#L253)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM expenses WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-expenses-service-ts-11585"></a>

### post · [worker/expenses/service.ts:272](../../src/worker/expenses/service.ts#L272)

```ts
this.db
            .prepare('SELECT id FROM parties WHERE id=? AND active=1 AND is_supplier=1')
            .get(input.partyId)
```


<a id="src-worker-expenses-service-ts-11847"></a>

### post · [worker/expenses/service.ts:277](../../src/worker/expenses/service.ts#L277)

```ts
this.db.prepare('SELECT 1 FROM locations WHERE id=? AND active=1').get(input.locationId)
```


<a id="src-worker-expenses-service-ts-12070"></a>

### post · [worker/expenses/service.ts:280](../../src/worker/expenses/service.ts#L280)

```ts
this.db
          .prepare(
            `INSERT INTO expenses(id,operation_key,payload_hash,business_date,category,description,amount_cents,balance_cents,party_id,reference,status,actor_user_id,actor_name,created_at_utc)
        VALUES (?,?,?,?,?,?,?,?,?,?,'POSTED',?,?,?)`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            input.businessDate,
            input.category,
            input.description,
            input.amountCents,
            input.amountCents,
            input.partyId ?? null,
            input.reference ?? null,
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-expenses-service-ts-12791"></a>

### post · [worker/expenses/service.ts:300](../../src/worker/expenses/service.ts#L300)

```ts
this.db.prepare('UPDATE expenses SET location_id=? WHERE id=?').run(input.locationId,id)
```


<a id="src-worker-expenses-service-ts-14011"></a>

### reverse · [worker/expenses/service.ts:332](../../src/worker/expenses/service.ts#L332)

```ts
this.db
          .prepare(
            "UPDATE expenses SET status='REVERSED',balance_cents=0,reversed_at_utc=?,reverse_reason=?,revision=revision+1 WHERE id=?",
          )
          .run(new Date().toISOString(), input.reason, input.id)
```


<a id="src-worker-expenses-service-ts-14617"></a>

### pay · [worker/expenses/service.ts:347](../../src/worker/expenses/service.ts#L347)

```ts
this.db
          .prepare(
            "SELECT id,payload_hash FROM account_payments WHERE direction='OUT' AND operation_key=?",
          )
          .get(input.operationKey)
```


<a id="src-worker-expenses-service-ts-14945"></a>

### pay · [worker/expenses/service.ts:355](../../src/worker/expenses/service.ts#L355)

```ts
this.db
              .prepare(
                'SELECT 1 FROM account_payment_allocations WHERE payment_id=? AND expense_id=?',
              )
              .get(existing.id, input.expenseId)
```


<a id="src-worker-expenses-service-ts-16646"></a>

### pay · [worker/expenses/service.ts:393](../../src/worker/expenses/service.ts#L393)

```ts
this.db
          .prepare(
            `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,direction) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'OUT')`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            expense.partyId,
            input.businessDate,
            input.method,
            input.amountCents,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            movementId,
            new Date().toISOString(),
          )
```


<a id="src-worker-expenses-service-ts-17306"></a>

### pay · [worker/expenses/service.ts:411](../../src/worker/expenses/service.ts#L411)

```ts
this.db
          .prepare(
            'INSERT INTO account_payment_allocations(payment_id,expense_id,amount_cents) VALUES (?,?,?)',
          )
          .run(id, expense.id, input.amountCents)
```


<a id="src-worker-expenses-service-ts-17511"></a>

### pay · [worker/expenses/service.ts:416](../../src/worker/expenses/service.ts#L416)

```ts
this.db
          .prepare(
            'UPDATE expenses SET balance_cents=balance_cents-?,revision=revision+1 WHERE id=?',
          )
          .run(input.amountCents, expense.id)
```


<a id="src-worker-expenses-service-ts-17717"></a>

### pay · [worker/expenses/service.ts:422](../../src/worker/expenses/service.ts#L422)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
```


<a id="src-worker-expenses-service-ts-18243"></a>

### total · [worker/expenses/service.ts:438](../../src/worker/expenses/service.ts#L438)

```ts
this.db
      .prepare(
        "SELECT COALESCE(SUM(amount_cents),0) n FROM expenses WHERE status='POSTED' AND business_date BETWEEN ? AND ?",
      )
      .get(from, to)
```
