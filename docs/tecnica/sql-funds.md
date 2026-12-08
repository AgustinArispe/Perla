# Consultas · funds

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-funds-link-account-payment-ts-530"></a>

### linkAccountPayment · [worker/funds/link-account-payment.ts:15](../../src/worker/funds/link-account-payment.ts#L15)

```ts
db
    .prepare("SELECT enabled FROM business_features WHERE feature_key='MANUAL_TREASURY'")
    .get()
```


<a id="src-worker-funds-link-sale-payment-ts-684"></a>

### linkSalePayment · [worker/funds/link-sale-payment.ts:18](../../src/worker/funds/link-sale-payment.ts#L18)

```ts
db
    .prepare("SELECT enabled FROM business_features WHERE feature_key='MANUAL_TREASURY'")
    .get()
```


<a id="src-worker-funds-link-sale-payment-ts-1323"></a>

### linkSalePayment · [worker/funds/link-sale-payment.ts:32](../../src/worker/funds/link-sale-payment.ts#L32)

```ts
db
    .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
    .get(payment.fundAccountId)
```


<a id="src-worker-funds-link-sale-payment-ts-1645"></a>

### linkSalePayment · [worker/funds/link-sale-payment.ts:38](../../src/worker/funds/link-sale-payment.ts#L38)

```ts
db
      .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
      .get(payment.fundAccountId, businessDate)
```


<a id="src-worker-funds-link-sale-payment-ts-1881"></a>

### linkSalePayment · [worker/funds/link-sale-payment.ts:43](../../src/worker/funds/link-sale-payment.ts#L43)

```ts
db.prepare(
    "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,sale_payment_id) VALUES (?,?,?,?, 'MANUAL_IN',?,?,?,?,?)",
  ).run(
    randomUUID(),
    payment.fundAccountId,
    operationKey,
    salePaymentId,
    payment.amountCents,
    businessDate,
    actor.id,
    new Date().toISOString(),
    salePaymentId,
  )
```


<a id="src-worker-funds-link-sale-payment-ts-2828"></a>

### refundSalePayment · [worker/funds/link-sale-payment.ts:74](../../src/worker/funds/link-sale-payment.ts#L74)

```ts
db
    .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
    .get(input.accountId)
```


<a id="src-worker-funds-link-sale-payment-ts-3164"></a>

### refundSalePayment · [worker/funds/link-sale-payment.ts:80](../../src/worker/funds/link-sale-payment.ts#L80)

```ts
db
      .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
      .get(input.accountId, input.businessDate)
```


<a id="src-worker-funds-link-sale-payment-ts-3653"></a>

### refundSalePayment · [worker/funds/link-sale-payment.ts:88](../../src/worker/funds/link-sale-payment.ts#L88)

```ts
db.prepare(
    `INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,${column}) VALUES (?,?,?,?, 'MANUAL_OUT',?,?,?,?,?)`,
  ).run(
    randomUUID(),
    input.accountId,
    input.operationKey,
    input.paymentId,
    input.amountCents,
    input.businessDate,
    actor.id,
    new Date().toISOString(),
    input.paymentId,
  )
```


<a id="src-worker-funds-service-ts-1188"></a>

### unlinkedPayments · [worker/funds/service.ts:32](../../src/worker/funds/service.ts#L32)

```ts
this.db
      .prepare(
        `SELECT p.id,p.business_date businessDate,p.method,p.direction,
      p.amount_cents amountCents,party.name partyName FROM account_payments p
      JOIN parties party ON party.id=p.party_id
      WHERE p.method<>'CASH' ${advanceFilter}
      AND NOT EXISTS(SELECT 1 FROM fund_movements m WHERE m.account_payment_id=p.id)
      AND NOT EXISTS(SELECT 1 FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.expense_id IS NOT NULL)
      AND (? IS NULL OR p.business_date<? OR (p.business_date=? AND p.id<?))
      ORDER BY p.business_date DESC,p.id DESC LIMIT 51`,
      )
      .all(
        cursor?.date ?? null,
        cursor?.date ?? null,
        cursor?.date ?? null,
        cursor?.id ?? null,
      )
```


<a id="src-worker-funds-service-ts-3047"></a>

### linkPayment · [worker/funds/service.ts:85](../../src/worker/funds/service.ts#L85)

```ts
this.db
          .prepare('SELECT id,payload_hash hash FROM fund_movements WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-funds-service-ts-3497"></a>

### linkPayment · [worker/funds/service.ts:96](../../src/worker/funds/service.ts#L96)

```ts
this.db
          .prepare(
            'SELECT direction,method,amount_cents amount,business_date businessDate FROM account_payments WHERE id=?',
          )
          .get(input.paymentId)
```


<a id="src-worker-funds-service-ts-4168"></a>

### linkPayment · [worker/funds/service.ts:109](../../src/worker/funds/service.ts#L109)

```ts
this.db
            .prepare(
              'SELECT 1 FROM account_payments WHERE id=? AND (is_advance=1 OR advance_parent_id IS NOT NULL)',
            )
            .get(input.paymentId)
```


<a id="src-worker-funds-service-ts-4484"></a>

### linkPayment · [worker/funds/service.ts:117](../../src/worker/funds/service.ts#L117)

```ts
this.db
            .prepare(
              'SELECT 1 FROM account_payment_allocations WHERE payment_id=? AND expense_id IS NOT NULL',
            )
            .get(input.paymentId)
```


<a id="src-worker-funds-service-ts-4865"></a>

### linkPayment · [worker/funds/service.ts:125](../../src/worker/funds/service.ts#L125)

```ts
this.db
          .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
          .get(input.accountId)
```


<a id="src-worker-funds-service-ts-5230"></a>

### linkPayment · [worker/funds/service.ts:131](../../src/worker/funds/service.ts#L131)

```ts
this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_payment_id=?')
            .get(input.paymentId)
```


<a id="src-worker-funds-service-ts-5475"></a>

### linkPayment · [worker/funds/service.ts:137](../../src/worker/funds/service.ts#L137)

```ts
this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(input.accountId, payment.businessDate)
```


<a id="src-worker-funds-service-ts-5959"></a>

### linkPayment · [worker/funds/service.ts:145](../../src/worker/funds/service.ts#L145)

```ts
this.db
          .prepare(
            'INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,account_payment_id) VALUES (?,?,?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.accountId,
            input.operationKey,
            hash,
            payment.direction === 'IN' ? 'MANUAL_IN' : 'MANUAL_OUT',
            payment.amount,
            payment.businessDate,
            actor.id,
            new Date().toISOString(),
            input.paymentId,
          )
```


<a id="src-worker-funds-service-ts-7321"></a>

### depositFromCash · [worker/funds/service.ts:182](../../src/worker/funds/service.ts#L182)

```ts
this.db
          .prepare(
            'SELECT id,payload_hash hash,register_movement_id cashMovementId FROM fund_movements WHERE operation_key=?',
          )
          .get(input.operationKey)
```


<a id="src-worker-funds-service-ts-8150"></a>

### depositFromCash · [worker/funds/service.ts:200](../../src/worker/funds/service.ts#L200)

```ts
this.db
          .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
          .get(input.accountId)
```


<a id="src-worker-funds-service-ts-8507"></a>

### depositFromCash · [worker/funds/service.ts:206](../../src/worker/funds/service.ts#L206)

```ts
this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(input.accountId, businessDate)
```


<a id="src-worker-funds-service-ts-9378"></a>

### depositFromCash · [worker/funds/service.ts:226](../../src/worker/funds/service.ts#L226)

```ts
this.db
          .prepare(
            "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,reason,register_movement_id) VALUES (?,?,?,?,'MANUAL_IN',?,?,?,?,?,?)",
          )
          .run(
            id,
            input.accountId,
            input.operationKey,
            hash,
            input.amountCents,
            businessDate,
            actor.id,
            new Date().toISOString(),
            input.reason,
            cashMovement.id,
          )
```


<a id="src-worker-funds-service-ts-10530"></a>

### refundCharge · [worker/funds/service.ts:255](../../src/worker/funds/service.ts#L255)

```ts
this.db
          .prepare(
            'SELECT id,payload_hash hash,reverses_id FROM fund_movements WHERE operation_key=?',
          )
          .all(input.operationKey)
```


<a id="src-worker-funds-service-ts-10790"></a>

### refundCharge · [worker/funds/service.ts:260](../../src/worker/funds/service.ts#L260)

```ts
this.db
          .prepare(
            'SELECT account_id accountId,amount_cents amountCents,expense_id expenseId,business_date businessDate FROM fund_movements WHERE id=? AND expense_id IS NOT NULL',
          )
          .get(input.movementId)
```


<a id="src-worker-funds-service-ts-11815"></a>

### refundCharge · [worker/funds/service.ts:283](../../src/worker/funds/service.ts#L283)

```ts
this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(original.accountId, input.businessDate)
```


<a id="src-worker-funds-service-ts-12094"></a>

### refundCharge · [worker/funds/service.ts:289](../../src/worker/funds/service.ts#L289)

```ts
this.db.prepare('SELECT 1 FROM fund_movements WHERE reverses_id=?').get(input.movementId)
```


<a id="src-worker-funds-service-ts-12297"></a>

### refundCharge · [worker/funds/service.ts:292](../../src/worker/funds/service.ts#L292)

```ts
this.db
          .prepare(
            'SELECT p.id FROM account_payments p JOIN account_payment_allocations a ON a.payment_id=p.id WHERE a.expense_id=?',
          )
          .get(original.expenseId)
```


<a id="src-worker-funds-service-ts-12667"></a>

### refundCharge · [worker/funds/service.ts:299](../../src/worker/funds/service.ts#L299)

```ts
this.db
          .prepare(
            "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,reason,reverses_id) VALUES (?,?,?,?,'REFUND_IN',?,?,?,?,?,?)",
          )
          .run(
            id,
            original.accountId,
            input.operationKey,
            hash,
            original.amountCents,
            input.businessDate,
            actor.id,
            new Date().toISOString(),
            input.reason,
            input.movementId,
          )
```


<a id="src-worker-funds-service-ts-14126"></a>

### charge · [worker/funds/service.ts:338](../../src/worker/funds/service.ts#L338)

```ts
this.db
          .prepare(
            'SELECT id,payload_hash hash,expense_id expenseId FROM fund_movements WHERE operation_key=?',
          )
          .all(input.operationKey)
```


<a id="src-worker-funds-service-ts-14830"></a>

### charge · [worker/funds/service.ts:353](../../src/worker/funds/service.ts#L353)

```ts
this.db
          .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
          .get(input.accountId)
```


<a id="src-worker-funds-service-ts-15193"></a>

### charge · [worker/funds/service.ts:359](../../src/worker/funds/service.ts#L359)

```ts
this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(input.accountId, input.businessDate)
```


<a id="src-worker-funds-service-ts-16185"></a>

### charge · [worker/funds/service.ts:385](../../src/worker/funds/service.ts#L385)

```ts
this.db
          .prepare(
            "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,reason,expense_id) VALUES (?,?,?,?,'MANUAL_OUT',?,?,?,?,?,?)",
          )
          .run(
            id,
            input.accountId,
            input.operationKey,
            hash,
            input.amountCents,
            input.businessDate,
            actor.id,
            new Date().toISOString(),
            input.description,
            expense.id,
          )
```


<a id="src-worker-funds-service-ts-17024"></a>

### accounts · [worker/funds/service.ts:409](../../src/worker/funds/service.ts#L409)

```ts
this.db
      .prepare(
        `SELECT a.id,a.name,a.active,a.opening_date openingDate,
      COALESCE(SUM(CASE WHEN m.kind IN ('TRANSFER_OUT','MANUAL_OUT') THEN -m.amount_cents ELSE m.amount_cents END),0) balanceCents
      FROM fund_accounts a LEFT JOIN fund_movements m ON m.account_id=a.id
      WHERE (? IS NULL OR (a.name,a.id)>(?,?)) GROUP BY a.id ORDER BY a.name,a.id LIMIT 51`,
      )
      .all(cursor?.name ?? null, cursor?.name ?? null, cursor?.id ?? null)
```


<a id="src-worker-funds-service-ts-17974"></a>

### paymentAccounts · [worker/funds/service.ts:433](../../src/worker/funds/service.ts#L433)

```ts
this.db
      .prepare(
        `SELECT id,name,active FROM fund_accounts WHERE active=1
      AND (? IS NULL OR (name,id)>(?,?)) ORDER BY name,id LIMIT 51`,
      )
      .all(cursor?.name ?? null, cursor?.name ?? null, cursor?.id ?? null)
```


<a id="src-worker-funds-service-ts-18665"></a>

### movements · [worker/funds/service.ts:455](../../src/worker/funds/service.ts#L455)

```ts
this.db
      .prepare(
        `SELECT m.id,m.kind,m.amount_cents amountCents,m.business_date businessDate,m.reconcile_reference reference,m.reconcile_date externalDate,m.reconcile_revision revision,m.expense_id expenseId,e.revision expenseRevision,EXISTS(SELECT 1 FROM fund_movements r WHERE r.reverses_id=m.id) refunded FROM fund_movements m LEFT JOIN expenses e ON e.id=m.expense_id WHERE m.account_id=? AND (? IS NULL OR (m.business_date,m.id)<(?,?)) ORDER BY m.business_date DESC,m.id DESC LIMIT 51`,
      )
      .all(id, cursor?.date ?? null, cursor?.date ?? null, cursor?.id ?? null)
```


<a id="src-worker-funds-service-ts-19993"></a>

### unreconcile · [worker/funds/service.ts:482](../../src/worker/funds/service.ts#L482)

```ts
this.db
          .prepare(
            'SELECT reconcile_reference reference,reconcile_date date,business_date businessDate FROM fund_movements WHERE id=? AND reconcile_revision=? AND reconcile_reference IS NOT NULL',
          )
          .get(input.movementId, input.expectedRevision)
```


<a id="src-worker-funds-service-ts-20570"></a>

### unreconcile · [worker/funds/service.ts:491](../../src/worker/funds/service.ts#L491)

```ts
this.db
          .prepare(
            'UPDATE fund_movements SET reconcile_reference=NULL,reconcile_date=NULL,reconcile_revision=reconcile_revision+1 WHERE id=?',
          )
          .run(input.movementId)
```


<a id="src-worker-funds-service-ts-20789"></a>

### unreconcile · [worker/funds/service.ts:496](../../src/worker/funds/service.ts#L496)

```ts
this.db
          .prepare(
            `INSERT INTO audit_events(id,event_type,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','FUND_MOVEMENT',?,'funds.unreconcile',?,'{}',?,?,?,?)`,
          )
          .run(
            randomUUID(),
            input.movementId,
            JSON.stringify(previous),
            input.reason,
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-funds-service-ts-21719"></a>

### reconcile · [worker/funds/service.ts:520](../../src/worker/funds/service.ts#L520)

```ts
this.db
          .prepare('SELECT business_date businessDate FROM fund_movements WHERE id=?')
          .get(input.movementId)
```


<a id="src-worker-funds-service-ts-22073"></a>

### reconcile · [worker/funds/service.ts:525](../../src/worker/funds/service.ts#L525)

```ts
this.db
          .prepare(
            'UPDATE fund_movements SET reconcile_reference=?,reconcile_date=?,reconcile_revision=reconcile_revision+1 WHERE id=? AND reconcile_revision=? AND reconcile_reference IS NULL',
          )
          .run(input.reference, input.externalDate, input.movementId, input.expectedRevision)
```


<a id="src-worker-funds-service-ts-22537"></a>

### reconcile · [worker/funds/service.ts:532](../../src/worker/funds/service.ts#L532)

```ts
this.db
          .prepare(
            `INSERT INTO audit_events(id,event_type,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','FUND_MOVEMENT',?,'funds.reconcile',?,?,'Conciliación manual',?,?,?)`,
          )
          .run(
            randomUUID(),
            input.movementId,
            JSON.stringify({
              reference: null,
              externalDate: null,
              revision: input.expectedRevision,
            }),
            JSON.stringify({
              reference: input.reference,
              externalDate: input.externalDate,
              revision: input.expectedRevision + 1,
            }),
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-funds-service-ts-23475"></a>

### balance · [worker/funds/service.ts:559](../../src/worker/funds/service.ts#L559)

```ts
this.db
      .prepare(
        `SELECT a.id, COALESCE(SUM(CASE WHEN m.kind IN ('TRANSFER_OUT','MANUAL_OUT') THEN -m.amount_cents ELSE m.amount_cents END),0) balance FROM fund_accounts a LEFT JOIN fund_movements m ON m.account_id=a.id WHERE a.id=? GROUP BY a.id`,
      )
      .get(id)
```


<a id="src-worker-funds-service-ts-24311"></a>

### record · [worker/funds/service.ts:575](../../src/worker/funds/service.ts#L575)

```ts
this.db
          .prepare('SELECT id,payload_hash hash FROM fund_movements WHERE operation_key=?')
          .all(input.operationKey)
```


<a id="src-worker-funds-service-ts-24825"></a>

### record · [worker/funds/service.ts:584](../../src/worker/funds/service.ts#L584)

```ts
this.db
          .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
          .get(input.accountId)
```


<a id="src-worker-funds-service-ts-25188"></a>

### record · [worker/funds/service.ts:590](../../src/worker/funds/service.ts#L590)

```ts
this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(input.accountId, input.businessDate)
```


<a id="src-worker-funds-service-ts-25716"></a>

### record · [worker/funds/service.ts:601](../../src/worker/funds/service.ts#L601)

```ts
this.db
          .prepare(
            'INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,reason) VALUES (?,?,?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.accountId,
            input.operationKey,
            hash,
            input.kind,
            input.amountCents,
            input.businessDate,
            actor.id,
            new Date().toISOString(),
            input.reason,
          )
```


<a id="src-worker-funds-service-ts-26751"></a>

### open · [worker/funds/service.ts:630](../../src/worker/funds/service.ts#L630)

```ts
this.db
          .prepare(
            'SELECT account_id id,payload_hash hash FROM fund_movements WHERE operation_key=?',
          )
          .get(input.operationKey)
```


<a id="src-worker-funds-service-ts-27330"></a>

### open · [worker/funds/service.ts:643](../../src/worker/funds/service.ts#L643)

```ts
this.db
          .prepare(
            'INSERT INTO fund_accounts(id,name,opening_date,opening_cents,created_at_utc,actor_user_id) VALUES (?,?,?,?,?,?)',
          )
          .run(id, input.name, input.businessDate, input.openingCents, now, actor.id)
```


<a id="src-worker-funds-service-ts-27592"></a>

### open · [worker/funds/service.ts:648](../../src/worker/funds/service.ts#L648)

```ts
this.db
          .prepare(
            "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc) VALUES (?,?,?,?,'OPENING',?,?,?,?)",
          )
          .run(
            randomUUID(),
            id,
            input.operationKey,
            hash,
            input.openingCents,
            input.businessDate,
            actor.id,
            now,
          )
```


<a id="src-worker-funds-service-ts-28689"></a>

### transfer · [worker/funds/service.ts:677](../../src/worker/funds/service.ts#L677)

```ts
this.db
          .prepare('SELECT id,kind,payload_hash hash FROM fund_movements WHERE operation_key=?')
          .all(input.operationKey)
```


<a id="src-worker-funds-service-ts-29397"></a>

### transfer · [worker/funds/service.ts:688](../../src/worker/funds/service.ts#L688)

```ts
this.db
          .prepare('SELECT id,active,opening_date openingDate FROM fund_accounts WHERE id IN (?,?)')
          .all(input.fromId, input.toId)
```


<a id="src-worker-funds-service-ts-29846"></a>

### transfer · [worker/funds/service.ts:696](../../src/worker/funds/service.ts#L696)

```ts
this.db
          .prepare(
            'SELECT 1 FROM fund_movements WHERE account_id IN (?,?) AND business_date>? LIMIT 1',
          )
          .get(input.fromId, input.toId, input.businessDate)
```


<a id="src-worker-funds-service-ts-30480"></a>

### transfer · [worker/funds/service.ts:711](../../src/worker/funds/service.ts#L711)

```ts
this.db.prepare(
          'INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?)',
        )
```
