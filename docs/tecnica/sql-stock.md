# Consultas · stock

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-stock-repository-ts-544"></a>

### stock · [worker/stock/repository.ts:13](../../src/worker/stock/repository.ts#L13)

```ts
db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'")
        .get()
```


<a id="src-worker-stock-repository-ts-723"></a>

### defaultLocationId · [worker/stock/repository.ts:19](../../src/worker/stock/repository.ts#L19)

```ts
this.db.prepare('SELECT id FROM locations WHERE is_default=1').get()
```


<a id="src-worker-stock-repository-ts-974"></a>

### balance · [worker/stock/repository.ts:27](../../src/worker/stock/repository.ts#L27)

```ts
this.db
        .prepare(
          'SELECT quantity_base,revision FROM location_inventory_balances WHERE location_id=? AND product_id=?',
        )
        .get(locationId, id)
```


<a id="src-worker-stock-repository-ts-1223"></a>

### balance · [worker/stock/repository.ts:32](../../src/worker/stock/repository.ts#L32)

```ts
this.db
      .prepare('SELECT quantity_base,revision FROM inventory_balances WHERE product_id=?')
      .get(id)
```


<a id="src-worker-stock-repository-ts-1481"></a>

### replay · [worker/stock/repository.ts:37](../../src/worker/stock/repository.ts#L37)

```ts
this.db
      .prepare('SELECT payload_hash,result_json FROM stock_movements WHERE operation_key=?')
      .get(key)
```


<a id="src-worker-stock-repository-ts-3254"></a>

### appendWithinTransaction · [worker/stock/repository.ts:83](../../src/worker/stock/repository.ts#L83)

```ts
this.db
        .prepare(
          `SELECT COALESCE(SUM(r.quantity_base),0) n
        FROM stock_reservations r JOIN commercial_lines l ON l.id=r.line_id
        WHERE l.product_id=? AND r.location_id=?`,
        )
        .get(input.productId, locationId)
```


<a id="src-worker-stock-repository-ts-3842"></a>

### appendWithinTransaction · [worker/stock/repository.ts:97](../../src/worker/stock/repository.ts#L97)

```ts
this.db
      .prepare(
        'INSERT INTO location_inventory_balances (location_id,product_id,quantity_base,revision) VALUES (?,?,?,?) ON CONFLICT(location_id,product_id) DO UPDATE SET quantity_base=excluded.quantity_base, revision=excluded.revision',
      )
      .run(locationId, input.productId, input.nextBase, input.revision)
```


<a id="src-worker-stock-repository-ts-4389"></a>

### appendWithinTransaction · [worker/stock/repository.ts:105](../../src/worker/stock/repository.ts#L105)

```ts
this.db
      .prepare(
        'INSERT INTO inventory_balances (product_id,quantity_base,revision) VALUES (?,?,?) ON CONFLICT(product_id) DO UPDATE SET quantity_base=excluded.quantity_base, revision=excluded.revision',
      )
      .run(input.productId, consolidatedNext, consolidatedRevision)
```


<a id="src-worker-stock-repository-ts-4690"></a>

### appendWithinTransaction · [worker/stock/repository.ts:110](../../src/worker/stock/repository.ts#L110)

```ts
this.db
      .prepare(
        'INSERT INTO stock_movements (id,product_id,delta_base,balance_after_base,kind,reason,operation_key,payload_hash,result_json,created_at_utc,business_date,sale_id,sale_item_id,purchase_id,purchase_item_id,return_id,return_item_id,location_id,transfer_id,transfer_item_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      )
      .run(
        randomUUID(),
        input.productId,
        input.deltaBase,
        input.nextBase,
        input.kind,
        input.reason,
        input.operationKey,
        input.hash,
        JSON.stringify(input.result),
        timestamp,
        businessDate,
        input.saleId ?? null,
        input.saleItemId ?? null,
        input.purchaseId ?? null,
        input.purchaseItemId ?? null,
        input.returnId ?? null,
        input.returnItemId ?? null,
        locationId,
        input.transferId ?? null,
        input.transferItemId ?? null,
      )
```


<a id="src-worker-stock-service-ts-3218"></a>

### operation · [worker/stock/service.ts:95](../../src/worker/stock/service.ts#L95)

```ts
this.db
      .prepare('SELECT result_json FROM stock_movements WHERE operation_key=?')
      .get(IdSchema.parse(key))
```


<a id="src-worker-stock-service-ts-7070"></a>

### mutate · [worker/stock/service.ts:193](../../src/worker/stock/service.ts#L193)

```ts
this.db
            .prepare(
              'UPDATE products SET stock_initialized=1,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(new Date().toISOString(), input.productId)
```


<a id="src-worker-stock-service-ts-9121"></a>

### search · [worker/stock/service.ts:235](../../src/worker/stock/service.ts#L235)

```ts
this.db.prepare(`SELECT COUNT(*) AS count ${from} WHERE ${where}`).get(...parameters)
```


<a id="src-worker-stock-service-ts-9887"></a>

### search · [worker/stock/service.ts:254](../../src/worker/stock/service.ts#L254)

```ts
this.db
      .prepare(
        `SELECT p.id,p.search_name ${from} WHERE ${where}${after} ORDER BY p.search_name,p.id LIMIT ?`,
      )
      .all(...pageParams, input.limit + 1)
```


<a id="src-worker-stock-service-ts-11486"></a>

### lowPage · [worker/stock/service.ts:297](../../src/worker/stock/service.ts#L297)

```ts
this.db.prepare(`SELECT COUNT(*) AS count ${from} WHERE ${predicate}`).get()
```


<a id="src-worker-stock-service-ts-12078"></a>

### lowPage · [worker/stock/service.ts:310](../../src/worker/stock/service.ts#L310)

```ts
this.db
      .prepare(
        `SELECT p.id,p.search_name ${from} WHERE ${predicate}${after} ORDER BY p.search_name,p.id LIMIT ?`,
      )
      .all(...params, input.limit + 1)
```


<a id="src-worker-stock-service-ts-13209"></a>

### movements · [worker/stock/service.ts:346](../../src/worker/stock/service.ts#L346)

```ts
this.db
        .prepare(`SELECT COUNT(*) AS count FROM stock_movements WHERE ${where}`)
        .get(...params)
```


<a id="src-worker-stock-service-ts-13793"></a>

### movements · [worker/stock/service.ts:361](../../src/worker/stock/service.ts#L361)

```ts
this.db
      .prepare(`SELECT * FROM stock_movements WHERE ${where} ORDER BY sequence DESC LIMIT ?`)
      .all(...params, input.limit + 1)
```
