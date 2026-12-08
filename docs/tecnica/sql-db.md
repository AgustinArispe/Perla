# Consultas · db

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-db-connection-ts-970"></a>

### openDatabase · [worker/db/connection.ts:21](../../src/worker/db/connection.ts#L21)

```ts
database
        .prepare("SELECT name FROM sqlite_master WHERE name='schema_migrations'")
        .get()
```


<a id="src-worker-db-connection-ts-1097"></a>

### openDatabase · [worker/db/connection.ts:24](../../src/worker/db/connection.ts#L24)

```ts
database.prepare('SELECT name FROM sqlite_master LIMIT 1').get()
```


<a id="src-worker-db-connection-ts-1305"></a>

### openDatabase · [worker/db/connection.ts:27](../../src/worker/db/connection.ts#L27)

```ts
database.prepare('SELECT MAX(version) AS version FROM schema_migrations').get()
```


<a id="src-worker-db-connection-ts-1741"></a>

### openDatabase · [worker/db/connection.ts:35](../../src/worker/db/connection.ts#L35)

```ts
database.prepare('VACUUM INTO ?').run(backupPath)
```
