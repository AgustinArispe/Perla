# Consultas · auth

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-auth-audit-ts-346"></a>

### recordAudit · [worker/auth/audit.ts:11](../../src/worker/auth/audit.ts#L11)

```ts
db.prepare(
    'INSERT INTO audit_events(id,operation,entity_id,actor_user_id,actor_name,created_at_utc) VALUES (?,?,?,?,?,?)',
  ).run(randomUUID(), operation, entityId, actor.id, actor.name, new Date().toISOString())
```


<a id="src-worker-auth-service-ts-1612"></a>

### user · [worker/auth/service.ts:47](../../src/worker/auth/service.ts#L47)

```ts
this.db.prepare(`SELECT ${publicColumns} FROM users WHERE id=?`).get(id)
```


<a id="src-worker-auth-service-ts-1855"></a>

### user · [worker/auth/service.ts:50](../../src/worker/auth/service.ts#L50)

```ts
this.db.prepare("SELECT 1 FROM sqlite_master WHERE name='user_operating_locations'").get()
```


<a id="src-worker-auth-service-ts-1954"></a>

### user · [worker/auth/service.ts:51](../../src/worker/auth/service.ts#L51)

```ts
this.db.prepare('SELECT location_id AS id FROM user_operating_locations WHERE user_id=? ORDER BY location_id').all(id)
```


<a id="src-worker-auth-service-ts-2371"></a>

### isSystemAdmin · [worker/auth/service.ts:62](../../src/worker/auth/service.ts#L62)

```ts
this.db.prepare('SELECT system_admin FROM users WHERE id=?').get(id)
```


<a id="src-worker-auth-service-ts-2805"></a>

### status · [worker/auth/service.ts:74](../../src/worker/auth/service.ts#L74)

```ts
this.db.prepare('SELECT 1 FROM users LIMIT 1').get()
```


<a id="src-worker-auth-service-ts-3062"></a>

### requireUser · [worker/auth/service.ts:79](../../src/worker/auth/service.ts#L79)

```ts
this.db
      .prepare(
        'SELECT user_id,user_revision,expires_at_ms,last_seen_ms FROM auth_sessions WHERE token_hash=?',
      )
      .get(digest(token))
```


<a id="src-worker-auth-service-ts-3542"></a>

### requireUser · [worker/auth/service.ts:92](../../src/worker/auth/service.ts#L92)

```ts
this.db.prepare('DELETE FROM auth_sessions WHERE token_hash=?').run(digest(token))
```


<a id="src-worker-auth-service-ts-3829"></a>

### requireUser · [worker/auth/service.ts:97](../../src/worker/auth/service.ts#L97)

```ts
this.db.prepare('DELETE FROM auth_sessions WHERE token_hash=?').run(digest(token))
```


<a id="src-worker-auth-service-ts-4048"></a>

### requireUser · [worker/auth/service.ts:101](../../src/worker/auth/service.ts#L101)

```ts
this.db
        .prepare('UPDATE auth_sessions SET last_seen_ms=? WHERE token_hash=?')
        .run(now, digest(token))
```


<a id="src-worker-auth-service-ts-4539"></a>

### grant · [worker/auth/service.ts:114](../../src/worker/auth/service.ts#L114)

```ts
this.db.prepare('DELETE FROM auth_sessions WHERE user_id=?').run(user.id)
```


<a id="src-worker-auth-service-ts-4676"></a>

### grant · [worker/auth/service.ts:116](../../src/worker/auth/service.ts#L116)

```ts
this.db.prepare('DELETE FROM auth_sessions WHERE expires_at_ms<=?').run(Date.now())
```


<a id="src-worker-auth-service-ts-4765"></a>

### grant · [worker/auth/service.ts:117](../../src/worker/auth/service.ts#L117)

```ts
this.db
      .prepare(
        'INSERT INTO auth_sessions (token_hash,user_id,user_revision,expires_at_ms,last_seen_ms) VALUES (?,?,?,?,?)',
      )
      .run(
        digest(sessionToken),
        user.id,
        user.revision,
        Date.now() + (this.options.sessionMaxLifetimeMs ?? DEFAULT_SESSION_MAX_LIFETIME_MS),
        Date.now(),
      )
```


<a id="src-worker-auth-service-ts-5311"></a>

### bootstrap · [worker/auth/service.ts:134](../../src/worker/auth/service.ts#L134)

```ts
this.db.prepare('SELECT 1 FROM users LIMIT 1').get()
```


<a id="src-worker-auth-service-ts-5540"></a>

### bootstrap · [worker/auth/service.ts:138](../../src/worker/auth/service.ts#L138)

```ts
this.db
          .prepare(
            'INSERT INTO users (id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc,system_admin) VALUES (?,?,?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.username,
            input.name,
            'OWNER',
            1,
            hashPassword(input.password),
            1,
            now,
            now,
            0,
          )
```


<a id="src-worker-auth-service-ts-6022"></a>

### bootstrap · [worker/auth/service.ts:155](../../src/worker/auth/service.ts#L155)

```ts
this.db
          .prepare(
            "UPDATE drafts SET id=?,owner_user_id=? WHERE document_type='SALE' AND id='main'",
          )
          .run(id, id)
```


<a id="src-worker-auth-service-ts-6416"></a>

### login · [worker/auth/service.ts:168](../../src/worker/auth/service.ts#L168)

```ts
this.db
      .prepare('DELETE FROM auth_attempts WHERE updated_at_ms<?')
      .run(now - LOGIN_ATTEMPT_WINDOW_MS)
```


<a id="src-worker-auth-service-ts-6553"></a>

### login · [worker/auth/service.ts:171](../../src/worker/auth/service.ts#L171)

```ts
this.db
      .prepare('SELECT failures,blocked_until_ms,updated_at_ms FROM auth_attempts WHERE username=?')
      .get(input.username)
```


<a id="src-worker-auth-service-ts-7006"></a>

### login · [worker/auth/service.ts:181](../../src/worker/auth/service.ts#L181)

```ts
this.db.prepare('SELECT COUNT(*) AS n FROM auth_attempts').get()
```


<a id="src-worker-auth-service-ts-7310"></a>

### login · [worker/auth/service.ts:188](../../src/worker/auth/service.ts#L188)

```ts
this.db
      .prepare('SELECT id,password_hash,active FROM users WHERE username=?')
      .get(input.username)
```


<a id="src-worker-auth-service-ts-7751"></a>

### login · [worker/auth/service.ts:195](../../src/worker/auth/service.ts#L195)

```ts
this.db
        .prepare(
          'INSERT INTO auth_attempts VALUES (?,?,?,?) ON CONFLICT(username) DO UPDATE SET failures=excluded.failures,blocked_until_ms=excluded.blocked_until_ms,updated_at_ms=excluded.updated_at_ms',
        )
        .run(input.username, failures, now + loginBlockMs(failures), now)
```


<a id="src-worker-auth-service-ts-8206"></a>

### login · [worker/auth/service.ts:204](../../src/worker/auth/service.ts#L204)

```ts
this.db.prepare('DELETE FROM auth_attempts WHERE username=?').run(input.username)
```


<a id="src-worker-auth-service-ts-8508"></a>

### logout · [worker/auth/service.ts:212](../../src/worker/auth/service.ts#L212)

```ts
this.db.prepare('DELETE FROM auth_sessions WHERE token_hash=?').run(digest(token))
```


<a id="src-worker-auth-service-ts-8710"></a>

### listUsers · [worker/auth/service.ts:217](../../src/worker/auth/service.ts#L217)

```ts
this.db.prepare('SELECT id FROM users ORDER BY name,id').all()
```


<a id="src-worker-auth-service-ts-9087"></a>

### unlockUser · [worker/auth/service.ts:226](../../src/worker/auth/service.ts#L226)

```ts
this.db
          .prepare('SELECT id FROM users WHERE username=?')
          .get(input.username)
```


<a id="src-worker-auth-service-ts-9304"></a>

### unlockUser · [worker/auth/service.ts:230](../../src/worker/auth/service.ts#L230)

```ts
this.db.prepare('DELETE FROM auth_attempts WHERE username=?').run(input.username)
```


<a id="src-worker-auth-service-ts-9834"></a>

### saveUser · [worker/auth/service.ts:244](../../src/worker/auth/service.ts#L244)

```ts
this.db.prepare('SELECT 1 FROM business_units WHERE id=?').get(input.businessUnitId)
```


<a id="src-worker-auth-service-ts-10244"></a>

### saveUser · [worker/auth/service.ts:250](../../src/worker/auth/service.ts#L250)

```ts
this.db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'").get()
```


<a id="src-worker-auth-service-ts-11067"></a>

### saveUser · [worker/auth/service.ts:264](../../src/worker/auth/service.ts#L264)

```ts
this.db
              .prepare(
                "SELECT COUNT(*) AS n FROM users WHERE role='OWNER' AND system_admin=0 AND active=1",
              )
              .get()
```


<a id="src-worker-auth-service-ts-11577"></a>

### saveUser · [worker/auth/service.ts:279](../../src/worker/auth/service.ts#L279)

```ts
this.db
              .prepare('SELECT COUNT(*) AS n FROM users WHERE system_admin=1 AND active=1')
              .get()
```


<a id="src-worker-auth-service-ts-11887"></a>

### saveUser · [worker/auth/service.ts:287](../../src/worker/auth/service.ts#L287)

```ts
this.db
            .prepare('SELECT 1 FROM users WHERE username=? AND id!=?')
            .get(input.username, current?.id ?? '')
```


<a id="src-worker-auth-service-ts-12697"></a>

### saveUser · [worker/auth/service.ts:303](../../src/worker/auth/service.ts#L303)

```ts
this.db
            .prepare(
              'UPDATE users SET username=?,name=?,role=?,system_admin=?,active=?,password_hash=COALESCE(?,password_hash),revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(
              input.username,
              input.name,
              storedRole,
              systemAdmin,
              Number(input.active),
              input.password ? hashPassword(input.password) : null,
              now,
              id,
            )
```


<a id="src-worker-auth-service-ts-13205"></a>

### saveUser · [worker/auth/service.ts:317](../../src/worker/auth/service.ts#L317)

```ts
this.db.prepare('DELETE FROM auth_sessions WHERE user_id=?').run(id)
```


<a id="src-worker-auth-service-ts-13300"></a>

### saveUser · [worker/auth/service.ts:319](../../src/worker/auth/service.ts#L319)

```ts
this.db
            .prepare(
              'INSERT INTO users (id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc,system_admin) VALUES (?,?,?,?,?,?,?,?,?,?)',
            )
            .run(
              id,
              input.username,
              input.name,
              storedRole,
              Number(input.active),
              hashPassword(input.password!),
              1,
              now,
              now,
              systemAdmin,
            )
```


<a id="src-worker-auth-service-ts-13859"></a>

### saveUser · [worker/auth/service.ts:336](../../src/worker/auth/service.ts#L336)

```ts
this.db
            .prepare('UPDATE users SET business_unit_id=? WHERE id=?')
            .run(input.businessUnitId, id)
```


<a id="src-worker-auth-service-ts-14025"></a>

### saveUser · [worker/auth/service.ts:340](../../src/worker/auth/service.ts#L340)

```ts
this.db.prepare('DELETE FROM user_operating_locations WHERE user_id=?').run(id)
```


<a id="src-worker-auth-service-ts-14139"></a>

### saveUser · [worker/auth/service.ts:341](../../src/worker/auth/service.ts#L341)

```ts
this.db.prepare('INSERT INTO user_operating_locations VALUES (?,?)')
```


<a id="src-worker-auth-service-ts-14291"></a>

### saveUser · [worker/auth/service.ts:343](../../src/worker/auth/service.ts#L343)

```ts
this.db.prepare('SELECT 1 FROM locations WHERE id=? AND active=1').get(locationId)
```


<a id="src-worker-auth-service-ts-15006"></a>

### changePassword · [worker/auth/service.ts:359](../../src/worker/auth/service.ts#L359)

```ts
this.db.prepare('SELECT password_hash FROM users WHERE id=?').get(actor.id)
```


<a id="src-worker-auth-service-ts-15301"></a>

### changePassword · [worker/auth/service.ts:364](../../src/worker/auth/service.ts#L364)

```ts
this.db
          .prepare(
            'UPDATE users SET password_hash=?,revision=revision+1,updated_at_utc=? WHERE id=?',
          )
          .run(hashPassword(input.newPassword), new Date().toISOString(), actor.id)
```


<a id="src-worker-auth-service-ts-15530"></a>

### changePassword · [worker/auth/service.ts:369](../../src/worker/auth/service.ts#L369)

```ts
this.db.prepare('DELETE FROM auth_sessions WHERE user_id=?').run(actor.id)
```
