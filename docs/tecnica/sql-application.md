# Consultas · application

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-application-ts-9194"></a>

### application · [worker/application.ts:253](../../src/worker/application.ts#L253)

```ts
db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoices'")
        .get()
```


<a id="src-worker-application-ts-13269"></a>

### dispatch · [worker/application.ts:363](../../src/worker/application.ts#L363)

```ts
this.db.prepare('SELECT id FROM locations WHERE is_default=1').get()
```


<a id="src-worker-application-ts-13789"></a>

### dispatch · [worker/application.ts:371](../../src/worker/application.ts#L371)

```ts
this.db.prepare('SELECT location_id AS locationId FROM sale_orders WHERE id=?')
          .get(sale.id)
```


<a id="src-worker-application-ts-14673"></a>

### dispatch · [worker/application.ts:394](../../src/worker/application.ts#L394)

```ts
this.db
              .prepare(
                "SELECT 1 FROM pragma_table_info('account_payments') WHERE name='is_advance'",
              )
              .get()
```


<a id="src-worker-application-ts-16899"></a>

### dispatch · [worker/application.ts:438](../../src/worker/application.ts#L438)

```ts
this.db
                .prepare(
                  'SELECT 1 FROM account_payments WHERE id=? AND is_advance=1 AND direction=?',
                )
                .get(input.paymentId, direction)
```


<a id="src-worker-application-ts-17378"></a>

### dispatch · [worker/application.ts:449](../../src/worker/application.ts#L449)

```ts
this.db
              .prepare(
                'SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.id=? AND p.is_advance=1 AND p.direction=?',
              )
              .get(input.allocationId, direction)
```


<a id="src-worker-application-ts-18296"></a>

### dispatch · [worker/application.ts:466](../../src/worker/application.ts#L466)

```ts
this.db
            .prepare('SELECT id,name FROM locations WHERE active=1 ORDER BY name,id LIMIT 101')
            .all()
```


<a id="src-worker-application-ts-18655"></a>

### dispatch · [worker/application.ts:475](../../src/worker/application.ts#L475)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'",
              )
              .get()
```


<a id="src-worker-application-ts-19590"></a>

### dispatch · [worker/application.ts:498](../../src/worker/application.ts#L498)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'",
              )
              .get()
```


<a id="src-worker-application-ts-20092"></a>

### dispatch · [worker/application.ts:511](../../src/worker/application.ts#L511)

```ts
this.db
              .prepare('SELECT 1 FROM commercial_documents WHERE id=? AND kind=?')
              .get(input.id, kind)
```


<a id="src-worker-application-ts-20499"></a>

### dispatch · [worker/application.ts:521](../../src/worker/application.ts#L521)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'",
              )
              .get()
```


<a id="src-worker-application-ts-21254"></a>

### dispatch · [worker/application.ts:539](../../src/worker/application.ts#L539)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'",
              )
              .get()
```


<a id="src-worker-application-ts-22840"></a>

### dispatch · [worker/application.ts:584](../../src/worker/application.ts#L584)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'",
              )
              .get()
```


<a id="src-worker-application-ts-23942"></a>

### dispatch · [worker/application.ts:606](../../src/worker/application.ts#L606)

```ts
this.db.prepare('SELECT kind FROM commercial_documents WHERE id=?').get(input.id)
```


<a id="src-worker-application-ts-26407"></a>

### dispatch · [worker/application.ts:657](../../src/worker/application.ts#L657)

```ts
this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='fund_accounts'")
              .get()
```


<a id="src-worker-application-ts-27844"></a>

### dispatch · [worker/application.ts:681](../../src/worker/application.ts#L681)

```ts
this.db
              .prepare(
                `SELECT s.id, s.terminal_id terminalId FROM fund_movements f
              JOIN register_movements m ON m.id=f.register_movement_id
              JOIN register_shifts s ON s.id=m.shift_id WHERE f.operation_key=?`,
              )
              .get(input.operationKey)
```


<a id="src-worker-application-ts-30550"></a>

### dispatch · [worker/application.ts:734](../../src/worker/application.ts#L734)

```ts
this.db
            .prepare("SELECT 1 FROM business_features WHERE feature_key='SUPPLIER_RETURNS'")
            .get()
```


<a id="src-worker-application-ts-30714"></a>

### dispatch · [worker/application.ts:738](../../src/worker/application.ts#L738)

```ts
this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_returns'")
              .get()
```


<a id="src-worker-application-ts-36841"></a>

### dispatch · [worker/application.ts:849](../../src/worker/application.ts#L849)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='product_presentations'",
              )
              .get()
```


<a id="src-worker-application-ts-37346"></a>

### dispatch · [worker/application.ts:861](../../src/worker/application.ts#L861)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='product_presentations'",
              )
              .get()
```


<a id="src-worker-application-ts-37840"></a>

### dispatch · [worker/application.ts:874](../../src/worker/application.ts#L874)

```ts
this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='price_lists'")
              .get()
```


<a id="src-worker-application-ts-38395"></a>

### dispatch · [worker/application.ts:888](../../src/worker/application.ts#L888)

```ts
this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='price_lists'")
              .get()
```


<a id="src-worker-application-ts-38848"></a>

### dispatch · [worker/application.ts:898](../../src/worker/application.ts#L898)

```ts
this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='price_lists'")
              .get()
```


<a id="src-worker-application-ts-39360"></a>

### dispatch · [worker/application.ts:909](../../src/worker/application.ts#L909)

```ts
this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='price_lists'")
              .get()
```


<a id="src-worker-application-ts-39915"></a>

### dispatch · [worker/application.ts:924](../../src/worker/application.ts#L924)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='obligation_installments'",
              )
              .get()
```


<a id="src-worker-application-ts-40411"></a>

### dispatch · [worker/application.ts:937](../../src/worker/application.ts#L937)

```ts
this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='obligation_installments'",
              )
              .get()
```


<a id="src-worker-application-ts-50500"></a>

### dispatch · [worker/application.ts:1167](../../src/worker/application.ts#L1167)

```ts
this.db.prepare('SELECT location_id AS id FROM location_lot_balances WHERE lot_id=? AND quantity_base>0')
              .all(input.lotId)
```


<a id="src-worker-application-ts-59895"></a>

### dispatch · [worker/application.ts:1364](../../src/worker/application.ts#L1364)

```ts
this.db.prepare('SELECT total_changes() AS n').get()
```


<a id="src-worker-application-ts-60078"></a>

### dispatch · [worker/application.ts:1370](../../src/worker/application.ts#L1370)

```ts
this.db.prepare('SELECT COALESCE(MAX(sequence),0) AS n FROM stock_movements').get()
```


<a id="src-worker-application-ts-60249"></a>

### dispatch · [worker/application.ts:1375](../../src/worker/application.ts#L1375)

```ts
this.db.prepare('SELECT COALESCE(MAX(rowid),0) AS n FROM sale_events').get()
```


<a id="src-worker-application-ts-60872"></a>

### dispatch · [worker/application.ts:1388](../../src/worker/application.ts#L1388)

```ts
this.db
            .prepare('UPDATE stock_movements SET actor_user_id=?,actor_name=? WHERE sequence>?')
            .run(actor.id, actor.name, sequence)
```


<a id="src-worker-application-ts-61037"></a>

### dispatch · [worker/application.ts:1391](../../src/worker/application.ts#L1391)

```ts
this.db
            .prepare('UPDATE sale_events SET actor_user_id=?,actor_name=? WHERE rowid>?')
            .run(actor.id, actor.name, event)
```


<a id="src-worker-application-ts-61289"></a>

### dispatch · [worker/application.ts:1396](../../src/worker/application.ts#L1396)

```ts
this.db
              .prepare('UPDATE sales SET actor_user_id=?,actor_name=? WHERE id=?')
              .run(actor.id, actor.name, sale.id)
```
