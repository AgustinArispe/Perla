# Consultas · sales

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-sales-service-ts-3098"></a>

### detail · [worker/sales/service.ts:65](../../src/worker/sales/service.ts#L65)

```ts
this.db.prepare(`${summarySql} WHERE id=?`).get(id)
```


<a id="src-worker-sales-service-ts-3281"></a>

### detail · [worker/sales/service.ts:67](../../src/worker/sales/service.ts#L67)

```ts
this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='product_presentations'")
      .get()
```


<a id="src-worker-sales-service-ts-3409"></a>

### detail · [worker/sales/service.ts:70](../../src/worker/sales/service.ts#L70)

```ts
this.db
          .prepare(
            'SELECT id,presentation_id AS presentationId,presentation_revision AS revision,presentation_factor_base AS factorBase,presentation_count AS count,presentation_price_cents AS priceCents FROM sale_items WHERE sale_id=? AND presentation_id IS NOT NULL',
          )
          .all(id)
```


<a id="src-worker-sales-service-ts-4258"></a>

### detail · [worker/sales/service.ts:95](../../src/worker/sales/service.ts#L95)

```ts
this.db
      .prepare('SELECT discount_json,actor_user_id,actor_name FROM sale_orders WHERE id=?')
      .get(id)
```


<a id="src-worker-sales-service-ts-4521"></a>

### detail · [worker/sales/service.ts:104](../../src/worker/sales/service.ts#L104)

```ts
this.db
        .prepare(
          'SELECT customer_id AS customerId,customer_name AS customerName,on_account_cents AS onAccountCents FROM sale_orders WHERE id=?',
        )
        .get(id)
```


<a id="src-worker-sales-service-ts-5053"></a>

### detail · [worker/sales/service.ts:118](../../src/worker/sales/service.ts#L118)

```ts
this.db
            .prepare('SELECT promotions_json AS value FROM sale_orders WHERE id=?')
            .get(id)
```


<a id="src-worker-sales-service-ts-5263"></a>

### detail · [worker/sales/service.ts:124](../../src/worker/sales/service.ts#L124)

```ts
this.db
          .prepare(
            'SELECT id,line_id AS lineId,product_id AS productId,sku,barcode,name,unit,unit_price_cents AS unitPriceCents,quantity_base AS quantityBase,gross_cents AS grossCents,discount_cents AS discountCents,promotion_discount_cents AS promotionDiscountCents,manual_discount_cents AS manualDiscountCents,net_cents AS netCents,cost_method AS costMethod,cost_rate_micros_per_base AS costRateMicrosPerBase,cost_cents AS costCents,cost_effective_at_utc AS costEffectiveAt,category_name AS categoryName FROM sale_order_items WHERE sale_id=? ORDER BY position',
          )
          .all(id)
```


<a id="src-worker-sales-service-ts-6092"></a>

### detail · [worker/sales/service.ts:134](../../src/worker/sales/service.ts#L134)

```ts
this.db
          .prepare(
            'SELECT method,amount_cents AS amountCents,tendered_cents AS tenderedCents,change_cents AS changeCents FROM sale_order_payments WHERE sale_id=? ORDER BY position',
          )
          .all(id)
```


<a id="src-worker-sales-service-ts-6579"></a>

### detail · [worker/sales/service.ts:144](../../src/worker/sales/service.ts#L144)

```ts
this.db
        .prepare(
          'SELECT kind,reason,created_at_utc AS createdAt,clock_warning AS clockWarning FROM sale_order_events WHERE sale_id=? ORDER BY rowid',
        )
        .all(id)
```


<a id="src-worker-sales-service-ts-6882"></a>

### findByCheckoutKey · [worker/sales/service.ts:152](../../src/worker/sales/service.ts#L152)

```ts
this.db
      .prepare('SELECT id FROM sale_orders WHERE checkout_key=?')
      .get(IdSchema.parse(key))
```


<a id="src-worker-sales-service-ts-8823"></a>

### quoteAt · [worker/sales/service.ts:203](../../src/worker/sales/service.ts#L203)

```ts
this.db
            .prepare(
              "SELECT enabled FROM business_features WHERE feature_key='PRODUCT_PRESENTATIONS'",
            )
            .get()
```


<a id="src-worker-sales-service-ts-9152"></a>

### quoteAt · [worker/sales/service.ts:211](../../src/worker/sales/service.ts#L211)

```ts
this.db
        .prepare(
          `SELECT id,product_id,factor_base,revision,active,price_cents FROM product_presentations WHERE id IN (${presentationIds.map(() => '?').join(',')})`,
        )
        .all(...presentationIds)
```


<a id="src-worker-sales-service-ts-10295"></a>

### quoteAt · [worker/sales/service.ts:244](../../src/worker/sales/service.ts#L244)

```ts
this.db
          .prepare("SELECT enabled FROM business_features WHERE feature_key='CUSTOMER_PRICE_LISTS'")
          .get()
```


<a id="src-worker-sales-service-ts-17279"></a>

### completeForOrder · [worker/sales/service.ts:422](../../src/worker/sales/service.ts#L422)

```ts
this.db
      .prepare(
        "SELECT customer_id FROM commercial_documents WHERE id=? AND kind='ORDER' AND status IN ('CONFIRMED','PARTIAL')",
      )
      .get(orderId)
```


<a id="src-worker-sales-service-ts-17746"></a>

### completeForOrder · [worker/sales/service.ts:431](../../src/worker/sales/service.ts#L431)

```ts
this.db
        .prepare(
          'SELECT product_id,unit_price_cents FROM commercial_lines WHERE id=? AND document_id=?',
        )
        .get(line.lineId, orderId)
```


<a id="src-worker-sales-service-ts-18772"></a>

### completeInternal · [worker/sales/service.ts:454](../../src/worker/sales/service.ts#L454)

```ts
this.db
          .prepare('SELECT id,payload_hash FROM sale_orders WHERE checkout_key=?')
          .get(input.checkoutKey)
```


<a id="src-worker-sales-service-ts-19323"></a>

### completeInternal · [worker/sales/service.ts:467](../../src/worker/sales/service.ts#L467)

```ts
this.db
              .prepare(
                'SELECT business_unit_id id,business_unit_name name FROM prepared_orders WHERE id=?',
              )
              .get(input.preparedOrderId)
```


<a id="src-worker-sales-service-ts-21888"></a>

### completeInternal · [worker/sales/service.ts:518](../../src/worker/sales/service.ts#L518)

```ts
this.db.prepare('SELECT COALESCE(MAX(number),0)+1 AS n FROM sale_orders').get()
```


<a id="src-worker-sales-service-ts-22029"></a>

### completeInternal · [worker/sales/service.ts:522](../../src/worker/sales/service.ts#L522)

```ts
this.db
          .prepare(
            'INSERT INTO sales (id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json,customer_id,customer_name,on_account_cents,location_id,business_unit_id,business_unit_name) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            number,
            input.checkoutKey,
            payloadHash,
            'COMPLETED',
            now,
            date,
            date.slice(0, 7),
            totals.subtotalCents,
            totals.discountCents,
            totals.totalCents,
            JSON.stringify(input.discount),
            customer?.id ?? null,
            customer?.name ?? null,
            input.onAccountCents,
            input.locationId ?? null,
            unit.id,
            unit.name,
          )
```


<a id="src-worker-sales-service-ts-23727"></a>

### completeInternal · [worker/sales/service.ts:563](../../src/worker/sales/service.ts#L563)

```ts
this.db
            .prepare(
              'INSERT INTO sale_items (id,sale_id,line_id,position,product_id,sku,barcode,name,unit,unit_price_cents,quantity_base,gross_cents,discount_cents,net_cents,cost_method,cost_rate_micros_per_base,cost_cents,cost_effective_at_utc,category_name) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            )
            .run(
              itemId,
              id,
              line.lineId,
              i,
              p.id,
              p.sku,
              p.barcode,
              p.name,
              p.saleUnit,
              line.presentation ? p.priceCents : pricingLines[i]!.priceCents,
              line.quantityBase,
              amount.grossCents,
              amount.discountCents,
              amount.netCents,
              cost?.method ?? null,
              cost?.rateMicrosPerBase ?? null,
              cost ? costForQuantity(line.quantityBase, cost.rateMicrosPerBase) : null,
              cost?.effectiveAt ?? null,
              p.category,
            )
```


<a id="src-worker-sales-service-ts-25186"></a>

### completeInternal · [worker/sales/service.ts:601](../../src/worker/sales/service.ts#L601)

```ts
this.db
            .prepare(
              'UPDATE sale_items SET promotion_discount_cents=?,manual_discount_cents=? WHERE id=?',
            )
            .run(
              promotionResult ? amount.discountCents : 0,
              promotionResult ? 0 : amount.discountCents,
              itemId,
            )
```


<a id="src-worker-sales-service-ts-26917"></a>

### completeInternal · [worker/sales/service.ts:645](../../src/worker/sales/service.ts#L645)

```ts
this.db
              .prepare('INSERT INTO sale_promotions VALUES (?,?,?,?,?,?,?)')
              .run(
                salePromotionId,
                id,
                application.promotionId,
                application.name,
                application.revision,
                application.discountCents,
                snapshot,
              )
```


<a id="src-worker-sales-service-ts-27350"></a>

### completeInternal · [worker/sales/service.ts:657](../../src/worker/sales/service.ts#L657)

```ts
this.db
                .prepare('INSERT INTO sale_promotion_allocations VALUES (?,?,?,?)')
                .run(
                  salePromotionId,
                  saleItemIds.get(allocation.lineId)!,
                  allocation.quantityBase,
                  allocation.discountCents,
                )
```


<a id="src-worker-sales-service-ts-27723"></a>

### completeInternal · [worker/sales/service.ts:667](../../src/worker/sales/service.ts#L667)

```ts
this.db
            .prepare('UPDATE sales SET promotions_json=? WHERE id=?')
            .run(JSON.stringify(snapshots), id)
```


<a id="src-worker-sales-service-ts-27963"></a>

### completeInternal · [worker/sales/service.ts:673](../../src/worker/sales/service.ts#L673)

```ts
this.db
            .prepare(
              'INSERT INTO sale_payments(id,sale_id,position,method,amount_cents,tendered_cents,change_cents) VALUES (?,?,?,?,?,?,?)',
            )
            .run(paymentId, id, i, p.method, p.amountCents, p.tenderedCents ?? null, p.changeCents)
```


<a id="src-worker-sales-service-ts-28626"></a>

### completeInternal · [worker/sales/service.ts:689](../../src/worker/sales/service.ts#L689)

```ts
this.db
            .prepare("DELETE FROM drafts WHERE document_type='SALE' AND id=?")
            .run(actor?.id ?? 'main')
```


<a id="src-worker-sales-service-ts-30193"></a>

### event · [worker/sales/service.ts:744](../../src/worker/sales/service.ts#L744)

```ts
this.db
      .prepare(
        'SELECT MAX(t) AS last FROM (SELECT MAX(created_at_utc) AS t FROM sale_order_events UNION ALL SELECT MAX(created_at_utc) FROM stock_movements)',
      )
      .get()
```


<a id="src-worker-sales-service-ts-30589"></a>

### event · [worker/sales/service.ts:753](../../src/worker/sales/service.ts#L753)

```ts
this.db
      .prepare(
        'INSERT INTO sale_events (id,sale_id,kind,reason,operation_key,payload_hash,created_at_utc,clock_warning) VALUES (?,?,?,?,?,?,?,?)',
      )
      .run(randomUUID(), saleId, kind, reason, key, payloadHash, now, warning)
```


<a id="src-worker-sales-service-ts-30953"></a>

### previewVoid · [worker/sales/service.ts:762](../../src/worker/sales/service.ts#L762)

```ts
this.db
        .prepare(
          `SELECT DISTINCT s.product_id AS productId,i.name FROM stock_movements s JOIN sale_order_items i ON i.id=s.sale_item_id WHERE s.sale_id=? AND s.kind='SALE' AND EXISTS (SELECT 1 FROM stock_movements c WHERE c.product_id=s.product_id AND c.sequence>s.sequence AND c.kind IN ('OPENING','ADJUSTMENT'))`,
        )
        .all(saleId)
```


<a id="src-worker-sales-service-ts-31565"></a>

### void · [worker/sales/service.ts:774](../../src/worker/sales/service.ts#L774)

```ts
this.db
          .prepare('SELECT sale_id,payload_hash FROM sale_order_events WHERE operation_key=?')
          .get(input.operationKey)
```


<a id="src-worker-sales-service-ts-32157"></a>

### void · [worker/sales/service.ts:787](../../src/worker/sales/service.ts#L787)

```ts
this.db.prepare("SELECT 1 FROM fiscal_invoices WHERE source_id=? AND environment='produccion' AND state IN ('PENDIENTE','AUTORIZADA')").get(sale.id)
```


<a id="src-worker-sales-service-ts-32557"></a>

### void · [worker/sales/service.ts:790](../../src/worker/sales/service.ts#L790)

```ts
this.db
          .prepare("SELECT COUNT(*) AS n FROM sale_returns WHERE sale_id=? AND status='CONFIRMED'")
          .get(sale.id)
```


<a id="src-worker-sales-service-ts-33179"></a>

### void · [worker/sales/service.ts:803](../../src/worker/sales/service.ts#L803)

```ts
this.db
          .prepare(
            "SELECT product_id,sale_item_id,delta_base,location_id FROM stock_movements WHERE sale_id=? AND kind='SALE' ORDER BY sequence",
          )
          .all(sale.id)
```


<a id="src-worker-sales-service-ts-33600"></a>

### void · [worker/sales/service.ts:815](../../src/worker/sales/service.ts#L815)

```ts
this.db
            .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='fund_movements'")
            .get()
```


<a id="src-worker-sales-service-ts-33761"></a>

### void · [worker/sales/service.ts:819](../../src/worker/sales/service.ts#L819)

```ts
this.db
            .prepare(
              'SELECT p.id,f.account_id accountId,p.amount_cents amountCents FROM sale_payments p JOIN fund_movements f ON f.sale_payment_id=p.id WHERE p.sale_id=?',
            )
            .all(sale.id)
```


<a id="src-worker-sales-service-ts-35398"></a>

### void · [worker/sales/service.ts:864](../../src/worker/sales/service.ts#L864)

```ts
this.db.prepare("UPDATE sales SET status='VOIDED' WHERE id=?").run(sale.id)
```


<a id="src-worker-sales-service-ts-37034"></a>

### list · [worker/sales/service.ts:910](../../src/worker/sales/service.ts#L910)

```ts
this.db.prepare(`SELECT COUNT(*) AS n FROM sale_orders${where}`).get(...args)
```


<a id="src-worker-sales-service-ts-37155"></a>

### list · [worker/sales/service.ts:912](../../src/worker/sales/service.ts#L912)

```ts
this.db
      .prepare(`${summarySql}${where} AND (? IS NULL OR number<?) ORDER BY number DESC LIMIT ?`)
      .all(...args, after, after, input.limit + 1)
```
