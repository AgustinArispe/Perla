# Consultas · notifications

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Buscar por tabla](consultas.md)

<a id="src-worker-notifications-service-ts-1600"></a>

### list · [worker/notifications/service.ts:38](../../src/worker/notifications/service.ts#L38)

```ts
this.db
        .prepare(
          `SELECT p.id,p.name,p.sale_unit unit,p.min_stock_base minimum,b.quantity_base quantity,
             COALESCE((SELECT MAX(m.created_at_utc) FROM stock_movements m WHERE m.product_id=p.id),p.updated_at_utc) changed
           FROM products p JOIN inventory_balances b ON b.product_id=p.id
           WHERE p.active=1 AND p.track_stock=1 AND p.stock_initialized=1 AND b.quantity_base<=p.min_stock_base
           ORDER BY b.quantity_base ASC,p.name ASC LIMIT 20`,
        )
        .all()
```


<a id="src-worker-notifications-service-ts-2900"></a>

### list · [worker/notifications/service.ts:63](../../src/worker/notifications/service.ts#L63)

```ts
this.db
        .prepare(
          `SELECT COUNT(*) count,MIN(expires_on) nearest,MAX(updated_at_utc) changed
           FROM inventory_lots
           WHERE status='ACTIVE' AND quantity_base>0 AND expires_on IS NOT NULL AND expires_on<=?`,
        )
        .get(limit)
```


<a id="src-worker-notifications-service-ts-3903"></a>

### list · [worker/notifications/service.ts:84](../../src/worker/notifications/service.ts#L84)

```ts
this.db
        .prepare(
          `SELECT s.id,t.name terminal,s.difference_cents difference,s.closed_at_utc closed
           FROM register_shifts s JOIN terminals t ON t.id=s.terminal_id
           WHERE s.status='CLOSED' AND s.difference_cents!=0
           ORDER BY s.closed_at_utc DESC LIMIT 5`,
        )
        .all()
```


<a id="src-worker-notifications-service-ts-4941"></a>

### list · [worker/notifications/service.ts:106](../../src/worker/notifications/service.ts#L106)

```ts
this.db
          .prepare(
            `SELECT COUNT(*) count,COALESCE(SUM(total_cents),0) net FROM sale_orders
             WHERE status='COMPLETED' AND business_date BETWEEN ? AND ?`,
          )
          .get(from, to)
```


<a id="src-worker-notifications-service-ts-5846"></a>

### list · [worker/notifications/service.ts:127](../../src/worker/notifications/service.ts#L127)

```ts
this.db
      .prepare('SELECT notification_key,signature FROM notification_reads WHERE user_id=?')
      .all(actor.id)
```


<a id="src-worker-notifications-service-ts-6763"></a>

### markRead · [worker/notifications/service.ts:140](../../src/worker/notifications/service.ts#L140)

```ts
this.db
      .prepare(
        `INSERT INTO notification_reads(user_id,notification_key,signature,read_at_utc) VALUES(?,?,?,?)
         ON CONFLICT(user_id,notification_key) DO UPDATE SET signature=excluded.signature,read_at_utc=excluded.read_at_utc`,
      )
      .run(actor.id, input.key, input.signature, new Date().toISOString())
```
