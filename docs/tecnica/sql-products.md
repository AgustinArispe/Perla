# Consultas · products

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-products-import-ts-2444"></a>

### preview · [worker/products/import.ts:78](../../src/worker/products/import.ts#L78)

```ts
this.db.prepare('SELECT id FROM import_batches WHERE source_hash=?').get(hash)
```


<a id="src-worker-products-import-ts-6961"></a>

### preview · [worker/products/import.ts:193](../../src/worker/products/import.ts#L193)

```ts
this.db
            .prepare('SELECT id,sku FROM products WHERE barcode=?')
            .get(input.barcode)
```


<a id="src-worker-products-import-ts-9282"></a>

### apply · [worker/products/import.ts:259](../../src/worker/products/import.ts#L259)

```ts
this.db
      .prepare('SELECT * FROM import_batches WHERE operation_key=?')
      .get(input.operationKey)
```


<a id="src-worker-products-import-ts-9432"></a>

### apply · [worker/products/import.ts:262](../../src/worker/products/import.ts#L262)

```ts
this.db
      .prepare('SELECT * FROM import_batches WHERE preview_token=?')
      .get(input.previewToken)
```


<a id="src-worker-products-import-ts-10216"></a>

### apply · [worker/products/import.ts:280](../../src/worker/products/import.ts#L280)

```ts
this.db
      .prepare('SELECT * FROM import_batches WHERE source_hash=?')
      .get(pending.preview.sourceHash)
```


<a id="src-worker-products-import-ts-11957"></a>

### apply · [worker/products/import.ts:321](../../src/worker/products/import.ts#L321)

```ts
this.db
          .prepare(
            "INSERT INTO import_batches (id,source_name,source_hash,preview_token,operation_key,status,rows_applied,created_at_utc) VALUES (?,?,?,?,?,'APPLIED',?,?)",
          )
          .run(
            id,
            pending.preview.sourceName,
            pending.preview.sourceHash,
            input.previewToken,
            input.operationKey,
            pending.entries.length,
            new Date().toISOString(),
          )
```


<a id="src-worker-products-presentation-snapshot-ts-710"></a>

### recordPresentationSnapshot · [worker/products/presentation-snapshot.ts:18](../../src/worker/products/presentation-snapshot.ts#L18)

```ts
db
    .prepare(
      'SELECT id,product_id,factor_base,revision,active FROM product_presentations WHERE id=?',
    )
    .get(presentationId)
```


<a id="src-worker-products-presentation-snapshot-ts-1437"></a>

### recordPresentationSnapshot · [worker/products/presentation-snapshot.ts:40](../../src/worker/products/presentation-snapshot.ts#L40)

```ts
db
    .prepare(
      `UPDATE ${table} SET presentation_id=?,presentation_revision=?,presentation_factor_base=?,presentation_count=?,presentation_price_cents=? WHERE id=? AND product_id=? AND quantity_base=? AND presentation_id IS NULL`,
    )
    .run(
      snapshot.presentationId,
      snapshot.presentationRevision,
      snapshot.factorBase,
      snapshot.presentationCount,
      snapshot.unitPriceCents,
      itemId,
      productId,
      snapshot.quantityBase,
    )
```


<a id="src-worker-products-presentations-ts-1320"></a>

### list · [worker/products/presentations.ts:47](../../src/worker/products/presentations.ts#L47)

```ts
this.db
      .prepare(
        `SELECT * FROM product_presentations WHERE product_id=? AND (? IS NULL OR name > ? OR (name = ? AND id > ?)) ORDER BY name,id LIMIT 101`,
      )
      .all(
        productId,
        after?.name ?? null,
        after?.name ?? null,
        after?.name ?? null,
        after?.id ?? null,
      )
```


<a id="src-worker-products-presentations-ts-2206"></a>

### save · [worker/products/presentations.ts:71](../../src/worker/products/presentations.ts#L71)

```ts
this.db.prepare('SELECT 1 FROM products WHERE id=?').get(input.productId)
```


<a id="src-worker-products-presentations-ts-2444"></a>

### save · [worker/products/presentations.ts:75](../../src/worker/products/presentations.ts#L75)

```ts
this.db
          .prepare(
            `UPDATE product_presentations SET name=?,barcode=?,factor_base=?,price_cents=?,active=?,revision=revision+1 WHERE id=? AND product_id=? AND revision=?`,
          )
          .run(
            input.name,
            input.barcode,
            input.factorBase,
            input.priceCents,
            Number(input.active),
            id,
            input.productId,
            input.expectedRevision,
          )
```


<a id="src-worker-products-presentations-ts-3057"></a>

### save · [worker/products/presentations.ts:92](../../src/worker/products/presentations.ts#L92)

```ts
this.db
          .prepare(
            'INSERT INTO product_presentations(id,product_id,name,barcode,factor_base,price_cents,active,revision) VALUES(?,?,?,?,?,?,?,1)',
          )
          .run(
            id,
            input.productId,
            input.name,
            input.barcode,
            input.factorBase,
            input.priceCents,
            Number(input.active),
          )
```


<a id="src-worker-products-presentations-ts-3543"></a>

### save · [worker/products/presentations.ts:107](../../src/worker/products/presentations.ts#L107)

```ts
this.db.prepare('SELECT * FROM product_presentations WHERE id=?').get(id)
```


<a id="src-worker-products-repository-ts-2917"></a>

### products · [worker/products/repository.ts:110](../../src/worker/products/repository.ts#L110)

```ts
db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='product_categories'")
        .get()
```


<a id="src-worker-products-repository-ts-3516"></a>

### get · [worker/products/repository.ts:124](../../src/worker/products/repository.ts#L124)

```ts
this.db.prepare(`${this.selectProducts()} WHERE p.id=?`).get(id)
```


<a id="src-worker-products-repository-ts-3771"></a>

### findBySku · [worker/products/repository.ts:129](../../src/worker/products/repository.ts#L129)

```ts
this.db
      .prepare(`${this.selectProducts()} WHERE p.sku=?`)
      .get(sku.toUpperCase().trim())
```


<a id="src-worker-products-repository-ts-4068"></a>

### findByBarcode · [worker/products/repository.ts:137](../../src/worker/products/repository.ts#L137)

```ts
this.db
          .prepare(
            `${this.selectProducts()} WHERE p.id=COALESCE((SELECT id FROM products WHERE barcode=?),(SELECT id FROM products WHERE internal_barcode=?))`,
          )
          .get(value, value)
```


<a id="src-worker-products-repository-ts-4320"></a>

### findByBarcode · [worker/products/repository.ts:142](../../src/worker/products/repository.ts#L142)

```ts
this.db.prepare(`${this.selectProducts()} WHERE p.barcode=?`).get(value)
```


<a id="src-worker-products-repository-ts-4818"></a>

### nextInternalBarcode · [worker/products/repository.ts:157](../../src/worker/products/repository.ts#L157)

```ts
this.db
      .prepare("SELECT next_value FROM barcode_sequences WHERE namespace='internal_ean13'")
      .get()
```


<a id="src-worker-products-repository-ts-5065"></a>

### nextInternalBarcode · [worker/products/repository.ts:161](../../src/worker/products/repository.ts#L161)

```ts
this.db
      .prepare(
        "UPDATE barcode_sequences SET next_value=next_value+1 WHERE namespace='internal_ean13'",
      )
      .run()
```


<a id="src-worker-products-repository-ts-5610"></a>

### labels · [worker/products/repository.ts:176](../../src/worker/products/repository.ts#L176)

```ts
this.db
      .prepare(
        `SELECT l.id,l.product_id,p.name AS product_name,l.barcode,l.status,l.created_at_utc,l.printed_at_utc FROM product_labels l JOIN products p ON p.id=l.product_id${where} ORDER BY l.created_at_utc DESC,l.id DESC`,
      )
      .all(...(input.status ? [input.status] : []))
```


<a id="src-worker-products-repository-ts-6709"></a>

### createLabel · [worker/products/repository.ts:205](../../src/worker/products/repository.ts#L205)

```ts
this.db
          .prepare(
            "INSERT INTO product_labels (id,product_id,barcode,status,created_at_utc) VALUES (?,?,?,'PENDING',?)",
          )
          .run(id, product.id, product.internalBarcode, now)
```


<a id="src-worker-products-repository-ts-7173"></a>

### markLabelPrinted · [worker/products/repository.ts:217](../../src/worker/products/repository.ts#L217)

```ts
this.db.prepare('SELECT status FROM product_labels WHERE id=?').get(id)
```


<a id="src-worker-products-repository-ts-7513"></a>

### markLabelPrinted · [worker/products/repository.ts:222](../../src/worker/products/repository.ts#L222)

```ts
this.db
          .prepare("UPDATE product_labels SET status='PRINTED',printed_at_utc=? WHERE id=?")
          .run(new Date().toISOString(), id)
```


<a id="src-worker-products-repository-ts-7996"></a>

### listTaxonomy · [worker/products/repository.ts:232](../../src/worker/products/repository.ts#L232)

```ts
this.db
      .prepare(
        `SELECT * FROM ${table}${includeInactive ? '' : ' WHERE active=1'} ORDER BY search_name,id`,
      )
      .all()
```


<a id="src-worker-products-repository-ts-8722"></a>

### saveTaxonomy · [worker/products/repository.ts:251](../../src/worker/products/repository.ts#L251)

```ts
this.db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(input.id)
```


<a id="src-worker-products-repository-ts-9137"></a>

### saveTaxonomy · [worker/products/repository.ts:259](../../src/worker/products/repository.ts#L259)

```ts
this.db
            .prepare(
              `UPDATE ${table} SET name=?,search_name=?,active=?,revision=revision+1,updated_at_utc=? WHERE id=? AND revision=?`,
            )
            .run(
              input.name,
              normalizeSearch(input.name),
              Number(input.active),
              now,
              input.id,
              input.expectedRevision,
            )
```


<a id="src-worker-products-repository-ts-9572"></a>

### saveTaxonomy · [worker/products/repository.ts:272](../../src/worker/products/repository.ts#L272)

```ts
this.db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(input.id)
```


<a id="src-worker-products-repository-ts-9719"></a>

### saveTaxonomy · [worker/products/repository.ts:276](../../src/worker/products/repository.ts#L276)

```ts
this.db
          .prepare(
            `INSERT INTO ${table} (id,name,search_name,active,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,1,?,?)`,
          )
          .run(id, input.name, normalizeSearch(input.name), Number(input.active), now, now)
```


<a id="src-worker-products-repository-ts-10017"></a>

### saveTaxonomy · [worker/products/repository.ts:282](../../src/worker/products/repository.ts#L282)

```ts
this.db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(id)
```


<a id="src-worker-products-repository-ts-10460"></a>

### resolveTaxonomy · [worker/products/repository.ts:295](../../src/worker/products/repository.ts#L295)

```ts
this.db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(id)
```


<a id="src-worker-products-repository-ts-10809"></a>

### resolveTaxonomy · [worker/products/repository.ts:303](../../src/worker/products/repository.ts#L303)

```ts
this.db
      .prepare(`SELECT * FROM ${table} WHERE search_name=?`)
      .get(searchName)
```


<a id="src-worker-products-repository-ts-11155"></a>

### hasUsage · [worker/products/repository.ts:312](../../src/worker/products/repository.ts#L312)

```ts
this.db
          .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?")
          .get(table)
```


<a id="src-worker-products-repository-ts-11279"></a>

### hasUsage · [worker/products/repository.ts:315](../../src/worker/products/repository.ts#L315)

```ts
this.db.prepare(`SELECT 1 FROM ${table} WHERE product_id=? LIMIT 1`).get(id)
```


<a id="src-worker-products-repository-ts-14857"></a>

### save · [worker/products/repository.ts:410](../../src/worker/products/repository.ts#L410)

```ts
this.db
            .prepare(
              this.taxonomyAvailable
                ? this.identificationAvailable
                  ? 'UPDATE products SET sku=?, barcode=?, internal_barcode=?, name=?, search_name=?, category=?, category_id=?, brand_id=?, sale_unit=?, price_cents=?, active=?, track_stock=?, min_stock_base=?, stock_initialized=?, revision=revision+1, updated_at_utc=? WHERE id=? AND revision=?'
                  : 'UPDATE products SET sku=?, barcode=?, name=?, search_name=?, category=?, category_id=?, brand_id=?, sale_unit=?, price_cents=?, active=?, track_stock=?, min_stock_base=?, stock_initialized=?, revision=revision+1, updated_at_utc=? WHERE id=? AND revision=?'
                : this.identificationAvailable
                  ? 'UPDATE products SET sku=?, barcode=?, internal_barcode=?, name=?, search_name=?, category=?, sale_unit=?, price_cents=?, active=?, track_stock=?, min_stock_base=?, stock_initialized=?, revision=revision+1, updated_at_utc=? WHERE id=? AND revision=?'
                  : 'UPDATE products SET sku=?, barcode=?, name=?, search_name=?, category=?, sale_unit=?, price_cents=?, active=?, track_stock=?, min_stock_base=?, stock_initialized=?, revision=revision+1, updated_at_utc=? WHERE id=? AND revision=?',
            )
            .run(...baseValues, initialized, now, id, input.expectedRevision)
```


<a id="src-worker-products-repository-ts-17722"></a>

### save · [worker/products/repository.ts:465](../../src/worker/products/repository.ts#L465)

```ts
this.db
            .prepare(
              this.taxonomyAvailable
                ? this.identificationAvailable
                  ? 'INSERT INTO products (sku,barcode,internal_barcode,name,search_name,category,category_id,brand_id,sale_unit,price_cents,active,track_stock,min_stock_base,id,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)'
                  : 'INSERT INTO products (sku,barcode,name,search_name,category,category_id,brand_id,sale_unit,price_cents,active,track_stock,min_stock_base,id,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)'
                : this.identificationAvailable
                  ? 'INSERT INTO products (sku,barcode,internal_barcode,name,search_name,category,sale_unit,price_cents,active,track_stock,min_stock_base,id,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)'
                  : 'INSERT INTO products (sku,barcode,name,search_name,category,sale_unit,price_cents,active,track_stock,min_stock_base,id,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?,?)',
            )
            .run(...baseValues, id, now, now)
```


<a id="src-worker-products-repository-ts-18968"></a>

### save · [worker/products/repository.ts:478](../../src/worker/products/repository.ts#L478)

```ts
this.db.prepare('UPDATE products SET vat_rate_id=? WHERE id=?').run(input.vatRateId,id)
```


<a id="src-worker-products-repository-ts-19110"></a>

### save · [worker/products/repository.ts:480](../../src/worker/products/repository.ts#L480)

```ts
this.db
            .prepare(
              "INSERT INTO product_labels (id,product_id,barcode,status,created_at_utc) VALUES (?,?,?,'PENDING',?)",
            )
            .run(randomUUID(), id, generatedInternal, now)
```


<a id="src-worker-products-repository-ts-21079"></a>

### search · [worker/products/repository.ts:537](../../src/worker/products/repository.ts#L537)

```ts
this.db
        .prepare(`SELECT COUNT(*) AS count FROM products p WHERE ${where}`)
        .get(...parameters)
```


<a id="src-worker-products-repository-ts-22087"></a>

### search · [worker/products/repository.ts:563](../../src/worker/products/repository.ts#L563)

```ts
this.db
      .prepare(
        `${this.selectProducts()} WHERE ${where}${after} ORDER BY p.search_name,p.id LIMIT ?`,
      )
      .all(...pageParameters, input.limit + 1)
```
