# Consultas · lots

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-lots-service-ts-1214"></a>

### receiveSupplierReturn · [worker/lots/service.ts:32](../../src/worker/lots/service.ts#L32)

```ts
this.db
      .prepare(
        'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
      )
      .run(next, now, lot.id)
```


<a id="src-worker-lots-service-ts-2089"></a>

### returnToSupplier · [worker/lots/service.ts:61](../../src/worker/lots/service.ts#L61)

```ts
this.db
      .prepare(
        "SELECT COALESCE(SUM(delta_base),0) n FROM lot_movements WHERE purchase_item_id=? AND lot_id=? AND kind='RECEIPT'",
      )
      .get(input.purchaseItemId, input.lotId)
```


<a id="src-worker-lots-service-ts-2326"></a>

### returnToSupplier · [worker/lots/service.ts:66](../../src/worker/lots/service.ts#L66)

```ts
this.db
      .prepare(
        "SELECT COALESCE(SUM(l.quantity_base-COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind='RETURNED'),0)),0) n FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id WHERE l.purchase_item_id=? AND l.lot_id=? AND r.status IN ('SENT','CLOSED')",
      )
      .get(input.purchaseItemId, input.lotId)
```


<a id="src-worker-lots-service-ts-3321"></a>

### returnToSupplier · [worker/lots/service.ts:80](../../src/worker/lots/service.ts#L80)

```ts
this.db
      .prepare(
        'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
      )
      .run(next, now, lot.id)
```


<a id="src-worker-lots-service-ts-3938"></a>

### lots · [worker/lots/service.ts:101](../../src/worker/lots/service.ts#L101)

```ts
db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'")
        .get()
```


<a id="src-worker-lots-service-ts-4117"></a>

### defaultLocationId · [worker/lots/service.ts:107](../../src/worker/lots/service.ts#L107)

```ts
this.db.prepare('SELECT id FROM locations WHERE is_default=1').get()
```


<a id="src-worker-lots-service-ts-4416"></a>

### changeLocal · [worker/lots/service.ts:117](../../src/worker/lots/service.ts#L117)

```ts
this.db
      .prepare(
        'SELECT quantity_base,revision FROM location_lot_balances WHERE location_id=? AND lot_id=?',
      )
      .get(id, lotId)
```


<a id="src-worker-lots-service-ts-4775"></a>

### changeLocal · [worker/lots/service.ts:124](../../src/worker/lots/service.ts#L124)

```ts
this.db
        .prepare(
          'SELECT COALESCE(SUM(quantity_base),0) n FROM stock_reservations WHERE location_id=? AND lot_id=?',
        )
        .get(id, lotId)
```


<a id="src-worker-lots-service-ts-5265"></a>

### changeLocal · [worker/lots/service.ts:137](../../src/worker/lots/service.ts#L137)

```ts
this.db
      .prepare(
        'INSERT INTO location_lot_balances(location_id,lot_id,quantity_base,revision) VALUES (?,?,?,?) ON CONFLICT(location_id,lot_id) DO UPDATE SET quantity_base=excluded.quantity_base,revision=excluded.revision',
      )
      .run(id, lotId, next, (row?.revision ?? 0) + 1)
```


<a id="src-worker-lots-service-ts-5648"></a>

### enabled · [worker/lots/service.ts:147](../../src/worker/lots/service.ts#L147)

```ts
this.db
          .prepare('SELECT enabled FROM lot_product_settings WHERE product_id=?')
          .get(productId)
```


<a id="src-worker-lots-service-ts-5897"></a>

### status · [worker/lots/service.ts:155](../../src/worker/lots/service.ts#L155)

```ts
this.db.prepare('SELECT id FROM products WHERE id=?').get(productId)
```


<a id="src-worker-lots-service-ts-6068"></a>

### status · [worker/lots/service.ts:157](../../src/worker/lots/service.ts#L157)

```ts
this.db
      .prepare('SELECT enabled,reconciled FROM lot_product_settings WHERE product_id=?')
      .get(productId)
```


<a id="src-worker-lots-service-ts-6263"></a>

### status · [worker/lots/service.ts:160](../../src/worker/lots/service.ts#L160)

```ts
this.db
      .prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?')
      .get(productId)
```


<a id="src-worker-lots-service-ts-6743"></a>

### enable · [worker/lots/service.ts:173](../../src/worker/lots/service.ts#L173)

```ts
this.db
      .prepare('SELECT track_stock,stock_initialized FROM products WHERE id=?')
      .get(productId)
```


<a id="src-worker-lots-service-ts-7191"></a>

### enable · [worker/lots/service.ts:181](../../src/worker/lots/service.ts#L181)

```ts
this.db
          .prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?')
          .get(productId)
```


<a id="src-worker-lots-service-ts-7427"></a>

### enable · [worker/lots/service.ts:186](../../src/worker/lots/service.ts#L186)

```ts
this.db
      .prepare(
        `UPDATE products SET lots_enabled=1,lots_reconciled=COALESCE(lots_reconciled,?),
         lots_revision=COALESCE(lots_revision,0)+1,lots_updated_at_utc=?,lots_actor_user_id=?,lots_actor_name=? WHERE id=?`,
      )
      .run(Number(quantity === 0), now, actor.id, actor.name, productId)
```


<a id="src-worker-lots-service-ts-7802"></a>

### get · [worker/lots/service.ts:195](../../src/worker/lots/service.ts#L195)

```ts
this.db
      .prepare(
        'SELECT id,product_id AS productId,code,expires_on AS expiresOn,status,quantity_base AS quantityBase,revision,created_at_utc AS createdAt,updated_at_utc AS updatedAt FROM inventory_lots WHERE id=?',
      )
      .get(id)
```


<a id="src-worker-lots-service-ts-8233"></a>

### list · [worker/lots/service.ts:205](../../src/worker/lots/service.ts#L205)

```ts
this.db
      .prepare(
        'SELECT id,product_id AS productId,code,expires_on AS expiresOn,status,quantity_base AS quantityBase,revision,created_at_utc AS createdAt,updated_at_utc AS updatedAt FROM inventory_lots WHERE product_id=? ORDER BY expires_on IS NULL,expires_on,created_at_utc,id',
      )
      .all(productId)
```


<a id="src-worker-lots-service-ts-9346"></a>

### reconcile · [worker/lots/service.ts:229](../../src/worker/lots/service.ts#L229)

```ts
this.db
          .prepare('SELECT enabled,reconciled FROM lot_product_settings WHERE product_id=?')
          .get(input.productId)
```


<a id="src-worker-lots-service-ts-10432"></a>

### reconcile · [worker/lots/service.ts:251](../../src/worker/lots/service.ts#L251)

```ts
this.db
            .prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?')
            .get(input.productId)
```


<a id="src-worker-lots-service-ts-11171"></a>

### reconcile · [worker/lots/service.ts:266](../../src/worker/lots/service.ts#L266)

```ts
this.db
            .prepare(
              "INSERT INTO inventory_lots(id,product_id,code,expires_on,status,quantity_base,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,'ACTIVE',?,1,?,?)",
            )
            .run(id, input.productId, lot.code, lot.expiresOn, lot.quantityBase, now, now)
```


<a id="src-worker-lots-service-ts-11953"></a>

### reconcile · [worker/lots/service.ts:285](../../src/worker/lots/service.ts#L285)

```ts
this.db
          .prepare(
            'UPDATE products SET lots_reconciled=1,lots_revision=lots_revision+1,lots_updated_at_utc=?,lots_actor_user_id=?,lots_actor_name=? WHERE id=?',
          )
          .run(now, input.actor.id, input.actor.name, input.productId)
```


<a id="src-worker-lots-service-ts-12228"></a>

### reconcile · [worker/lots/service.ts:290](../../src/worker/lots/service.ts#L290)

```ts
this.db
          .prepare(
            "UPDATE operation_results SET result_json=? WHERE scope='LOTS' AND operation_key=?",
          )
          .run(JSON.stringify(result), input.operationKey)
```


<a id="src-worker-lots-service-ts-13577"></a>

### receive · [worker/lots/service.ts:324](../../src/worker/lots/service.ts#L324)

```ts
this.db
          .prepare('SELECT reconciled FROM lot_product_settings WHERE product_id=? AND enabled=1')
          .get(input.productId)
```


<a id="src-worker-lots-service-ts-13996"></a>

### receive · [worker/lots/service.ts:333](../../src/worker/lots/service.ts#L333)

```ts
this.db
          .prepare(
            'SELECT id,quantity_base,revision,expires_on FROM inventory_lots WHERE product_id=? AND code=?',
          )
          .get(input.productId, code)
```


<a id="src-worker-lots-service-ts-14750"></a>

### receive · [worker/lots/service.ts:347](../../src/worker/lots/service.ts#L347)

```ts
this.db
            .prepare(
              'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(next, now, id)
```


<a id="src-worker-lots-service-ts-14957"></a>

### receive · [worker/lots/service.ts:353](../../src/worker/lots/service.ts#L353)

```ts
this.db
            .prepare(
              "INSERT INTO inventory_lots(id,product_id,code,expires_on,status,quantity_base,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,'ACTIVE',?,1,?,?)",
            )
            .run(id, input.productId, code, input.expiresOn, next, now, now)
```


<a id="src-worker-lots-service-ts-16567"></a>

### allocate · [worker/lots/service.ts:395](../../src/worker/lots/service.ts#L395)

```ts
this.db
          .prepare(
            `SELECT l.id,l.code,lb.quantity_base ${this.hasReservations ? '- COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.location_id=lb.location_id AND r.lot_id=l.id),0)' : ''} AS quantity_base FROM inventory_lots l JOIN location_lot_balances lb ON lb.lot_id=l.id AND lb.location_id=?
             WHERE l.product_id=? AND l.status='ACTIVE' AND lb.quantity_base>0 AND (l.expires_on IS NULL OR l.expires_on>=?)
             ORDER BY l.expires_on IS NULL,l.expires_on,l.created_at_utc,l.id`,
          )
          .all(locationId, input.productId, input.businessDate)
```


<a id="src-worker-lots-service-ts-19279"></a>

### allocate · [worker/lots/service.ts:445](../../src/worker/lots/service.ts#L445)

```ts
this.db
            .prepare(
              'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(globalNext, now, lot.id)
```


<a id="src-worker-lots-service-ts-19979"></a>

### allocate · [worker/lots/service.ts:464](../../src/worker/lots/service.ts#L464)

```ts
this.db
              .prepare(
                'INSERT INTO sale_item_lots(sale_item_id,lot_id,quantity_base) VALUES (?,?,?)',
              )
              .run(input.saleItemId, lot.id, quantity)
```


<a id="src-worker-lots-service-ts-20312"></a>

### allocate · [worker/lots/service.ts:472](../../src/worker/lots/service.ts#L472)

```ts
this.db
          .prepare(
            "UPDATE operation_results SET result_json=? WHERE scope='LOTS' AND operation_key=?",
          )
          .run(JSON.stringify(result), input.operationKey)
```


<a id="src-worker-lots-service-ts-20678"></a>

### setBlocked · [worker/lots/service.ts:484](../../src/worker/lots/service.ts#L484)

```ts
this.db
      .prepare('UPDATE inventory_lots SET status=?,revision=revision+1,updated_at_utc=? WHERE id=?')
      .run(blocked ? 'BLOCKED' : 'ACTIVE', new Date().toISOString(), lot.id)
```


<a id="src-worker-lots-service-ts-21350"></a>

### restoreSaleItem · [worker/lots/service.ts:503](../../src/worker/lots/service.ts#L503)

```ts
this.db
          .prepare(
            `SELECT sil.lot_id id,l.code,sil.quantity_base-COALESCE((SELECT SUM(ril.quantity_base) FROM sale_return_item_lots ril JOIN sale_return_items ri ON ri.id=ril.return_item_id WHERE ril.lot_id=sil.lot_id AND ri.sale_item_id=sil.sale_item_id),0) available
             FROM sale_item_lots sil JOIN inventory_lots l ON l.id=sil.lot_id
             WHERE sil.sale_item_id=? ORDER BY l.expires_on IS NULL,l.expires_on,l.created_at_utc,l.id`,
          )
          .all(input.saleItemId)
```


<a id="src-worker-lots-service-ts-22631"></a>

### restoreSaleItem · [worker/lots/service.ts:524](../../src/worker/lots/service.ts#L524)

```ts
this.db
            .prepare(
              'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(next, now, lot.id)
```


<a id="src-worker-lots-service-ts-22874"></a>

### restoreSaleItem · [worker/lots/service.ts:531](../../src/worker/lots/service.ts#L531)

```ts
this.db
                .prepare(
                  "SELECT location_id FROM stock_movements WHERE sale_item_id=? AND kind='SALE' LIMIT 1",
                )
                .get(input.saleItemId)
```


<a id="src-worker-lots-service-ts-23724"></a>

### restoreSaleItem · [worker/lots/service.ts:552](../../src/worker/lots/service.ts#L552)

```ts
this.db
              .prepare(
                'INSERT INTO sale_item_lots(sale_item_id,lot_id,quantity_base) VALUES (?,?,?)',
              )
              .run(input.returnItemId, lot.id, quantity)
```


<a id="src-worker-lots-service-ts-24059"></a>

### restoreSaleItem · [worker/lots/service.ts:560](../../src/worker/lots/service.ts#L560)

```ts
this.db
          .prepare(
            "UPDATE operation_results SET result_json=? WHERE scope='LOTS' AND operation_key=?",
          )
          .run(JSON.stringify(result), input.operationKey)
```


<a id="src-worker-lots-service-ts-24428"></a>

### canReversePurchaseItem · [worker/lots/service.ts:571](../../src/worker/lots/service.ts#L571)

```ts
this.db
      .prepare(
        "SELECT sequence,lot_id FROM lot_movements WHERE purchase_item_id=? AND kind='RECEIPT'",
      )
      .all(purchaseItemId)
```


<a id="src-worker-lots-service-ts-24687"></a>

### canReversePurchaseItem · [worker/lots/service.ts:577](../../src/worker/lots/service.ts#L577)

```ts
this.db
        .prepare('SELECT 1 FROM lot_movements WHERE lot_id=? AND sequence>? LIMIT 1')
        .get(movement.lot_id, movement.sequence)
```


<a id="src-worker-lots-service-ts-25266"></a>

### reversePurchaseItem · [worker/lots/service.ts:595](../../src/worker/lots/service.ts#L595)

```ts
this.db
          .prepare('SELECT payload_hash FROM lot_operations WHERE operation_key=?')
          .get(operationKey)
```


<a id="src-worker-lots-service-ts-25869"></a>

### reversePurchaseItem · [worker/lots/service.ts:608](../../src/worker/lots/service.ts#L608)

```ts
this.db
          .prepare(
            "SELECT lot_id,delta_base FROM lot_movements WHERE purchase_item_id=? AND kind='RECEIPT'",
          )
          .all(purchaseItemId)
```


<a id="src-worker-lots-service-ts-26493"></a>

### reversePurchaseItem · [worker/lots/service.ts:620](../../src/worker/lots/service.ts#L620)

```ts
this.db
            .prepare(
              'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(next, now, lot.id)
```


<a id="src-worker-lots-service-ts-27177"></a>

### replay · [worker/lots/service.ts:644](../../src/worker/lots/service.ts#L644)

```ts
this.db
      .prepare('SELECT payload_hash,result_json FROM lot_operations WHERE operation_key=?')
      .get(key)
```


<a id="src-worker-lots-service-ts-27778"></a>

### operation · [worker/lots/service.ts:663](../../src/worker/lots/service.ts#L663)

```ts
this.db
      .prepare(
        "INSERT INTO operation_results(scope,operation_key,payload_hash,kind,result_json,created_at_utc) VALUES ('LOTS',?,?,?,?,?)",
      )
      .run(key, payloadHash, kind, JSON.stringify(result), now)
```


<a id="src-worker-lots-service-ts-28369"></a>

### movement · [worker/lots/service.ts:684](../../src/worker/lots/service.ts#L684)

```ts
this.db
      .prepare(
        'INSERT INTO lot_movements(id,lot_id,delta_base,balance_after_base,kind,reason,operation_key,sale_item_id,purchase_item_id,return_item_id,actor_user_id,actor_name,created_at_utc,location_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      )
      .run(
        randomUUID(),
        input.lotId,
        input.delta,
        input.next,
        input.kind,
        input.reason,
        input.operationKey,
        input.saleItemId ?? null,
        input.purchaseItemId ?? null,
        input.returnItemId ?? null,
        input.actor.id,
        input.actor.name,
        input.now,
        input.locationId ?? null,
      )
```


<a id="src-worker-lots-trace-ts-399"></a>

### traceLot · [worker/lots/trace.ts:11](../../src/worker/lots/trace.ts#L11)

```ts
db
    .prepare(
      `
    SELECT * FROM (
      SELECT 'm:' || m.sequence AS id, m.kind AS kind, m.delta_base AS quantityBase,
             m.actor_name AS actorName, m.created_at_utc AS createdAt,
             COALESCE(p.id, s.id, original.id) AS documentId,
             COALESCE(p.number, s.number, returned.number) AS documentNumber,
             CASE WHEN p.id IS NOT NULL THEN 'PURCHASE' WHEN s.id IS NOT NULL THEN 'SALE'
               WHEN returned.id IS NOT NULL THEN 'RETURN' END AS documentKind,
             m.location_id AS locationId, loc.name AS locationName
      FROM lot_movements m
      LEFT JOIN purchase_items pi ON pi.id=m.purchase_item_id
      LEFT JOIN purchases p ON p.id=pi.purchase_id
      LEFT JOIN sale_items si ON si.id=m.sale_item_id
      LEFT JOIN sale_orders s ON s.id=si.sale_id
      LEFT JOIN sale_return_items ri ON ri.id=m.return_item_id
      LEFT JOIN sale_returns returned ON returned.id=ri.return_id
      LEFT JOIN sale_orders original ON original.id=returned.sale_id
      LEFT JOIN locations loc ON loc.id=m.location_id
      WHERE m.lot_id=@lotId
      UNION ALL
      SELECT 't:' || e.sequence AS id, 'TRANSFER_' || e.kind AS kind,
             CASE e.kind WHEN 'DISPATCHED' THEN -l.dispatched_base WHEN 'RECEIVED' THEN COALESCE(l.received_base,0) ELSE l.dispatched_base END AS quantityBase,
             e.actor_name AS actorName, e.created_at_utc AS createdAt, t.id AS documentId,t.number AS documentNumber,'TRANSFER' AS documentKind,
             CASE e.kind WHEN 'RECEIVED' THEN t.to_location_id ELSE t.from_location_id END AS locationId,
             loc.name AS locationName
      FROM stock_transfer_item_lots l
      JOIN stock_transfer_items i ON i.id=l.transfer_item_id
      JOIN stock_transfers t ON t.id=i.transfer_id
      JOIN stock_transfer_events e ON e.transfer_id=t.id
      LEFT JOIN locations loc ON loc.id=CASE e.kind WHEN 'RECEIVED' THEN t.to_location_id ELSE t.from_location_id END
      WHERE l.lot_id=@lotId
    ) WHERE (@before IS NULL OR createdAt || '|' || id < @before)
      AND (@fromDate IS NULL OR createdAt >= @fromDate)
      AND (@toDate IS NULL OR createdAt < @toDate)
      AND (@locationId IS NULL OR locationId = @locationId)
      AND (@scope IS NULL OR locationId IN (SELECT value FROM json_each(@scope)))
    ORDER BY createdAt DESC, id DESC LIMIT @limit
  `,
    )
    .all({
      lotId: input.lotId,
      scope: scopeLocationIds?.length ? JSON.stringify(scopeLocationIds) : null,
      locationId: input.locationId ?? null,
      before: input.before ?? null,
      limit: input.limit + 1,
      fromDate: input.fromDate ? new Date(`${input.fromDate}T00:00:00-03:00`).toISOString() : null,
      toDate: input.toDate
        ? new Date(new Date(`${input.toDate}T00:00:00-03:00`).getTime() + 86400000).toISOString()
        : null,
    })
```
