# Consultas · business-units

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-business-units-service-ts-569"></a>

### list · [worker/business-units/service.ts:18](../../src/worker/business-units/service.ts#L18)

```ts
this.db
        .prepare('SELECT id,name,secondary,revision FROM business_units ORDER BY secondary')
        .all()
```


<a id="src-worker-business-units-service-ts-977"></a>

### resolve · [worker/business-units/service.ts:27](../../src/worker/business-units/service.ts#L27)

```ts
this.db.prepare('SELECT business_unit_id id FROM users WHERE id=?').get(actor.id)
```


<a id="src-worker-business-units-service-ts-1574"></a>

### status · [worker/business-units/service.ts:41](../../src/worker/business-units/service.ts#L41)

```ts
this.db
          .prepare('SELECT 1 FROM sales WHERE business_unit_id=? LIMIT 1')
          .get(SECONDARY_UNIT_ID)
```


<a id="src-worker-business-units-service-ts-2509"></a>

### rename · [worker/business-units/service.ts:63](../../src/worker/business-units/service.ts#L63)

```ts
this.db
          .prepare('UPDATE business_units SET name=?,revision=revision+1 WHERE id=? AND revision=?')
          .run(input.name, input.id, input.expectedRevision)
```
