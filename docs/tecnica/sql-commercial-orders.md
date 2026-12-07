# Consultas · commercial-orders

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-commercial-orders-delivery-ts-1811"></a>

### deliver · [worker/commercial-orders/delivery.ts:39](../../src/worker/commercial-orders/delivery.ts#L39)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-commercial-orders-delivery-ts-2732"></a>

### deliver · [worker/commercial-orders/delivery.ts:59](../../src/worker/commercial-orders/delivery.ts#L59)

```ts
this.db
          .prepare(
            "SELECT status,revision,customer_id FROM commercial_documents WHERE id=? AND kind='ORDER'",
          )
          .get(input.orderId)
```


<a id="src-worker-commercial-orders-delivery-ts-3531"></a>

### deliver · [worker/commercial-orders/delivery.ts:72](../../src/worker/commercial-orders/delivery.ts#L72)

```ts
this.db
            .prepare('SELECT id FROM customers WHERE id=? AND active=1')
            .get(input.customerId)
```


<a id="src-worker-commercial-orders-delivery-ts-3738"></a>

### deliver · [worker/commercial-orders/delivery.ts:76](../../src/worker/commercial-orders/delivery.ts#L76)

```ts
this.db
            .prepare('UPDATE commercial_documents SET customer_id=? WHERE id=?')
            .run(input.customerId, input.orderId)
```


<a id="src-worker-commercial-orders-delivery-ts-4428"></a>

### deliver · [worker/commercial-orders/delivery.ts:92](../../src/worker/commercial-orders/delivery.ts#L92)

```ts
this.db
          .prepare(
            `SELECT l.id,l.product_id,l.quantity_base,l.unit_price_cents,p.revision,p.price_cents,p.lots_enabled,
          COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) delivered,
          COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.line_id=l.id AND r.location_id<>?),0) other_reserved
          FROM commercial_lines l JOIN products p ON p.id=l.product_id WHERE l.document_id=? AND l.id IN (SELECT value FROM json_each(?))`,
          )
          .all(input.locationId, input.orderId, ids)
```


<a id="src-worker-commercial-orders-delivery-ts-5533"></a>

### deliver · [worker/commercial-orders/delivery.ts:111](../../src/worker/commercial-orders/delivery.ts#L111)

```ts
this.db
          .prepare(
            `SELECT r.line_id,r.id,r.quantity_base,r.lot_id
          FROM stock_reservations r LEFT JOIN inventory_lots l ON l.id=r.lot_id
          WHERE r.location_id=? AND r.line_id IN (SELECT value FROM json_each(?))
          ORDER BY r.line_id,l.expires_on IS NULL,l.expires_on,l.created_at_utc,l.id,r.id`,
          )
          .all(input.locationId, ids)
```


<a id="src-worker-commercial-orders-delivery-ts-6373"></a>

### deliver · [worker/commercial-orders/delivery.ts:130](../../src/worker/commercial-orders/delivery.ts#L130)

```ts
this.db.prepare('DELETE FROM stock_reservations WHERE id=?')
```


<a id="src-worker-commercial-orders-delivery-ts-6469"></a>

### deliver · [worker/commercial-orders/delivery.ts:131](../../src/worker/commercial-orders/delivery.ts#L131)

```ts
this.db.prepare(
          'UPDATE stock_reservations SET quantity_base=quantity_base-? WHERE id=?',
        )
```


<a id="src-worker-commercial-orders-delivery-ts-8491"></a>

### deliver · [worker/commercial-orders/delivery.ts:179](../../src/worker/commercial-orders/delivery.ts#L179)

```ts
this.db
          .prepare(
            'UPDATE sales SET actor_user_id=?,actor_name=?,terminal_id=?,register_shift_id=? WHERE id=?',
          )
          .run(actor.id, actor.name, null, null, sale.id)
```


<a id="src-worker-commercial-orders-delivery-ts-8704"></a>

### deliver · [worker/commercial-orders/delivery.ts:184](../../src/worker/commercial-orders/delivery.ts#L184)

```ts
this.db
          .prepare('UPDATE stock_movements SET actor_user_id=?,actor_name=? WHERE sale_id=?')
          .run(actor.id, actor.name, sale.id)
```


<a id="src-worker-commercial-orders-delivery-ts-8945"></a>

### deliver · [worker/commercial-orders/delivery.ts:189](../../src/worker/commercial-orders/delivery.ts#L189)

```ts
this.db
            .prepare('UPDATE sale_items SET commercial_line_id=? WHERE id=?')
            .run(item.lineId, item.id)
```


<a id="src-worker-commercial-orders-delivery-ts-9149"></a>

### deliver · [worker/commercial-orders/delivery.ts:193](../../src/worker/commercial-orders/delivery.ts#L193)

```ts
this.db.prepare(
            `INSERT INTO internal_notes(kind,sale_id,order_id,source_unit_id,seller_id,source_name,seller_name,location_name) VALUES(?,?,?,?,?,?,?,?)`,
          )
```


<a id="src-worker-commercial-orders-delivery-ts-10112"></a>

### deliver · [worker/commercial-orders/delivery.ts:222](../../src/worker/commercial-orders/delivery.ts#L222)

```ts
this.db
          .prepare(
            `SELECT 1 FROM commercial_lines l WHERE l.document_id=? AND l.quantity_base>COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) LIMIT 1`,
          )
          .get(input.orderId)
```


<a id="src-worker-commercial-orders-delivery-ts-10542"></a>

### deliver · [worker/commercial-orders/delivery.ts:228](../../src/worker/commercial-orders/delivery.ts#L228)

```ts
this.db
          .prepare('UPDATE commercial_documents SET status=?,revision=revision+1 WHERE id=?')
          .run(status, input.orderId)
```


<a id="src-worker-commercial-orders-delivery-ts-10853"></a>

### deliver · [worker/commercial-orders/delivery.ts:233](../../src/worker/commercial-orders/delivery.ts#L233)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, payloadHash, JSON.stringify(result), new Date().toISOString())
```


<a id="src-worker-commercial-orders-queries-ts-791"></a>

### detail · [worker/commercial-orders/queries.ts:21](../../src/worker/commercial-orders/queries.ts#L21)

```ts
this.db
      .prepare(
        `SELECT d.id,d.kind,d.status,d.revision,d.customer_id AS customerId,p.name AS customerName,
          d.created_at_utc AS createdAt,d.valid_until AS validUntil,d.conditions,d.is_orc AS isOrc,d.customer_reference AS customerReference,
          (SELECT id FROM commercial_documents child WHERE child.source_quote_id=d.id) AS associatedOrderId,d.source_quote_id AS sourceQuoteId,d.source_version_id AS sourceVersionId
        FROM commercial_documents d LEFT JOIN parties p ON p.id=d.customer_id WHERE d.id=?`,
      )
      .get(validId)
```


<a id="src-worker-commercial-orders-queries-ts-1461"></a>

### detail · [worker/commercial-orders/queries.ts:30](../../src/worker/commercial-orders/queries.ts#L30)

```ts
this.db
      .prepare(
        `SELECT l.id,l.presentation,coalesce(a.allocated,0) AS allocatedBase,l.product_id AS productId,l.product_name AS productName,(SELECT sku FROM products WHERE id=l.product_id) AS sku,l.unit,l.quantity_base AS quantityBase,l.unit_price_cents AS unitPriceCents,COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) + coalesce(a.delivered,0) AS deliveredBase,COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.line_id=l.id),0) + coalesce(a.reserved,0) AS reservedBase FROM commercial_lines l LEFT JOIN commercial_allocations a ON a.line_id=l.id WHERE l.document_id=? ORDER BY l.position LIMIT 101`,
      )
      .all(validId)
```


<a id="src-worker-commercial-orders-queries-ts-2417"></a>

### detail · [worker/commercial-orders/queries.ts:37](../../src/worker/commercial-orders/queries.ts#L37)

```ts
this.db
      .prepare(
        `SELECT s.id,s.number,s.business_date AS date,s.status,s.total_cents AS totalCents,
        n.id AS noteId,n.number AS noteNumber,COALESCE(a.balance_cents,0) AS balanceCents
        FROM sales s LEFT JOIN delivery_notes n ON n.sale_id=s.id AND n.status<>'CANCELLED'
        LEFT JOIN customer_receivables a ON a.sale_id=s.id
        WHERE s.document_type='SALE' AND s.id IN (
          SELECT i.sale_id FROM sale_items i JOIN commercial_lines l ON l.id=i.commercial_line_id
          WHERE l.document_id=?
        ) ORDER BY s.business_date,s.number`,
      )
      .all(validId)
```


<a id="src-worker-commercial-orders-queries-ts-3050"></a>

### detail · [worker/commercial-orders/queries.ts:49](../../src/worker/commercial-orders/queries.ts#L49)

```ts
this.db
      .prepare(
        `SELECT id,customer_reference AS reference,CASE WHEN is_orc THEN 'ORC' WHEN kind='QUOTE' THEN 'COT' ELSE 'PED' END code FROM commercial_documents WHERE origin_id=? OR id=(SELECT origin_id FROM commercial_documents WHERE id=?) ORDER BY created_at_utc DESC,id`,
      )
      .all(validId, validId)
```


<a id="src-worker-commercial-orders-queries-ts-5677"></a>

### list · [worker/commercial-orders/queries.ts:92](../../src/worker/commercial-orders/queries.ts#L92)

```ts
this.db
      .prepare(
        `SELECT d.id,d.kind,
          CASE WHEN d.kind='QUOTE' AND d.status IN ('DRAFT','SENT') AND d.valid_until < date('now','-3 hours') THEN 'EXPIRED' ELSE d.status END AS effectiveStatus,
          d.status,d.revision,d.customer_id AS customerId,p.name AS customerName,
          (SELECT sum(CASE l.unit WHEN 'KG' THEN (l.quantity_base*l.unit_price_cents+500)/1000
             ELSE l.quantity_base*l.unit_price_cents END) FROM commercial_lines l WHERE l.document_id=d.id) AS totalCents,
          d.created_at_utc AS createdAt,d.valid_until AS validUntil,d.customer_reference AS customerReference FROM commercial_documents d LEFT JOIN parties p ON p.id=d.customer_id WHERE d.kind=? AND d.is_orc=? ${stateClause} AND instr(lower((CASE d.kind WHEN 'QUOTE' THEN 'COT ' ELSE 'PED ' END) || d.id || ' ' || coalesce(p.name,'') || ' ORC ' || coalesce(d.customer_reference,'')),lower(?)) > 0 AND (? IS NULL OR (d.created_at_utc,d.id)<(?,?)) ORDER BY d.created_at_utc DESC,d.id DESC LIMIT ?`,
      )
      .all(
        input.kind,
        input.referenced ? 1 : 0,
        ...args,
        input.search ?? '',
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.id ?? null,
        input.limit + 1,
      )
```


<a id="src-worker-commercial-orders-reservations-ts-577"></a>

### available · [worker/commercial-orders/reservations.ts:13](../../src/worker/commercial-orders/reservations.ts#L13)

```ts
this.db
      .prepare(
        `SELECT COALESCE((SELECT quantity_base FROM location_inventory_balances WHERE product_id=? AND location_id=?),0) physical,
      COALESCE((SELECT sum(r.quantity_base) FROM stock_reservations r JOIN commercial_lines l ON l.id=r.line_id WHERE l.product_id=? AND r.location_id=?),0) reserved`,
      )
      .get(productId, locationId, productId, locationId)
```


<a id="src-worker-commercial-orders-reservations-ts-2479"></a>

### release · [worker/commercial-orders/reservations.ts:59](../../src/worker/commercial-orders/reservations.ts#L59)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-commercial-orders-reservations-ts-3048"></a>

### release · [worker/commercial-orders/reservations.ts:72](../../src/worker/commercial-orders/reservations.ts#L72)

```ts
this.db
          .prepare(
            'SELECT id,lot_id,quantity_base FROM stock_reservations WHERE line_id=? AND location_id=?',
          )
          .all(lineId, locationId)
```


<a id="src-worker-commercial-orders-reservations-ts-3441"></a>

### release · [worker/commercial-orders/reservations.ts:82](../../src/worker/commercial-orders/reservations.ts#L82)

```ts
this.db
          .prepare(
            `SELECT d.id,d.revision FROM commercial_documents d JOIN commercial_lines l ON l.document_id=d.id WHERE l.id=? AND d.kind='ORDER' AND d.status IN ('CONFIRMED','PARTIAL')`,
          )
          .get(lineId)
```


<a id="src-worker-commercial-orders-reservations-ts-3969"></a>

### release · [worker/commercial-orders/reservations.ts:90](../../src/worker/commercial-orders/reservations.ts#L90)

```ts
this.db
          .prepare('DELETE FROM stock_reservations WHERE line_id=? AND location_id=?')
          .run(lineId, locationId)
```


<a id="src-worker-commercial-orders-reservations-ts-4108"></a>

### release · [worker/commercial-orders/reservations.ts:93](../../src/worker/commercial-orders/reservations.ts#L93)

```ts
this.db
          .prepare('UPDATE commercial_documents SET revision=revision+1 WHERE id=?')
          .run(order.id)
```


<a id="src-worker-commercial-orders-reservations-ts-4235"></a>

### release · [worker/commercial-orders/reservations.ts:96](../../src/worker/commercial-orders/reservations.ts#L96)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(event_type,id,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES ('DETAIL',?,?,?,?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            'stock_reservation',
            lineId,
            'commercial.reservation.release',
            JSON.stringify({ lineId, locationId, reservations: rows }),
            JSON.stringify({ lineId, locationId, active: false }),
            reason.trim(),
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-commercial-orders-reservations-ts-4944"></a>

### release · [worker/commercial-orders/reservations.ts:113](../../src/worker/commercial-orders/reservations.ts#L113)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, payloadHash, JSON.stringify(result), new Date().toISOString())
```


<a id="src-worker-commercial-orders-reservations-ts-6185"></a>

### reserve · [worker/commercial-orders/reservations.ts:152](../../src/worker/commercial-orders/reservations.ts#L152)

```ts
this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key)
```


<a id="src-worker-commercial-orders-reservations-ts-6828"></a>

### reserve · [worker/commercial-orders/reservations.ts:169](../../src/worker/commercial-orders/reservations.ts#L169)

```ts
this.db.prepare('SELECT 1 FROM order_sources WHERE line_id=? AND location_id<>?').get(lineId,locationId)
```


<a id="src-worker-commercial-orders-reservations-ts-7039"></a>

### reserve · [worker/commercial-orders/reservations.ts:171](../../src/worker/commercial-orders/reservations.ts#L171)

```ts
this.db
          .prepare(
            `SELECT l.product_id,l.quantity_base,d.id order_id,d.revision,p.lots_enabled,p.lots_reconciled,p.track_stock,p.stock_initialized, COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) delivered FROM commercial_lines l JOIN commercial_documents d ON d.id=l.document_id JOIN products p ON p.id=l.product_id WHERE l.id=? AND d.kind='ORDER' AND d.status IN ('CONFIRMED','PARTIAL')`,
          )
          .get(lineId)
```


<a id="src-worker-commercial-orders-reservations-ts-8906"></a>

### reserve · [worker/commercial-orders/reservations.ts:203](../../src/worker/commercial-orders/reservations.ts#L203)

```ts
this.db
            .prepare(
              `SELECT b.quantity_base - COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.location_id=b.location_id AND r.lot_id=b.lot_id),0) available FROM inventory_lots l JOIN location_lot_balances b ON b.lot_id=l.id WHERE l.id=? AND l.product_id=? AND b.location_id=? AND l.status='ACTIVE' AND (l.expires_on IS NULL OR l.expires_on>=?)`,
            )
            .get(lotId, line.product_id, locationId, today)
```


<a id="src-worker-commercial-orders-reservations-ts-9593"></a>

### reserve · [worker/commercial-orders/reservations.ts:211](../../src/worker/commercial-orders/reservations.ts#L211)

```ts
this.db
          .prepare(
            'SELECT COALESCE(sum(quantity_base),0) n FROM stock_reservations WHERE line_id=?',
          )
          .get(lineId)
```


<a id="src-worker-commercial-orders-reservations-ts-10055"></a>

### reserve · [worker/commercial-orders/reservations.ts:221](../../src/worker/commercial-orders/reservations.ts#L221)

```ts
this.db
          .prepare(
            'SELECT id,quantity_base FROM stock_reservations WHERE line_id=? AND location_id=? AND lot_id IS ?',
          )
          .get(lineId, locationId, lotId ?? null)
```


<a id="src-worker-commercial-orders-reservations-ts-10419"></a>

### reserve · [worker/commercial-orders/reservations.ts:229](../../src/worker/commercial-orders/reservations.ts#L229)

```ts
this.db
            .prepare('UPDATE stock_reservations SET quantity_base=quantity_base+? WHERE id=?')
            .run(quantity, id)
```


<a id="src-worker-commercial-orders-reservations-ts-10577"></a>

### reserve · [worker/commercial-orders/reservations.ts:233](../../src/worker/commercial-orders/reservations.ts#L233)

```ts
this.db
            .prepare(
              'INSERT INTO stock_reservations(id,line_id,location_id,lot_id,quantity_base) VALUES (?,?,?,?,?)',
            )
            .run(id, lineId, locationId, lotId ?? null, quantity)
```


<a id="src-worker-commercial-orders-reservations-ts-10808"></a>

### reserve · [worker/commercial-orders/reservations.ts:238](../../src/worker/commercial-orders/reservations.ts#L238)

```ts
this.db
          .prepare('UPDATE commercial_documents SET revision=revision+1 WHERE id=?')
          .run(line.order_id)
```


<a id="src-worker-commercial-orders-reservations-ts-11183"></a>

### reserve · [worker/commercial-orders/reservations.ts:247](../../src/worker/commercial-orders/reservations.ts#L247)

```ts
this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, payloadHash, JSON.stringify(result), new Date().toISOString())
```


<a id="src-worker-commercial-orders-service-ts-1569"></a>

### detail · [worker/commercial-orders/service.ts:45](../../src/worker/commercial-orders/service.ts#L45)

```ts
this.db.prepare('SELECT * FROM commercial_documents WHERE id=?').get(id)
```


<a id="src-worker-commercial-orders-service-ts-1764"></a>

### detail · [worker/commercial-orders/service.ts:48](../../src/worker/commercial-orders/service.ts#L48)

```ts
this.db
      .prepare(
        'SELECT product_id productId,product_name productName,unit,quantity_base quantityBase,unit_price_cents unitPriceCents FROM commercial_lines WHERE document_id=? ORDER BY position',
      )
      .all(id)
```


<a id="src-worker-commercial-orders-service-ts-2190"></a>

### attachReference · [worker/commercial-orders/service.ts:57](../../src/worker/commercial-orders/service.ts#L57)

```ts
this.db
      .prepare('SELECT customer_id FROM commercial_documents WHERE id=?')
      .get(id)
```


<a id="src-worker-commercial-orders-service-ts-2461"></a>

### attachReference · [worker/commercial-orders/service.ts:63](../../src/worker/commercial-orders/service.ts#L63)

```ts
this.db
        .prepare(
          'SELECT 1 FROM commercial_documents WHERE customer_id=? AND customer_reference=? COLLATE NOCASE',
        )
        .get(row.customer_id, reference)
```


<a id="src-worker-commercial-orders-service-ts-2756"></a>

### attachReference · [worker/commercial-orders/service.ts:70](../../src/worker/commercial-orders/service.ts#L70)

```ts
this.db
      .prepare('UPDATE commercial_documents SET customer_reference=? WHERE id=?')
      .run(reference, id)
```


<a id="src-worker-commercial-orders-service-ts-3485"></a>

### createDocument · [worker/commercial-orders/service.ts:91](../../src/worker/commercial-orders/service.ts#L91)

```ts
this.db
        .prepare('SELECT id,payload_hash FROM commercial_documents WHERE operation_key=?')
        .get(input.operationKey)
```


<a id="src-worker-commercial-orders-service-ts-3900"></a>

### createDocument · [worker/commercial-orders/service.ts:101](../../src/worker/commercial-orders/service.ts#L101)

```ts
this.db
          .prepare('SELECT id FROM parties WHERE id=? AND is_customer=1 AND active=1')
          .get(input.customerId)
```


<a id="src-worker-commercial-orders-service-ts-4139"></a>

### createDocument · [worker/commercial-orders/service.ts:107](../../src/worker/commercial-orders/service.ts#L107)

```ts
this.db
        .prepare(
          "INSERT INTO commercial_documents(id,kind,status,operation_key,payload_hash,customer_id,valid_until,conditions,created_at_utc,actor_id,source_version_id) VALUES (?,?,'DRAFT',?,?,?,?,?,?,?,?)",
        )
        .run(
          id,
          kind,
          input.operationKey,
          payloadHash,
          input.customerId,
          'validUntil' in input ? input.validUntil : null,
          input.conditions ?? null,
          new Date().toISOString(),
          actor.id,
          sourceVersionId,
        )
```


<a id="src-worker-commercial-orders-service-ts-4828"></a>

### createDocument · [worker/commercial-orders/service.ts:125](../../src/worker/commercial-orders/service.ts#L125)

```ts
this.db
          .prepare("UPDATE commercial_documents SET is_orc=1,status='ACCEPTED' WHERE id=?")
          .run(id)
```


<a id="src-worker-commercial-orders-service-ts-4977"></a>

### createDocument · [worker/commercial-orders/service.ts:129](../../src/worker/commercial-orders/service.ts#L129)

```ts
this.db.prepare(
        'INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents,presentation) VALUES (?,?,?,?,?,?,?,?,?)',
      )
```


<a id="src-worker-commercial-orders-service-ts-5194"></a>

### createDocument · [worker/commercial-orders/service.ts:132](../../src/worker/commercial-orders/service.ts#L132)

```ts
this.db.prepare(
        'SELECT name,sale_unit FROM products WHERE id=? AND active=1',
      )
```


<a id="src-worker-commercial-orders-service-ts-6285"></a>

### newQuoteVersion · [worker/commercial-orders/service.ts:166](../../src/worker/commercial-orders/service.ts#L166)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM commercial_documents WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-commercial-orders-service-ts-6765"></a>

### newQuoteVersion · [worker/commercial-orders/service.ts:174](../../src/worker/commercial-orders/service.ts#L174)

```ts
this.db
          .prepare("SELECT revision FROM commercial_documents WHERE id=? AND kind='QUOTE'")
          .get(sourceId)
```


<a id="src-worker-commercial-orders-service-ts-7436"></a>

### acceptQuote · [worker/commercial-orders/service.ts:188](../../src/worker/commercial-orders/service.ts#L188)

```ts
this.db
        .prepare('SELECT * FROM commercial_documents WHERE id=? AND kind=?')
        .get(id, 'QUOTE')
```


<a id="src-worker-commercial-orders-service-ts-8030"></a>

### acceptQuote · [worker/commercial-orders/service.ts:198](../../src/worker/commercial-orders/service.ts#L198)

```ts
this.db
        .prepare("UPDATE commercial_documents SET status='ACCEPTED',revision=revision+1 WHERE id=?")
        .run(id)
```


<a id="src-worker-commercial-orders-service-ts-8476"></a>

### transitionQuote · [worker/commercial-orders/service.ts:213](../../src/worker/commercial-orders/service.ts#L213)

```ts
this.db
        .prepare("SELECT * FROM commercial_documents WHERE id=? AND kind='QUOTE'")
        .get(id)
```


<a id="src-worker-commercial-orders-service-ts-9163"></a>

### transitionQuote · [worker/commercial-orders/service.ts:224](../../src/worker/commercial-orders/service.ts#L224)

```ts
this.db
        .prepare('UPDATE commercial_documents SET status=?,revision=revision+1 WHERE id=?')
        .run(target, id)
```


<a id="src-worker-commercial-orders-service-ts-9616"></a>

### convertQuote · [worker/commercial-orders/service.ts:235](../../src/worker/commercial-orders/service.ts#L235)

```ts
this.db
        .prepare("SELECT * FROM commercial_documents WHERE id=? AND kind='QUOTE'")
        .get(id)
```


<a id="src-worker-commercial-orders-service-ts-9882"></a>

### convertQuote · [worker/commercial-orders/service.ts:240](../../src/worker/commercial-orders/service.ts#L240)

```ts
this.db.prepare('SELECT 1 FROM commercial_documents WHERE origin_id=?').get(id)
```


<a id="src-worker-commercial-orders-service-ts-10133"></a>

### convertQuote · [worker/commercial-orders/service.ts:245](../../src/worker/commercial-orders/service.ts#L245)

```ts
this.db
        .prepare('SELECT source_quote_id FROM commercial_documents WHERE operation_key=?')
        .get(operationKey)
```


<a id="src-worker-commercial-orders-service-ts-10525"></a>

### convertQuote · [worker/commercial-orders/service.ts:253](../../src/worker/commercial-orders/service.ts#L253)

```ts
this.db
        .prepare('SELECT id,customer_reference FROM commercial_documents WHERE source_quote_id=?')
        .get(id)
```


<a id="src-worker-commercial-orders-service-ts-11141"></a>

### convertQuote · [worker/commercial-orders/service.ts:262](../../src/worker/commercial-orders/service.ts#L262)

```ts
this.db
        .prepare(
          "INSERT INTO commercial_documents(id,kind,status,operation_key,payload_hash,customer_id,conditions,source_quote_id,created_at_utc,actor_id) SELECT ?,'ORDER','DRAFT',?,?,customer_id,conditions,id,?,? FROM commercial_documents WHERE id=?",
        )
        .run(orderId, operationKey, hash({ id }), new Date().toISOString(), actor.id, id)
```


<a id="src-worker-commercial-orders-service-ts-11583"></a>

### convertQuote · [worker/commercial-orders/service.ts:268](../../src/worker/commercial-orders/service.ts#L268)

```ts
this.db.prepare(
        'INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents,presentation) SELECT ?,?,position,product_id,product_name,unit,quantity_base,unit_price_cents,presentation FROM commercial_lines WHERE id=?',
      )
```


<a id="src-worker-commercial-orders-service-ts-11898"></a>

### convertQuote · [worker/commercial-orders/service.ts:271](../../src/worker/commercial-orders/service.ts#L271)

```ts
this.db
        .prepare('SELECT id FROM commercial_lines WHERE document_id=?')
        .all(id)
```


<a id="src-worker-commercial-orders-service-ts-12549"></a>

### allocate · [worker/commercial-orders/service.ts:291](../../src/worker/commercial-orders/service.ts#L291)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM commercial_documents WHERE operation_key=?')
          .get(key)
```


<a id="src-worker-commercial-orders-service-ts-12980"></a>

### allocate · [worker/commercial-orders/service.ts:302](../../src/worker/commercial-orders/service.ts#L302)

```ts
this.db
          .prepare(
            'SELECT kind,status,is_orc,customer_id,revision,valid_until FROM commercial_documents WHERE id=?',
          )
          .get(id)
```


<a id="src-worker-commercial-orders-service-ts-13989"></a>

### allocate · [worker/commercial-orders/service.ts:325](../../src/worker/commercial-orders/service.ts#L325)

```ts
this.db.prepare('SELECT 1 FROM commercial_documents WHERE source_quote_id=?').get(id)
```


<a id="src-worker-commercial-orders-service-ts-14517"></a>

### allocate · [worker/commercial-orders/service.ts:333](../../src/worker/commercial-orders/service.ts#L333)

```ts
this.db
          .prepare(
            "INSERT INTO commercial_documents(id,kind,is_orc,status,operation_key,payload_hash,customer_id,conditions,origin_id,created_at_utc,actor_id) SELECT ?,'ORDER',?,?,?, ?,customer_id,conditions,id,?,? FROM commercial_documents WHERE id=?",
          )
          .run(
            child,
            Number(fromQuote),
            fromQuote ? 'ACCEPTED' : 'DRAFT',
            key,
            digest,
            new Date().toISOString(),
            actor.id,
            id,
          )
```


<a id="src-worker-commercial-orders-service-ts-15127"></a>

### allocate · [worker/commercial-orders/service.ts:348](../../src/worker/commercial-orders/service.ts#L348)

```ts
this.db
          .prepare(`INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents,presentation,origin_line_id)
        SELECT ?,?,l.position,l.product_id,l.product_name,l.unit,?,l.unit_price_cents,l.presentation,l.id FROM commercial_lines l LEFT JOIN commercial_allocations a ON a.line_id=l.id
        WHERE l.id=? AND l.document_id=? AND l.quantity_base-coalesce(a.allocated,0)>=?`)
```


<a id="src-worker-commercial-orders-service-ts-15879"></a>

### allocate · [worker/commercial-orders/service.ts:359](../../src/worker/commercial-orders/service.ts#L359)

```ts
this.db.prepare('UPDATE commercial_documents SET revision=revision+1 WHERE id=?').run(id)
```


<a id="src-worker-commercial-orders-service-ts-16397"></a>

### confirmOrder · [worker/commercial-orders/service.ts:374](../../src/worker/commercial-orders/service.ts#L374)

```ts
this.db
        .prepare("SELECT * FROM commercial_documents WHERE id=? AND kind='ORDER'")
        .get(id)
```


<a id="src-worker-commercial-orders-service-ts-16818"></a>

### confirmOrder · [worker/commercial-orders/service.ts:381](../../src/worker/commercial-orders/service.ts#L381)

```ts
this.db
        .prepare(
          "UPDATE commercial_documents SET status='CONFIRMED',revision=revision+1 WHERE id=?",
        )
        .run(id)
```


<a id="src-worker-commercial-orders-service-ts-17442"></a>

### reduceLine · [worker/commercial-orders/service.ts:403](../../src/worker/commercial-orders/service.ts#L403)

```ts
this.db
          .prepare(
            `SELECT d.status,d.revision,l.quantity_base,
        COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id
          WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) delivered,
        COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.line_id=l.id),0) reserved
        FROM commercial_documents d JOIN commercial_lines l ON l.document_id=d.id
        WHERE d.id=? AND d.kind='ORDER' AND l.id=?`,
          )
          .get(id, lineId)
```


<a id="src-worker-commercial-orders-service-ts-19011"></a>

### reduceLine · [worker/commercial-orders/service.ts:436](../../src/worker/commercial-orders/service.ts#L436)

```ts
this.db
          .prepare('UPDATE commercial_lines SET quantity_base=? WHERE id=?')
          .run(quantity, lineId)
```


<a id="src-worker-commercial-orders-service-ts-19154"></a>

### reduceLine · [worker/commercial-orders/service.ts:439](../../src/worker/commercial-orders/service.ts#L439)

```ts
this.db
          .prepare(
            `SELECT COUNT(*) AS n FROM commercial_lines l WHERE l.document_id=?
        AND l.quantity_base > COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id
        WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0)`,
          )
          .get(id)
```


<a id="src-worker-commercial-orders-service-ts-19552"></a>

### reduceLine · [worker/commercial-orders/service.ts:446](../../src/worker/commercial-orders/service.ts#L446)

```ts
this.db
          .prepare(
            "UPDATE commercial_documents SET revision=revision+1,status=CASE WHEN ?=0 THEN 'FULFILLED' ELSE status END WHERE id=?",
          )
          .run(pending.n, id)
```


<a id="src-worker-commercial-orders-service-ts-19763"></a>

### reduceLine · [worker/commercial-orders/service.ts:451](../../src/worker/commercial-orders/service.ts#L451)

```ts
this.db
          .prepare(
            "INSERT INTO audit_events(event_type,id,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES ('DETAIL',?,?,?,?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            'commercial_order',
            id,
            'commercial.order.reduce_line',
            JSON.stringify({ lineId, quantity: line.quantity_base }),
            JSON.stringify({ lineId, quantity }),
            why,
            actor.id,
            actor.name,
            new Date().toISOString(),
          )
```


<a id="src-worker-commercial-orders-service-ts-20653"></a>

### cancelOrder · [worker/commercial-orders/service.ts:475](../../src/worker/commercial-orders/service.ts#L475)

```ts
this.db
        .prepare("SELECT * FROM commercial_documents WHERE id=? AND kind='ORDER'")
        .get(id)
```


<a id="src-worker-commercial-orders-service-ts-21128"></a>

### cancelOrder · [worker/commercial-orders/service.ts:482](../../src/worker/commercial-orders/service.ts#L482)

```ts
this.db
        .prepare(
          'SELECT r.id,r.line_id,r.location_id,r.quantity_base FROM stock_reservations r JOIN commercial_lines l ON l.id=r.line_id WHERE l.document_id=?',
        )
        .all(id)
```


<a id="src-worker-commercial-orders-service-ts-21343"></a>

### cancelOrder · [worker/commercial-orders/service.ts:487](../../src/worker/commercial-orders/service.ts#L487)

```ts
this.db
        .prepare(
          'DELETE FROM stock_reservations WHERE line_id IN (SELECT id FROM commercial_lines WHERE document_id=?)',
        )
        .run(id)
```


<a id="src-worker-commercial-orders-service-ts-21518"></a>

### cancelOrder · [worker/commercial-orders/service.ts:492](../../src/worker/commercial-orders/service.ts#L492)

```ts
this.db
        .prepare(
          "UPDATE commercial_documents SET status='CANCELLED',revision=revision+1 WHERE id=?",
        )
        .run(id)
```


<a id="src-worker-commercial-orders-service-ts-21673"></a>

### cancelOrder · [worker/commercial-orders/service.ts:497](../../src/worker/commercial-orders/service.ts#L497)

```ts
this.db
        .prepare(
          "INSERT INTO audit_events(event_type,id,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES ('DETAIL',?,?,?,?,?,?,?,?,?,?)",
        )
        .run(
          randomUUID(),
          'commercial_order',
          id,
          'commercial.order.cancel',
          JSON.stringify({ status: h.status, reservations }),
          JSON.stringify({ status: 'CANCELLED', reservations: [] }),
          why,
          actor.id,
          actor.name,
          new Date().toISOString(),
        )
```


<a id="src-worker-commercial-orders-sources-ts-455"></a>

### bindSeller · [worker/commercial-orders/sources.ts:10](../../src/worker/commercial-orders/sources.ts#L10)

```ts
db.prepare(
    "UPDATE commercial_documents SET selling_unit_id=? WHERE id=? AND selling_unit_id IS NULL AND kind='ORDER' AND is_orc=0",
  ).run(new BusinessUnitService(db).resolve(actor).id, id)
```


<a id="src-worker-commercial-orders-sources-ts-811"></a>

### stockPlan · [worker/commercial-orders/sources.ts:16](../../src/worker/commercial-orders/sources.ts#L16)

```ts
db
    .prepare('SELECT selling_unit_id id FROM commercial_documents WHERE id=?')
    .get(id)
```


<a id="src-worker-commercial-orders-sources-ts-1114"></a>

### stockPlan · [worker/commercial-orders/sources.ts:22](../../src/worker/commercial-orders/sources.ts#L22)

```ts
db
      .prepare('SELECT id,name FROM locations WHERE active=1 ORDER BY is_default DESC,name')
      .all()
```


<a id="src-worker-commercial-orders-sources-ts-1319"></a>

### stockPlan · [worker/commercial-orders/sources.ts:26](../../src/worker/commercial-orders/sources.ts#L26)

```ts
db
    .prepare(
      `SELECT l.id lineId,o.location_id locationId,o.unit_id unitId,o.route FROM order_sources o JOIN commercial_lines l ON l.id=o.line_id WHERE l.document_id=?`,
    )
    .all(id)
```


<a id="src-worker-commercial-orders-sources-ts-1555"></a>

### stockPlan · [worker/commercial-orders/sources.ts:32](../../src/worker/commercial-orders/sources.ts#L32)

```ts
db
      .prepare(
        'SELECT l.id FROM commercial_lines l JOIN products p ON p.id=l.product_id WHERE l.document_id=? AND p.track_stock=1',
      )
      .all(id)
```


<a id="src-worker-commercial-orders-sources-ts-1781"></a>

### stockPlan · [worker/commercial-orders/sources.ts:38](../../src/worker/commercial-orders/sources.ts#L38)

```ts
db
    .prepare(
      `SELECT l.id lineId,b.location_id locationId,b.quantity_base-
  coalesce((SELECT sum(r.quantity_base) FROM stock_reservations r JOIN commercial_lines other ON other.id=r.line_id
   WHERE other.product_id=l.product_id AND r.location_id=b.location_id AND r.line_id<>l.id),0) available,
  coalesce((SELECT sum(quantity_base) FROM stock_reservations WHERE line_id=l.id AND location_id=b.location_id),0) reserved
  FROM commercial_lines l JOIN location_inventory_balances b ON b.product_id=l.product_id
  WHERE l.document_id=? AND b.location_id IN (SELECT value FROM json_each(?))`,
    )
    .all(id, JSON.stringify(locations.map((l) => l.id)))
```


<a id="src-worker-commercial-orders-sources-ts-2712"></a>

### setSources · [worker/commercial-orders/sources.ts:60](../../src/worker/commercial-orders/sources.ts#L60)

```ts
db
        .prepare(
          "UPDATE commercial_documents SET revision=revision+1 WHERE id=? AND kind='ORDER' AND is_orc=0 AND revision=? AND status IN ('DRAFT','CONFIRMED','PARTIAL')",
        )
        .run(id, revision)
```


<a id="src-worker-commercial-orders-sources-ts-3361"></a>

### setSources · [worker/commercial-orders/sources.ts:74](../../src/worker/commercial-orders/sources.ts#L74)

```ts
db
        .prepare(
          `SELECT l.id FROM commercial_lines l WHERE l.document_id=? AND l.quantity_base>
     coalesce((SELECT sum(i.quantity_base) FROM sale_items i JOIN sales s ON s.id=i.sale_id WHERE i.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0)`,
        )
        .all(id)
```


<a id="src-worker-commercial-orders-sources-ts-4383"></a>

### setSources · [worker/commercial-orders/sources.ts:94](../../src/worker/commercial-orders/sources.ts#L94)

```ts
db
            .prepare('SELECT 1 FROM stock_reservations WHERE line_id=? AND location_id<>?')
            .get(source.lineId, source.locationId)
```


<a id="src-worker-commercial-orders-sources-ts-4698"></a>

### setSources · [worker/commercial-orders/sources.ts:102](../../src/worker/commercial-orders/sources.ts#L102)

```ts
db.prepare(
          `INSERT INTO order_sources VALUES(?,?,?,?) ON CONFLICT(line_id) DO UPDATE SET unit_id=excluded.unit_id,location_id=excluded.location_id,route=excluded.route`,
        ).run(source.lineId, source.unitId, source.locationId, source.route)
```
