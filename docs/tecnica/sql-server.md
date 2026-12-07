# Consultas · server

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-server-backups-service-ts-8173"></a>

### validateSqliteFile · [server/backups/service.ts:227](../../src/server/backups/service.ts#L227)

```ts
database
          .prepare(
            "SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name",
          )
          .all()
```


<a id="src-server-backups-service-ts-8754"></a>

### validateSqliteFile · [server/backups/service.ts:241](../../src/server/backups/service.ts#L241)

```ts
db
        .prepare('SELECT version,checksum FROM schema_migrations ORDER BY version')
        .all()
```


<a id="src-server-backups-service-ts-11595"></a>

### create · [server/backups/service.ts:312](../../src/server/backups/service.ts#L312)

```ts
this.options
          .getDatabase()
          .prepare('SELECT MAX(version) AS version FROM schema_migrations')
          .get()
```


<a id="src-server-backups-service-ts-18267"></a>

### stateHash · [server/backups/service.ts:488](../../src/server/backups/service.ts#L488)

```ts
db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT IN ('auth_sessions','auth_attempts') ORDER BY name",
      )
      .all()
```


<a id="src-server-backups-service-ts-18854"></a>

### stateHash · [server/backups/service.ts:499](../../src/server/backups/service.ts#L499)

```ts
db
        .prepare('SELECT * FROM "' + name.replaceAll('"', '""') + '"' + filter)
        .all()
```


<a id="src-server-backups-service-ts-19343"></a>

### prepareRestoreCandidate · [server/backups/service.ts:515](../../src/server/backups/service.ts#L515)

```ts
db.exec('DELETE FROM auth_sessions; DELETE FROM auth_attempts')
```


<a id="src-server-backups-service-ts-20584"></a>

### restore · [server/backups/service.ts:550](../../src/server/backups/service.ts#L550)

```ts
this.options
      .getDatabase()
      .prepare('SELECT body_json FROM checkout_drafts')
      .all()
```


<a id="src-server-backups-service-ts-22173"></a>

### restore · [server/backups/service.ts:593](../../src/server/backups/service.ts#L593)

```ts
this.options.getDatabase().exec('DELETE FROM auth_sessions; DELETE FROM auth_attempts')
```


<a id="src-server-cli-ts-3027"></a>

### main · [server/cli.ts:69](../../src/server/cli.ts#L69)

```ts
runtime.database.prepare('SELECT 1 FROM users WHERE system_admin=1').get()
```


<a id="src-server-cli-ts-3544"></a>

### main · [server/cli.ts:83](../../src/server/cli.ts#L83)

```ts
runtime.database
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
              1,
            )
```


<a id="src-server-cli-ts-4536"></a>

### main · [server/cli.ts:111](../../src/server/cli.ts#L111)

```ts
runtime.database
        .prepare(
          "SELECT id FROM users WHERE username=? AND role='OWNER' AND system_admin=0 AND active=1",
        )
        .get(input.username)
```


<a id="src-server-cli-ts-4857"></a>

### main · [server/cli.ts:119](../../src/server/cli.ts#L119)

```ts
runtime.database
            .prepare(
              'UPDATE users SET password_hash=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(hashPassword(input.password), new Date().toISOString(), row.id)
```


<a id="src-server-cli-ts-5100"></a>

### main · [server/cli.ts:124](../../src/server/cli.ts#L124)

```ts
runtime.database.prepare('DELETE FROM auth_sessions').run()
```


<a id="src-server-cli-ts-5171"></a>

### main · [server/cli.ts:125](../../src/server/cli.ts#L125)

```ts
runtime.database
            .prepare('DELETE FROM auth_attempts WHERE username=?')
            .run(input.username)
```


<a id="src-server-cli-ts-5313"></a>

### main · [server/cli.ts:128](../../src/server/cli.ts#L128)

```ts
runtime.database
            .prepare(
              'SELECT id,username,name,role,active,revision,created_at_utc AS createdAt,updated_at_utc AS updatedAt FROM users WHERE id=?',
            )
            .get(row.id)
```


<a id="src-server-cli-ts-6206"></a>

### main · [server/cli.ts:151](../../src/server/cli.ts#L151)

```ts
runtime.database
        .prepare(
          'SELECT id,username,name,active,revision,created_at_utc AS createdAt,updated_at_utc AS updatedAt FROM users WHERE username=? AND system_admin=1 AND active=1',
        )
        .get(input.username)
```


<a id="src-server-cli-ts-6822"></a>

### main · [server/cli.ts:169](../../src/server/cli.ts#L169)

```ts
runtime.database
            .prepare(
              'UPDATE users SET password_hash=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(hashPassword(input.password), new Date().toISOString(), row.id)
```


<a id="src-server-cli-ts-7065"></a>

### main · [server/cli.ts:174](../../src/server/cli.ts#L174)

```ts
runtime.database.prepare('DELETE FROM auth_sessions').run()
```


<a id="src-server-excel-ts-2678"></a>

### accountAdvances · [server/excel.ts:101](../../src/server/excel.ts#L101)

```ts
db.prepare("SELECT 1 FROM pragma_table_info('account_payments') WHERE name='is_advance'").get()
```


<a id="src-server-excel-ts-2883"></a>

### accountAdvances · [server/excel.ts:105](../../src/server/excel.ts#L105)

```ts
db
    .prepare(
      'SELECT id FROM account_payments WHERE party_id=? AND direction=? AND is_advance=1 LIMIT 10001',
    )
    .all(partyId, direction)
```


<a id="src-server-excel-ts-3936"></a>

### accountAdvances · [server/excel.ts:131](../../src/server/excel.ts#L131)

```ts
db
    .prepare(
      `SELECT p.id advanceId,r.business_date businessDate,r.method,r.amount_cents amountCents,r.note reason,r.actor_name actorName
    FROM account_payments p JOIN account_payments r ON r.advance_parent_id=p.id
    WHERE p.party_id=? AND p.direction=? AND p.is_advance=1 ORDER BY r.created_at_utc DESC,r.id DESC LIMIT 10001`,
    )
    .all(partyId, direction)
```


<a id="src-server-excel-ts-8708"></a>

### collect · [server/excel.ts:290](../../src/server/excel.ts#L290)

```ts
db
      .prepare(
        `SELECT id FROM customers WHERE ${f.statuses?.length === 1 && f.statuses[0] === 'INACTIVE' ? 'active=0 AND ' : (f.activeOnly ?? true) ? 'active=1 AND ' : ''}(search_name LIKE ? OR phone LIKE ? OR email LIKE ?) ORDER BY name,id LIMIT ?`,
      )
      .all(pattern, pattern, pattern, MAX + 1)
```


<a id="src-server-excel-ts-11055"></a>

### collect · [server/excel.ts:366](../../src/server/excel.ts#L366)

```ts
db.prepare('SELECT name FROM terminals WHERE id=?').get(row.terminalId)
```


<a id="src-server-excel-ts-12638"></a>

### collect · [server/excel.ts:413](../../src/server/excel.ts#L413)

```ts
db
      .prepare(
        `SELECT id FROM stock_transfers ${states.length ? `WHERE status IN (${states.map(() => '?').join(',')})` : ''} ORDER BY number DESC LIMIT ?`,
      )
      .all(...states, MAX + 1)
```


<a id="src-server-excel-ts-14903"></a>

### collect · [server/excel.ts:478](../../src/server/excel.ts#L478)

```ts
db.prepare(`SELECT name FROM ${table} WHERE id=?`).get(id)
```


<a id="src-server-excel-ts-21048"></a>

### collect · [server/excel.ts:676](../../src/server/excel.ts#L676)

```ts
db
      .prepare(
        `
      SELECT r.id AS returnId, r.created_at_utc AS createdAt, r.reason AS reason,
             i.name AS productName, i.unit AS unit, l.quantity_base AS quantityBase,
             l.quantity_base - COALESCE(SUM(CASE WHEN s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')
               THEN s.quantity_base ELSE 0 END),0) AS pendingBase
      FROM supplier_returns r
      JOIN supplier_return_lines l ON l.return_id=r.id
      JOIN purchase_items i ON i.id=l.purchase_item_id
      LEFT JOIN supplier_return_settlements s ON s.return_line_id=l.id
      WHERE r.supplier_id=? AND r.status='SENT'
      GROUP BY l.id
      HAVING pendingBase>0
      ORDER BY r.created_at_utc DESC,r.id DESC,l.id
      LIMIT 10001
    `,
      )
      .all(f.supplierId)
```


<a id="src-server-excel-ts-29928"></a>

### collect · [server/excel.ts:952](../../src/server/excel.ts#L952)

```ts
db
      .prepare(
        `SELECT business_date businessDate,category,description,amount_cents amountCents,balance_cents balanceCents,reference,actor_name actorName FROM expenses WHERE status='POSTED' AND business_date BETWEEN ? AND ? ORDER BY business_date,id LIMIT 10001`,
      )
      .all(report.period.from, report.period.to)
```


<a id="src-server-excel-ts-33319"></a>

### matchesSelections · [server/excel.ts:1051](../../src/server/excel.ts#L1051)

```ts
db
            .prepare(
              'SELECT category_id AS categoryId,brand_id AS brandId FROM products WHERE id=?',
            )
            .get(row.productId ?? row.id)
```


<a id="src-server-excel-ts-36207"></a>

### collectSelections · [server/excel.ts:1130](../../src/server/excel.ts#L1130)

```ts
db.prepare('SELECT name FROM locations WHERE id=?').get(locationId)
```


<a id="src-server-excel-ts-43754"></a>

### exportExcel · [server/excel.ts:1334](../../src/server/excel.ts#L1334)

```ts
db.prepare(`SELECT name FROM ${table} WHERE id=?`).get(item)
```


<a id="src-server-excel-ts-44357"></a>

### exportExcel · [server/excel.ts:1354](../../src/server/excel.ts#L1354)

```ts
db.prepare(`SELECT name FROM ${table[key]} WHERE id=?`).get(value)
```


<a id="src-server-fiscal-service-ts-1754"></a>

### execute · [server/fiscal/service.ts:45](../../src/server/fiscal/service.ts#L45)

```ts
this.db.prepare('SELECT plan FROM commercial_plan WHERE id=1').pluck()
```


<a id="src-server-fiscal-service-ts-2043"></a>

### execute · [server/fiscal/service.ts:48](../../src/server/fiscal/service.ts#L48)

```ts
this.db
      .prepare('SELECT config FROM fiscal_profiles WHERE unit_id=?')
      .pluck()
```


<a id="src-server-fiscal-service-ts-2288"></a>

### execute · [server/fiscal/service.ts:54](../../src/server/fiscal/service.ts#L54)

```ts
this.db
        .prepare('SELECT * FROM fiscal_invoices WHERE id=? AND unit_id=?')
        .get(id, unit)
```


<a id="src-server-fiscal-service-ts-2966"></a>

### execute · [server/fiscal/service.ts:71](../../src/server/fiscal/service.ts#L71)

```ts
this.db
          .prepare(
            sourceColumns +
              ", (SELECT number FROM delivery_notes WHERE sale_id=sales.id AND status<>'CANCELLED' ORDER BY number DESC LIMIT 1) AS remNumber FROM sales" +
              ' WHERE ' +
              sourceValid +
              ' AND (CAST(number AS TEXT) LIKE ? OR customer_name LIKE ?) ORDER BY created_at_utc DESC,id DESC LIMIT 50 OFFSET ?',
          )
          .all(unit, like, like, q.page * 50)
```


<a id="src-server-fiscal-service-ts-3452"></a>

### execute · [server/fiscal/service.ts:81](../../src/server/fiscal/service.ts#L81)

```ts
this.db
            .prepare(
              "SELECT f.*, (SELECT id FROM delivery_notes WHERE sale_id=f.source_id AND status<>'CANCELLED' ORDER BY number DESC LIMIT 1) AS noteId FROM fiscal_invoices f WHERE unit_id=? AND (? IS NULL OR state=?) AND (?='ALL' OR (CASE WHEN type IN (3,8,13) THEN 'CREDIT' ELSE 'INVOICE' END)=?) AND (CAST(number AS TEXT) LIKE ? OR (number IS NOT NULL AND printf('%05d-%08d',point,number) LIKE ?) OR json_extract(payload,'$.source.number') LIKE ? OR json_extract(payload,'$.receiver.name') LIKE ?) ORDER BY json_extract(payload,'$.date') DESC,rowid DESC LIMIT 50 OFFSET ?",
            )
            .all(
              unit,
              q.state ?? null,q.state ?? null,
              q.documentKind,
              q.documentKind,
              like,
              like.replaceAll('–', '-'),
              like,
              like,
              q.page * 50,
            )
```


<a id="src-server-fiscal-service-ts-4502"></a>

### execute · [server/fiscal/service.ts:102](../../src/server/fiscal/service.ts#L102)

```ts
this.db
          .prepare("SELECT 1 FROM fiscal_invoices WHERE unit_id=? AND state='PENDIENTE'")
          .get(unit)
```


<a id="src-server-fiscal-service-ts-4720"></a>

### execute · [server/fiscal/service.ts:107](../../src/server/fiscal/service.ts#L107)

```ts
this.db
        .prepare(
          'INSERT INTO fiscal_profiles VALUES(?,?) ON CONFLICT(unit_id) DO UPDATE SET config=excluded.config',
        )
        .run(unit, JSON.stringify(cfg))
```


<a id="src-server-fiscal-service-ts-5343"></a>

### execute · [server/fiscal/service.ts:122](../../src/server/fiscal/service.ts#L122)

```ts
this.db
        .prepare(
          'SELECT id,vat_rate_id AS vatRateId,name,unit,quantity_base AS quantity,unit_price_cents AS price,discount_cents AS discount,net_cents AS total,original_sale_item_id AS originalLine FROM sale_items WHERE sale_id=? ORDER BY position',
        )
        .all(id)
```


<a id="src-server-fiscal-service-ts-5710"></a>

### execute · [server/fiscal/service.ts:128](../../src/server/fiscal/service.ts#L128)

```ts
this.db.prepare(sourceSql + ' WHERE ' + sourceValid + ' AND id=?').get(unit, id)
```


<a id="src-server-fiscal-service-ts-6319"></a>

### execute · [server/fiscal/service.ts:145](../../src/server/fiscal/service.ts#L145)

```ts
this.db
        .prepare('SELECT id,state FROM fiscal_invoices WHERE source_id=? AND environment=?')
        .get(s.id, profile.environment)
```


<a id="src-server-fiscal-service-ts-6875"></a>

### execute · [server/fiscal/service.ts:154](../../src/server/fiscal/service.ts#L154)

```ts
this.db
          .prepare(
            "SELECT * FROM fiscal_invoices WHERE source_id=? AND unit_id=? AND environment=? AND cuit=? AND state='AUTORIZADA'",
          )
          .get(s.original, unit, profile.environment, profile.cuit)
```


<a id="src-server-fiscal-service-ts-8222"></a>

### execute · [server/fiscal/service.ts:179](../../src/server/fiscal/service.ts#L179)

```ts
this.db.prepare(saleCommercialOrigins).all(sourceSaleId)
```


<a id="src-server-fiscal-service-ts-8348"></a>

### execute · [server/fiscal/service.ts:180](../../src/server/fiscal/service.ts#L180)

```ts
this.db.prepare("SELECT id,number FROM delivery_notes WHERE sale_id=? AND status<>'CANCELLED' ORDER BY number DESC LIMIT 1").get(sourceSaleId)
```


<a id="src-server-fiscal-service-ts-9088"></a>

### execute · [server/fiscal/service.ts:202](../../src/server/fiscal/service.ts#L202)

```ts
this.db
        .prepare(
          "INSERT INTO fiscal_invoices(id,unit_id,source_id,environment,cuit,point,type,payload,state,actor_id) VALUES(?,?,?,?,?,?,?,?,'BORRADOR',?) ON CONFLICT(id) DO UPDATE SET cuit=excluded.cuit,point=excluded.point,type=excluded.type,payload=excluded.payload,actor_id=excluded.actor_id,state='BORRADOR',number=NULL,message=NULL",
        )
        .run(
          id,
          unit,
          s.id,
          profile.environment,
          profile.cuit,
          profile.point,
          type,
          JSON.stringify(invoice),
          actor.id,
        )
```


<a id="src-server-fiscal-service-ts-10717"></a>

### execute · [server/fiscal/service.ts:242](../../src/server/fiscal/service.ts#L242)

```ts
this.db
          .prepare(
            "SELECT 1 FROM fiscal_invoices WHERE environment=? AND cuit=? AND point=? AND type=? AND state='PENDIENTE'",
          )
          .get(profile.environment, profile.cuit, profile.point, i.type)
```


<a id="src-server-fiscal-service-ts-11390"></a>

### execute · [server/fiscal/service.ts:253](../../src/server/fiscal/service.ts#L253)

```ts
this.db
          .prepare('SELECT config FROM fiscal_profiles WHERE unit_id=?')
          .pluck()
```


<a id="src-server-fiscal-service-ts-11637"></a>

### execute · [server/fiscal/service.ts:259](../../src/server/fiscal/service.ts#L259)

```ts
this.db
          .prepare("UPDATE fiscal_invoices SET state='PENDIENTE',number=? WHERE id=?")
          .run(n, row.id)
```


<a id="src-server-fiscal-service-ts-11966"></a>

### execute · [server/fiscal/service.ts:266](../../src/server/fiscal/service.ts#L266)

```ts
this.db
          .prepare("UPDATE fiscal_invoices SET state='RECHAZADA',number=NULL,message=? WHERE id=?")
          .run(result.rejection, row.id)
```


<a id="src-server-fiscal-service-ts-12135"></a>

### execute · [server/fiscal/service.ts:270](../../src/server/fiscal/service.ts#L270)

```ts
this.db
          .prepare(
            "UPDATE fiscal_invoices SET state='AUTORIZADA',cae=?,expires=?,message=NULL WHERE id=?",
          )
          .run(result.cae, result.expires, row.id)
```


<a id="src-server-lease-ts-476"></a>

### acquireDatabaseLease · [server/lease.ts:12](../../src/server/lease.ts#L12)

```ts
db.exec('BEGIN EXCLUSIVE')
```


<a id="src-server-product-export-snapshot-ts-772"></a>

### snapshotProducts · [server/product-export-snapshot.ts:26](../../src/server/product-export-snapshot.ts#L26)

```ts
db.prepare('SELECT business_name FROM business_settings WHERE id=1').get()
```


<a id="src-server-product-export-snapshot-ts-1213"></a>

### snapshotProducts · [server/product-export-snapshot.ts:36](../../src/server/product-export-snapshot.ts#L36)

```ts
db.prepare(
          `SELECT p.id,p.name,p.sku,p.barcode,p.internal_barcode,p.category,b.name AS brand,p.price_cents,p.sale_unit,p.active FROM products p LEFT JOIN product_brands b ON b.id=p.brand_id WHERE p.id IN (${page.map(() => '?').join(',')})`,
        )
```


<a id="src-server-product-export-worker-ts-4295"></a>

### run · [server/product-export-worker.ts:125](../../src/server/product-export-worker.ts#L125)

```ts
db.exec('ROLLBACK')
```


<a id="src-server-runtime-ts-3799"></a>

### recoverWeekly · [server/runtime.ts:155](../../src/server/runtime.ts#L155)

```ts
this.database
          .prepare("SELECT enabled FROM business_features WHERE feature_key='MONTHLY_DASHBOARD'")
          .get()
```


<a id="src-server-runtime-ts-4640"></a>

### terminal · [server/runtime.ts:191](../../src/server/runtime.ts#L191)

```ts
this.database

      .prepare('SELECT terminal_id FROM auth_sessions WHERE token_hash=?')

      .get(
        createHash('sha256')
          .update(token ?? '')

          .digest('hex'),
      )
```


<a id="src-server-runtime-ts-5534"></a>

### locationForTerminal · [server/runtime.ts:217](../../src/server/runtime.ts#L217)

```ts
this.database
        .prepare(
          `SELECT COALESCE(

      (SELECT location_id FROM terminal_locations WHERE terminal_id=?),

      (SELECT id FROM locations WHERE is_default=1)

    ) AS id`,
        )
        .get(terminalId)
```


<a id="src-server-runtime-ts-7206"></a>

### execute · [server/runtime.ts:272](../../src/server/runtime.ts#L272)

```ts
this.database

            .prepare('SELECT terminal_id AS terminalId FROM auth_sessions WHERE token_hash=?')

            .get(createHash('sha256').update(token!).digest('hex'))
```


<a id="src-server-runtime-ts-11780"></a>

### execute · [server/runtime.ts:412](../../src/server/runtime.ts#L412)

```ts
this.database
                .prepare('SELECT business_name AS businessName FROM business_settings WHERE id=1')
                .get()
```


<a id="src-server-runtime-ts-12328"></a>

### execute · [server/runtime.ts:429](../../src/server/runtime.ts#L429)

```ts
this.database.prepare('SELECT 1 FROM terminals WHERE id=? AND active=1').get(terminalId)
```


<a id="src-server-runtime-ts-12554"></a>

### execute · [server/runtime.ts:433](../../src/server/runtime.ts#L433)

```ts
this.database

        .prepare('UPDATE auth_sessions SET terminal_id=? WHERE token_hash=?')

        .run(terminalId, createHash('sha256').update(token!).digest('hex'))
```


<a id="src-server-runtime-ts-13806"></a>

### execute · [server/runtime.ts:476](../../src/server/runtime.ts#L476)

```ts
this.database

          .prepare('SELECT password_hash FROM users WHERE id=?')

          .get(actor.id)
```


<a id="src-server-runtime-ts-15256"></a>

### execute · [server/runtime.ts:523](../../src/server/runtime.ts#L523)

```ts
this.database

            .prepare('SELECT terminal_id FROM register_shifts WHERE id=?')

            .get(input.shiftId)
```


<a id="src-server-runtime-ts-16810"></a>

### execute · [server/runtime.ts:565](../../src/server/runtime.ts#L565)

```ts
this.database

            .prepare('SELECT location_id FROM sale_orders WHERE checkout_key=?')

            .get(input.checkoutKey)
```


<a id="src-server-runtime-ts-17876"></a>

### execute · [server/runtime.ts:594](../../src/server/runtime.ts#L594)

```ts
this.database

              .prepare('UPDATE sales SET terminal_id=?,register_shift_id=? WHERE id=?')

              .run(shift.terminalId, shift.id, sale.id)
```


<a id="src-server-runtime-ts-18572"></a>

### execute · [server/runtime.ts:623](../../src/server/runtime.ts#L623)

```ts
this.database

            .prepare('SELECT register_shift_id FROM sale_orders WHERE id=?')

            .get(before.id)
```


<a id="src-server-runtime-ts-19408"></a>

### execute · [server/runtime.ts:652](../../src/server/runtime.ts#L652)

```ts
this.database

            .prepare('SELECT id FROM sale_returns WHERE operation_key=?')

            .get(input.operationKey)
```


<a id="src-server-runtime-ts-20250"></a>

### saleContext · [server/runtime.ts:680](../../src/server/runtime.ts#L680)

```ts
this.database

      .prepare(
        'SELECT terminal_id AS terminalId,register_shift_id AS registerShiftId FROM sale_orders WHERE id=?',
      )

      .get(sale.id)
```


<a id="src-server-sales-export-snapshot-ts-799"></a>

### snapshotSales · [server/sales-export-snapshot.ts:30](../../src/server/sales-export-snapshot.ts#L30)

```ts
db.prepare('SELECT business_name FROM business_settings WHERE id=1').get()
```


<a id="src-server-sales-export-snapshot-ts-1587"></a>

### snapshotSales · [server/sales-export-snapshot.ts:55](../../src/server/sales-export-snapshot.ts#L55)

```ts
db
      .prepare(
        `SELECT id,number,business_unit_name AS businessUnitName,business_date AS businessDate,status,subtotal_cents AS subtotalCents,discount_cents AS discountCents,total_cents AS totalCents FROM sales WHERE ${where.join(' AND ')} ORDER BY number DESC LIMIT 50001`,
      )
      .all(...args)
```
