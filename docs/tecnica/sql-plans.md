# Consultas · plans

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-plans-service-ts-1796"></a>

### status · [worker/plans/service.ts:54](../../src/worker/plans/service.ts#L54)

```ts
this.db.prepare('SELECT plan,revision FROM commercial_plan WHERE id=1').get()
```


<a id="src-worker-plans-service-ts-3110"></a>

### changeTrusted · [worker/plans/service.ts:84](../../src/worker/plans/service.ts#L84)

```ts
this.db
          .prepare('SELECT feature_key,enabled,mode FROM business_features')
          .all()
```


<a id="src-worker-plans-service-ts-4282"></a>

### changeTrusted · [worker/plans/service.ts:112](../../src/worker/plans/service.ts#L112)

```ts
this.db
          .prepare(
            'UPDATE commercial_plan SET plan=?,revision=revision+1,updated_at_utc=? WHERE id=1',
          )
          .run(input.plan, new Date().toISOString())
```


<a id="src-worker-plans-service-ts-4729"></a>

### featureAllowedByPlan · [worker/plans/service.ts:126](../../src/worker/plans/service.ts#L126)

```ts
db.prepare("SELECT 1 FROM sqlite_master WHERE type IN ('view','table') AND name='commercial_plan'").get()
```
