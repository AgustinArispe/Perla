# Consultas · accounts

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-accounts-advances-ts-1198"></a>

### refundHistory · [worker/accounts/advances.ts:35](../../src/worker/accounts/advances.ts#L35)

```ts
this.db
        .prepare('SELECT 1 FROM account_payments WHERE id=? AND direction=? AND is_advance=1')
        .get(paymentId, direction)
```


<a id="src-worker-accounts-advances-ts-1432"></a>

### refundHistory · [worker/accounts/advances.ts:40](../../src/worker/accounts/advances.ts#L40)

```ts
this.db
      .prepare(
        `SELECT id,business_date businessDate,method,amount_cents amountCents,
      note reason,actor_name actorName,created_at_utc createdAt FROM account_payments
      WHERE advance_parent_id=? AND (? IS NULL OR created_at_utc<? OR (created_at_utc=? AND id<?))
      ORDER BY created_at_utc DESC,id DESC LIMIT 51`,
      )
      .all(
        paymentId,
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.id ?? null,
      )
```


<a id="src-worker-accounts-advances-ts-2357"></a>

### history · [worker/accounts/advances.ts:66](../../src/worker/accounts/advances.ts#L66)

```ts
this.db
        .prepare('SELECT 1 FROM account_payments WHERE id=? AND direction=? AND is_advance=1')
        .get(paymentId, direction)
```


<a id="src-worker-accounts-advances-ts-2591"></a>

### history · [worker/accounts/advances.ts:71](../../src/worker/accounts/advances.ts#L71)

```ts
this.db
      .prepare(
        `SELECT id,sale_id saleId,invoice_id invoiceId,amount_cents amountCents,
      reversed_at_utc reversedAt,reversal_reason reversalReason FROM account_payment_allocations
      WHERE payment_id=? AND id>? ORDER BY id LIMIT 51`,
      )
      .all(paymentId, afterId)
```


<a id="src-worker-accounts-advances-ts-3188"></a>

### list · [worker/accounts/advances.ts:84](../../src/worker/accounts/advances.ts#L84)

```ts
this.db
      .prepare(
        `SELECT p.id,p.business_date businessDate,p.method,p.amount_cents amountCents,p.created_at_utc createdAt,
      p.amount_cents-COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0)-COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0) availableCents
      FROM account_payments p WHERE p.party_id=? AND p.direction=? AND p.is_advance=1
      AND (? IS NULL OR p.created_at_utc<? OR (p.created_at_utc=? AND p.id<?))
      ORDER BY p.created_at_utc DESC,p.id DESC LIMIT 51`,
      )
      .all(
        partyId,
        direction,
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.id ?? null,
      )
```


<a id="src-worker-accounts-advances-ts-4459"></a>

### summary · [worker/accounts/advances.ts:117](../../src/worker/accounts/advances.ts#L117)

```ts
this.db
      .prepare(
        `SELECT
      COALESCE(SUM(CASE WHEN p.direction='IN' THEN p.amount_cents-COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0)-COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0) ELSE 0 END),0) customerCents,
      COALESCE(SUM(CASE WHEN p.direction='OUT' THEN p.amount_cents-COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0)-COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0) ELSE 0 END),0) supplierCents
      FROM account_payments p WHERE p.party_id=? AND p.is_advance=1`,
      )
      .get(id)
```


<a id="src-worker-accounts-advances-ts-5672"></a>

### refund · [worker/accounts/advances.ts:134](../../src/worker/accounts/advances.ts#L134)

```ts
this.db
          .prepare(
            'SELECT id,payload_hash,advance_parent_id FROM account_payments WHERE operation_key=? AND advance_parent_id IS NOT NULL',
          )
          .get(input.operationKey)
```


<a id="src-worker-accounts-advances-ts-6341"></a>

### refund · [worker/accounts/advances.ts:146](../../src/worker/accounts/advances.ts#L146)

```ts
this.db
          .prepare('SELECT party_id,direction FROM account_payments WHERE id=? AND is_advance=1')
          .get(input.paymentId)
```


<a id="src-worker-accounts-advances-ts-7384"></a>

### refund · [worker/accounts/advances.ts:168](../../src/worker/accounts/advances.ts#L168)

```ts
this.db
          .prepare(
            `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,note,
        actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,direction,advance_parent_id)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            payment.party_id,
            input.businessDate,
            input.method,
            input.amountCents,
            input.reason,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            movementId,
            new Date().toISOString(),
            direction,
            input.paymentId,
          )
```


<a id="src-worker-accounts-advances-ts-8696"></a>

### apply · [worker/accounts/advances.ts:205](../../src/worker/accounts/advances.ts#L205)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(input.operationKey)
```


<a id="src-worker-accounts-advances-ts-9303"></a>

### apply · [worker/accounts/advances.ts:216](../../src/worker/accounts/advances.ts#L216)

```ts
this.db
          .prepare('SELECT direction,party_id FROM account_payments WHERE id=? AND is_advance=1')
          .get(input.paymentId)
```


<a id="src-worker-accounts-advances-ts-9756"></a>

### apply · [worker/accounts/advances.ts:223](../../src/worker/accounts/advances.ts#L223)

```ts
this.db
                .prepare(
                  "SELECT debt_party_id party,debt_balance_cents balance FROM sales WHERE id=? AND status='COMPLETED' AND debt_status='OPEN'",
                )
                .get(input.targetId)
```


<a id="src-worker-accounts-advances-ts-10002"></a>

### apply · [worker/accounts/advances.ts:228](../../src/worker/accounts/advances.ts#L228)

```ts
this.db
                .prepare(
                  "SELECT supplier_id party,balance_cents balance FROM supplier_invoices WHERE id=? AND status='POSTED'",
                )
                .get(input.targetId)
```


<a id="src-worker-accounts-advances-ts-10583"></a>

### apply · [worker/accounts/advances.ts:237](../../src/worker/accounts/advances.ts#L237)

```ts
this.db
          .prepare(
            `INSERT INTO account_payment_allocations(payment_id,sale_id,invoice_id,amount_cents) VALUES (?,?,?,?)`,
          )
          .run(
            input.paymentId,
            input.targetKind === 'SALE' ? input.targetId : null,
            input.targetKind === 'INVOICE' ? input.targetId : null,
            input.amountCents,
          )
```


<a id="src-worker-accounts-advances-ts-11083"></a>

### apply · [worker/accounts/advances.ts:250](../../src/worker/accounts/advances.ts#L250)

```ts
this.db
                .prepare(
                  "UPDATE sales SET debt_balance_cents=debt_balance_cents-?,debt_status=CASE WHEN debt_balance_cents-?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_status='OPEN' AND debt_balance_cents>=?",
                )
                .run(input.amountCents, input.amountCents, now, input.targetId, input.amountCents)
```


<a id="src-worker-accounts-advances-ts-11481"></a>

### apply · [worker/accounts/advances.ts:255](../../src/worker/accounts/advances.ts#L255)

```ts
this.db
                .prepare(
                  "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND status='POSTED' AND balance_cents>=?",
                )
                .run(input.amountCents, input.targetId, input.amountCents)
```


<a id="src-worker-accounts-advances-ts-11863"></a>

### apply · [worker/accounts/advances.ts:262](../../src/worker/accounts/advances.ts#L262)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
```


<a id="src-worker-accounts-advances-ts-12253"></a>

### apply · [worker/accounts/advances.ts:272](../../src/worker/accounts/advances.ts#L272)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(input.operationKey, hash, JSON.stringify(result), now)
```


<a id="src-worker-accounts-advances-ts-13019"></a>

### reverse · [worker/accounts/advances.ts:290](../../src/worker/accounts/advances.ts#L290)

```ts
this.db
          .prepare('SELECT id,reversal_hash FROM account_payment_allocations WHERE reversal_key=?')
          .get(input.operationKey)
```


<a id="src-worker-accounts-advances-ts-13540"></a>

### reverse · [worker/accounts/advances.ts:299](../../src/worker/accounts/advances.ts#L299)

```ts
this.db
          .prepare(
            `SELECT a.id,a.sale_id,a.invoice_id,a.amount_cents FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id
        WHERE a.id=? AND a.reversed_at_utc IS NULL AND p.is_advance=1`,
          )
          .get(input.allocationId)
```


<a id="src-worker-accounts-advances-ts-14162"></a>

### reverse · [worker/accounts/advances.ts:311](../../src/worker/accounts/advances.ts#L311)

```ts
this.db
              .prepare(
                "UPDATE sales SET debt_balance_cents=debt_balance_cents+?,debt_status='OPEN',debt_updated_at_utc=? WHERE id=? AND status='COMPLETED' AND debt_balance_cents+?<=debt_original_cents",
              )
              .run(row.amount_cents, now, row.sale_id, row.amount_cents)
```


<a id="src-worker-accounts-advances-ts-14492"></a>

### reverse · [worker/accounts/advances.ts:316](../../src/worker/accounts/advances.ts#L316)

```ts
this.db
              .prepare(
                "UPDATE supplier_invoices SET balance_cents=balance_cents+? WHERE id=? AND status='POSTED' AND balance_cents+?<=total_cents",
              )
              .run(row.amount_cents, row.invoice_id, row.amount_cents)
```


<a id="src-worker-accounts-advances-ts-14897"></a>

### reverse · [worker/accounts/advances.ts:323](../../src/worker/accounts/advances.ts#L323)

```ts
this.db
          .prepare(
            'UPDATE account_payment_allocations SET reversal_key=?,reversal_hash=?,reversal_reason=?,reversed_at_utc=? WHERE id=?',
          )
          .run(input.operationKey, hash, input.reason, now, row.id)
```


<a id="src-worker-accounts-advances-ts-15161"></a>

### reverse · [worker/accounts/advances.ts:329](../../src/worker/accounts/advances.ts#L329)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
```


<a id="src-worker-accounts-advances-ts-15336"></a>

### reverse · [worker/accounts/advances.ts:334](../../src/worker/accounts/advances.ts#L334)

```ts
this.db.prepare('SELECT 1 FROM installment_allocations WHERE allocation_id=?').get(row.id)
```


<a id="src-worker-accounts-advances-ts-16055"></a>

### receive · [worker/accounts/advances.ts:350](../../src/worker/accounts/advances.ts#L350)

```ts
this.db
          .prepare(
            'SELECT id,payload_hash,is_advance FROM account_payments WHERE direction=? AND operation_key=?',
          )
          .get(input.direction, input.operationKey)
```


<a id="src-worker-accounts-advances-ts-16728"></a>

### receive · [worker/accounts/advances.ts:365](../../src/worker/accounts/advances.ts#L365)

```ts
this.db
          .prepare('SELECT name,active,is_customer,is_supplier FROM parties WHERE id=?')
          .get(input.partyId)
```


<a id="src-worker-accounts-advances-ts-17717"></a>

### receive · [worker/accounts/advances.ts:389](../../src/worker/accounts/advances.ts#L389)

```ts
this.db
          .prepare(
            `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,
        amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,direction,is_advance)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            input.partyId,
            input.businessDate,
            input.method,
            input.amountCents,
            input.note ?? null,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            movementId,
            new Date().toISOString(),
            input.direction,
          )
```


<a id="src-worker-accounts-advances-ts-18689"></a>

### available · [worker/accounts/advances.ts:419](../../src/worker/accounts/advances.ts#L419)

```ts
this.db
      .prepare(
        `SELECT p.amount_cents amount,
      COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0) applied,
      COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0) refunded
      FROM account_payments p WHERE p.id=? AND p.is_advance=1`,
      )
      .get(paymentId)
```


<a id="src-worker-accounts-installments-ts-1681"></a>

### list · [worker/accounts/installments.ts:44](../../src/worker/accounts/installments.ts#L44)

```ts
this.db
      .prepare(
        `SELECT id,position,due_on AS dueOn,original_cents AS originalCents,balance_cents AS balanceCents FROM obligation_installments WHERE ${column}=? ORDER BY position,id LIMIT 120`,
      )
      .all(input.obligationId)
```


<a id="src-worker-accounts-installments-ts-2293"></a>

### reduceDebtWithinTransaction · [worker/accounts/installments.ts:59](../../src/worker/accounts/installments.ts#L59)

```ts
this.db
      .prepare(
        `SELECT id,due_on AS dueOn,balance_cents AS balanceCents FROM obligation_installments WHERE ${column}=? ORDER BY due_on,position,id`,
      )
      .all(targetId)
```


<a id="src-worker-accounts-installments-ts-2595"></a>

### reduceDebtWithinTransaction · [worker/accounts/installments.ts:65](../../src/worker/accounts/installments.ts#L65)

```ts
this.db
      .prepare(
        sale
          ? 'SELECT debt_balance_cents AS balance FROM sales WHERE id=?'
          : 'SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?',
      )
      .get(targetId)
```


<a id="src-worker-accounts-installments-ts-3081"></a>

### reduceDebtWithinTransaction · [worker/accounts/installments.ts:77](../../src/worker/accounts/installments.ts#L77)

```ts
this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
    )
```


<a id="src-worker-accounts-installments-ts-3230"></a>

### reduceDebtWithinTransaction · [worker/accounts/installments.ts:80](../../src/worker/accounts/installments.ts#L80)

```ts
this.db.prepare(
      'INSERT INTO installment_adjustments(id,installment_id,kind,amount_cents,created_at_utc) VALUES (?,?,?,?,?)',
    )
```


<a id="src-worker-accounts-installments-ts-3976"></a>

### applySupplierCreditWithinTransaction · [worker/accounts/installments.ts:97](../../src/worker/accounts/installments.ts#L97)

```ts
this.db
      .prepare(
        'SELECT id,due_on AS dueOn,balance_cents AS balanceCents FROM obligation_installments WHERE invoice_id=? ORDER BY due_on,position,id',
      )
      .all(invoiceId)
```


<a id="src-worker-accounts-installments-ts-4280"></a>

### applySupplierCreditWithinTransaction · [worker/accounts/installments.ts:103](../../src/worker/accounts/installments.ts#L103)

```ts
this.db
      .prepare('SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?')
      .get(invoiceId)
```


<a id="src-worker-accounts-installments-ts-4660"></a>

### applySupplierCreditWithinTransaction · [worker/accounts/installments.ts:111](../../src/worker/accounts/installments.ts#L111)

```ts
this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
    )
```


<a id="src-worker-accounts-installments-ts-4809"></a>

### applySupplierCreditWithinTransaction · [worker/accounts/installments.ts:114](../../src/worker/accounts/installments.ts#L114)

```ts
this.db.prepare(
      `INSERT INTO installment_credit_allocations(installment_id,${kind},amount_cents) VALUES(?,?,?)`,
    )
```


<a id="src-worker-accounts-installments-ts-5421"></a>

### reverseSupplierCreditWithinTransaction · [worker/accounts/installments.ts:126](../../src/worker/accounts/installments.ts#L126)

```ts
this.db
      .prepare(
        'SELECT installment_id AS id,amount_cents AS amount FROM installment_credit_allocations WHERE return_credit_application_id=? AND reversed_at_utc IS NULL',
      )
      .all(id)
```


<a id="src-worker-accounts-installments-ts-5714"></a>

### reverseSupplierCreditWithinTransaction · [worker/accounts/installments.ts:132](../../src/worker/accounts/installments.ts#L132)

```ts
this.db
      .prepare(
        'SELECT COALESCE(SUM(balance_cents),0) AS balance FROM obligation_installments WHERE invoice_id=?',
      )
      .get(invoiceId)
```


<a id="src-worker-accounts-installments-ts-5919"></a>

### reverseSupplierCreditWithinTransaction · [worker/accounts/installments.ts:137](../../src/worker/accounts/installments.ts#L137)

```ts
this.db
      .prepare('SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?')
      .get(invoiceId)
```


<a id="src-worker-accounts-installments-ts-6302"></a>

### reverseSupplierCreditWithinTransaction · [worker/accounts/installments.ts:145](../../src/worker/accounts/installments.ts#L145)

```ts
this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=original_cents',
    )
```


<a id="src-worker-accounts-installments-ts-6467"></a>

### reverseSupplierCreditWithinTransaction · [worker/accounts/installments.ts:148](../../src/worker/accounts/installments.ts#L148)

```ts
this.db.prepare(
      'UPDATE installment_credit_allocations SET reversed_at_utc=? WHERE return_credit_application_id=? AND installment_id=? AND reversed_at_utc IS NULL',
    )
```


<a id="src-worker-accounts-installments-ts-7073"></a>

### applyOpeningCreditWithinTransaction · [worker/accounts/installments.ts:162](../../src/worker/accounts/installments.ts#L162)

```ts
this.db
      .prepare(
        'SELECT sale_id,invoice_id,amount_cents FROM opening_credit_allocations WHERE id=? AND reversed_at_utc IS NULL',
      )
      .get(id)
```


<a id="src-worker-accounts-installments-ts-7543"></a>

### applyOpeningCreditWithinTransaction · [worker/accounts/installments.ts:171](../../src/worker/accounts/installments.ts#L171)

```ts
this.db
      .prepare(
        `SELECT id,due_on AS dueOn,balance_cents AS balanceCents FROM obligation_installments WHERE ${column}=? ORDER BY due_on,position,id`,
      )
      .all(target)
```


<a id="src-worker-accounts-installments-ts-7843"></a>

### applyOpeningCreditWithinTransaction · [worker/accounts/installments.ts:177](../../src/worker/accounts/installments.ts#L177)

```ts
this.db
      .prepare(
        source.sale_id
          ? 'SELECT debt_balance_cents AS balance FROM sales WHERE id=?'
          : 'SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?',
      )
      .get(target)
```


<a id="src-worker-accounts-installments-ts-8368"></a>

### applyOpeningCreditWithinTransaction · [worker/accounts/installments.ts:192](../../src/worker/accounts/installments.ts#L192)

```ts
this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
    )
```


<a id="src-worker-accounts-installments-ts-8517"></a>

### applyOpeningCreditWithinTransaction · [worker/accounts/installments.ts:195](../../src/worker/accounts/installments.ts#L195)

```ts
this.db.prepare(
      'INSERT INTO installment_credit_allocations(installment_id,opening_credit_id,amount_cents) VALUES(?,?,?)',
    )
```


<a id="src-worker-accounts-installments-ts-9114"></a>

### reverseOpeningCreditWithinTransaction · [worker/accounts/installments.ts:207](../../src/worker/accounts/installments.ts#L207)

```ts
this.db
      .prepare(
        'SELECT sale_id,invoice_id,reversed_at_utc FROM opening_credit_allocations WHERE id=?',
      )
      .get(id)
```


<a id="src-worker-accounts-installments-ts-9504"></a>

### reverseOpeningCreditWithinTransaction · [worker/accounts/installments.ts:216](../../src/worker/accounts/installments.ts#L216)

```ts
this.db
      .prepare(
        'SELECT installment_id AS id,amount_cents AS amount FROM installment_credit_allocations WHERE opening_credit_id=? AND reversed_at_utc IS NULL',
      )
      .all(id)
```


<a id="src-worker-accounts-installments-ts-9908"></a>

### reverseOpeningCreditWithinTransaction · [worker/accounts/installments.ts:224](../../src/worker/accounts/installments.ts#L224)

```ts
this.db
      .prepare(
        `SELECT COALESCE(SUM(balance_cents),0) AS balance FROM obligation_installments WHERE ${column}=?`,
      )
      .get(target)
```


<a id="src-worker-accounts-installments-ts-10109"></a>

### reverseOpeningCreditWithinTransaction · [worker/accounts/installments.ts:229](../../src/worker/accounts/installments.ts#L229)

```ts
this.db
      .prepare(
        source.sale_id
          ? 'SELECT debt_balance_cents AS balance FROM sales WHERE id=?'
          : 'SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?',
      )
      .get(target)
```


<a id="src-worker-accounts-installments-ts-10607"></a>

### reverseOpeningCreditWithinTransaction · [worker/accounts/installments.ts:241](../../src/worker/accounts/installments.ts#L241)

```ts
this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=original_cents',
    )
```


<a id="src-worker-accounts-installments-ts-10772"></a>

### reverseOpeningCreditWithinTransaction · [worker/accounts/installments.ts:244](../../src/worker/accounts/installments.ts#L244)

```ts
this.db.prepare(
      'UPDATE installment_credit_allocations SET reversed_at_utc=? WHERE opening_credit_id=? AND installment_id=? AND reversed_at_utc IS NULL',
    )
```


<a id="src-worker-accounts-installments-ts-11483"></a>

### reverseAllocationWithinTransaction · [worker/accounts/installments.ts:259](../../src/worker/accounts/installments.ts#L259)

```ts
this.db
      .prepare(
        `SELECT a.sale_id,a.invoice_id,a.expense_id,a.amount_cents,
          COALESCE(a.reversed_at_utc,CASE WHEN a.expense_id IS NOT NULL AND p.refund_operation_key IS NOT NULL THEN ? END) AS reversed_at_utc
         FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.id=?`,
      )
      .get(new Date().toISOString(), allocationId)
```


<a id="src-worker-accounts-installments-ts-12760"></a>

### reverseAllocationWithinTransaction · [worker/accounts/installments.ts:291](../../src/worker/accounts/installments.ts#L291)

```ts
this.db
      .prepare(
        'SELECT installment_id AS id,amount_cents AS amount FROM installment_allocations WHERE allocation_id=? AND reversed_at_utc IS NULL',
      )
      .all(allocationId)
```


<a id="src-worker-accounts-installments-ts-13128"></a>

### reverseAllocationWithinTransaction · [worker/accounts/installments.ts:298](../../src/worker/accounts/installments.ts#L298)

```ts
this.db
      .prepare(
        `SELECT COALESCE(SUM(balance_cents),0) AS total FROM obligation_installments WHERE ${target.column}=?`,
      )
      .get(target.id)
```


<a id="src-worker-accounts-installments-ts-13335"></a>

### reverseAllocationWithinTransaction · [worker/accounts/installments.ts:303](../../src/worker/accounts/installments.ts#L303)

```ts
this.db
      .prepare(`SELECT ${target.balance} AS balance FROM ${target.table} WHERE id=?`)
      .get(target.id)
```


<a id="src-worker-accounts-installments-ts-13760"></a>

### reverseAllocationWithinTransaction · [worker/accounts/installments.ts:314](../../src/worker/accounts/installments.ts#L314)

```ts
this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=original_cents',
    )
```


<a id="src-worker-accounts-installments-ts-13925"></a>

### reverseAllocationWithinTransaction · [worker/accounts/installments.ts:317](../../src/worker/accounts/installments.ts#L317)

```ts
this.db.prepare(
      'UPDATE installment_allocations SET reversed_at_utc=? WHERE allocation_id=? AND installment_id=? AND reversed_at_utc IS NULL',
    )
```


<a id="src-worker-accounts-installments-ts-14666"></a>

### applyAllocationWithinTransaction · [worker/accounts/installments.ts:333](../../src/worker/accounts/installments.ts#L333)

```ts
this.db
      .prepare(
        'SELECT sale_id,invoice_id,expense_id,amount_cents,reversed_at_utc FROM account_payment_allocations WHERE id=?',
      )
      .get(allocationId)
```


<a id="src-worker-accounts-installments-ts-15210"></a>

### applyAllocationWithinTransaction · [worker/accounts/installments.ts:349](../../src/worker/accounts/installments.ts#L349)

```ts
this.db
        .prepare('SELECT 1 FROM installment_allocations WHERE allocation_id=?')
        .get(allocationId)
```


<a id="src-worker-accounts-installments-ts-15940"></a>

### applyAllocationWithinTransaction · [worker/accounts/installments.ts:369](../../src/worker/accounts/installments.ts#L369)

```ts
this.db
      .prepare(
        `SELECT id,due_on AS dueOn,balance_cents AS balanceCents FROM obligation_installments WHERE ${target.column}=? ORDER BY due_on,position,id`,
      )
      .all(target.id)
```


<a id="src-worker-accounts-installments-ts-16250"></a>

### applyAllocationWithinTransaction · [worker/accounts/installments.ts:375](../../src/worker/accounts/installments.ts#L375)

```ts
this.db
      .prepare(`SELECT ${target.balance} AS balance FROM ${target.table} WHERE id=?`)
      .get(target.id)
```


<a id="src-worker-accounts-installments-ts-16775"></a>

### applyAllocationWithinTransaction · [worker/accounts/installments.ts:385](../../src/worker/accounts/installments.ts#L385)

```ts
this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
    )
```


<a id="src-worker-accounts-installments-ts-16924"></a>

### applyAllocationWithinTransaction · [worker/accounts/installments.ts:388](../../src/worker/accounts/installments.ts#L388)

```ts
this.db.prepare(
      'INSERT INTO installment_allocations(allocation_id,installment_id,amount_cents) VALUES(?,?,?)',
    )
```


<a id="src-worker-accounts-installments-ts-18301"></a>

### schedule · [worker/accounts/installments.ts:429](../../src/worker/accounts/installments.ts#L429)

```ts
this.db
            .prepare(
              "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
            )
            .get(input.operationKey)
```


<a id="src-worker-accounts-installments-ts-19048"></a>

### schedule · [worker/accounts/installments.ts:444](../../src/worker/accounts/installments.ts#L444)

```ts
this.db
          .prepare(
            `SELECT ${target.balance} AS balance FROM ${target.table} WHERE id=? AND ${target.status}=?`,
          )
          .get(input.obligationId, target.expected)
```


<a id="src-worker-accounts-installments-ts-19586"></a>

### schedule · [worker/accounts/installments.ts:454](../../src/worker/accounts/installments.ts#L454)

```ts
this.db
            .prepare(`SELECT 1 FROM obligation_installments WHERE ${target.column}=? LIMIT 1`)
            .get(input.obligationId)
```


<a id="src-worker-accounts-installments-ts-19929"></a>

### schedule · [worker/accounts/installments.ts:460](../../src/worker/accounts/installments.ts#L460)

```ts
this.db.prepare(
          `INSERT INTO obligation_installments(id,${target.column},position,due_on,original_cents,balance_cents) VALUES(?,?,?,?,?,?)`,
        )
```


<a id="src-worker-accounts-installments-ts-20620"></a>

### schedule · [worker/accounts/installments.ts:476](../../src/worker/accounts/installments.ts#L476)

```ts
this.db
            .prepare(
              "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
            )
            .run(input.operationKey, hash, JSON.stringify(installments), new Date().toISOString())
```


<a id="src-worker-accounts-period-locks-ts-677"></a>

### accounts · [worker/accounts/period-locks.ts:18](../../src/worker/accounts/period-locks.ts#L18)

```ts
db.prepare(
      "SELECT value_json value FROM app_settings WHERE key='administrative_period_lock'",
    )
```


<a id="src-worker-accounts-period-locks-ts-2950"></a>

### reopen · [worker/accounts/period-locks.ts:73](../../src/worker/accounts/period-locks.ts#L73)

```ts
this.db
          .prepare(
            `INSERT INTO audit_events(id,event_type,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (lower(hex(randomblob(16))),'DETAIL','PERIOD_LOCK',?,'funds.period.reopen',?,?,?, ?,?,?)`,
          )
          .run(
            'administrative_period_lock',
            JSON.stringify(current),
            JSON.stringify(next),
            input.reason,
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-accounts-period-locks-ts-3624"></a>

### save · [worker/accounts/period-locks.ts:92](../../src/worker/accounts/period-locks.ts#L92)

```ts
this.db
      .prepare(
        "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at_utc=excluded.updated_at_utc",
      )
      .run(JSON.stringify(state), new Date().toISOString())
```
