# Consultas · pricing

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-pricing-price-lists-ts-1006"></a>

### patch · [worker/pricing/price-lists.ts:24](../../src/worker/pricing/price-lists.ts#L24)

```ts
this.db
          .prepare(
            'UPDATE price_lists SET name=?,active=?,valid_from=?,valid_until=?,allow_promotion=?,revision=revision+1 WHERE id=? AND revision=?',
          )
          .run(
            input.name,
            Number(input.active),
            input.validFrom,
            input.validUntil,
            Number(input.allowPromotion),
            input.id,
            input.expectedRevision,
          )
```


<a id="src-worker-pricing-price-lists-ts-1584"></a>

### patch · [worker/pricing/price-lists.ts:39](../../src/worker/pricing/price-lists.ts#L39)

```ts
this.db.prepare('DELETE FROM price_list_items WHERE list_id=? AND id=?')
```


<a id="src-worker-pricing-price-lists-ts-1859"></a>

### patch · [worker/pricing/price-lists.ts:43](../../src/worker/pricing/price-lists.ts#L43)

```ts
this.db.prepare(
          'SELECT id FROM price_list_items WHERE list_id=? AND product_id=? AND presentation_id IS ?',
        )
```


<a id="src-worker-pricing-price-lists-ts-2013"></a>

### patch · [worker/pricing/price-lists.ts:46](../../src/worker/pricing/price-lists.ts#L46)

```ts
this.db.prepare('UPDATE price_list_items SET price_cents=? WHERE id=?')
```


<a id="src-worker-pricing-price-lists-ts-2109"></a>

### patch · [worker/pricing/price-lists.ts:47](../../src/worker/pricing/price-lists.ts#L47)

```ts
this.db.prepare(
          'INSERT INTO price_list_items(id,list_id,product_id,presentation_id,price_cents) VALUES(?,?,?,?,?)',
        )
```


<a id="src-worker-pricing-price-lists-ts-3353"></a>

### list · [worker/pricing/price-lists.ts:78](../../src/worker/pricing/price-lists.ts#L78)

```ts
this.db
      .prepare(
        `SELECT id,name,active,valid_from AS validFrom,valid_until AS validUntil,allow_promotion AS allowPromotion,revision FROM price_lists WHERE (? IS NULL OR name>? OR (name=? AND id>?)) ORDER BY name,id LIMIT ?`,
      )
      .all(
        input.after?.name ?? null,
        input.after?.name ?? null,
        input.after?.name ?? null,
        input.after?.id ?? null,
        input.limit + 1,
      )
```


<a id="src-worker-pricing-price-lists-ts-4640"></a>

### detail · [worker/pricing/price-lists.ts:114](../../src/worker/pricing/price-lists.ts#L114)

```ts
this.db
      .prepare(
        'SELECT id,name,active,valid_from AS validFrom,valid_until AS validUntil,allow_promotion AS allowPromotion,revision FROM price_lists WHERE id=?',
      )
      .get(id)
```


<a id="src-worker-pricing-price-lists-ts-5186"></a>

### detail · [worker/pricing/price-lists.ts:130](../../src/worker/pricing/price-lists.ts#L130)

```ts
this.db
      .prepare(
        'SELECT i.id,i.product_id AS productId,p.name AS productName,i.presentation_id AS presentationId,pr.name AS presentationName,i.price_cents AS priceCents FROM price_list_items i JOIN products p ON p.id=i.product_id LEFT JOIN product_presentations pr ON pr.id=i.presentation_id WHERE i.list_id=? AND (? IS NULL OR i.id>?) ORDER BY i.id LIMIT 101',
      )
      .all(id, afterId ?? null, afterId ?? null)
```


<a id="src-worker-pricing-price-lists-ts-6576"></a>

### assignToCustomer · [worker/pricing/price-lists.ts:167](../../src/worker/pricing/price-lists.ts#L167)

```ts
this.db.prepare('SELECT 1 FROM price_lists WHERE id=? AND active=1').get(listId)
```


<a id="src-worker-pricing-price-lists-ts-6776"></a>

### assignToCustomer · [worker/pricing/price-lists.ts:170](../../src/worker/pricing/price-lists.ts#L170)

```ts
this.db
          .prepare(
            'UPDATE parties SET default_price_list_id=?,revision=revision+1,updated_at_utc=? WHERE id=? AND is_customer=1 AND revision=?',
          )
          .run(listId, new Date().toISOString(), customerId, expectedRevision)
```


<a id="src-worker-pricing-price-lists-ts-7417"></a>

### pricesForCustomer · [worker/pricing/price-lists.ts:184](../../src/worker/pricing/price-lists.ts#L184)

```ts
this.db
      .prepare(
        'SELECT default_price_list_id AS listId FROM parties WHERE id=? AND is_customer=1 AND active=1',
      )
      .get(customerId)
```


<a id="src-worker-pricing-price-lists-ts-8251"></a>

### save · [worker/pricing/price-lists.ts:201](../../src/worker/pricing/price-lists.ts#L201)

```ts
this.db
            .prepare(
              'UPDATE price_lists SET name=?,active=?,valid_from=?,valid_until=?,allow_promotion=?,revision=revision+1 WHERE id=? AND revision=?',
            )
            .run(
              input.name,
              Number(input.active),
              input.validFrom,
              input.validUntil,
              Number(input.allowPromotion),
              id,
              input.expectedRevision,
            )
```


<a id="src-worker-pricing-price-lists-ts-8837"></a>

### save · [worker/pricing/price-lists.ts:216](../../src/worker/pricing/price-lists.ts#L216)

```ts
this.db.prepare('DELETE FROM price_list_items WHERE list_id=?').run(id)
```


<a id="src-worker-pricing-price-lists-ts-8937"></a>

### save · [worker/pricing/price-lists.ts:218](../../src/worker/pricing/price-lists.ts#L218)

```ts
this.db
            .prepare(
              'INSERT INTO price_lists(id,name,active,valid_from,valid_until,allow_promotion,revision) VALUES(?,?,?,?,?,?,1)',
            )
            .run(
              id,
              input.name,
              Number(input.active),
              input.validFrom,
              input.validUntil,
              Number(input.allowPromotion),
            )
```


<a id="src-worker-pricing-price-lists-ts-9361"></a>

### save · [worker/pricing/price-lists.ts:231](../../src/worker/pricing/price-lists.ts#L231)

```ts
this.db.prepare(
          'INSERT INTO price_list_items(id,list_id,product_id,presentation_id,price_cents) VALUES(?,?,?,?,?)',
        )
```


<a id="src-worker-pricing-price-lists-ts-10199"></a>

### prices · [worker/pricing/price-lists.ts:252](../../src/worker/pricing/price-lists.ts#L252)

```ts
this.db
      .prepare(
        `SELECT allow_promotion FROM price_lists WHERE id=? AND active=1 AND (valid_from IS NULL OR valid_from<=?) AND (valid_until IS NULL OR valid_until>=?)`,
      )
      .get(listId, businessDate, businessDate)
```


<a id="src-worker-pricing-price-lists-ts-10699"></a>

### prices · [worker/pricing/price-lists.ts:261](../../src/worker/pricing/price-lists.ts#L261)

```ts
this.db
      .prepare(
        `SELECT i.product_id,i.presentation_id,i.price_cents FROM price_list_items i LEFT JOIN product_presentations p ON p.id=i.presentation_id WHERE i.list_id=? AND i.product_id IN (${placeholders}) AND (i.presentation_id IS NULL OR p.active=1) ORDER BY i.product_id,i.presentation_id`,
      )
      .all(listId, ...productIds)
```


<a id="src-worker-pricing-service-ts-1658"></a>

### preview · [worker/pricing/service.ts:32](../../src/worker/pricing/service.ts#L32)

```ts
this.db.prepare("DELETE FROM price_change_batches WHERE record_type='PREVIEW' AND expires_at_ms<?").run(now)
```


<a id="src-worker-pricing-service-ts-1772"></a>

### preview · [worker/pricing/service.ts:33](../../src/worker/pricing/service.ts#L33)

```ts
this.db.prepare("INSERT INTO price_change_batches(record_type,id,input_json,result_json,expires_at_ms) VALUES ('PREVIEW',?,?,?,?)").run(
      result.previewToken,
      JSON.stringify(input),
      JSON.stringify(result),
      now + 15 * 60_000,
    )
```


<a id="src-worker-pricing-service-ts-2266"></a>

### confirm · [worker/pricing/service.ts:46](../../src/worker/pricing/service.ts#L46)

```ts
this.db.prepare('SELECT id,payload_hash FROM price_change_applications WHERE operation_key=?').get(input.operationKey)
```


<a id="src-worker-pricing-service-ts-2672"></a>

### confirm · [worker/pricing/service.ts:51](../../src/worker/pricing/service.ts#L51)

```ts
this.db.prepare('SELECT result_json,expires_at_ms FROM price_change_previews WHERE id=?').get(input.previewToken)
```


<a id="src-worker-pricing-service-ts-3494"></a>

### confirm · [worker/pricing/service.ts:61](../../src/worker/pricing/service.ts#L61)

```ts
this.db.prepare('INSERT INTO price_change_batches(id,operation_key,payload_hash,change_json,item_count,actor_user_id,actor_name,created_at_utc,source_preview_id) VALUES (?,?,?,?,?,?,?,?,?)').run(
        id, input.operationKey, payloadHash, JSON.stringify(preview.change), preview.items.length, actor.id, actor.name, now, input.previewToken,
      )
```


<a id="src-worker-pricing-service-ts-3866"></a>

### confirm · [worker/pricing/service.ts:64](../../src/worker/pricing/service.ts#L64)

```ts
this.db.prepare('INSERT INTO price_change_items VALUES (?,?,?,?,?,?,?)')
```


<a id="src-worker-pricing-service-ts-4005"></a>

### confirm · [worker/pricing/service.ts:66](../../src/worker/pricing/service.ts#L66)

```ts
this.db.prepare('UPDATE products SET price_cents=?,revision=revision+1,updated_at_utc=? WHERE id=? AND revision=? AND price_cents=?').run(item.afterCents, now, item.productId, item.expectedRevision, item.beforeCents)
```


<a id="src-worker-pricing-service-ts-4607"></a>

### get · [worker/pricing/service.ts:75](../../src/worker/pricing/service.ts#L75)

```ts
this.db.prepare('SELECT id,operation_key AS operationKey,item_count AS itemCount,created_at_utc AS createdAt FROM price_change_applications WHERE id=?').get(id)
```


<a id="src-worker-pricing-service-ts-4926"></a>

### get · [worker/pricing/service.ts:77](../../src/worker/pricing/service.ts#L77)

```ts
this.db.prepare('SELECT product_id AS productId,product_name AS name,before_cents AS beforeCents,after_cents AS afterCents,before_revision AS expectedRevision FROM price_change_items WHERE batch_id=? ORDER BY product_name,product_id').all(id)
```
