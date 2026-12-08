# Consultas · receipts

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-receipts-service-ts-1584"></a>

### create · [worker/receipts/service.ts:53](../../src/worker/receipts/service.ts#L53)

```ts
this.db
          .prepare('SELECT business_name FROM business_settings WHERE id=1')
          .get()
```


<a id="src-worker-receipts-service-ts-2000"></a>

### create · [worker/receipts/service.ts:63](../../src/worker/receipts/service.ts#L63)

```ts
this.db
          .prepare(
            "INSERT INTO sale_receipts (id,sale_id,sale_number,format,status,snapshot_json,reprint_reason,requested_by,requested_by_name,created_at_utc) VALUES (?,?,?,?,'PENDING',?,?,?,?,?)",
          )
          .run(
            id,
            sale.id,
            sale.number,
            input.format,
            JSON.stringify(snapshot),
            input.reprintReason ?? null,
            actor.id,
            actor.name,
            now,
          )
```


<a id="src-worker-receipts-service-ts-2602"></a>

### get · [worker/receipts/service.ts:83](../../src/worker/receipts/service.ts#L83)

```ts
this.db.prepare('SELECT * FROM sale_receipts WHERE id=?').get(id)
```


<a id="src-worker-receipts-service-ts-2909"></a>

### list · [worker/receipts/service.ts:89](../../src/worker/receipts/service.ts#L89)

```ts
this.db
      .prepare(
        `SELECT * FROM sale_receipts${input.status ? ' WHERE status=?' : ''} ORDER BY created_at_utc DESC,id DESC`,
      )
      .all(...(input.status ? [input.status] : []))
```


<a id="src-worker-receipts-service-ts-3457"></a>

### markPrinted · [worker/receipts/service.ts:102](../../src/worker/receipts/service.ts#L102)

```ts
this.db
          .prepare("UPDATE sale_receipts SET status='PRINTED',printed_at_utc=? WHERE id=?")
          .run(new Date().toISOString(), id)
```
