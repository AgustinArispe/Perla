# Consultas · costs

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-costs-service-ts-883"></a>

### get · [worker/costs/service.ts:25](../../src/worker/costs/service.ts#L25)

```ts
this.db
      .prepare('SELECT * FROM product_cost_states WHERE product_id=?')
      .get(productId)
```


<a id="src-worker-costs-service-ts-1060"></a>

### get · [worker/costs/service.ts:30](../../src/worker/costs/service.ts#L30)

```ts
this.db.prepare('SELECT sale_unit unit FROM products WHERE id=?').get(productId)
```


<a id="src-worker-costs-service-ts-2379"></a>

### setReference · [worker/costs/service.ts:64](../../src/worker/costs/service.ts#L64)

```ts
this.db
          .prepare('SELECT sale_unit unit,track_stock trackStock FROM products WHERE id=?')
          .get(input.productId)
```


<a id="src-worker-costs-service-ts-6149"></a>

### canReversePurchaseItem · [worker/costs/service.ts:179](../../src/worker/costs/service.ts#L179)

```ts
this.db
      .prepare(
        "SELECT product_id,after_revision FROM product_cost_events WHERE purchase_item_id=? AND kind='RECEIPT'",
      )
      .get(purchaseItemId)
```


<a id="src-worker-costs-service-ts-6811"></a>

### reversePurchaseItem · [worker/costs/service.ts:192](../../src/worker/costs/service.ts#L192)

```ts
this.db
      .prepare("SELECT * FROM product_cost_events WHERE purchase_item_id=? AND kind='RECEIPT'")
      .get(purchaseItemId)
```


<a id="src-worker-costs-service-ts-7485"></a>

### reversePurchaseItem · [worker/costs/service.ts:207](../../src/worker/costs/service.ts#L207)

```ts
this.db
        .prepare(
          'UPDATE products SET cost_method=?,cost_rate_micros_per_base=?,cost_covered_quantity_base=?,cost_revision=?,cost_effective_at_utc=?,cost_actor_user_id=?,cost_actor_name=? WHERE id=?',
        )
        .run(
          event.before_method,
          event.before_rate_micros_per_base,
          event.before_covered_quantity_base,
          nextRevision,
          now,
          actor.id,
          actor.name,
          productId,
        )
```


<a id="src-worker-costs-service-ts-8888"></a>

### write · [worker/costs/service.ts:252](../../src/worker/costs/service.ts#L252)

```ts
this.db
      .prepare(
        `UPDATE products SET cost_method=?,cost_rate_micros_per_base=?,cost_covered_quantity_base=?,cost_revision=?,cost_effective_at_utc=?,cost_actor_user_id=?,cost_actor_name=? WHERE id=?`,
      )
      .run(
        input.method,
        input.rate,
        input.covered,
        revision,
        now,
        input.actor.id,
        input.actor.name,
        input.productId,
      )
```


<a id="src-worker-costs-service-ts-9855"></a>

### clear · [worker/costs/service.ts:284](../../src/worker/costs/service.ts#L284)

```ts
this.db
      .prepare(
        `UPDATE products SET cost_method=NULL,cost_rate_micros_per_base=NULL,
      cost_covered_quantity_base=NULL,cost_revision=NULL,cost_effective_at_utc=NULL,
      cost_actor_user_id=NULL,cost_actor_name=NULL WHERE id=?`,
      )
      .run(productId)
```


<a id="src-worker-costs-service-ts-10551"></a>

### insertEvent · [worker/costs/service.ts:307](../../src/worker/costs/service.ts#L307)

```ts
this.db
      .prepare(
        'INSERT INTO product_cost_events(id,product_id,kind,before_method,before_rate_micros_per_base,before_covered_quantity_base,before_revision,after_method,after_rate_micros_per_base,after_covered_quantity_base,after_revision,purchase_id,purchase_item_id,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      )
      .run(
        randomUUID(),
        input.productId,
        input.kind,
        input.before?.method ?? null,
        input.before?.rateMicrosPerBase ?? null,
        input.before?.coveredQuantityBase ?? null,
        input.before?.revision ?? null,
        input.afterMethod,
        input.afterRate,
        input.afterCovered,
        input.afterRevision,
        input.purchaseId ?? null,
        input.purchaseItemId ?? null,
        input.reason,
        input.actor.id,
        input.actor.name,
        input.now,
      )
```
