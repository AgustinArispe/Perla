# Consultas · promotions

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-promotions-service-ts-2050"></a>

### save · [worker/promotions/service.ts:52](../../src/worker/promotions/service.ts#L52)

```ts
this.db
        .prepare(
          `UPDATE promotions SET name=?,type=?,status=?,priority=?,starts_at_utc=?,ends_at_utc=?,rule_json=?,targets_json=?,revision=revision+1,actor_user_id=?,actor_name=?,updated_at_utc=? WHERE id=? AND revision=?`,
        )
        .run(
          input.name,
          input.type,
          input.status,
          input.priority,
          input.startsAt,
          input.endsAt,
          JSON.stringify(rule),
          JSON.stringify(targets),
          actor.id,
          actor.name,
          now,
          id,
          input.expectedRevision,
        )
```


<a id="src-worker-promotions-service-ts-2829"></a>

### save · [worker/promotions/service.ts:77](../../src/worker/promotions/service.ts#L77)

```ts
this.db
        .prepare('INSERT INTO promotions VALUES (?,?,?,?,?,?,?,?,?,1,?,?,?,?)')
        .run(
          id,
          input.name,
          input.type,
          input.status,
          input.priority,
          input.startsAt,
          input.endsAt,
          JSON.stringify(rule),
          JSON.stringify(targets),
          actor.id,
          actor.name,
          now,
          now,
        )
```


<a id="src-worker-promotions-service-ts-3501"></a>

### assertReferences · [worker/promotions/service.ts:104](../../src/worker/promotions/service.ts#L104)

```ts
this.db
        .prepare(
          `SELECT COUNT(*) AS value FROM ${table} WHERE id IN (${unique.map(() => '?').join(',')})`,
        )
        .get(...unique)
```


<a id="src-worker-promotions-service-ts-3869"></a>

### get · [worker/promotions/service.ts:114](../../src/worker/promotions/service.ts#L114)

```ts
this.db.prepare('SELECT * FROM promotions WHERE id=?').get(id)
```


<a id="src-worker-promotions-service-ts-5115"></a>

### list · [worker/promotions/service.ts:156](../../src/worker/promotions/service.ts#L156)

```ts
this.db.prepare('SELECT id FROM promotions ORDER BY status,name,id').all()
```


<a id="src-worker-promotions-service-ts-5362"></a>

### activeRules · [worker/promotions/service.ts:162](../../src/worker/promotions/service.ts#L162)

```ts
this.db
          .prepare(
            `SELECT id,category_id,brand_id FROM products WHERE id IN (${productIds.map(() => '?').join(',') || "''"})`,
          )
          .all(...productIds)
```


<a id="src-worker-promotions-service-ts-5768"></a>

### activeRules · [worker/promotions/service.ts:174](../../src/worker/promotions/service.ts#L174)

```ts
this.db
      .prepare(
        "SELECT id FROM promotions WHERE status='ACTIVE' AND (starts_at_utc IS NULL OR starts_at_utc<=?) AND (ends_at_utc IS NULL OR ends_at_utc>?) ORDER BY priority DESC,id",
      )
      .all(now, now)
```
