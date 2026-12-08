# Consultas · returns

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-returns-service-ts-1833"></a>

### preview · [worker/returns/service.ts:52](../../src/worker/returns/service.ts#L52)

```ts
this.db
      .prepare(
        `SELECT i.id,i.product_id,i.name,i.unit,i.quantity_base,i.net_cents,
          COALESCE(SUM(ri.quantity_base),0) AS returned_quantity,
          COALESCE(SUM(ri.net_cents),0) AS returned_cents,
          EXISTS(SELECT 1 FROM stock_movements sm WHERE sm.sale_item_id=i.id AND sm.kind='SALE') AS trackable
         FROM sale_order_items i
         LEFT JOIN sale_return_items ri ON ri.sale_item_id=i.id
         WHERE i.sale_id=?
         GROUP BY i.id ORDER BY i.position`,
      )
      .all(sale.id)
```


<a id="src-worker-returns-service-ts-2724"></a>

### preview · [worker/returns/service.ts:78](../../src/worker/returns/service.ts#L78)

```ts
this.db
          .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='fund_movements'")
          .get()
```


<a id="src-worker-returns-service-ts-2855"></a>

### preview · [worker/returns/service.ts:81](../../src/worker/returns/service.ts#L81)

```ts
this.db
          .prepare(
            'SELECT 1 FROM fund_movements f JOIN sale_payments p ON p.id=f.sale_payment_id WHERE p.sale_id=? LIMIT 1',
          )
          .get(sale.id)
```


<a id="src-worker-returns-service-ts-3653"></a>

### detail · [worker/returns/service.ts:104](../../src/worker/returns/service.ts#L104)

```ts
this.db
      .prepare(
        `SELECT r.id,r.number,r.sale_id AS saleId,s.number AS saleNumber,r.status,r.reason,
          r.total_cents AS totalCents,r.cost_cents AS costCents,r.actor_user_id AS actorUserId,
          r.actor_name AS actorName,r.created_at_utc AS createdAt,r.input_json AS inputJson,
          r.total_cents-f.amount_cents AS accountOffsetCents,f.method AS refundMethod,f.amount_cents AS refundCents
         FROM sale_returns r JOIN sale_orders s ON s.id=r.sale_id
         JOIN sale_return_refunds f ON f.return_id=r.id WHERE r.id=?`,
      )
      .get(id)
```


<a id="src-worker-returns-service-ts-4524"></a>

### detail · [worker/returns/service.ts:117](../../src/worker/returns/service.ts#L117)

```ts
this.db
      .prepare(
        `SELECT ri.id,ri.sale_item_id AS saleItemId,ri.product_id AS productId,i.name,i.unit,
          ri.quantity_base AS quantityBase,ri.disposition,ri.net_cents AS netCents,ri.cost_cents AS costCents
         FROM sale_return_items ri JOIN sale_order_items i ON i.id=ri.sale_item_id
         WHERE ri.return_id=? ORDER BY i.position`,
      )
      .all(id)
```


<a id="src-worker-returns-service-ts-5085"></a>

### listForSale · [worker/returns/service.ts:130](../../src/worker/returns/service.ts#L130)

```ts
this.db
      .prepare('SELECT id FROM sale_returns WHERE sale_id=? ORDER BY number')
      .all(saleId)
```


<a id="src-worker-returns-service-ts-5491"></a>

### confirm · [worker/returns/service.ts:141](../../src/worker/returns/service.ts#L141)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM sale_returns WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-returns-service-ts-6521"></a>

### confirm · [worker/returns/service.ts:165](../../src/worker/returns/service.ts#L165)

```ts
this.db.prepare('SELECT COALESCE(MAX(number),0)+1 AS n FROM sale_returns').get()
```


<a id="src-worker-returns-service-ts-6734"></a>

### confirm · [worker/returns/service.ts:170](../../src/worker/returns/service.ts#L170)

```ts
this.db
            .prepare(
              'SELECT id,product_id,name,unit,quantity_base,gross_cents,discount_cents,net_cents,cost_cents FROM sale_order_items WHERE id=? AND sale_id=?',
            )
            .get(request.saleItemId, sale.id)
```


<a id="src-worker-returns-service-ts-7132"></a>

### confirm · [worker/returns/service.ts:176](../../src/worker/returns/service.ts#L176)

```ts
this.db
            .prepare(
              'SELECT COALESCE(SUM(quantity_base),0) AS quantity FROM sale_return_items WHERE sale_item_id=?',
            )
            .get(item.id)
```


<a id="src-worker-returns-service-ts-8888"></a>

### confirm · [worker/returns/service.ts:212](../../src/worker/returns/service.ts#L212)

```ts
this.db
          .prepare(
            `INSERT INTO sales(id,number,original_sale_id,operation_key,payload_hash,input_json,status,reason,total_cents,cost_cents,actor_user_id,actor_name,created_at_utc,business_date,local_month,business_unit_id,business_unit_name,document_type)
             VALUES (?,?,?,?,?,?,'CONFIRMED',?,?,?,?,?,?,?,?,?,?,'RETURN')`,
          )
          .run(
            id,
            number,
            sale.id,
            input.operationKey,
            payloadHash,
            JSON.stringify(input),
            input.reason,
            totalCents,
            costCents,
            actor.id,
            actor.name,
            now,
            date,
            date.slice(0, 7),
            sale.businessUnitId,
            sale.businessUnitName,
          )
```


<a id="src-worker-returns-service-ts-9787"></a>

### confirm · [worker/returns/service.ts:237](../../src/worker/returns/service.ts#L237)

```ts
this.db
            .prepare(
              `WITH input(id,sale_id,original_sale_item_id,product_id,quantity_base,gross_cents,discount_cents,net_cents,cost_cents,disposition) AS (VALUES (?,?,?,?,?,?,?,?,?,?))
               INSERT INTO sale_items(id,sale_id,original_sale_item_id,product_id,quantity_base,gross_cents,discount_cents,net_cents,cost_cents,disposition,document_type,line_id,position,sku,barcode,name,unit,unit_price_cents)
               SELECT v.id,v.sale_id,v.original_sale_item_id,v.product_id,v.quantity_base,v.gross_cents,v.discount_cents,v.net_cents,v.cost_cents,v.disposition,'RETURN',i.id,i.position,i.sku,i.barcode,i.name,i.unit,i.unit_price_cents FROM input v JOIN sale_order_items i ON i.id=v.original_sale_item_id AND i.document_type='SALE'`,
            )
            .run(
              returnItemId,
              id,
              preparedItem.item.id,
              preparedItem.item.product_id,
              preparedItem.request.quantityBase,
              preparedItem.grossCents,
              preparedItem.discountCents,
              preparedItem.netCents,
              preparedItem.costCents,
              preparedItem.request.disposition,
            )
```


<a id="src-worker-returns-service-ts-11325"></a>

### confirm · [worker/returns/service.ts:267](../../src/worker/returns/service.ts#L267)

```ts
this.db
          .prepare(
            "INSERT INTO sale_payments(id,sale_id,method,amount_cents,position,change_cents,direction) VALUES (?,?,?,?,0,0,'REFUND')",
          )
          .run(refundPaymentId, id, input.refundMethod, refundCents)
```


<a id="src-worker-returns-service-ts-11595"></a>

### confirm · [worker/returns/service.ts:272](../../src/worker/returns/service.ts#L272)

```ts
this.db
          .prepare("SELECT enabled FROM business_features WHERE feature_key='MANUAL_TREASURY'")
          .get()
```


<a id="src-worker-returns-service-ts-11796"></a>

### confirm · [worker/returns/service.ts:276](../../src/worker/returns/service.ts#L276)

```ts
this.db
            .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='fund_movements'")
            .get()
```


<a id="src-worker-returns-service-ts-12008"></a>

### confirm · [worker/returns/service.ts:283](../../src/worker/returns/service.ts#L283)

```ts
this.db
              .prepare(
                'SELECT 1 FROM fund_movements f JOIN sale_payments p ON p.id=f.sale_payment_id WHERE p.sale_id=? LIMIT 1',
              )
              .get(sale.id)
```


<a id="src-worker-returns-service-ts-13126"></a>

### confirm · [worker/returns/service.ts:310](../../src/worker/returns/service.ts#L310)

```ts
this.db
          .prepare(
            "INSERT INTO sale_events(id,sale_id,kind,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,?,'CONFIRMED',?,?,?,?)",
          )
          .run(randomUUID(), id, input.reason, actor.id, actor.name, now)
```


<a id="src-worker-returns-service-ts-13665"></a>

### restock · [worker/returns/service.ts:330](../../src/worker/returns/service.ts#L330)

```ts
this.db
      .prepare("SELECT 1 FROM stock_movements WHERE sale_item_id=? AND kind='SALE'")
      .get(item.id)
```
