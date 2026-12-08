# Consultas · control

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-control-commercial-ts-2388"></a>

### recordStructuredAudit · [worker/control/commercial.ts:66](../../src/worker/control/commercial.ts#L66)

```ts
db.prepare(
    "INSERT INTO audit_events(event_type,id,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES ('DETAIL',?,?,?,?,?,?,?,?,?,?)",
  ).run(
    randomUUID(),
    entityType,
    entityId,
    operation,
    JSON.stringify(b),
    JSON.stringify(a),
    reason.slice(0, 500),
    actor.id,
    actor.name,
    new Date().toISOString(),
  )
```


<a id="src-worker-control-commercial-ts-3929"></a>

### mutationState · [worker/control/commercial.ts:113](../../src/worker/control/commercial.ts#L113)
[Expresión inicial](../../src/worker/control/commercial.ts#L104)
```ts
type === 'product'
      ? 'SELECT name,sku,price_cents AS priceCents,active,revision FROM products WHERE id=?'
      : type === 'stock'
        ? 'SELECT quantity_base AS quantityBase,revision FROM inventory_balances WHERE product_id=?'
        : type === 'sale'
          ? 'SELECT number,status,total_cents AS totalCents FROM sale_orders WHERE id=?'
          : type === 'shift'
            ? 'SELECT status,counted_cash_cents AS countedCents,expected_cash_cents AS expectedCents,revision FROM register_shifts WHERE id=?'
            : null
```


```ts
db.prepare(sql).get(id)
```


<a id="src-worker-control-commercial-ts-5845"></a>

### gate · [worker/control/commercial.ts:173](../../src/worker/control/commercial.ts#L173)

```ts
this.db
            .prepare('SELECT enabled FROM business_features WHERE feature_key=?')
            .get(feature)
```


<a id="src-worker-control-commercial-ts-6619"></a>

### execute · [worker/control/commercial.ts:195](../../src/worker/control/commercial.ts#L195)

```ts
this.db.prepare('SELECT feature_key,enabled FROM business_features').all()
```


<a id="src-worker-control-commercial-ts-6882"></a>

### execute · [worker/control/commercial.ts:203](../../src/worker/control/commercial.ts#L203)

```ts
this.db.prepare('SELECT id,name FROM users ORDER BY name').all()
```


<a id="src-worker-control-commercial-ts-6968"></a>

### execute · [worker/control/commercial.ts:204](../../src/worker/control/commercial.ts#L204)

```ts
this.db
          .prepare(
            'SELECT DISTINCT operation FROM audit_actions UNION SELECT DISTINCT operation FROM control_audit_details ORDER BY operation',
          )
          .all()
```


<a id="src-worker-control-commercial-ts-7221"></a>

### execute · [worker/control/commercial.ts:210](../../src/worker/control/commercial.ts#L210)

```ts
this.db.prepare('SELECT id,name FROM locations WHERE active=1 ORDER BY name').all()
```


<a id="src-worker-control-commercial-ts-8246"></a>

### execute · [worker/control/commercial.ts:234](../../src/worker/control/commercial.ts#L234)

```ts
this.db
        .prepare(
          'SELECT week_start AS weekStart,version,generated_at_utc AS generatedAt FROM weekly_snapshots WHERE (? IS NULL OR week_start=?) ORDER BY week_start DESC,version DESC LIMIT 500',
        )
        .all(v.weekStart ?? null, v.weekStart ?? null)
```


<a id="src-worker-control-commercial-ts-13195"></a>

### settings · [worker/control/commercial.ts:381](../../src/worker/control/commercial.ts#L381)

```ts
this.db
      .prepare(
        'SELECT margin_basis_points AS marginBasisPoints,stale_days AS staleDays,revision FROM commercial_settings WHERE id=?',
      )
      .get('main')
```


<a id="src-worker-control-commercial-ts-14096"></a>

### list · [worker/control/commercial.ts:406](../../src/worker/control/commercial.ts#L406)

```ts
this.db
          .prepare("SELECT enabled FROM business_features WHERE feature_key='LOCATIONS_TRANSFERS'")
          .get()
```


<a id="src-worker-control-commercial-ts-14977"></a>

### list · [worker/control/commercial.ts:428](../../src/worker/control/commercial.ts#L428)

```ts
this.db
      .prepare(
        `SELECT p.id,p.name,p.sale_unit,p.price_cents,p.created_at_utc,p.cost_rate_micros_per_base AS rate_micros_per_base,p.cost_revision,p.cost_method AS method,p.cost_effective_at_utc AS effective_at_utc,
   CASE WHEN ? IS NULL THEN COALESCE((SELECT SUM(b.quantity_base) FROM location_inventory_balances b WHERE b.product_id=p.id),0) ELSE COALESCE((SELECT b.quantity_base FROM location_inventory_balances b WHERE b.product_id=p.id AND b.location_id=?),0) END quantity,
   ${includeMovementHistory && !deferPriceHistory ? "(SELECT MAX(s.business_date) FROM sale_order_items i JOIN sale_orders s ON s.id=i.sale_id WHERE i.product_id=p.id AND s.status='COMPLETED' AND (? IS NULL OR s.location_id=?) AND i.quantity_base>COALESCE((SELECT SUM(ri.quantity_base) FROM sale_return_items ri JOIN sale_returns sr ON sr.id=ri.return_id WHERE ri.sale_item_id=i.id AND sr.status='CONFIRMED'),0))" : 'NULL'} last_sale,
   (SELECT COALESCE(MAX(id),0) FROM commercial_price_events e WHERE e.product_id=p.id) price_version,
   (SELECT MAX(created_at_utc) FROM commercial_price_events e WHERE e.product_id=p.id) last_price,
   (SELECT created_at_utc FROM commercial_price_reviews r WHERE r.product_id=p.id AND r.price_cents=p.price_cents AND r.price_version=COALESCE((SELECT MAX(e.id) FROM commercial_price_events e WHERE e.product_id=p.id),0) AND r.cost_revision IS p.cost_revision ORDER BY created_at_utc DESC,id DESC LIMIT 1) reviewed
   FROM products p WHERE ${wh.join(' AND ')}`,
      )
      .all(
        location,
        location,
        ...(includeMovementHistory && !deferPriceHistory ? [location, location] : []),
        ...args,
      )
```


<a id="src-worker-control-commercial-ts-17243"></a>

### list · [worker/control/commercial.ts:463](../../src/worker/control/commercial.ts#L463)

```ts
this.db
        .prepare("SELECT enabled FROM business_features WHERE feature_key='COSTS_MARGIN'")
        .get()
```


<a id="src-worker-control-commercial-ts-20252"></a>

### list · [worker/control/commercial.ts:541](../../src/worker/control/commercial.ts#L541)

```ts
this.db.prepare(`SELECT i.product_id AS id, MAX(s.business_date) AS last_sale
        FROM sale_order_items i JOIN sale_orders s ON s.id=i.sale_id
        WHERE i.product_id IN (${pageItems.map(() => '?').join(',')})
          AND s.status='COMPLETED' AND (? IS NULL OR s.location_id=?)
          AND i.quantity_base>COALESCE((SELECT SUM(ri.quantity_base) FROM sale_return_items ri
            JOIN sale_returns sr ON sr.id=ri.return_id
            WHERE ri.sale_item_id=i.id AND sr.status='CONFIRMED'),0)
        GROUP BY i.product_id`).all(...pageItems.map((item) => item.productId), location, location)
```


<a id="src-worker-control-commercial-ts-21542"></a>

### review · [worker/control/commercial.ts:570](../../src/worker/control/commercial.ts#L570)

```ts
this.db
          .prepare(
            'SELECT product_id,price_cents,price_version,cost_revision FROM commercial_price_reviews WHERE operation_key=? ORDER BY product_id',
          )
          .all(v.operationKey)
```


<a id="src-worker-control-commercial-ts-22558"></a>

### review · [worker/control/commercial.ts:594](../../src/worker/control/commercial.ts#L594)

```ts
this.db
            .prepare(
              'SELECT p.price_cents,p.cost_revision AS revision,COALESCE((SELECT MAX(e.id) FROM commercial_price_events e WHERE e.product_id=p.id),0) price_version FROM products p WHERE p.id=?',
            )
            .get(i.productId)
```


<a id="src-worker-control-commercial-ts-23292"></a>

### review · [worker/control/commercial.ts:610](../../src/worker/control/commercial.ts#L610)

```ts
this.db
            .prepare('INSERT INTO commercial_price_reviews VALUES (?,?,?,?,?,?,?,?,?)')
            .run(
              randomUUID(),
              v.operationKey,
              i.productId,
              i.priceCents,
              i.priceVersion,
              i.costRevision,
              actor.id,
              actor.name,
              new Date().toISOString(),
            )
```


<a id="src-worker-control-commercial-ts-23984"></a>

### saveSettings · [worker/control/commercial.ts:633](../../src/worker/control/commercial.ts#L633)

```ts
this.db
          .prepare(
            'UPDATE business_settings SET margin_basis_points=?,stale_days=?,commercial_revision=commercial_revision+1 WHERE id=1 AND commercial_revision=?',
          )
          .run(v.marginBasisPoints, v.staleDays, v.expectedRevision)
```


<a id="src-worker-control-commercial-ts-25185"></a>

### week · [worker/control/commercial.ts:663](../../src/worker/control/commercial.ts#L663)

```ts
this.db
      .prepare(
        'SELECT p.id productId,p.name,p.sale_unit unit,b.quantity_base quantityBase FROM products p JOIN inventory_balances b ON b.product_id=p.id WHERE p.active=1 AND p.track_stock=1 AND p.stock_initialized=1 AND b.quantity_base<=p.min_stock_base ORDER BY b.quantity_base,p.name LIMIT 5',
      )
      .all()
```


<a id="src-worker-control-commercial-ts-26138"></a>

### snapshot · [worker/control/commercial.ts:689](../../src/worker/control/commercial.ts#L689)

```ts
this.db
      .prepare(
        'SELECT body_json FROM weekly_snapshots WHERE week_start=? AND (? IS NULL OR version=?) ORDER BY version DESC LIMIT 1',
      )
      .get(start, version ?? null, version ?? null)
```


<a id="src-worker-control-commercial-ts-26986"></a>

### ensureWeekly · [worker/control/commercial.ts:711](../../src/worker/control/commercial.ts#L711)

```ts
this.db
            .prepare('SELECT week_start,body_json FROM weekly_snapshots WHERE operation_key=?')
            .get(operationKey)
```


<a id="src-worker-control-commercial-ts-27445"></a>

### ensureWeekly · [worker/control/commercial.ts:720](../../src/worker/control/commercial.ts#L720)

```ts
this.db
          .prepare(
            'SELECT body_json,version FROM weekly_snapshots WHERE week_start=? ORDER BY version DESC LIMIT 1',
          )
          .get(start)
```


<a id="src-worker-control-commercial-ts-27858"></a>

### ensureWeekly · [worker/control/commercial.ts:728](../../src/worker/control/commercial.ts#L728)

```ts
this.db
          .prepare('INSERT INTO weekly_snapshots VALUES (?,?,?,?,?,?)')
          .run(
            summary.id,
            start,
            summary.version,
            operationKey ?? null,
            summary.generatedAt,
            JSON.stringify(summary),
          )
```


<a id="src-worker-control-commercial-ts-28259"></a>

### recoverWeekly · [worker/control/commercial.ts:743](../../src/worker/control/commercial.ts#L743)

```ts
this.db.prepare('SELECT MIN(business_date) date FROM sale_orders').get()
```


<a id="src-worker-control-commercial-ts-28617"></a>

### recoverWeekly · [worker/control/commercial.ts:751](../../src/worker/control/commercial.ts#L751)

```ts
this.db.prepare('SELECT id FROM weekly_snapshots WHERE week_start=? LIMIT 1').get(start)
```


<a id="src-worker-control-commercial-ts-31041"></a>

### activity · [worker/control/commercial.ts:803](../../src/worker/control/commercial.ts#L803)

```ts
this.db
        .prepare(`SELECT COUNT(*) n FROM ${source} WHERE ${wh.join(' AND ')}`)
        .get(...args)
```


<a id="src-worker-control-commercial-ts-31323"></a>

### activity · [worker/control/commercial.ts:809](../../src/worker/control/commercial.ts#L809)

```ts
this.db
      .prepare(
        `SELECT id,entity_type entityType,entity_id entityId,operation,before_json beforeJson,after_json afterJson,reason,actor_name actorName,created_at_utc createdAt FROM ${source} WHERE ${wh.join(' AND ')} ORDER BY created_at_utc DESC,id DESC LIMIT ? OFFSET ?`,
      )
      .all(...args, all ? 50000 : v.limit, all ? 0 : (v.page - 1) * v.limit)
```


<a id="src-worker-control-operations-ts-2608"></a>

### execute · [worker/control/operations.ts:67](../../src/worker/control/operations.ts#L67)

```ts
this.db
            .prepare(
              "SELECT id,name FROM locations WHERE active=1 AND (is_default=1 OR EXISTS(SELECT 1 FROM business_features WHERE feature_key='LOCATIONS_TRANSFERS' AND enabled=1)) ORDER BY is_default DESC,name",
            )
            .all()
```


<a id="src-worker-control-operations-ts-2902"></a>

### execute · [worker/control/operations.ts:72](../../src/worker/control/operations.ts#L72)

```ts
this.db
            .prepare('SELECT id,name FROM product_categories WHERE active=1 ORDER BY name')
            .all()
```


<a id="src-worker-control-operations-ts-3916"></a>

### execute · [worker/control/operations.ts:98](../../src/worker/control/operations.ts#L98)

```ts
this.db
            .prepare("SELECT 1 FROM business_features WHERE feature_key='LOTS' AND enabled=1")
            .get()
```


<a id="src-worker-control-operations-ts-5397"></a>

### execute · [worker/control/operations.ts:137](../../src/worker/control/operations.ts#L137)

```ts
this.db
            .prepare(
              `SELECT json_extract(before_json,'$.dueOn') previousDueOn,json_extract(after_json,'$.dueOn') dueOn,revision,reason,actor_name actorName,created_at_utc createdAt FROM audit_events WHERE event_type='DETAIL' AND operation='opening.agendaDate' AND entity_type='OPENING' AND entity_id=? ORDER BY revision`,
            )
            .all(p.obligationId)
```


<a id="src-worker-control-operations-ts-5842"></a>

### execute · [worker/control/operations.ts:143](../../src/worker/control/operations.ts#L143)

```ts
this.db
            .prepare(
              "SELECT json_extract(before_json,'$.dueOn') previousDueOn,json_extract(after_json,'$.dueOn') dueOn,revision,reason,actor_name actorName,created_at_utc createdAt FROM audit_events WHERE event_type='DETAIL' AND operation='control.agendaDate' AND entity_type='EXPENSE' AND entity_id=? ORDER BY revision",
            )
            .all(p.obligationId)
```


<a id="src-worker-control-operations-ts-6251"></a>

### execute · [worker/control/operations.ts:148](../../src/worker/control/operations.ts#L148)

```ts
this.db
          .prepare(
            'SELECT previous_due_on previousDueOn,due_on dueOn,revision,reason,actor_name actorName,created_at_utc createdAt FROM control_due_history WHERE kind=? AND obligation_id=? ORDER BY revision',
          )
          .all(p.kind, p.obligationId)
```


<a id="src-worker-control-operations-ts-6844"></a>

### page · [worker/control/operations.ts:162](../../src/worker/control/operations.ts#L162)

```ts
this.db.prepare(`SELECT COUNT(*) n FROM (${sql})`).get(...params)
```


<a id="src-worker-control-operations-ts-6962"></a>

### page · [worker/control/operations.ts:165](../../src/worker/control/operations.ts#L165)

```ts
this.db
        .prepare(`${sql} LIMIT ? OFFSET ?`)
        .all(...params, p.limit, (p.page - 1) * p.limit)
```


<a id="src-worker-control-operations-ts-7406"></a>

### assertLocation · [worker/control/operations.ts:175](../../src/worker/control/operations.ts#L175)

```ts
this.db
      .prepare('SELECT active,is_default FROM locations WHERE id=?')
      .get(locationId)
```


<a id="src-worker-control-operations-ts-7766"></a>

### assertLocation · [worker/control/operations.ts:182](../../src/worker/control/operations.ts#L182)

```ts
this.db
          .prepare(
            "SELECT 1 FROM business_features WHERE feature_key='LOCATIONS_TRANSFERS' AND enabled=1",
          )
          .get()
```


<a id="src-worker-control-operations-ts-8227"></a>

### start · [worker/control/operations.ts:195](../../src/worker/control/operations.ts#L195)

```ts
this.db.prepare('SELECT 1 FROM product_categories WHERE id=? AND active=1').get(p.categoryId)
```


<a id="src-worker-control-operations-ts-8542"></a>

### start · [worker/control/operations.ts:202](../../src/worker/control/operations.ts#L202)

```ts
this.db
          .prepare("INSERT INTO control_count_sessions VALUES (?,?,?,1,'DRAFT',?,?,?,?)")
          .run(sessionId, p.locationId, p.categoryId ?? null, actor.id, actor.name, now, now)
```


<a id="src-worker-control-operations-ts-8743"></a>

### start · [worker/control/operations.ts:205](../../src/worker/control/operations.ts#L205)

```ts
this.db
          .prepare(
            `INSERT INTO control_count_lines(session_id,product_id) SELECT ?,id FROM products WHERE active=1 AND track_stock=1 AND stock_initialized=1${p.categoryId ? ' AND category_id=?' : ''}`,
          )
          .run(sessionId, ...(p.categoryId ? [p.categoryId] : []))
```


<a id="src-worker-control-operations-ts-9185"></a>

### get · [worker/control/operations.ts:215](../../src/worker/control/operations.ts#L215)

```ts
this.db
      .prepare(
        'SELECT s.*,l.name location_name FROM control_count_sessions s JOIN locations l ON l.id=s.location_id WHERE s.id=?',
      )
      .get(sessionId)
```


<a id="src-worker-control-operations-ts-9503"></a>

### get · [worker/control/operations.ts:221](../../src/worker/control/operations.ts#L221)

```ts
this.db
      .prepare(
        `SELECT c.*,p.name,p.sku,p.barcode,p.sale_unit,p.active,p.track_stock,p.revision current_product_revision,COALESCE(b.revision,0) current_stock_revision FROM control_count_lines c JOIN products p ON p.id=c.product_id LEFT JOIN location_inventory_balances b ON b.product_id=p.id AND b.location_id=? WHERE c.session_id=? ORDER BY p.search_name,p.id`,
      )
      .all(session.location_id, sessionId)
```


<a id="src-worker-control-operations-ts-10974"></a>

### get · [worker/control/operations.ts:259](../../src/worker/control/operations.ts#L259)

```ts
this.db
            .prepare(
              'SELECT l.id lotId,l.code,b.quantity_base quantityBase,b.revision FROM inventory_lots l JOIN location_lot_balances b ON b.lot_id=l.id WHERE l.product_id=? AND b.location_id=? ORDER BY l.code',
            )
            .all(r.product_id, session.location_id)
```


<a id="src-worker-control-operations-ts-13867"></a>

### line · [worker/control/operations.ts:337](../../src/worker/control/operations.ts#L337)

```ts
this.db
          .prepare(
            'UPDATE control_count_lines SET counted_base=?,observed_base=?,stock_revision=?,product_revision=?,counted_at_utc=?,lot_counts_json=? WHERE session_id=? AND product_id=?',
          )
          .run(
            p.countedBase,
            balance?.quantity_base ?? 0,
            balance?.revision ?? 0,
            product.revision,
            new Date().toISOString(),
            p.lots ? JSON.stringify(p.lots) : null,
            p.sessionId,
            p.productId,
          )
```


<a id="src-worker-control-operations-ts-14589"></a>

### touch · [worker/control/operations.ts:358](../../src/worker/control/operations.ts#L358)

```ts
this.db
      .prepare('UPDATE control_count_sessions SET revision=revision+1,updated_at_utc=? WHERE id=?')
      .run(new Date().toISOString(), sessionId)
```


<a id="src-worker-control-operations-ts-15162"></a>

### apply · [worker/control/operations.ts:375](../../src/worker/control/operations.ts#L375)

```ts
this.db
          .prepare(
            'SELECT payload_hash,result_json FROM control_operation_results WHERE operation_key=?',
          )
          .get(p.operationKey)
```


<a id="src-worker-control-operations-ts-17880"></a>

### apply · [worker/control/operations.ts:440](../../src/worker/control/operations.ts#L440)

```ts
this.db
            .prepare(
              'UPDATE control_count_lines SET applied_at_utc=? WHERE session_id=? AND product_id=?',
            )
            .run(now, s.id, productId)
```


<a id="src-worker-control-operations-ts-18125"></a>

### apply · [worker/control/operations.ts:448](../../src/worker/control/operations.ts#L448)

```ts
this.db
            .prepare(
              'SELECT 1 FROM control_count_lines WHERE session_id=? AND applied_at_utc IS NULL LIMIT 1',
            )
            .get(s.id)
```


<a id="src-worker-control-operations-ts-18317"></a>

### apply · [worker/control/operations.ts:454](../../src/worker/control/operations.ts#L454)

```ts
this.db
            .prepare("UPDATE control_count_sessions SET status='APPLIED' WHERE id=?")
            .run(s.id)
```


<a id="src-worker-control-operations-ts-18482"></a>

### apply · [worker/control/operations.ts:458](../../src/worker/control/operations.ts#L458)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(p.operationKey, payloadHash, JSON.stringify(result), now)
```


<a id="src-worker-control-operations-ts-19061"></a>

### reconcileLots · [worker/control/operations.ts:478](../../src/worker/control/operations.ts#L478)

```ts
this.db
      .prepare('SELECT enabled,reconciled FROM lot_product_settings WHERE product_id=?')
      .get(productId)
```


<a id="src-worker-control-operations-ts-19316"></a>

### reconcileLots · [worker/control/operations.ts:484](../../src/worker/control/operations.ts#L484)

```ts
this.db
        .prepare("SELECT 1 FROM business_features WHERE feature_key='LOTS' AND enabled=1")
        .get()
```


<a id="src-worker-control-operations-ts-19586"></a>

### reconcileLots · [worker/control/operations.ts:492](../../src/worker/control/operations.ts#L492)

```ts
this.db
      .prepare(
        'SELECT lot_counts_json FROM control_count_lines WHERE session_id=? AND product_id=?',
      )
      .get(sessionId, productId)
```


<a id="src-worker-control-operations-ts-20009"></a>

### reconcileLots · [worker/control/operations.ts:504](../../src/worker/control/operations.ts#L504)

```ts
this.db
      .prepare(
        'SELECT l.id,l.quantity_base total,b.quantity_base local,b.revision FROM inventory_lots l JOIN location_lot_balances b ON b.lot_id=l.id WHERE l.product_id=? AND b.location_id=?',
      )
      .all(productId, locationId)
```


<a id="src-worker-control-operations-ts-20746"></a>

### reconcileLots · [worker/control/operations.ts:524](../../src/worker/control/operations.ts#L524)

```ts
this.db
      .prepare(
        "INSERT INTO operation_results(scope,operation_key,payload_hash,kind,result_json,created_at_utc) VALUES ('LOTS',?,?,'RECONCILIATION',?,?)",
      )
      .run(operationKey, hash(lots), JSON.stringify(lots), now)
```


<a id="src-worker-control-operations-ts-21319"></a>

### reconcileLots · [worker/control/operations.ts:535](../../src/worker/control/operations.ts#L535)

```ts
this.db
        .prepare(
          'UPDATE location_lot_balances SET quantity_base=?,revision=revision+1 WHERE location_id=? AND lot_id=?',
        )
        .run(lot.countedBase, locationId, lot.lotId)
```


<a id="src-worker-control-operations-ts-21530"></a>

### reconcileLots · [worker/control/operations.ts:540](../../src/worker/control/operations.ts#L540)

```ts
this.db
        .prepare(
          'UPDATE inventory_lots SET quantity_base=quantity_base+?,revision=revision+1,updated_at_utc=? WHERE id=?',
        )
        .run(delta, now, lot.lotId)
```


<a id="src-worker-control-operations-ts-21726"></a>

### reconcileLots · [worker/control/operations.ts:545](../../src/worker/control/operations.ts#L545)

```ts
this.db
        .prepare(
          "INSERT INTO lot_movements(id,lot_id,delta_base,balance_after_base,kind,reason,operation_key,actor_user_id,actor_name,created_at_utc) VALUES (?,?,?,?,'ADJUSTMENT',?,?,?,?,?)",
        )
        .run(
          randomUUID(),
          lot.lotId,
          delta,
          before.total + delta,
          note,
          operationKey,
          actor.id,
          actor.name,
          now,
        )
```


<a id="src-worker-control-operations-ts-23884"></a>

### expiries · [worker/control/operations.ts:597](../../src/worker/control/operations.ts#L597)

```ts
this.db.prepare(`
      SELECT COALESCE(SUM(quantity),0) net,COUNT(DISTINCT business_date) historyDays
      FROM (
        SELECT i.quantity_base AS quantity,s.business_date
        FROM sale_order_items i JOIN sale_orders s ON s.id=i.sale_id
        WHERE i.product_id=@productId AND s.location_id=@locationId AND s.status='COMPLETED'
          AND s.business_date>=date(@today,'-28 days') AND s.business_date<@today
        UNION ALL
        SELECT -ri.quantity_base,r.business_date FROM sale_return_items ri
        JOIN sale_returns r ON r.id=ri.return_id JOIN sale_orders s ON s.id=r.sale_id
        JOIN sale_order_items i ON i.id=ri.sale_item_id
        WHERE i.product_id=@productId AND s.location_id=@locationId AND r.status='CONFIRMED'
          AND r.business_date>=date(@today,'-28 days') AND r.business_date<@today
      )`)
```


<a id="src-worker-control-operations-ts-24742"></a>

### expiries · [worker/control/operations.ts:611](../../src/worker/control/operations.ts#L611)

```ts
this.db.prepare(`
      SELECT COALESCE(SUM(b.quantity_base),0) base FROM inventory_lots l
      JOIN location_lot_balances b ON b.lot_id=l.id
      WHERE l.product_id=@productId AND b.location_id=@locationId AND l.status='ACTIVE'
        AND l.expires_on>=@today
        AND (l.expires_on,l.created_at_utc,l.id)<(@expiresOn,
          (SELECT created_at_utc FROM inventory_lots WHERE id=@lotId),@lotId)`)
```


<a id="src-worker-control-operations-ts-27666"></a>

### cash · [worker/control/operations.ts:673](../../src/worker/control/operations.ts#L673)

```ts
this.db
              .prepare(
                `SELECT COALESCE(SUM(CASE WHEN s.difference_cents<0 THEN -s.difference_cents ELSE 0 END),0) shortagesCents,COALESCE(SUM(CASE WHEN s.difference_cents>0 THEN s.difference_cents ELSE 0 END),0) surplusesCents ${base}`,
              )
              .get(...params)
```


<a id="src-worker-control-operations-ts-28253"></a>

### review · [worker/control/operations.ts:689](../../src/worker/control/operations.ts#L689)

```ts
this.db
            .prepare(
              "SELECT 1 FROM register_shifts WHERE id=? AND status='CLOSED' AND difference_cents<>0",
            )
            .get(p.shiftId)
```


<a id="src-worker-control-operations-ts-28543"></a>

### review · [worker/control/operations.ts:696](../../src/worker/control/operations.ts#L696)

```ts
this.db
          .prepare('SELECT revision FROM control_cash_reviews WHERE shift_id=?')
          .get(p.shiftId)
```


<a id="src-worker-control-operations-ts-28902"></a>

### review · [worker/control/operations.ts:702](../../src/worker/control/operations.ts#L702)

```ts
this.db
          .prepare(
            'UPDATE register_shifts SET review_revision=?,review_note=?,review_actor_user_id=?,review_actor_name=?,reviewed_at_utc=? WHERE id=?',
          )
          .run(p.expectedRevision + 1, p.note, actor.id, actor.name, now, p.shiftId)
```


<a id="src-worker-control-operations-ts-29182"></a>

### review · [worker/control/operations.ts:707](../../src/worker/control/operations.ts#L707)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(event_type,operation,id,shift_id,revision,note,actor_user_id,actor_name,created_at_utc) VALUES ('CASH_REVIEW','control.cashReview',?,?,?,?,?,?,?)",
          )
          .run(randomUUID(), p.shiftId, p.expectedRevision + 1, p.note, actor.id, actor.name, now)
```


<a id="src-worker-control-operations-ts-29966"></a>

### obligation · [worker/control/operations.ts:725](../../src/worker/control/operations.ts#L725)

```ts
this.db
        .prepare(
          'SELECT balance_cents,due_on,due_revision FROM opening_balances WHERE id=? AND direction=?',
        )
        .get(obligationId, kind === 'CUSTOMER' ? 'RECEIVABLE' : 'PAYABLE')
```


<a id="src-worker-control-operations-ts-30436"></a>

### obligation · [worker/control/operations.ts:735](../../src/worker/control/operations.ts#L735)

```ts
this.db
        .prepare(
          "SELECT balance_cents,due_on,due_revision FROM expenses WHERE id=? AND status='POSTED'",
        )
        .get(obligationId)
```


<a id="src-worker-control-operations-ts-30864"></a>

### obligation · [worker/control/operations.ts:745](../../src/worker/control/operations.ts#L745)

```ts
this.db
        .prepare(
          `SELECT balance_cents,due_on,due_revision FROM ${customer ? 'customer_receivables' : 'supplier_payables'} WHERE ${customer ? 'sale_id' : 'purchase_id'}=?`,
        )
        .get(obligationId)
```


<a id="src-worker-control-operations-ts-33466"></a>

### agenda · [worker/control/operations.ts:790](../../src/worker/control/operations.ts#L790)

```ts
this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='obligation_installments'")
      .get()
```


<a id="src-worker-control-operations-ts-34312"></a>

### agenda · [worker/control/operations.ts:797](../../src/worker/control/operations.ts#L797)

```ts
this.db
      .prepare(
        `SELECT COUNT(*) total,COALESCE(SUM(CASE WHEN kind='CUSTOMER' THEN balanceCents ELSE 0 END),0) receivableCents,COALESCE(SUM(CASE WHEN kind IN ('SUPPLIER','EXPENSE') THEN balanceCents ELSE 0 END),0) payableCents ${base}`,
      )
      .get(...params)
```


<a id="src-worker-control-operations-ts-34690"></a>

### agenda · [worker/control/operations.ts:803](../../src/worker/control/operations.ts#L803)

```ts
this.db
        .prepare(
          `SELECT * ${base} ORDER BY dueOn IS NULL,dueOn,kind,obligationId,installmentPosition LIMIT ? OFFSET ?`,
        )
        .all(...params, p.limit, (p.page - 1) * p.limit)
```


<a id="src-worker-control-operations-ts-36856"></a>

### due · [worker/control/operations.ts:860](../../src/worker/control/operations.ts#L860)

```ts
this.db
            .prepare('UPDATE expenses SET due_on=?,due_revision=due_revision+1 WHERE id=?')
            .run(p.dueOn, p.obligationId)
```


<a id="src-worker-control-operations-ts-37009"></a>

### due · [worker/control/operations.ts:863](../../src/worker/control/operations.ts#L863)

```ts
this.db
            .prepare(
              "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','control.agendaDate','EXPENSE',?,?,?,?,?,?,?,?)",
            )
            .run(
              randomUUID(),
              p.obligationId,
              JSON.stringify({ dueOn: row.due_on }),
              JSON.stringify({ dueOn: p.dueOn }),
              p.reason,
              row.due_revision + 1,
              actor.id,
              actor.name,
              new Date().toISOString(),
            )
```


<a id="src-worker-control-operations-ts-37767"></a>

### due · [worker/control/operations.ts:881](../../src/worker/control/operations.ts#L881)

```ts
this.db
          .prepare(
            `UPDATE ${customer ? 'sales' : 'purchases'} SET due_on=?,due_revision=due_revision+1 WHERE id=? AND debt_status IS NOT NULL`,
          )
          .run(p.dueOn, p.obligationId)
```


<a id="src-worker-control-operations-ts-37994"></a>

### due · [worker/control/operations.ts:886](../../src/worker/control/operations.ts#L886)

```ts
this.db
          .prepare(
            `WITH input(id,kind,obligation_id,previous_due_on,due_on,revision,reason,actor_user_id,actor_name,created_at_utc) AS (VALUES (?,?,?,?,?,?,?,?,?,?))
            INSERT INTO audit_events(event_type,operation,id,obligation_kind,entity_id,sale_id,purchase_id,previous_due_on,due_on,revision,reason,actor_user_id,actor_name,created_at_utc)
            SELECT 'DUE_DATE','control.agendaDate',id,kind,obligation_id,CASE WHEN kind='CUSTOMER' THEN obligation_id END,CASE WHEN kind='SUPPLIER' THEN obligation_id END,previous_due_on,due_on,revision,reason,actor_user_id,actor_name,created_at_utc FROM input`,
          )
          .run(
            randomUUID(),
            p.kind,
            p.obligationId,
            row.due_on,
            p.dueOn,
            row.due_revision + 1,
            p.reason,
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-control-replenishment-ts-5803"></a>

### execute · [worker/control/replenishment.ts:152](../../src/worker/control/replenishment.ts#L152)

```ts
this.db.prepare(
          `SELECT o.id,o.number,l.name AS locationName,COUNT(*) AS observations
          FROM replenishment_receipt_observations obs JOIN replenishment_order_lines line ON line.id=obs.line_id
          JOIN replenishment_orders o ON o.id=line.order_id JOIN locations l ON l.id=o.location_id
          WHERE obs.state='HELD' AND (json_array_length(@locations)=0 OR o.location_id IN (SELECT value FROM json_each(@locations)))
          GROUP BY o.id ORDER BY MIN(obs.created_at_utc),o.id LIMIT 10`,
        ).all({ locations: JSON.stringify(locations) })
```


<a id="src-worker-control-replenishment-ts-6480"></a>

### execute · [worker/control/replenishment.ts:163](../../src/worker/control/replenishment.ts#L163)

```ts
this.db
          .prepare('SELECT id,name,active FROM locations ORDER BY is_default DESC,name')
          .all()
```


<a id="src-worker-control-replenishment-ts-6692"></a>

### execute · [worker/control/replenishment.ts:169](../../src/worker/control/replenishment.ts#L169)

```ts
this.db
          .prepare('SELECT id,name FROM suppliers WHERE active=1 ORDER BY name')
          .all()
```


<a id="src-worker-control-replenishment-ts-7284"></a>

### execute · [worker/control/replenishment.ts:184](../../src/worker/control/replenishment.ts#L184)

```ts
this.db
              .prepare('SELECT revision FROM replenishment_product_rules WHERE product_id=?')
              .get(v.productId)
```


<a id="src-worker-control-replenishment-ts-7621"></a>

### execute · [worker/control/replenishment.ts:189](../../src/worker/control/replenishment.ts#L189)

```ts
this.db
              .prepare(
                'UPDATE products SET replenishment_revision=?,purchase_multiple_base=? WHERE id=?',
              )
              .run(v.expectedRevision + 1, v.purchaseMultipleBase, v.productId)
```


<a id="src-worker-control-replenishment-ts-8855"></a>

### execute · [worker/control/replenishment.ts:217](../../src/worker/control/replenishment.ts#L217)

```ts
this.db
              .prepare('SELECT stock_revision FROM replenishment_order_lines WHERE id=?')
              .get(line.id)
```


<a id="src-worker-control-replenishment-ts-9490"></a>

### execute · [worker/control/replenishment.ts:229](../../src/worker/control/replenishment.ts#L229)

```ts
this.db
              .prepare('SELECT id FROM suppliers WHERE id=? AND active=1')
              .get(order.supplierId)
```


<a id="src-worker-control-replenishment-ts-9931"></a>

### execute · [worker/control/replenishment.ts:238](../../src/worker/control/replenishment.ts#L238)

```ts
this.db
            .prepare(
              "UPDATE replenishment_orders SET status='ORDERED',revision=revision+1,expected_date=? WHERE id=?",
            )
            .run(v.expectedDate === undefined ? order.expectedDate : v.expectedDate, order.id)
```


<a id="src-worker-control-replenishment-ts-10848"></a>

### execute · [worker/control/replenishment.ts:255](../../src/worker/control/replenishment.ts#L255)

```ts
this.db
            .prepare(
              'UPDATE replenishment_order_lines SET cancelled_base=ordered_base-received_base WHERE order_id=?',
            )
            .run(order.id)
```


<a id="src-worker-control-replenishment-ts-11043"></a>

### execute · [worker/control/replenishment.ts:260](../../src/worker/control/replenishment.ts#L260)

```ts
this.db
            .prepare(
              "UPDATE replenishment_orders SET status='CANCELLED',revision=revision+1 WHERE id=?",
            )
            .run(order.id)
```


<a id="src-worker-control-replenishment-ts-12034"></a>

### execute · [worker/control/replenishment.ts:285](../../src/worker/control/replenishment.ts#L285)

```ts
this.db
            .prepare(
              'UPDATE replenishment_orders SET expected_date=?,revision=revision+1 WHERE id=?',
            )
            .run(v.expectedDate, order.id)
```


<a id="src-worker-control-replenishment-ts-14159"></a>

### calendar · [worker/control/replenishment.ts:346](../../src/worker/control/replenishment.ts#L346)

```ts
this.db.prepare('SELECT id FROM locations WHERE id=?').get(locationId)
```


<a id="src-worker-control-replenishment-ts-14316"></a>

### calendar · [worker/control/replenishment.ts:348](../../src/worker/control/replenishment.ts#L348)

```ts
this.db
      .prepare('SELECT * FROM replenishment_calendars WHERE location_id=?')
      .get(locationId)
```


<a id="src-worker-control-replenishment-ts-14987"></a>

### saveCalendar · [worker/control/replenishment.ts:364](../../src/worker/control/replenishment.ts#L364)

```ts
this.db
          .prepare(
            'UPDATE locations SET calendar_revision=?,weekdays_json=?,closed_dates_json=? WHERE id=?',
          )
          .run(
            v.expectedRevision + 1,
            JSON.stringify(v.openWeekdays),
            JSON.stringify(v.closedDates),
            v.locationId,
          )
```


<a id="src-worker-control-replenishment-ts-15638"></a>

### mutate · [worker/control/replenishment.ts:387](../../src/worker/control/replenishment.ts#L387)

```ts
this.db
          .prepare(
            'SELECT payload_hash,result_json FROM replenishment_events WHERE operation_key=?',
          )
          .get(v.operationKey)
```


<a id="src-worker-control-replenishment-ts-16205"></a>

### mutate · [worker/control/replenishment.ts:401](../../src/worker/control/replenishment.ts#L401)

```ts
this.db
          .prepare('INSERT INTO replenishment_events VALUES(?,?,?,?,?,?,?)')
          .run(
            v.operationKey,
            result.id,
            action,
            hash,
            JSON.stringify(result),
            actor.id,
            new Date().toISOString(),
          )
```


<a id="src-worker-control-replenishment-ts-16899"></a>

### create · [worker/control/replenishment.ts:426](../../src/worker/control/replenishment.ts#L426)

```ts
this.db.prepare('SELECT id FROM suppliers WHERE id=? AND active=1').get(v.supplierId)
```


<a id="src-worker-control-replenishment-ts-17068"></a>

### create · [worker/control/replenishment.ts:428](../../src/worker/control/replenishment.ts#L428)

```ts
this.db.prepare('SELECT id FROM locations WHERE id=? AND active=1').get(v.locationId)
```


<a id="src-worker-control-replenishment-ts-17285"></a>

### create · [worker/control/replenishment.ts:432](../../src/worker/control/replenishment.ts#L432)

```ts
this.db.prepare('SELECT COALESCE(MAX(number),0)+1 AS n FROM replenishment_orders').get()
```


<a id="src-worker-control-replenishment-ts-17419"></a>

### create · [worker/control/replenishment.ts:436](../../src/worker/control/replenishment.ts#L436)

```ts
this.db
      .prepare("INSERT INTO replenishment_orders VALUES(?,?,?,?,'DRAFT',?,1,?,?)")
      .run(
        id,
        number,
        v.supplierId,
        v.locationId,
        v.expectedDate ?? null,
        actor.id,
        new Date().toISOString(),
      )
```


<a id="src-worker-control-replenishment-ts-17878"></a>

### create · [worker/control/replenishment.ts:450](../../src/worker/control/replenishment.ts#L450)

```ts
this.db.prepare('SELECT 1 FROM supplier_quotations WHERE supplier_id=? AND reference=?').get(v.supplierId, v.quoteReference)
```


<a id="src-worker-control-replenishment-ts-18113"></a>

### create · [worker/control/replenishment.ts:452](../../src/worker/control/replenishment.ts#L452)

```ts
this.db.prepare('INSERT INTO supplier_quotations(order_id,supplier_id,reference) VALUES(?,?,?)')
        .run(id, v.supplierId, v.quoteReference)
```


<a id="src-worker-control-replenishment-ts-18668"></a>

### create · [worker/control/replenishment.ts:461](../../src/worker/control/replenishment.ts#L461)

```ts
this.db
        .prepare(
          'INSERT INTO replenishment_order_lines(id,order_id,product_id,name,unit,product_revision,stock_revision,ordered_base,estimated_cost_cents) VALUES(?,?,?,?,?,?,?,?,?)',
        )
        .run(
          randomUUID(),
          id,
          product.id,
          product.name,
          product.saleUnit,
          product.revision,
          stockRevision,
          line.quantityBase,
          line.estimatedCostCents ?? null,
        )
```


<a id="src-worker-control-replenishment-ts-19965"></a>

### receive · [worker/control/replenishment.ts:494](../../src/worker/control/replenishment.ts#L494)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoices'")
        .get()
```


<a id="src-worker-control-replenishment-ts-20853"></a>

### receive · [worker/control/replenishment.ts:509](../../src/worker/control/replenishment.ts#L509)

```ts
this.db.prepare(
          `INSERT INTO replenishment_receipt_observations
           (id,line_id,quantity_base,unit_cost_cents,lot_code,expires_on,reason,business_date,created_by,created_at_utc)
           VALUES (?,?,?,?,?,?,?,?,?,?)`,
        ).run(randomUUID(), original.id, line.observed.quantityBase, line.unitCostCents, line.observed.lotCode,
          line.observed.expiresOn ?? null, line.observed.reason, v.businessDate, actor.id, new Date().toISOString())
```


<a id="src-worker-control-replenishment-ts-21563"></a>

### receive · [worker/control/replenishment.ts:522](../../src/worker/control/replenishment.ts#L522)

```ts
this.db
          .prepare(
            'UPDATE replenishment_order_lines SET ordered_base=received_base+cancelled_base+? WHERE id=?',
          )
          .run(incoming + (original.observedBase ?? 0), original.id)
```


<a id="src-worker-control-replenishment-ts-22495"></a>

### receive · [worker/control/replenishment.ts:548](../../src/worker/control/replenishment.ts#L548)

```ts
this.db
        .prepare('UPDATE replenishment_order_lines SET received_base=received_base+? WHERE id=?')
        .run(item.quantityBase, item.lineId)
```


<a id="src-worker-control-replenishment-ts-22653"></a>

### receive · [worker/control/replenishment.ts:551](../../src/worker/control/replenishment.ts#L551)

```ts
this.db
        .prepare(
          'UPDATE purchase_items SET replenishment_order_line_id=?,replenishment_received_base=? WHERE id=?',
        )
        .run(item.lineId, item.quantityBase, item.id)
```


<a id="src-worker-control-replenishment-ts-22888"></a>

### receive · [worker/control/replenishment.ts:558](../../src/worker/control/replenishment.ts#L558)

```ts
this.db
        .prepare(
          'SELECT SUM(ordered_base-received_base-cancelled_base) AS n FROM replenishment_order_lines WHERE order_id=?',
        )
        .get(order.id)
```


<a id="src-worker-control-replenishment-ts-23097"></a>

### receive · [worker/control/replenishment.ts:564](../../src/worker/control/replenishment.ts#L564)

```ts
this.db
      .prepare('UPDATE replenishment_orders SET status=?,revision=revision+1 WHERE id=?')
      .run(pending ? 'PARTIAL' : 'RECEIVED', order.id)
```


<a id="src-worker-control-replenishment-ts-23678"></a>

### resolveObservation · [worker/control/replenishment.ts:574](../../src/worker/control/replenishment.ts#L574)

```ts
this.db.prepare(
      `SELECT o.*,l.product_id FROM replenishment_receipt_observations o
        JOIN replenishment_order_lines l ON l.id=o.line_id WHERE o.id=? AND l.order_id=? AND o.state='HELD'`,
    ).get(v.observationId, order.id)
```


<a id="src-worker-control-replenishment-ts-24204"></a>

### resolveObservation · [worker/control/replenishment.ts:582](../../src/worker/control/replenishment.ts#L582)

```ts
this.db.prepare(
      'UPDATE replenishment_receipt_observations SET state=?,resolution=?,resolved_by=?,resolved_at_utc=? WHERE id=?',
    ).run(v.disposition, v.reason, actor.id, new Date().toISOString(), v.observationId)
```


<a id="src-worker-control-replenishment-ts-25066"></a>

### resolveObservation · [worker/control/replenishment.ts:600](../../src/worker/control/replenishment.ts#L600)

```ts
this.db.prepare(
        'UPDATE replenishment_receipt_observations SET purchase_id=(SELECT id FROM purchases WHERE receipt_key=?) WHERE id=?',
      ).run(v.operationKey, v.observationId)
```


<a id="src-worker-control-replenishment-ts-25275"></a>

### resolveObservation · [worker/control/replenishment.ts:604](../../src/worker/control/replenishment.ts#L604)

```ts
this.db.prepare('UPDATE replenishment_orders SET revision=revision+1 WHERE id=?').run(order.id)
```


<a id="src-worker-control-replenishment-ts-25484"></a>

### detail · [worker/control/replenishment.ts:610](../../src/worker/control/replenishment.ts#L610)

```ts
this.db
      .prepare(
        'SELECT o.id,o.number,o.supplier_id AS supplierId,s.name AS supplierName,o.location_id AS locationId,l.name AS locationName,o.status,(SELECT reference FROM supplier_quotations WHERE order_id=o.id) AS quoteReference,o.expected_date AS expectedDate,o.revision,o.created_at_utc AS createdAt FROM replenishment_orders o JOIN suppliers s ON s.id=o.supplier_id JOIN locations l ON l.id=o.location_id WHERE o.id=?',
      )
      .get(id)
```


<a id="src-worker-control-replenishment-ts-26090"></a>

### detail · [worker/control/replenishment.ts:616](../../src/worker/control/replenishment.ts#L616)

```ts
this.db
      .prepare(
        'SELECT l.id,l.product_id AS productId,p.sku,l.name,l.unit,l.product_revision AS productRevision,p.revision AS currentProductRevision,l.ordered_base AS orderedBase,l.received_base AS receivedBase,l.cancelled_base AS cancelledBase,l.ordered_base-l.received_base-l.cancelled_base AS pendingBase,l.estimated_cost_cents AS estimatedCostCents FROM replenishment_order_lines l JOIN products p ON p.id=l.product_id WHERE l.order_id=? ORDER BY l.rowid',
      )
      .all(id)
```


<a id="src-worker-control-replenishment-ts-26648"></a>

### detail · [worker/control/replenishment.ts:621](../../src/worker/control/replenishment.ts#L621)

```ts
this.db.prepare(
      `SELECT o.id,o.line_id AS lineId,o.quantity_base AS quantityBase,o.lot_code AS lotCode,o.expires_on AS expiresOn,
        o.reason,o.state,o.resolution,o.purchase_id AS purchaseId
        FROM replenishment_receipt_observations o JOIN replenishment_order_lines l ON l.id=o.line_id
        WHERE l.order_id=? ORDER BY o.created_at_utc,o.id`,
    ).all(id)
```


<a id="src-worker-control-replenishment-ts-27422"></a>

### detail · [worker/control/replenishment.ts:635](../../src/worker/control/replenishment.ts#L635)

```ts
this.db.prepare(
      `SELECT DISTINCT p.id,p.number,p.business_date AS date FROM purchases p JOIN purchase_items i ON i.purchase_id=p.id
        JOIN replenishment_order_lines l ON l.id=i.replenishment_order_line_id WHERE l.order_id=? ORDER BY p.number`,
    ).all(id)
```


<a id="src-worker-control-replenishment-ts-28336"></a>

### list · [worker/control/replenishment.ts:654](../../src/worker/control/replenishment.ts#L654)

```ts
this.db
        .prepare(`SELECT COUNT(*) AS n FROM replenishment_orders WHERE ${where}`)
        .get(...params)
```


<a id="src-worker-control-replenishment-ts-28493"></a>

### list · [worker/control/replenishment.ts:658](../../src/worker/control/replenishment.ts#L658)

```ts
this.db
      .prepare(
        `
      WITH selected AS (
        SELECT id FROM replenishment_orders WHERE ${where}
        ORDER BY number DESC LIMIT ? OFFSET ?
      )
      SELECT o.id,o.number,o.supplier_id AS supplierId,s.name AS supplierName,
        o.location_id AS locationId,loc.name AS locationName,o.status,
        (SELECT reference FROM supplier_quotations WHERE order_id=o.id) AS quoteReference,
        o.expected_date AS expectedDate,o.revision,o.created_at_utc AS createdAt,
        l.id AS lineId,l.product_id AS productId,l.name AS lineName,p.sku,l.unit,
        l.product_revision AS productRevision,p.revision AS currentProductRevision,
        l.ordered_base AS orderedBase,l.received_base AS receivedBase,
        l.cancelled_base AS cancelledBase,
        l.ordered_base-l.received_base-l.cancelled_base AS pendingBase,
        COALESCE((SELECT SUM(obs.quantity_base) FROM replenishment_receipt_observations obs
          WHERE obs.line_id=l.id AND obs.state='HELD'),0) AS observedBase,
        l.estimated_cost_cents AS estimatedCostCents
      FROM selected x JOIN replenishment_orders o ON o.id=x.id
      JOIN suppliers s ON s.id=o.supplier_id JOIN locations loc ON loc.id=o.location_id
      LEFT JOIN replenishment_order_lines l ON l.order_id=o.id
      LEFT JOIN products p ON p.id=l.product_id
      ORDER BY o.number DESC,l.rowid
    `,
      )
      .all(...params, all ? 50000 : v.limit, all ? 0 : v.offset)
```


<a id="src-worker-control-replenishment-ts-32444"></a>

### suggest · [worker/control/replenishment.ts:757](../../src/worker/control/replenishment.ts#L757)

```ts
this.db
        .prepare(
          "SELECT MIN(business_date) AS date FROM sale_orders WHERE location_id=? AND status='COMPLETED'",
        )
        .get(v.locationId)
```


<a id="src-worker-control-replenishment-ts-32991"></a>

### suggest · [worker/control/replenishment.ts:772](../../src/worker/control/replenishment.ts#L772)

```ts
this.db
          .prepare(
            `SELECT id,SUM(qty) AS qty FROM (
              SELECT i.product_id AS id,i.quantity_base AS qty FROM sale_order_items i JOIN sale_orders s ON s.id=i.sale_id WHERE s.location_id=? AND s.status='COMPLETED' AND s.business_date BETWEEN ? AND ?
              UNION ALL
              SELECT i.product_id AS id,-i.quantity_base AS qty FROM sale_return_items i JOIN sale_returns r ON r.id=i.return_id JOIN sale_orders s ON s.id=r.sale_id WHERE s.location_id=? AND s.status='COMPLETED' AND r.business_date BETWEEN ? AND ?
            ) GROUP BY id`,
          )
          .all(v.locationId, start, asOf, v.locationId, start, asOf)
```


<a id="src-worker-control-replenishment-ts-33804"></a>

### suggest · [worker/control/replenishment.ts:788](../../src/worker/control/replenishment.ts#L788)

```ts
this.db
          .prepare(
            `SELECT l.product_id AS id,SUM(CASE WHEN o.expected_date BETWEEN ? AND ? THEN l.ordered_base-l.received_base-l.cancelled_base ELSE 0 END) AS incoming,SUM(CASE WHEN o.expected_date IS NULL THEN l.ordered_base-l.received_base-l.cancelled_base ELSE 0 END) AS undated,SUM(CASE WHEN o.expected_date<? THEN l.ordered_base-l.received_base-l.cancelled_base ELSE 0 END) AS overdue FROM replenishment_order_lines l JOIN replenishment_orders o ON o.id=l.order_id WHERE o.location_id=? AND o.status IN ('ORDERED','PARTIAL') GROUP BY l.product_id`,
          )
          .all(asOf, horizon, asOf, v.locationId)
```


<a id="src-worker-control-replenishment-ts-34646"></a>

### suggest · [worker/control/replenishment.ts:802](../../src/worker/control/replenishment.ts#L802)

```ts
this.db
          .prepare(
            "SELECT i.product_id AS id,SUM(i.dispatched_base) AS qty FROM stock_transfer_items i JOIN stock_transfers t ON t.id=i.transfer_id WHERE t.to_location_id=? AND t.status='IN_TRANSIT' GROUP BY i.product_id",
          )
          .all(v.locationId)
```


<a id="src-worker-control-replenishment-ts-35050"></a>

### suggest · [worker/control/replenishment.ts:811](../../src/worker/control/replenishment.ts#L811)

```ts
this.db
          .prepare(
            'SELECT product_id AS id,SUM(MAX(quantity_base,0)) AS qty FROM location_inventory_balances WHERE location_id<>? GROUP BY product_id',
          )
          .all(v.locationId)
```


<a id="src-worker-control-replenishment-ts-35385"></a>

### suggest · [worker/control/replenishment.ts:820](../../src/worker/control/replenishment.ts#L820)

```ts
this.db
          .prepare(
            "SELECT l.product_id AS id,SUM(b.quantity_base) AS qty FROM inventory_lots l JOIN location_lot_balances b ON b.lot_id=l.id WHERE b.location_id=? AND (l.status='BLOCKED' OR l.expires_on<?) GROUP BY l.product_id",
          )
          .all(v.locationId, asOf)
```


<a id="src-worker-control-replenishment-ts-37064"></a>

### suggest · [worker/control/replenishment.ts:847](../../src/worker/control/replenishment.ts#L847)
[Expresión inicial](../../src/worker/control/replenishment.ts#L830)
```ts
narrowedProducts
      ? `WITH selected AS MATERIALIZED (
          SELECT id FROM products WHERE active=1 AND track_stock=1
            AND (name LIKE ? OR sku LIKE ?)
            ${v.productIds.length ? `AND id IN (${v.productIds.map(() => '?').join(',')})` : ''}
        )
        SELECT i.product_id AS id,p.supplier_id AS supplierId,i.unit_cost_cents AS cost
        FROM selected CROSS JOIN purchase_items i ON i.product_id=selected.id
        CROSS JOIN purchases p ON p.id=i.purchase_id
        CROSS JOIN suppliers s ON s.id=p.supplier_id
        WHERE p.status='RECEIVED' AND s.active=1 ORDER BY p.number`
      : "SELECT i.product_id AS id,p.supplier_id AS supplierId,i.unit_cost_cents AS cost FROM purchase_items i JOIN purchases p ON p.id=i.purchase_id JOIN suppliers s ON s.id=p.supplier_id WHERE p.status='RECEIVED' AND s.active=1 ORDER BY p.number"
```


```ts
this.db
          .prepare(purchaseHistorySql)
          .all(...purchaseHistoryParams)
```


<a id="src-worker-control-replenishment-ts-37287"></a>

### suggest · [worker/control/replenishment.ts:854](../../src/worker/control/replenishment.ts#L854)

```ts
this.db
          .prepare(
            'SELECT product_id AS id,revision,purchase_multiple_base AS multiple FROM replenishment_product_rules',
          )
          .all()
```


<a id="src-worker-control-replenishment-ts-37575"></a>

### suggest · [worker/control/replenishment.ts:861](../../src/worker/control/replenishment.ts#L861)

```ts
this.db
      .prepare(
        `SELECT p.id,p.name,p.sale_unit AS unit,p.revision,p.min_stock_base AS minimum,p.stock_initialized AS initialized,b.quantity_base AS quantity,b.revision AS stockRevision FROM products p LEFT JOIN location_inventory_balances b ON b.product_id=p.id AND b.location_id=? WHERE p.active=1 AND p.track_stock=1 AND (p.name LIKE ? OR p.sku LIKE ?) ${v.productIds.length ? `AND p.id IN (${v.productIds.map(() => '?').join(',')})` : ''} ORDER BY p.name,p.id`,
      )
      .all(v.locationId, `%${v.query}%`, `%${v.query}%`, ...v.productIds)
```


<a id="src-worker-control-service-ts-1475"></a>

### previewPreparedOpenings · [worker/control/service.ts:28](../../src/worker/control/service.ts#L28)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get()
```


<a id="src-worker-control-service-ts-1603"></a>

### previewPreparedOpenings · [worker/control/service.ts:31](../../src/worker/control/service.ts#L31)

```ts
this.db
        .prepare(
          "SELECT 1 FROM business_features WHERE feature_key='OPENING_IMPORTS' AND enabled=1",
        )
        .get()
```


<a id="src-worker-control-service-ts-2459"></a>

### previewPreparedXlsx · [worker/control/service.ts:55](../../src/worker/control/service.ts#L55)

```ts
this.db
      .prepare("SELECT 1 FROM business_features WHERE feature_key='OPENING_IMPORTS' AND enabled=1")
      .get()
```


<a id="src-worker-control-service-ts-3177"></a>

### previewPreparedXlsx · [worker/control/service.ts:75](../../src/worker/control/service.ts#L75)

```ts
this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get()
```


<a id="src-worker-control-service-ts-4329"></a>

### execute · [worker/control/service.ts:106](../../src/worker/control/service.ts#L106)

```ts
this.db
          .prepare(
            "SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_credit_allocations'",
          )
          .get()
```


<a id="src-worker-control-service-ts-4978"></a>

### execute · [worker/control/service.ts:122](../../src/worker/control/service.ts#L122)

```ts
this.db
          .prepare(
            `SELECT id,amount_cents amountCents,target_id targetId,invoice_id invoiceId,sale_id saleId,created_at_utc createdAt,reversed_at_utc reversedAt,reversal_reason reversalReason FROM opening_credit_allocations WHERE credit_id=? AND (? IS NULL OR (created_at_utc,id)<(?,?)) ORDER BY created_at_utc DESC,id DESC LIMIT ?`,
          )
          .all(
            input.creditId,
            input.cursor?.createdAt ?? null,
            input.cursor?.createdAt ?? null,
            input.cursor?.id ?? null,
            input.limit + 1,
          )
```


<a id="src-worker-control-service-ts-6863"></a>

### execute · [worker/control/service.ts:168](../../src/worker/control/service.ts#L168)

```ts
this.db
        .prepare(
          "SELECT 1 FROM business_features WHERE feature_key='OPENING_IMPORTS' AND enabled=1",
        )
        .get()
```


<a id="src-worker-control-service-ts-8631"></a>

### execute · [worker/control/service.ts:215](../../src/worker/control/service.ts#L215)

```ts
this.db
            .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
            .get()
```


<a id="src-worker-control-service-ts-8798"></a>

### execute · [worker/control/service.ts:220](../../src/worker/control/service.ts#L220)

```ts
this.db
            .prepare(
              "SELECT 1 FROM business_features WHERE feature_key='OPENING_IMPORTS' AND enabled=1",
            )
            .get()
```


<a id="src-worker-control-service-ts-10883"></a>

### execute · [worker/control/service.ts:272](../../src/worker/control/service.ts#L272)

```ts
this.db
            .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
            .get()
```


<a id="src-worker-control-workspace-ts-2357"></a>

### execute · [worker/control/workspace.ts:68](../../src/worker/control/workspace.ts#L68)

```ts
this.db
          .prepare('SELECT start_module FROM users WHERE id=? AND start_module IS NOT NULL')
          .get(actor.id)
```


<a id="src-worker-control-workspace-ts-2921"></a>

### execute · [worker/control/workspace.ts:81](../../src/worker/control/workspace.ts#L81)

```ts
this.db.prepare('UPDATE users SET start_module=? WHERE id=?').run(v.start, actor.id)
```


<a id="src-worker-control-workspace-ts-3303"></a>

### execute · [worker/control/workspace.ts:92](../../src/worker/control/workspace.ts#L92)

```ts
this.db
          .prepare('SELECT * FROM saved_views WHERE user_id=? AND module=? ORDER BY name,id')
          .all(actor.id, module)
```


<a id="src-worker-control-workspace-ts-3988"></a>

### execute · [worker/control/workspace.ts:109](../../src/worker/control/workspace.ts#L109)

```ts
this.db
            .prepare('SELECT * FROM saved_views WHERE id=? AND user_id=?')
            .get(id, actor.id)
```


<a id="src-worker-control-workspace-ts-4364"></a>

### execute · [worker/control/workspace.ts:115](../../src/worker/control/workspace.ts#L115)

```ts
this.db
            .prepare(
              'UPDATE saved_views SET module=?,name=?,filters_json=?,dates=?,revision=revision+1,updated_at_utc=? WHERE id=? AND user_id=?',
            )
            .run(
              input.module,
              input.name,
              JSON.stringify(input.filters),
              input.dates,
              now,
              id,
              actor.id,
            )
```


<a id="src-worker-control-workspace-ts-4824"></a>

### execute · [worker/control/workspace.ts:130](../../src/worker/control/workspace.ts#L130)

```ts
this.db.prepare('SELECT COUNT(*) n FROM saved_views WHERE user_id=?').get(actor.id)
```


<a id="src-worker-control-workspace-ts-5104"></a>

### execute · [worker/control/workspace.ts:136](../../src/worker/control/workspace.ts#L136)

```ts
this.db
            .prepare(
              'INSERT INTO saved_views(id,user_id,module,name,filters_json,dates,revision,created_at_utc,updated_at_utc) VALUES(?,?,?,?,?,?,1,?,?)',
            )
            .run(
              id,
              actor.id,
              input.module,
              input.name,
              JSON.stringify(input.filters),
              input.dates,
              now,
              now,
            )
```


<a id="src-worker-control-workspace-ts-5581"></a>

### execute · [worker/control/workspace.ts:152](../../src/worker/control/workspace.ts#L152)

```ts
this.db
            .prepare('SELECT * FROM saved_views WHERE id=? AND user_id=?')
            .get(id, actor.id)
```


<a id="src-worker-control-workspace-ts-5826"></a>

### execute · [worker/control/workspace.ts:160](../../src/worker/control/workspace.ts#L160)

```ts
this.db
        .prepare('SELECT * FROM saved_views WHERE id=? AND user_id=?')
        .get(input.id, actor.id)
```


<a id="src-worker-control-workspace-ts-6205"></a>

### execute · [worker/control/workspace.ts:167](../../src/worker/control/workspace.ts#L167)

```ts
this.db
        .prepare('DELETE FROM saved_views WHERE id=? AND user_id=? AND revision=?')
        .run(input.id, actor.id, input.expectedRevision)
```


<a id="src-worker-control-workspace-ts-6511"></a>

### execute · [worker/control/workspace.ts:174](../../src/worker/control/workspace.ts#L174)

```ts
this.db
        .prepare('SELECT * FROM saved_views WHERE id=? AND user_id=?')
        .get(id, actor.id)
```


<a id="src-worker-control-workspace-ts-7633"></a>

### home · [worker/control/workspace.ts:201](../../src/worker/control/workspace.ts#L201)

```ts
this.db
            .prepare(
              `SELECT COUNT(*) count, COALESCE(SUM(balance_cents),0) total,
            COALESCE(SUM(CASE WHEN due_on<? THEN balance_cents ELSE 0 END),0) overdue
            FROM ${table} WHERE status='OPEN' AND balance_cents>0`,
            )
            .get(day)
```


<a id="src-worker-control-workspace-ts-8560"></a>

### home · [worker/control/workspace.ts:225](../../src/worker/control/workspace.ts#L225)

```ts
this.db.prepare(countSQL).get()
```


<a id="src-worker-control-workspace-ts-8659"></a>

### home · [worker/control/workspace.ts:227](../../src/worker/control/workspace.ts#L227)

```ts
this.db.prepare(rowsSQL + ' LIMIT 3').all()
```


<a id="src-worker-control-workspace-ts-12414"></a>

### home · [worker/control/workspace.ts:296](../../src/worker/control/workspace.ts#L296)

```ts
this.db
                .prepare("SELECT MAX(business_date) date FROM sale_orders WHERE status='COMPLETED'")
                .get()
```


<a id="src-worker-control-workspace-ts-12643"></a>

### home · [worker/control/workspace.ts:302](../../src/worker/control/workspace.ts#L302)

```ts
this.db
      .prepare(
        `SELECT t.id,t.name,u.name operator,s.opened_at_utc openedAt
      FROM terminals t LEFT JOIN register_shifts s ON s.terminal_id=t.id AND s.status='OPEN'
      LEFT JOIN users u ON u.id=s.opened_by WHERE t.active=1 ORDER BY t.name,t.id`,
      )
      .all()
```


<a id="src-worker-control-workspace-ts-13500"></a>

### home · [worker/control/workspace.ts:324](../../src/worker/control/workspace.ts#L324)

```ts
this.db
                .prepare("SELECT COUNT(*) n FROM prepared_orders WHERE status='READY'")
                .get()
```
