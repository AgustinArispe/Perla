# Consultas · index

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-index-ts-589"></a>

### index · [worker/index.ts:13](../../src/worker/index.ts#L13)

```ts
database
    .prepare('SELECT MAX(version) AS version FROM schema_migrations')
    .get()
```


<a id="src-worker-index-ts-720"></a>

### index · [worker/index.ts:16](../../src/worker/index.ts#L16)

```ts
database.prepare('SELECT sqlite_version() AS version').get()
```
