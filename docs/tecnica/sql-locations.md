# Consultas · locations

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-locations-service-ts-2128"></a>

### locations · [worker/locations/service.ts:58](../../src/worker/locations/service.ts#L58)

```ts
db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'")
        .get()
```


<a id="src-worker-locations-service-ts-2891"></a>

### inventory · [worker/locations/service.ts:76](../../src/worker/locations/service.ts#L76)

```ts
this.db
        .prepare(`SELECT COUNT(*) total FROM products p WHERE ${where}`)
        .get(pattern, pattern, pattern, pattern)
```


<a id="src-worker-locations-service-ts-3073"></a>

### inventory · [worker/locations/service.ts:80](../../src/worker/locations/service.ts#L80)

```ts
this.db
      .prepare(
        `SELECT p.id AS productId,p.name,p.sku,p.barcode,p.sale_unit AS unit,COALESCE(b.quantity_base,0) AS quantityBase FROM products p LEFT JOIN location_inventory_balances b ON b.product_id=p.id AND b.location_id=? WHERE ${where} ORDER BY p.search_name,p.id LIMIT ? OFFSET ?`,
      )
      .all(
        input.locationId,
        pattern,
        pattern,
        pattern,
        pattern,
        input.limit,
        input.offset,
      )
```


<a id="src-worker-locations-service-ts-3703"></a>

### listLocations · [worker/locations/service.ts:98](../../src/worker/locations/service.ts#L98)

```ts
this.db
        .prepare(
          'SELECT id,name,code,active,is_default AS isDefault,revision,kind,requests_enabled AS requestsEnabled FROM locations ORDER BY is_default DESC,name',
        )
        .all()
```


<a id="src-worker-locations-service-ts-4406"></a>

### summary · [worker/locations/service.ts:117](../../src/worker/locations/service.ts#L117)

```ts
this.db
      .prepare(
        `WITH margin_lines AS (
        SELECT s.location_id,i.net_cents AS net,i.cost_cents AS cost
        FROM sale_order_items i JOIN sale_orders s ON s.id=i.sale_id
        WHERE s.local_month=@month AND s.status='COMPLETED'
        UNION ALL
        SELECT s.location_id,-i.net_cents,-i.cost_cents
        FROM sale_return_items i JOIN sale_returns r ON r.id=i.return_id
        JOIN sale_orders s ON s.id=r.sale_id WHERE r.local_month=@month AND r.status='CONFIRMED'
      ), margins AS (
        SELECT location_id,SUM(CASE WHEN cost IS NOT NULL THEN net-cost ELSE 0 END) margin,
        COUNT(CASE WHEN cost IS NULL THEN 1 END) missing_cost FROM margin_lines GROUP BY location_id
      ), waste AS (
        SELECT m.location_id,SUM(CASE WHEN p.sale_unit='UNIT' THEN -m.delta_base ELSE 0 END) waste_units,
        SUM(CASE WHEN p.sale_unit='KG' THEN -m.delta_base ELSE 0 END) waste_grams
        FROM stock_movements m JOIN products p ON p.id=m.product_id
        WHERE m.kind='WASTE' AND m.business_date>=@month||'-01' AND m.business_date<date(@month||'-01','+1 month')
        GROUP BY m.location_id
      ), attributed_expenses AS (
        SELECT location_id,SUM(amount_cents) expenses FROM expenses WHERE status='POSTED'
          AND business_date>=@month||'-01' AND business_date<date(@month||'-01','+1 month') GROUP BY location_id
      ), shifts AS (
        SELECT location_id,SUM(difference_cents) cash_difference,COUNT(*) closed_shifts FROM register_shifts
        WHERE status='CLOSED' AND strftime('%Y-%m',closed_at_utc,'-3 hours')=@month GROUP BY location_id
      )
      SELECT l.id,l.name,l.active,l.kind,m.margin,m.missing_cost,w.waste_units,w.waste_grams,
      c.cash_difference,c.closed_shifts,e.expenses, EXISTS(SELECT 1 FROM terminal_locations tl JOIN terminals t ON t.id=tl.terminal_id WHERE tl.location_id=l.id AND t.active=1) hasTerminal,
      COALESCE((SELECT SUM(CASE WHEN s.status='COMPLETED' THEN s.total_cents ELSE 0 END) FROM sale_orders s WHERE s.location_id=l.id AND s.local_month=@month),0)-
      COALESCE((SELECT SUM(r.total_cents) FROM sale_returns r JOIN sale_orders s ON s.id=r.sale_id WHERE r.status='CONFIRMED' AND s.location_id=l.id AND r.local_month=@month),0) net,
      COALESCE((SELECT COUNT(*) FROM sale_orders s WHERE s.location_id=l.id AND s.local_month=@month AND s.status='COMPLETED'),0) sales,
      COALESCE((SELECT SUM(CASE WHEN p.sale_unit='UNIT' THEN b.quantity_base ELSE 0 END) FROM location_inventory_balances b JOIN products p ON p.id=b.product_id WHERE b.location_id=l.id AND p.active=1 AND p.track_stock=1),0) units,
      COALESCE((SELECT SUM(CASE WHEN p.sale_unit='KG' THEN b.quantity_base ELSE 0 END) FROM location_inventory_balances b JOIN products p ON p.id=b.product_id WHERE b.location_id=l.id AND p.active=1 AND p.track_stock=1),0) grams,
      COALESCE((SELECT COUNT(*) FROM location_inventory_balances b JOIN products p ON p.id=b.product_id WHERE b.location_id=l.id AND p.active=1 AND p.track_stock=1 AND p.stock_initialized=1 AND b.quantity_base<=p.min_stock_base),0) low,
      COALESCE((SELECT COUNT(*) FROM stock_transfers t WHERE t.from_location_id=l.id AND t.status='IN_TRANSIT'),0) outgoing,
      COALESCE((SELECT COUNT(*) FROM stock_transfers t WHERE t.to_location_id=l.id AND t.status='IN_TRANSIT'),0) incoming
      FROM locations l LEFT JOIN margins m ON m.location_id=l.id LEFT JOIN waste w ON w.location_id=l.id
      LEFT JOIN shifts c ON c.location_id=l.id LEFT JOIN attributed_expenses e ON e.location_id=l.id ORDER BY l.is_default DESC,l.name`,
      )
      .safeIntegers(true)
```


<a id="src-worker-locations-service-ts-10023"></a>

### summary · [worker/locations/service.ts:198](../../src/worker/locations/service.ts#L198)

```ts
this.db.prepare(
      `SELECT COUNT(*) n,COALESCE(SUM(difference_cents),0) difference FROM register_shifts
      WHERE location_id IS NULL AND status='CLOSED' AND strftime('%Y-%m',closed_at_utc,'-3 hours')=?`,
    ).get(input.month)
```


<a id="src-worker-locations-service-ts-10324"></a>

### summary · [worker/locations/service.ts:202](../../src/worker/locations/service.ts#L202)

```ts
this.db.prepare(
      `SELECT COALESCE(SUM(amount_cents),0) cents FROM expenses WHERE location_id IS NULL AND status='POSTED'
        AND business_date>=@month||'-01' AND business_date<date(@month||'-01','+1 month')`,
    ).get({ month: input.month })
```


<a id="src-worker-locations-service-ts-11316"></a>

### summary · [worker/locations/service.ts:221](../../src/worker/locations/service.ts#L221)

```ts
this.db
            .prepare("SELECT COUNT(*) n FROM stock_transfers WHERE status='IN_TRANSIT'")
            .get()
```


<a id="src-worker-locations-service-ts-11948"></a>

### saveLocation · [worker/locations/service.ts:239](../../src/worker/locations/service.ts#L239)

```ts
this.db
          .prepare(
            'INSERT INTO locations(id,name,code,active,is_default,revision,created_at_utc,updated_at_utc,kind,requests_enabled) VALUES (?,?,?,?,0,1,?,?,?,?)',
          )
          .run(id, input.name, input.code, Number(input.active), now, now, kind, Number(requestsEnabled))
```


<a id="src-worker-locations-service-ts-12789"></a>

### saveLocation · [worker/locations/service.ts:256](../../src/worker/locations/service.ts#L256)

```ts
this.db.prepare('SELECT 1 FROM terminal_locations WHERE location_id=?').get(current.id)
```


<a id="src-worker-locations-service-ts-13067"></a>

### saveLocation · [worker/locations/service.ts:259](../../src/worker/locations/service.ts#L259)

```ts
this.db.prepare(
        `SELECT 1 FROM stock_transfer_requests r
        WHERE (r.from_location_id=@id OR r.to_location_id=@id) AND
        ((r.closed_at_utc IS NULL AND EXISTS(SELECT 1 FROM stock_transfer_request_balances b
        WHERE b.request_id=r.id AND b.covered_base<b.requested_base))
        OR EXISTS(SELECT 1 FROM stock_transfers t WHERE t.request_id=r.id AND t.status='IN_TRANSIT')) LIMIT 1`,
      ).get({ id: current.id })
```


<a id="src-worker-locations-service-ts-13676"></a>

### saveLocation · [worker/locations/service.ts:269](../../src/worker/locations/service.ts#L269)

```ts
this.db
        .prepare(
          'UPDATE locations SET name=?,code=?,active=?,revision=revision+1,updated_at_utc=?,kind=?,requests_enabled=? WHERE id=? AND revision=?',
        )
        .run(input.name, input.code, Number(input.active), now, kind, Number(requestsEnabled), current.id, input.expectedRevision)
```


<a id="src-worker-locations-service-ts-14743"></a>

### assignTerminal · [worker/locations/service.ts:292](../../src/worker/locations/service.ts#L292)

```ts
this.db.prepare("SELECT 1 FROM register_shifts WHERE terminal_id=? AND status='OPEN' AND location_id IS NOT ?").get(input.terminalId, location.id)
```


<a id="src-worker-locations-service-ts-15015"></a>

### assignTerminal · [worker/locations/service.ts:294](../../src/worker/locations/service.ts#L294)

```ts
this.db
      .prepare('SELECT id FROM terminals WHERE id=? AND active=1')
      .get(input.terminalId)
```


<a id="src-worker-locations-service-ts-15217"></a>

### assignTerminal · [worker/locations/service.ts:298](../../src/worker/locations/service.ts#L298)

```ts
this.db
      .prepare(
        'INSERT INTO terminal_locations(terminal_id,location_id,updated_at_utc) VALUES (?,?,?) ON CONFLICT(terminal_id) DO UPDATE SET location_id=excluded.location_id,updated_at_utc=excluded.updated_at_utc',
      )
      .run(input.terminalId, input.locationId, new Date().toISOString())
```


<a id="src-worker-locations-service-ts-16925"></a>

### dispatch · [worker/locations/service.ts:330](../../src/worker/locations/service.ts#L330)

```ts
this.db.prepare('SELECT COALESCE(MAX(number),0)+1 n FROM stock_transfers').get()
```


<a id="src-worker-locations-service-ts-17059"></a>

### dispatch · [worker/locations/service.ts:334](../../src/worker/locations/service.ts#L334)

```ts
this.db
        .prepare(
          "INSERT INTO stock_transfers(id,number,from_location_id,to_location_id,status,note,dispatched_by,dispatched_by_name,dispatched_at_utc,revision,request_id) VALUES (?,?,?,?,'IN_TRANSIT',?,?,?,?,1,?)",
        )
        .run(transferId, number, from.id, to.id, input.note, actor.id, actor.name, now, input.requestId ?? null)
```


<a id="src-worker-locations-service-ts-18108"></a>

### dispatch · [worker/locations/service.ts:354](../../src/worker/locations/service.ts#L354)

```ts
this.db
          .prepare(
            'SELECT method,rate_micros_per_base rate FROM product_cost_states WHERE product_id=?',
          )
          .get(product.id)
```


<a id="src-worker-locations-service-ts-18331"></a>

### dispatch · [worker/locations/service.ts:359](../../src/worker/locations/service.ts#L359)

```ts
this.db
          .prepare(
            'INSERT INTO stock_transfer_items(id,transfer_id,product_id,sku,product_name,unit,dispatched_base,cost_method,cost_rate_micros_per_base) VALUES (?,?,?,?,?,?,?,?,?)',
          )
          .run(
            itemId,
            transferId,
            product.id,
            product.sku,
            product.name,
            product.saleUnit,
            line.quantityBase,
            cost?.method ?? null,
            cost?.rate ?? null,
          )
```


<a id="src-worker-locations-service-ts-21985"></a>

### receive · [worker/locations/service.ts:446](../../src/worker/locations/service.ts#L446)

```ts
this.db
          .prepare('UPDATE stock_transfer_items SET received_base=?,difference_base=? WHERE id=?')
          .run(received.receivedBase, item.dispatchedBase - received.receivedBase, item.id)
```


<a id="src-worker-locations-service-ts-23475"></a>

### receive · [worker/locations/service.ts:481](../../src/worker/locations/service.ts#L481)

```ts
this.db
        .prepare(
          "UPDATE stock_transfers SET status='RECEIVED',received_by=?,received_by_name=?,received_at_utc=?,revision=revision+1 WHERE id=? AND status='IN_TRANSIT'",
        )
        .run(actor.id, actor.name, now, transfer.id)
```


<a id="src-worker-locations-service-ts-26249"></a>

### cancel · [worker/locations/service.ts:545](../../src/worker/locations/service.ts#L545)

```ts
this.db
        .prepare(
          "UPDATE stock_transfers SET status='CANCELLED',cancelled_by=?,cancelled_by_name=?,cancelled_at_utc=?,cancel_reason=?,revision=revision+1 WHERE id=? AND status='IN_TRANSIT'",
        )
        .run(actor.id, actor.name, now, input.reason, transfer.id)
```


<a id="src-worker-locations-service-ts-27046"></a>

### createRequest · [worker/locations/service.ts:562](../../src/worker/locations/service.ts#L562)

```ts
this.db.prepare(
        'SELECT id,payload_hash FROM stock_transfer_requests WHERE operation_key=?',
      ).get(input.operationKey)
```


<a id="src-worker-locations-service-ts-27854"></a>

### createRequest · [worker/locations/service.ts:575](../../src/worker/locations/service.ts#L575)

```ts
this.db.prepare(
        `INSERT INTO stock_transfer_requests
        (id,number,operation_key,payload_hash,from_location_id,to_location_id,note,created_by,created_at_utc)
        VALUES (?,(SELECT COALESCE(MAX(number),0)+1 FROM stock_transfer_requests),?,?,?,?,?,?,?)`,
      ).run(id, input.operationKey, payloadHash, warehouse.id, store.id, input.note, actor.id, new Date().toISOString())
```


<a id="src-worker-locations-service-ts-28272"></a>

### createRequest · [worker/locations/service.ts:580](../../src/worker/locations/service.ts#L580)

```ts
this.db.prepare(
        'INSERT INTO stock_transfer_request_lines VALUES (?,?,?,?,?)',
      )
```


<a id="src-worker-locations-service-ts-28962"></a>

### listRequests · [worker/locations/service.ts:596](../../src/worker/locations/service.ts#L596)

```ts
this.db.prepare(`SELECT id FROM stock_transfer_requests WHERE ${scope.sql} ORDER BY number DESC LIMIT 100`)
      .all(scope.parameters)
```


<a id="src-worker-locations-service-ts-29472"></a>

### closeRequest · [worker/locations/service.ts:605](../../src/worker/locations/service.ts#L605)

```ts
this.db.prepare(
      'UPDATE stock_transfer_requests SET closed_at_utc=?,closed_by=?,close_reason=? WHERE id=? AND closed_at_utc IS NULL',
    ).run(new Date().toISOString(), actor.id, input.reason, input.requestId)
```


<a id="src-worker-locations-service-ts-29816"></a>

### requestDetail · [worker/locations/service.ts:612](../../src/worker/locations/service.ts#L612)

```ts
this.db.prepare(
      `SELECT r.id,r.number,r.from_location_id AS fromLocationId,f.name AS fromLocationName,
       r.to_location_id AS toLocationId,d.name AS toLocationName,r.note,r.created_at_utc AS createdAt,
       r.closed_at_utc AS closedAt,r.close_reason AS closeReason
       FROM stock_transfer_requests r JOIN locations f ON f.id=r.from_location_id
       JOIN locations d ON d.id=r.to_location_id WHERE r.id=?`,
    ).get(id)
```


<a id="src-worker-locations-service-ts-30453"></a>

### requestDetail · [worker/locations/service.ts:620](../../src/worker/locations/service.ts#L620)

```ts
this.db.prepare(
      `SELECT product_id AS productId,product_name AS productName,unit,requested_base AS requestedBase,
        dispatched_base AS dispatchedBase,covered_base AS coveredBase
        FROM stock_transfer_request_balances WHERE request_id=? ORDER BY product_name,product_id`,
    ).all(id)
```


<a id="src-worker-locations-service-ts-30813"></a>

### requestDetail · [worker/locations/service.ts:625](../../src/worker/locations/service.ts#L625)

```ts
this.db.prepare(
      'SELECT id,number,status FROM stock_transfers WHERE request_id=? ORDER BY number',
    ).all(id)
```


<a id="src-worker-locations-service-ts-31894"></a>

### listTransfers · [worker/locations/service.ts:649](../../src/worker/locations/service.ts#L649)

```ts
this.db
      .prepare(`SELECT id FROM stock_transfers WHERE ${where} ORDER BY number DESC LIMIT @limit`)
      .all({ ...scope.parameters, ...(input.status === 'ALL' ? {} : { status: input.status }), limit: input.limit })
```


<a id="src-worker-locations-service-ts-32273"></a>

### detail · [worker/locations/service.ts:658](../../src/worker/locations/service.ts#L658)

```ts
this.db
      .prepare(
        `SELECT t.*,f.name from_name,d.name to_name FROM stock_transfers t JOIN locations f ON f.id=t.from_location_id JOIN locations d ON d.id=t.to_location_id WHERE t.id=?`,
      )
      .get(id)
```


<a id="src-worker-locations-service-ts-32780"></a>

### detail · [worker/locations/service.ts:667](../../src/worker/locations/service.ts#L667)

```ts
this.db
        .prepare(
          'SELECT id,product_id,sku,product_name,unit,dispatched_base,received_base,difference_base,cost_method,cost_rate_micros_per_base FROM stock_transfer_items WHERE transfer_id=? ORDER BY product_name,id',
        )
        .all(id)
```


<a id="src-worker-locations-service-ts-34563"></a>

### location · [worker/locations/service.ts:707](../../src/worker/locations/service.ts#L707)

```ts
this.db
      .prepare(
        'SELECT id,name,code,active,is_default AS isDefault,revision,kind,requests_enabled AS requestsEnabled FROM locations WHERE id=?',
      )
      .get(id)
```


<a id="src-worker-locations-service-ts-35286"></a>

### replay · [worker/locations/service.ts:727](../../src/worker/locations/service.ts#L727)

```ts
this.db
      .prepare('SELECT payload_hash,result_json FROM stock_transfer_events WHERE operation_key=?')
      .get(key)
```


<a id="src-worker-locations-service-ts-35936"></a>

### event · [worker/locations/service.ts:747](../../src/worker/locations/service.ts#L747)

```ts
this.db
      .prepare(
        'INSERT INTO stock_transfer_events(id,transfer_id,kind,operation_key,payload_hash,result_json,actor_user_id,actor_name,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?)',
      )
      .run(
        randomUUID(),
        transferId,
        kind,
        key,
        payloadHash,
        JSON.stringify(result),
        actor.id,
        actor.name,
        now,
      )
```


<a id="src-worker-locations-service-ts-36426"></a>

### changeLot · [worker/locations/service.ts:764](../../src/worker/locations/service.ts#L764)

```ts
this.db
      .prepare(
        'SELECT quantity_base,revision FROM location_lot_balances WHERE location_id=? AND lot_id=?',
      )
      .get(locationId, lotId)
```


<a id="src-worker-locations-service-ts-36852"></a>

### changeLot · [worker/locations/service.ts:775](../../src/worker/locations/service.ts#L775)

```ts
this.db
      .prepare(
        'INSERT INTO location_lot_balances(location_id,lot_id,quantity_base,revision) VALUES (?,?,?,?) ON CONFLICT(location_id,lot_id) DO UPDATE SET quantity_base=excluded.quantity_base,revision=excluded.revision',
      )
      .run(locationId, lotId, next, (row?.revision ?? 0) + 1)
```


<a id="src-worker-locations-service-ts-37284"></a>

### dispatchLots · [worker/locations/service.ts:782](../../src/worker/locations/service.ts#L782)

```ts
this.db
      .prepare('SELECT enabled,reconciled FROM lot_product_settings WHERE product_id=?')
      .get(productId)
```


<a id="src-worker-locations-service-ts-37802"></a>

### dispatchLots · [worker/locations/service.ts:794](../../src/worker/locations/service.ts#L794)

```ts
this.db
      .prepare(
        `SELECT l.id,lb.quantity_base ${this.hasReservations ? '- COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.location_id=lb.location_id AND r.lot_id=l.id),0)' : ''} AS quantity_base FROM inventory_lots l JOIN location_lot_balances lb ON lb.lot_id=l.id AND lb.location_id=? WHERE l.product_id=? AND l.status='ACTIVE' AND lb.quantity_base>0 AND (l.expires_on IS NULL OR l.expires_on>=?) ORDER BY l.expires_on IS NULL,l.expires_on,l.created_at_utc,l.id`,
      )
      .all(locationId, productId, today)
```


<a id="src-worker-locations-service-ts-38880"></a>

### dispatchLots · [worker/locations/service.ts:813](../../src/worker/locations/service.ts#L813)

```ts
this.db
        .prepare(
          'INSERT INTO stock_transfer_item_lots(transfer_item_id,lot_id,dispatched_base) VALUES (?,?,?)',
        )
        .run(itemId, lot.id, moved)
```


<a id="src-worker-locations-service-ts-39190"></a>

### receiveLots · [worker/locations/service.ts:822](../../src/worker/locations/service.ts#L822)

```ts
this.db
      .prepare(
        'SELECT lot_id,dispatched_base FROM stock_transfer_item_lots WHERE transfer_item_id=? ORDER BY rowid',
      )
      .all(itemId)
```


<a id="src-worker-locations-service-ts-39580"></a>

### receiveLots · [worker/locations/service.ts:831](../../src/worker/locations/service.ts#L831)

```ts
this.db
        .prepare(
          'UPDATE stock_transfer_item_lots SET received_base=? WHERE transfer_item_id=? AND lot_id=?',
        )
        .run(amount, itemId, row.lot_id)
```


<a id="src-worker-locations-service-ts-39851"></a>

### receiveLots · [worker/locations/service.ts:838](../../src/worker/locations/service.ts#L838)

```ts
this.db
          .prepare(
            'UPDATE inventory_lots SET quantity_base=quantity_base-?,revision=revision+1,updated_at_utc=? WHERE id=? AND quantity_base>=?',
          )
          .run(loss, new Date().toISOString(), row.lot_id, loss)
```


<a id="src-worker-locations-service-ts-40211"></a>

### restoreLots · [worker/locations/service.ts:847](../../src/worker/locations/service.ts#L847)

```ts
this.db
      .prepare(
        'SELECT lot_id,dispatched_base FROM stock_transfer_item_lots WHERE transfer_item_id=?',
      )
      .all(itemId)
```
