# Consultas · drafts

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-drafts-ts-382"></a>

### get · [worker/drafts.ts:9](../../src/worker/drafts.ts#L9)

```ts
this.db
      .prepare('SELECT * FROM checkout_drafts WHERE id=?')
      .get(userId ?? 'main')
```


<a id="src-worker-drafts-ts-1237"></a>

### save · [worker/drafts.ts:32](../../src/worker/drafts.ts#L32)

```ts
this.db
          .prepare(
            "INSERT INTO drafts (document_type,id,owner_user_id,revision,body_json,updated_at_utc) VALUES ('SALE',?,?,?,?,?) ON CONFLICT(document_type,id) DO UPDATE SET revision=excluded.revision, body_json=excluded.body_json, updated_at_utc=excluded.updated_at_utc",
          )
          .run(
            userId ?? 'main',
            userId ?? null,
            input.expectedRevision + 1,
            JSON.stringify(input.body),
            now,
          )
```


<a id="src-worker-drafts-ts-2150"></a>

### cancel · [worker/drafts.ts:56](../../src/worker/drafts.ts#L56)

```ts
this.db.prepare("DELETE FROM drafts WHERE document_type='SALE' AND id=?").run(userId)
```
