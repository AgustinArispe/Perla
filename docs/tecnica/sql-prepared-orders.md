# Consultas · prepared-orders

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-prepared-orders-service-ts-3230"></a>

### byNumber · [worker/prepared-orders/service.ts:88](../../src/worker/prepared-orders/service.ts#L88)

```ts
this.db.prepare(`${select} WHERE o.number=?`).get(number)
```


<a id="src-worker-prepared-orders-service-ts-3761"></a>

### list · [worker/prepared-orders/service.ts:102](../../src/worker/prepared-orders/service.ts#L102)

```ts
this.db
        .prepare(`${select} WHERE ${where} ORDER BY o.number DESC LIMIT @limit OFFSET @offset`)
        .all(args)
```


<a id="src-worker-prepared-orders-service-ts-3938"></a>

### list · [worker/prepared-orders/service.ts:107](../../src/worker/prepared-orders/service.ts#L107)

```ts
this.db.prepare(`SELECT count(*) n FROM prepared_orders o WHERE ${where}`).get(args)
```


<a id="src-worker-prepared-orders-service-ts-4327"></a>

### create · [worker/prepared-orders/service.ts:118](../../src/worker/prepared-orders/service.ts#L118)

```ts
this.db
        .prepare('SELECT number,payload_hash FROM prepared_orders WHERE operation_key=?')
        .get(input.operationKey)
```


<a id="src-worker-prepared-orders-service-ts-5004"></a>

### create · [worker/prepared-orders/service.ts:133](../../src/worker/prepared-orders/service.ts#L133)

```ts
this.db
          .prepare('SELECT name,sku,sale_unit unit FROM products WHERE id=?')
          .get(line.productId)
```


<a id="src-worker-prepared-orders-service-ts-5384"></a>

### create · [worker/prepared-orders/service.ts:143](../../src/worker/prepared-orders/service.ts#L143)

```ts
this.db
        .prepare('SELECT id FROM locations WHERE is_default=1 AND active=1')
        .get()
```


<a id="src-worker-prepared-orders-service-ts-5657"></a>

### create · [worker/prepared-orders/service.ts:149](../../src/worker/prepared-orders/service.ts#L149)

```ts
this.db.prepare('SELECT COALESCE(MAX(number),0)+1 n FROM prepared_orders').get()
```


<a id="src-worker-prepared-orders-service-ts-5859"></a>

### create · [worker/prepared-orders/service.ts:154](../../src/worker/prepared-orders/service.ts#L154)

```ts
this.db
        .prepare(
          `INSERT INTO prepared_orders(id,number,status,operation_key,payload_hash,checkout_key,location_id,customer_name,note,body_json,quote_json,items_json,created_at_utc,prepared_by,prepared_by_name,business_unit_id,business_unit_name) VALUES(?,?,'READY',?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        )
        .run(
          randomUUID(),
          number,
          input.operationKey,
          payloadHash,
          body.checkoutKey,
          location.id,
          input.customerName,
          input.note,
          JSON.stringify(body),
          JSON.stringify(quote),
          JSON.stringify(items),
          new Date().toISOString(),
          actor.id,
          actor.name,
          unit.id,
          unit.name,
        )
```


<a id="src-worker-prepared-orders-service-ts-7199"></a>

### settlePrepared · [worker/prepared-orders/service.ts:193](../../src/worker/prepared-orders/service.ts#L193)

```ts
this.db
      .prepare(`${select} WHERE o.checkout_key=? OR o.id=?`)
      .all(input.checkoutKey, input.preparedOrderId ?? '')
```


<a id="src-worker-prepared-orders-service-ts-9096"></a>

### settlePrepared · [worker/prepared-orders/service.ts:239](../../src/worker/prepared-orders/service.ts#L239)

```ts
this.db
      .prepare(
        "UPDATE prepared_orders SET status='PAID',revision=revision+1,sale_id=?,paid_at_utc=?,paid_by=?,paid_by_name=? WHERE id=? AND status='READY'",
      )
      .run(sale.id, new Date().toISOString(), actor.id, actor.name, order.id)
```


<a id="src-worker-prepared-orders-service-ts-9555"></a>

### cancel · [worker/prepared-orders/service.ts:250](../../src/worker/prepared-orders/service.ts#L250)

```ts
this.db.prepare(`${select} WHERE o.id=?`).get(input.orderId)
```


<a id="src-worker-prepared-orders-service-ts-9777"></a>

### cancel · [worker/prepared-orders/service.ts:255](../../src/worker/prepared-orders/service.ts#L255)

```ts
this.db.prepare('SELECT prepared_by FROM prepared_orders WHERE id=?').get(row.id)
```


<a id="src-worker-prepared-orders-service-ts-10099"></a>

### cancel · [worker/prepared-orders/service.ts:262](../../src/worker/prepared-orders/service.ts#L262)

```ts
this.db
        .prepare('SELECT id,cancel_hash FROM prepared_orders WHERE cancel_key=?')
        .get(input.operationKey)
```


<a id="src-worker-prepared-orders-service-ts-10774"></a>

### cancel · [worker/prepared-orders/service.ts:274](../../src/worker/prepared-orders/service.ts#L274)

```ts
this.db
        .prepare(
          "UPDATE prepared_orders SET status='CANCELLED',revision=revision+1,cancelled_at_utc=?,cancelled_by=?,cancelled_by_name=?,cancel_reason=?,cancel_key=?,cancel_hash=? WHERE id=?",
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
