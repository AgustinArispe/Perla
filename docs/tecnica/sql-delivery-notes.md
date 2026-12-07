# Consultas · delivery-notes

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-delivery-notes-service-ts-3614"></a>

### sources · [worker/delivery-notes/service.ts:94](../../src/worker/delivery-notes/service.ts#L94)

```ts
this.db
      .prepare(
        `SELECT id,number,${s.date} date,${s.recipient} recipient,status FROM ${s.table} WHERE ${s.valid}
      ${input.kind === 'SALE' ? "AND NOT EXISTS(SELECT 1 FROM sales r WHERE r.document_type='RETURN' AND r.original_sale_id=sale_orders.id)" : ''}
      AND NOT EXISTS(SELECT 1 FROM delivery_notes n WHERE n.${s.column}=${s.table}.id AND n.status<>'CANCELLED')
      ${input.number ? 'AND number=@number' : ''} ORDER BY number DESC,id DESC LIMIT 30 OFFSET @offset`,
      )
      .all({
        offset: input.offset ?? 0,
        ...(input.number ? { number: input.number } : {}),
      })
```


<a id="src-worker-delivery-notes-service-ts-4782"></a>

### goods · [worker/delivery-notes/service.ts:122](../../src/worker/delivery-notes/service.ts#L122)

```ts
this.db
        .prepare(
          'SELECT id sourceItemId,product_id productId,sku,name,unit,quantity_base quantityBase FROM sale_order_items WHERE sale_id=? ORDER BY position',
        )
        .all(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-5035"></a>

### goods · [worker/delivery-notes/service.ts:127](../../src/worker/delivery-notes/service.ts#L127)

```ts
this.db.prepare(`SELECT l.code,a.quantity_base quantity FROM sale_item_lots a JOIN inventory_lots l ON l.id=a.lot_id WHERE a.sale_item_id=?`)
```


<a id="src-worker-delivery-notes-service-ts-5388"></a>

### goods · [worker/delivery-notes/service.ts:134](../../src/worker/delivery-notes/service.ts#L134)

```ts
this.db
            .prepare(
              'SELECT l.name FROM locations l JOIN sale_orders s ON s.location_id=l.id WHERE s.id=?',
            )
            .get(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-5699"></a>

### goods · [worker/delivery-notes/service.ts:141](../../src/worker/delivery-notes/service.ts#L141)

```ts
this.db
        .prepare(
          'SELECT id sourceItemId,product_id productId,sku,name,unit,quantity_base quantityBase FROM purchase_items WHERE purchase_id=? ORDER BY position',
        )
        .all(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-5962"></a>

### goods · [worker/delivery-notes/service.ts:147](../../src/worker/delivery-notes/service.ts#L147)

```ts
this.db
          .prepare('SELECT supplier_name name FROM purchases WHERE id=?')
          .get(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-6133"></a>

### goods · [worker/delivery-notes/service.ts:151](../../src/worker/delivery-notes/service.ts#L151)

```ts
this.db
        .prepare(
          "SELECT DISTINCT l.name FROM stock_movements m JOIN locations l ON l.id=m.location_id WHERE m.purchase_id=? AND m.kind='RECEIPT'",
        )
        .all(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-6476"></a>

### goods · [worker/delivery-notes/service.ts:158](../../src/worker/delivery-notes/service.ts#L158)

```ts
this.db
        .prepare(
          'SELECT id sourceItemId,product_id productId,sku,product_name name,unit,dispatched_base quantityBase FROM stock_transfer_items WHERE transfer_id=? ORDER BY product_name,id',
        )
        .all(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-6765"></a>

### goods · [worker/delivery-notes/service.ts:163](../../src/worker/delivery-notes/service.ts#L163)

```ts
this.db
        .prepare(
          'SELECT f.name origin,t.name destination FROM stock_transfers s JOIN locations f ON f.id=s.from_location_id JOIN locations t ON t.id=s.to_location_id WHERE s.id=?',
        )
        .get(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-7321"></a>

### row · [worker/delivery-notes/service.ts:175](../../src/worker/delivery-notes/service.ts#L175)

```ts
this.db.prepare(`${noteSelect} WHERE n.id=?`).get(id)
```


<a id="src-worker-delivery-notes-service-ts-8446"></a>

### detail · [worker/delivery-notes/service.ts:206](../../src/worker/delivery-notes/service.ts#L206)

```ts
this.db.prepare(`SELECT i.number,i.kind,i.source_name source,i.seller_name seller,i.location_name location,i.order_id orderId,
        n.created_at_utc issued,n.actor_name operator,n.number customerNote,json_extract(n.snapshot_json,'$.recipient') recipient
        FROM internal_notes i JOIN delivery_notes n ON n.sale_id=i.sale_id WHERE i.sale_id=?
        AND n.number=(SELECT min(number) FROM delivery_notes WHERE sale_id=i.sale_id) ORDER BY i.number`).all(row.sale_id)
```


<a id="src-worker-delivery-notes-service-ts-9087"></a>

### detail · [worker/delivery-notes/service.ts:212](../../src/worker/delivery-notes/service.ts#L212)

```ts
this.db
          .prepare(
            'SELECT id,point,number,environment,state FROM fiscal_invoices WHERE source_id=? ORDER BY rowid DESC',
          )
          .all(row.sale_id)
```


<a id="src-worker-delivery-notes-service-ts-9336"></a>

### detail · [worker/delivery-notes/service.ts:217](../../src/worker/delivery-notes/service.ts#L217)

```ts
this.db.prepare(saleCommercialOrigins).all(row.sale_id)
```


<a id="src-worker-delivery-notes-service-ts-9473"></a>

### detail · [worker/delivery-notes/service.ts:221](../../src/worker/delivery-notes/service.ts#L221)

```ts
this.db.prepare(
        'SELECT product_name name,unit,quantity_base quantity,unit_price_cents price FROM commercial_lines WHERE document_id=? ORDER BY position',
      )
```


<a id="src-worker-delivery-notes-service-ts-9861"></a>

### detail · [worker/delivery-notes/service.ts:229](../../src/worker/delivery-notes/service.ts#L229)

```ts
this.db
        .prepare(
          `SELECT DISTINCT o.id,o.number,o.created_at_utc createdAt,q.reference quote
        FROM purchase_items i JOIN replenishment_order_lines l ON l.id=i.replenishment_order_line_id
        JOIN replenishment_orders o ON o.id=l.order_id LEFT JOIN supplier_quotations q ON q.order_id=o.id
        WHERE i.purchase_id=? ORDER BY o.number DESC`,
        )
        .all(row.purchase_id)
```


<a id="src-worker-delivery-notes-service-ts-10412"></a>

### detail · [worker/delivery-notes/service.ts:242](../../src/worker/delivery-notes/service.ts#L242)

```ts
this.db.prepare(
        'SELECT name,unit,ordered_base quantity,CASE WHEN ? THEN estimated_cost_cents END price FROM replenishment_order_lines WHERE order_id=? ORDER BY name,id',
      )
```


<a id="src-worker-delivery-notes-service-ts-11907"></a>

### list · [worker/delivery-notes/service.ts:277](../../src/worker/delivery-notes/service.ts#L277)

```ts
this.db.prepare(`SELECT n.id, count(*) OVER () total FROM internal_notes i
        JOIN delivery_notes n ON n.sale_id=i.sale_id
        WHERE i.kind=? AND n.number=(SELECT min(number) FROM delivery_notes WHERE sale_id=i.sale_id)
        AND instr(lower(i.kind||' interno '||i.number||' '||i.source_name||' '||i.seller_name||' PED '||i.order_id||' '||json_extract(n.snapshot_json,'$.recipient')),lower(?))>0
        ORDER BY i.number DESC LIMIT ? OFFSET ?`).all(kind,input.search??'',input.limit,input.offset)
```


<a id="src-worker-delivery-notes-service-ts-13636"></a>

### list · [worker/delivery-notes/service.ts:302](../../src/worker/delivery-notes/service.ts#L302)

```ts
this.db.prepare(`SELECT count(*) n FROM delivery_notes n WHERE ${where}`).get(...args)
```


<a id="src-worker-delivery-notes-service-ts-13781"></a>

### list · [worker/delivery-notes/service.ts:306](../../src/worker/delivery-notes/service.ts#L306)

```ts
this.db
      .prepare(`${noteSelect} WHERE ${where} ORDER BY n.number DESC LIMIT ? OFFSET ?`)
      .all(...args, input.limit, input.offset)
```


<a id="src-worker-delivery-notes-service-ts-14242"></a>

### create · [worker/delivery-notes/service.ts:316](../../src/worker/delivery-notes/service.ts#L316)

```ts
this.db
        .prepare('SELECT id,payload_hash FROM delivery_notes WHERE operation_key=?')
        .get(input.operationKey)
```


<a id="src-worker-delivery-notes-service-ts-14701"></a>

### create · [worker/delivery-notes/service.ts:325](../../src/worker/delivery-notes/service.ts#L325)

```ts
this.db
        .prepare(`SELECT id,number,${s.date} date,status FROM ${s.table} WHERE id=? AND ${s.valid}`)
        .get(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-15043"></a>

### create · [worker/delivery-notes/service.ts:330](../../src/worker/delivery-notes/service.ts#L330)

```ts
this.db
        .prepare(`SELECT number FROM delivery_notes WHERE ${s.column}=? AND status<>'CANCELLED'`)
        .get(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-15421"></a>

### create · [worker/delivery-notes/service.ts:338](../../src/worker/delivery-notes/service.ts#L338)

```ts
this.db
        .prepare(
          `SELECT id FROM delivery_notes WHERE ${s.column}=? AND status='CANCELLED' ORDER BY number DESC LIMIT 1`,
        )
        .get(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-15684"></a>

### create · [worker/delivery-notes/service.ts:345](../../src/worker/delivery-notes/service.ts#L345)

```ts
this.db
          .prepare(
            "SELECT 1 FROM sales WHERE document_type='RETURN' AND original_sale_id=? LIMIT 1",
          )
          .get(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-16112"></a>

### create · [worker/delivery-notes/service.ts:357](../../src/worker/delivery-notes/service.ts#L357)

```ts
this.db.prepare('SELECT business_name name FROM business_settings WHERE id=1').get()
```


<a id="src-worker-delivery-notes-service-ts-16397"></a>

### create · [worker/delivery-notes/service.ts:363](../../src/worker/delivery-notes/service.ts#L363)

```ts
this.db.prepare('SELECT business_unit_name name FROM sales WHERE id=?').get(input.sourceId)
```


<a id="src-worker-delivery-notes-service-ts-16867"></a>

### create · [worker/delivery-notes/service.ts:377](../../src/worker/delivery-notes/service.ts#L377)

```ts
this.db.prepare('SELECT COALESCE(MAX(number),0)+1 n FROM delivery_notes').get()
```


<a id="src-worker-delivery-notes-service-ts-17075"></a>

### create · [worker/delivery-notes/service.ts:383](../../src/worker/delivery-notes/service.ts#L383)

```ts
this.db
        .prepare(
          `INSERT INTO delivery_notes(id,number,kind,${s.column},operation_key,payload_hash,snapshot_json,status,created_at_utc,actor_user_id,actor_name,supersedes_id)
        VALUES(?,?,?,?,?,?,?,'ISSUED',?,?,?,?)`,
        )
        .run(
          id,
          number,
          input.kind,
          input.sourceId,
          input.operationKey,
          payloadHash,
          JSON.stringify(snapshot),
          now,
          actor.id,
          actor.name,
          superseded?.id ?? null,
        )
```


<a id="src-worker-delivery-notes-service-ts-18125"></a>

### act · [worker/delivery-notes/service.ts:412](../../src/worker/delivery-notes/service.ts#L412)

```ts
this.db
        .prepare(`SELECT id,${prefix}_hash hash FROM delivery_notes WHERE ${prefix}_key=?`)
        .get(input.operationKey)
```


<a id="src-worker-delivery-notes-service-ts-19271"></a>

### act · [worker/delivery-notes/service.ts:434](../../src/worker/delivery-notes/service.ts#L434)

```ts
this.db
          .prepare(
            "UPDATE delivery_notes SET status='DELIVERED',revision=revision+1,delivered_at_utc=?,delivered_by=?,delivered_by_name=?,delivery_reason=?,delivery_key=?,delivery_hash=? WHERE id=?",
          )
          .run(
            new Date().toISOString(),
            actor.id,
            actor.name,
            input.reason,
            input.operationKey,
            payloadHash,
            row.id,
          )
```


<a id="src-worker-delivery-notes-service-ts-19744"></a>

### act · [worker/delivery-notes/service.ts:448](../../src/worker/delivery-notes/service.ts#L448)

```ts
this.db
          .prepare(
            "UPDATE delivery_notes SET status='CANCELLED',revision=revision+1,cancelled_at_utc=?,cancelled_by=?,cancelled_by_name=?,cancel_reason=?,cancel_key=?,cancel_hash=? WHERE id=?",
          )
          .run(
            new Date().toISOString(),
            actor.id,
            actor.name,
            input.reason,
            input.operationKey,
            payloadHash,
            row.id,
          )
```
