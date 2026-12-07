# Consultas · imports

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-imports-opening-accounts-ts-2404"></a>

### reverseCreditApplication · [worker/imports/opening-accounts.ts:65](../../src/worker/imports/opening-accounts.ts#L65)

```ts
this.db
          .prepare(
            'SELECT id,reversal_payload_hash FROM opening_credit_allocations WHERE reversal_operation_key=?',
          )
          .get(input.operationKey)
```


<a id="src-worker-imports-opening-accounts-ts-3001"></a>

### reverseCreditApplication · [worker/imports/opening-accounts.ts:79](../../src/worker/imports/opening-accounts.ts#L79)

```ts
this.db
          .prepare(
            'SELECT credit_id,target_id,invoice_id,sale_id,amount_cents,reversed_at_utc FROM opening_credit_allocations WHERE id=?',
          )
          .get(input.allocationId)
```


<a id="src-worker-imports-opening-accounts-ts-3655"></a>

### reverseCreditApplication · [worker/imports/opening-accounts.ts:95](../../src/worker/imports/opening-accounts.ts#L95)

```ts
this.db.prepare(
          'UPDATE opening_balances SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=amount_cents',
        )
```


<a id="src-worker-imports-opening-accounts-ts-3966"></a>

### reverseCreditApplication · [worker/imports/opening-accounts.ts:101](../../src/worker/imports/opening-accounts.ts#L101)

```ts
this.db
                .prepare(
                  "UPDATE supplier_invoices SET balance_cents=balance_cents+? WHERE id=? AND status='POSTED' AND balance_cents+?<=total_cents",
                )
                .run(row.amount_cents, row.invoice_id, row.amount_cents)
```


<a id="src-worker-imports-opening-accounts-ts-4257"></a>

### reverseCreditApplication · [worker/imports/opening-accounts.ts:106](../../src/worker/imports/opening-accounts.ts#L106)

```ts
this.db
                .prepare(
                  "UPDATE sales SET debt_balance_cents=debt_balance_cents+?,debt_status='OPEN',debt_updated_at_utc=? WHERE id=? AND status='COMPLETED' AND debt_status IN ('OPEN','PAID') AND debt_balance_cents+?<=debt_original_cents",
                )
                .run(row.amount_cents, new Date().toISOString(), row.sale_id, row.amount_cents)
```


<a id="src-worker-imports-opening-accounts-ts-4968"></a>

### reverseCreditApplication · [worker/imports/opening-accounts.ts:120](../../src/worker/imports/opening-accounts.ts#L120)

```ts
this.db
          .prepare(
            'UPDATE opening_credit_allocations SET reversal_operation_key=?,reversal_payload_hash=?,reversed_at_utc=?,reversal_reason=? WHERE id=?',
          )
          .run(
            input.operationKey,
            hash,
            new Date().toISOString(),
            input.reason,
            input.allocationId,
          )
```


<a id="src-worker-imports-opening-accounts-ts-5355"></a>

### reverseCreditApplication · [worker/imports/opening-accounts.ts:132](../../src/worker/imports/opening-accounts.ts#L132)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
```


<a id="src-worker-imports-opening-accounts-ts-6196"></a>

### applyCredit · [worker/imports/opening-accounts.ts:152](../../src/worker/imports/opening-accounts.ts#L152)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM opening_credit_allocations WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-imports-opening-accounts-ts-6736"></a>

### applyCredit · [worker/imports/opening-accounts.ts:164](../../src/worker/imports/opening-accounts.ts#L164)

```ts
this.db
          .prepare('SELECT party_id,direction,balance_cents FROM opening_balances WHERE id=?')
          .get(input.creditId)
```


<a id="src-worker-imports-opening-accounts-ts-7039"></a>

### applyCredit · [worker/imports/opening-accounts.ts:170](../../src/worker/imports/opening-accounts.ts#L170)

```ts
this.db
                .prepare('SELECT party_id,direction,balance_cents FROM opening_balances WHERE id=?')
                .get(input.targetId)
```


<a id="src-worker-imports-opening-accounts-ts-7246"></a>

### applyCredit · [worker/imports/opening-accounts.ts:174](../../src/worker/imports/opening-accounts.ts#L174)

```ts
this.db
                  .prepare(
                    "SELECT supplier_id party_id,'PAYABLE' direction,balance_cents FROM supplier_invoices WHERE id=? AND status='POSTED'",
                  )
                  .get(input.targetId)
```


<a id="src-worker-imports-opening-accounts-ts-7496"></a>

### applyCredit · [worker/imports/opening-accounts.ts:179](../../src/worker/imports/opening-accounts.ts#L179)

```ts
this.db
                  .prepare(
                    "SELECT debt_party_id party_id,'RECEIVABLE' direction,debt_balance_cents balance_cents FROM sales WHERE id=? AND status='COMPLETED' AND debt_status='OPEN'",
                  )
                  .get(input.targetId)
```


<a id="src-worker-imports-opening-accounts-ts-8446"></a>

### applyCredit · [worker/imports/opening-accounts.ts:198](../../src/worker/imports/opening-accounts.ts#L198)

```ts
this.db
          .prepare(
            'INSERT INTO opening_credit_allocations(id,operation_key,payload_hash,credit_id,target_id,invoice_id,sale_id,amount_cents,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?)',
          )
          .run(
            allocationId,
            input.operationKey,
            hash,
            input.creditId,
            input.targetKind === 'OPENING' ? input.targetId : null,
            input.targetKind === 'INVOICE' ? input.targetId : null,
            input.targetKind === 'SALE' ? input.targetId : null,
            input.amountCents,
            new Date().toISOString(),
          )
```


<a id="src-worker-imports-opening-accounts-ts-9091"></a>

### applyCredit · [worker/imports/opening-accounts.ts:213](../../src/worker/imports/opening-accounts.ts#L213)

```ts
this.db.prepare(
          'UPDATE opening_balances SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
        )
```


<a id="src-worker-imports-opening-accounts-ts-9441"></a>

### applyCredit · [worker/imports/opening-accounts.ts:220](../../src/worker/imports/opening-accounts.ts#L220)

```ts
this.db
                  .prepare(
                    "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND status='POSTED' AND balance_cents>=?",
                  )
                  .run(input.amountCents, input.targetId, input.amountCents)
```


<a id="src-worker-imports-opening-accounts-ts-9732"></a>

### applyCredit · [worker/imports/opening-accounts.ts:225](../../src/worker/imports/opening-accounts.ts#L225)

```ts
this.db
                  .prepare(
                    "UPDATE sales SET debt_balance_cents=debt_balance_cents-?,debt_status=CASE WHEN debt_balance_cents-?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND status='COMPLETED' AND debt_status='OPEN' AND debt_balance_cents>=?",
                  )
                  .run(
                    input.amountCents,
                    input.amountCents,
                    new Date().toISOString(),
                    input.targetId,
                    input.amountCents,
                  )
```


<a id="src-worker-imports-opening-accounts-ts-10540"></a>

### applyCredit · [worker/imports/opening-accounts.ts:242](../../src/worker/imports/opening-accounts.ts#L242)

```ts
this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
```


<a id="src-worker-imports-opening-accounts-ts-11269"></a>

### setDueDate · [worker/imports/opening-accounts.ts:261](../../src/worker/imports/opening-accounts.ts#L261)

```ts
this.db
          .prepare(
            'SELECT direction,balance_cents,due_on,due_revision FROM opening_balances WHERE id=?',
          )
          .get(input.openingId)
```


<a id="src-worker-imports-opening-accounts-ts-12112"></a>

### setDueDate · [worker/imports/opening-accounts.ts:281](../../src/worker/imports/opening-accounts.ts#L281)

```ts
this.db
          .prepare('UPDATE opening_balances SET due_on=?,due_revision=? WHERE id=?')
          .run(input.dueOn, revision, input.openingId)
```


<a id="src-worker-imports-opening-accounts-ts-12269"></a>

### setDueDate · [worker/imports/opening-accounts.ts:284](../../src/worker/imports/opening-accounts.ts#L284)

```ts
this.db
          .prepare(
            `INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc)
        VALUES (?,'DETAIL','opening.agendaDate','OPENING',?,?,?,?,?,?,?,?)`,
          )
          .run(
            randomUUID(),
            input.openingId,
            JSON.stringify({ dueOn: row.due_on }),
            JSON.stringify({ dueOn: input.dueOn }),
            input.reason,
            revision,
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-imports-opening-accounts-ts-13195"></a>

### pending · [worker/imports/opening-accounts.ts:308](../../src/worker/imports/opening-accounts.ts#L308)

```ts
this.db
      .prepare(
        `SELECT o.id,o.party_id AS partyId,p.name,o.direction,
      o.business_date AS businessDate,o.amount_cents AS originalCents,o.balance_cents AS balanceCents,
      o.due_on AS dueOn,o.due_revision AS dueRevision
      FROM opening_balances o JOIN parties p ON p.id=o.party_id
      WHERE o.direction=? AND o.balance_cents>0
      AND (? IS NULL OR o.business_date>? OR (o.business_date=? AND o.id>?))
      ORDER BY o.business_date,o.id LIMIT ?`,
      )
      .all(
        direction,
        cursor?.date ?? null,
        cursor?.date ?? null,
        cursor?.date ?? null,
        cursor?.id ?? null,
        count,
      )
```


<a id="src-worker-imports-opening-accounts-ts-14157"></a>

### summary · [worker/imports/opening-accounts.ts:339](../../src/worker/imports/opening-accounts.ts#L339)

```ts
this.db
      .prepare(
        `
      SELECT COALESCE(SUM(CASE WHEN direction='RECEIVABLE' THEN balance_cents ELSE 0 END),0) AS receivableCents,
             COALESCE(SUM(CASE WHEN direction='PAYABLE' THEN balance_cents ELSE 0 END),0) AS payableCents,
             COALESCE(SUM(CASE WHEN direction='CUSTOMER_CREDIT' THEN balance_cents ELSE 0 END),0) AS customerCreditCents,
             COALESCE(SUM(CASE WHEN direction='SUPPLIER_CREDIT' THEN balance_cents ELSE 0 END),0) AS supplierCreditCents
      FROM opening_balances WHERE party_id=?
    `,
      )
      .get(partyId)
```


<a id="src-worker-imports-opening-accounts-ts-15238"></a>

### settle · [worker/imports/opening-accounts.ts:364](../../src/worker/imports/opening-accounts.ts#L364)

```ts
this.db
          .prepare(
            `SELECT o.id,o.party_id,o.direction,o.balance_cents,p.name
        FROM opening_balances o JOIN parties p ON p.id=o.party_id WHERE o.id=?`,
          )
          .get(input.openingId)
```


<a id="src-worker-imports-opening-accounts-ts-15853"></a>

### settle · [worker/imports/opening-accounts.ts:375](../../src/worker/imports/opening-accounts.ts#L375)

```ts
this.db
          .prepare(
            'SELECT id,payload_hash FROM account_payments WHERE direction=? AND operation_key=?',
          )
          .get(direction, input.operationKey)
```


<a id="src-worker-imports-opening-accounts-ts-16612"></a>

### settle · [worker/imports/opening-accounts.ts:392](../../src/worker/imports/opening-accounts.ts#L392)

```ts
this.db
          .prepare(
            `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,direction)
        VALUES (?,?,?,?,?,?,?,NULL,?,?,?,NULL,?,?)`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            row.party_id,
            input.businessDate,
            input.method,
            input.amountCents,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            new Date().toISOString(),
            direction,
          )
```


<a id="src-worker-imports-opening-accounts-ts-17266"></a>

### settle · [worker/imports/opening-accounts.ts:411](../../src/worker/imports/opening-accounts.ts#L411)

```ts
this.db
          .prepare(
            'INSERT INTO opening_balance_allocations(payment_id,opening_id,amount_cents) VALUES (?,?,?)',
          )
          .run(id, row.id, input.amountCents)
```


<a id="src-worker-imports-opening-accounts-ts-17483"></a>

### settle · [worker/imports/opening-accounts.ts:416](../../src/worker/imports/opening-accounts.ts#L416)

```ts
this.db
          .prepare(
            'UPDATE opening_balances SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
          )
          .run(input.amountCents, row.id, input.amountCents)
```


<a id="src-worker-imports-opening-accounts-ts-18672"></a>

### settle · [worker/imports/opening-accounts.ts:446](../../src/worker/imports/opening-accounts.ts#L446)

```ts
this.db
            .prepare('UPDATE account_payments SET register_movement_id=? WHERE id=?')
            .run(movement.id, id)
```


<a id="src-worker-imports-opening-previews-ts-3375"></a>

### commit · [worker/imports/opening-previews.ts:84](../../src/worker/imports/opening-previews.ts#L84)

```ts
new OpeningImportService(this.db).prepare({
      sourceHash: pending.preview.fileHash,
      previewHash: pending.preview.hash,
      sourceName,
      businessDate,
      rows: pending.preview.rows.map((row) => ({
        row: row.row,
        partyId: parties[row.externalId]!,
        direction: row.direction!,
        amountCents: row.amountCents!,
      })),
    })
```


<a id="src-worker-imports-openings-ts-1392"></a>

### commit · [worker/imports/openings.ts:41](../../src/worker/imports/openings.ts#L41)

```ts
this.prepare(raw)
```


<a id="src-worker-imports-openings-ts-2471"></a>

### prepare · [worker/imports/openings.ts:68](../../src/worker/imports/openings.ts#L68)

```ts
this.db
            .prepare(
              'SELECT id,operation_key,rows_applied,opening_total_rows FROM import_batches WHERE source_hash=?',
            )
            .get(sourceHash)
```


<a id="src-worker-imports-openings-ts-3412"></a>

### prepare · [worker/imports/openings.ts:89](../../src/worker/imports/openings.ts#L89)

```ts
this.db
              .prepare(
                "INSERT INTO import_batches(id,source_name,source_hash,preview_token,operation_key,status,rows_applied,created_at_utc,opening_total_rows) VALUES (?,?,?,?,?,'APPLIED',?,?,?)",
              )
              .run(
                batch,
                input.sourceName,
                sourceHash,
                randomUUID(),
                payloadHash,
                Math.min(input.rows.length, chunkSize),
                new Date().toISOString(),
                input.rows.length,
              )
```


<a id="src-worker-imports-openings-ts-4525"></a>

### prepare · [worker/imports/openings.ts:113](../../src/worker/imports/openings.ts#L113)

```ts
this.db
              .prepare(
                `SELECT id,active,is_customer,is_supplier FROM parties WHERE id IN (${placeholders})`,
              )
              .all(...ids)
```


<a id="src-worker-imports-openings-ts-4950"></a>

### prepare · [worker/imports/openings.ts:125](../../src/worker/imports/openings.ts#L125)

```ts
this.db.prepare(
            'INSERT INTO opening_balances(id,batch_id,row_number,party_id,direction,amount_cents,balance_cents,business_date) VALUES (?,?,?,?,?,?,?,?)',
          )
```


<a id="src-worker-imports-openings-ts-5814"></a>

### prepare · [worker/imports/openings.ts:145](../../src/worker/imports/openings.ts#L145)

```ts
this.db
            .prepare('UPDATE import_batches SET rows_applied=? WHERE id=?')
            .run(applied, batch)
```


<a id="src-worker-imports-parties-import-ts-1495"></a>

### commit · [worker/imports/parties-import.ts:42](../../src/worker/imports/parties-import.ts#L42)

```ts
this.db
          .prepare('SELECT operation_key,rows_applied FROM import_batches WHERE source_hash=?')
          .get(sourceHash)
```


<a id="src-worker-imports-parties-import-ts-2022"></a>

### commit · [worker/imports/parties-import.ts:52](../../src/worker/imports/parties-import.ts#L52)

```ts
this.db
          .prepare(
            "INSERT INTO import_batches(id,source_name,source_hash,preview_token,operation_key,status,rows_applied,created_at_utc) VALUES (?,?,?,?,?,'APPLIED',?,?)",
          )
          .run(
            batch,
            input.sourceName,
            sourceHash,
            randomUUID(),
            payloadHash,
            input.rows.length,
            now,
          )
```


<a id="src-worker-imports-parties-import-ts-3673"></a>

### commit · [worker/imports/parties-import.ts:89](../../src/worker/imports/parties-import.ts#L89)

```ts
this.db.prepare('SELECT active FROM parties WHERE id=?').get(id)
```


<a id="src-worker-imports-parties-import-ts-4072"></a>

### commit · [worker/imports/parties-import.ts:97](../../src/worker/imports/parties-import.ts#L97)

```ts
this.db
                .prepare(
                  'INSERT INTO parties(id,name,search_name,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,?,?,?,?,?,?)',
                )
                .run(
                  id,
                  row.name,
                  searchName,
                  row.role === 'CUSTOMER' ? 1 : 0,
                  row.role === 'SUPPLIER' ? 1 : 0,
                  now,
                  now,
                )
```


<a id="src-worker-imports-parties-import-ts-4784"></a>

### commit · [worker/imports/parties-import.ts:115](../../src/worker/imports/parties-import.ts#L115)

```ts
this.db
              .prepare(
                `UPDATE parties SET ${column}=1,revision=revision+1,updated_at_utc=? WHERE id=? AND ${column}=0`,
              )
              .run(now, id)
```
