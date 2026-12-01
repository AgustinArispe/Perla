import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { DraftRepository } from '../../src/worker/drafts';
import { SalesService } from '../../src/worker/sales/service';
import { ReturnService } from '../../src/worker/returns/service';
import { PromotionService } from '../../src/worker/promotions/service';

test('combo con paquetes exige habilitación expresa y mantiene cantidades base', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const make = (sku: string) =>
      catalog.save({
        sku,
        barcode: null,
        name: `Producto ${sku}`,
        category: null,
        saleUnit: 'UNIT',
        priceCents: 100,
        active: true,
        trackStock: false,
        minStockBase: 0,
      });
    const a = make('COMBO-A'),
      b = make('COMBO-B');
    const pack = randomUUID();
    db.prepare('INSERT INTO product_presentations VALUES(?,?,?,?,?,?,?,?)').run(
      pack,
      a.id,
      'Caja 12',
      null,
      12,
      900,
      1,
      1,
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('PRODUCT_PRESENTATIONS',1,'2026-10-01')",
    ).run();
    const promotions = new PromotionService(db);
    const promo = promotions.save(
      {
        name: 'Combo',
        type: 'COMBO_PRICE',
        status: 'ACTIVE',
        priority: 10,
        startsAt: null,
        endsAt: null,
        productIds: [],
        categoryIds: [],
        brandIds: [],
        comboPriceCents: 800,
        components: [
          { productId: a.id, quantityBase: 1 },
          { productId: b.id, quantityBase: 1 },
        ],
      },
      actor,
    );
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
      () => true,
      undefined,
      () => false,
      promotions,
      () => true,
    );
    const draft = {
      checkoutKey: randomUUID(),
      discount: { type: 'NONE' as const },
      lines: [
        {
          lineId: randomUUID(),
          productId: a.id,
          quantityBase: 12,
          expectedProductRevision: a.revision,
          expectedPriceCents: 100,
          presentation: { id: pack, expectedRevision: 1, count: 1 },
        },
        {
          lineId: randomUUID(),
          productId: b.id,
          quantityBase: 1,
          expectedProductRevision: b.revision,
          expectedPriceCents: 100,
        },
      ],
    };
    expect(sales.quote(draft).totalCents).toBe(1000);
    const updated = promotions.save(
      {
        ...promo.input,
        id: promo.id,
        expectedRevision: promo.revision,
        type: 'COMBO_PRICE',
        comboPriceCents: 800,
        components: [
          { productId: a.id, quantityBase: 1 },
          { productId: b.id, quantityBase: 1 },
        ],
        appliesToPresentations: true,
      },
      actor,
    );
    const quote = sales.quote(draft);
    expect(quote.totalCents).toBe(800);
    // A missing combo component must not block an unrelated sale with mixed presentations.
    expect(
      sales.quote({
        ...draft,
        lines: [
          draft.lines[0]!,
          {
            ...draft.lines[1]!,
            productId: a.id,
            expectedProductRevision: a.revision,
            expectedPriceCents: 100,
          },
        ],
      }).totalCents,
    ).toBe(1000);
    expect(
      quote.promotions?.[0]?.allocations.find((item) => item.lineId === draft.lines[0]!.lineId)
        ?.quantityBase,
    ).toBe(12);
    promotions.save(
      {
        ...updated.input,
        id: updated.id,
        expectedRevision: updated.revision,
        type: 'COMBO_PRICE',
        comboPriceCents: 800,
        components: [
          { productId: a.id, quantityBase: 1 },
          { productId: b.id, quantityBase: 2 },
        ],
        appliesToPresentations: true,
      },
      actor,
    );
    expect(
      sales.quote({
        ...draft,
        lines: [
          ...draft.lines,
          {
            ...draft.lines[1]!,
            lineId: randomUUID(),
            productId: a.id,
            expectedProductRevision: a.revision,
          },
        ],
      }).totalCents,
    ).toBe(1100);
  } finally {
    db.close();
  }
});

test('precio por cantidad usa umbral y precio explícitos por paquete', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'QPACK',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const pack = randomUUID();
    db.prepare('INSERT INTO product_presentations VALUES(?,?,?,?,?,?,?,?)').run(
      pack,
      product.id,
      'Caja 12',
      null,
      12,
      900,
      1,
      1,
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('PRODUCT_PRESENTATIONS',1,'2026-10-01')",
    ).run();
    const promotions = new PromotionService(db);
    promotions.save(
      {
        name: 'Precio por caja',
        type: 'QUANTITY_PRICE',
        status: 'ACTIVE',
        priority: 10,
        startsAt: null,
        endsAt: null,
        productIds: [product.id],
        categoryIds: [],
        brandIds: [],
        thresholdBase: 2,
        specialPriceCents: 80,
        presentationThreshold: 2,
        presentationSpecialPriceCents: 700,
      },
      actor,
    );
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
      () => true,
      undefined,
      () => false,
      promotions,
      () => true,
    );
    const quote = sales.quote({
      checkoutKey: randomUUID(),
      discount: { type: 'NONE' },
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 24,
          expectedProductRevision: product.revision,
          expectedPriceCents: 100,
          presentation: { id: pack, expectedRevision: 1, count: 2 },
        },
      ],
    });
    expect(quote.totalCents).toBe(1400);
    expect(quote.promotions?.[0]?.allocations[0]?.quantityBase).toBe(24);
  } finally {
    db.close();
  }
});

test('3x2 de presentaciones requiere elección expresa y cuenta paquetes separados', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'P3X2',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const pack = randomUUID();
    db.prepare('INSERT INTO product_presentations VALUES(?,?,?,?,?,?,?,?)').run(
      pack,
      product.id,
      'Caja 12',
      null,
      12,
      900,
      1,
      1,
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('PRODUCT_PRESENTATIONS',1,'2026-10-01')",
    ).run();
    const promotions = new PromotionService(db);
    const promotion = promotions.save(
      {
        name: '3x2 cajas',
        type: 'X_FOR_Y',
        status: 'ACTIVE',
        priority: 10,
        startsAt: null,
        endsAt: null,
        productIds: [product.id],
        categoryIds: [],
        brandIds: [],
        buyQuantity: 3,
        payQuantity: 2,
      },
      actor,
    );
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
      () => true,
      undefined,
      () => false,
      promotions,
      () => true,
    );
    const draft = {
      checkoutKey: randomUUID(),
      discount: { type: 'NONE' as const },
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 36,
          expectedProductRevision: product.revision,
          expectedPriceCents: 100,
          presentation: { id: pack, expectedRevision: 1, count: 3 },
        },
      ],
    };
    expect(sales.quote(draft).totalCents).toBe(2700);
    promotions.save(
      {
        ...promotion.input,
        id: promotion.id,
        expectedRevision: promotion.revision,
        type: 'X_FOR_Y',
        buyQuantity: 3,
        payQuantity: 2,
        appliesToPresentations: true,
      },
      actor,
    );
    expect(sales.quote(draft).totalCents).toBe(1800);
    const splitPackagesAndLoose = sales.quote({
      ...draft,
      lines: [
        {
          ...draft.lines[0]!,
          quantityBase: 24,
          presentation: { id: pack, expectedRevision: 1, count: 2 },
        },
        {
          ...draft.lines[0]!,
          lineId: randomUUID(),
          quantityBase: 12,
          presentation: { id: pack, expectedRevision: 1, count: 1 },
        },
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 3,
          expectedProductRevision: product.revision,
          expectedPriceCents: 100,
        },
      ],
    });
    expect(splitPackagesAndLoose.totalCents).toBe(2900);
    expect(splitPackagesAndLoose.promotions).toHaveLength(1);
    const sale = sales.complete(
      {
        checkoutKey: randomUUID(),
        discount: { type: 'NONE' },
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            quantityBase: 36,
            expectedProductRevision: product.revision,
            expectedPriceCents: 100,
            presentation: { id: pack, expectedRevision: 1, count: 3 },
          },
        ],
        payments: [{ method: 'TRANSFER', amountCents: 1800 }],
      },
      actor,
    );
    expect(sale.totalCents).toBe(1800);
    expect(sale.promotions?.[0]?.allocations[0]?.quantityBase).toBe(36);
  } finally {
    db.close();
  }
});

test('venta por presentación captura cantidad, precio y factor sin permitir función apagada', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
    );
    const product = catalog.save({
      sku: 'PAQ',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const pack = randomUUID();
    db.prepare('INSERT INTO product_presentations VALUES(?,?,?,?,?,?,?,?)').run(
      pack,
      product.id,
      'Caja 12',
      null,
      12,
      900,
      1,
      1,
    );
    const input = {
      checkoutKey: randomUUID(),
      discount: { type: 'NONE' as const },
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 24,
          expectedProductRevision: product.revision,
          expectedPriceCents: 100,
          presentation: { id: pack, expectedRevision: 1, count: 2 },
        },
      ],
      payments: [{ method: 'TRANSFER' as const, amountCents: 1800 }],
    };
    expect(() => sales.complete(input, owner)).toThrow();
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('PRODUCT_PRESENTATIONS',1,'2026-10-01')",
    ).run();
    const sale = sales.complete(input, owner);
    expect(sale.totalCents).toBe(1800);
    expect(sale.items[0]!.presentation).toEqual({
      id: pack,
      revision: 1,
      factorBase: 12,
      count: 2,
      priceCents: 900,
    });
    expect(
      db
        .prepare(
          'SELECT presentation_factor_base AS factor,presentation_count AS count,presentation_price_cents AS price FROM sale_items WHERE sale_id=?',
        )
        .get(sale.id),
    ).toEqual({ factor: 12, count: 2, price: 900 });
    expect(sales.complete(input, owner).id).toBe(sale.id);
    const returned = new ReturnService(db, new StockService(db, catalog), sales).confirm(
      {
        saleId: sale.id,
        operationKey: randomUUID(),
        reason: 'Devolución',
        refundMethod: 'TRANSFER',
        items: [{ saleItemId: sale.items[0]!.id, quantityBase: 12, disposition: 'NONE' }],
      },
      owner,
    );
    expect(returned.totalCents).toBe(900);
    db.prepare('UPDATE product_presentations SET factor_base=6,revision=2 WHERE id=?').run(pack);
    expect(
      db
        .prepare(
          'SELECT presentation_factor_base AS factor,presentation_price_cents AS price FROM sale_items WHERE sale_id=?',
        )
        .get(sale.id),
    ).toEqual({ factor: 12, price: 900 });
    expect(() => sales.complete({ ...input, checkoutKey: randomUUID() }, owner)).toThrow(
      'Cambió la presentación',
    );
  } finally {
    db.close();
  }
});

test('una promoción porcentual aplica al precio de presentación y conserva unidades base', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'PROMO',
      barcode: null,
      name: 'Producto promoción',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const pack = randomUUID();
    db.prepare('INSERT INTO product_presentations VALUES(?,?,?,?,?,?,?,?)').run(
      pack,
      product.id,
      'Caja 12',
      null,
      12,
      900,
      1,
      1,
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('PRODUCT_PRESENTATIONS',1,'2026-10-01')",
    ).run();
    const promotions = new PromotionService(db);
    promotions.save(
      {
        name: '10%',
        type: 'PERCENT',
        status: 'ACTIVE',
        priority: 10,
        startsAt: null,
        endsAt: null,
        productIds: [product.id],
        categoryIds: [],
        brandIds: [],
        basisPoints: 1000,
      },
      actor,
    );
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
      () => true,
      undefined,
      () => false,
      promotions,
      () => true,
    );
    const sale = sales.complete(
      {
        checkoutKey: randomUUID(),
        discount: { type: 'NONE' },
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            quantityBase: 24,
            expectedProductRevision: product.revision,
            expectedPriceCents: 100,
            presentation: { id: pack, expectedRevision: 1, count: 2 },
          },
        ],
        payments: [{ method: 'TRANSFER', amountCents: 1620 }],
      },
      actor,
    );
    expect(sale.totalCents).toBe(1620);
    expect(sale.promotions?.[0]?.allocations[0]?.quantityBase).toBe(24);
  } finally {
    db.close();
  }
});

test('una presentación por peso sin precio propio redondea cada paquete de forma exacta', () => {
  const db = openDatabase(':memory:');
  try {
    const catalog = new CatalogRepository(db);
    const stock = new StockService(db, catalog);
    const sales = new SalesService(db, catalog, stock, new DraftRepository(db));
    const product = catalog.save({
      sku: 'KILO',
      barcode: null,
      name: 'Producto por peso',
      category: null,
      saleUnit: 'KG',
      priceCents: 1001,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const pack = randomUUID();
    db.prepare('INSERT INTO product_presentations VALUES(?,?,?,?,?,?,?,?)').run(
      pack,
      product.id,
      'Medio kilo',
      null,
      500,
      null,
      1,
      1,
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('PRODUCT_PRESENTATIONS',1,'2026-10-01')",
    ).run();
    const sale = sales.complete({
      checkoutKey: randomUUID(),
      discount: { type: 'NONE' },
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 1000,
          expectedProductRevision: product.revision,
          expectedPriceCents: 1001,
          presentation: { id: pack, expectedRevision: 1, count: 2 },
        },
      ],
      payments: [{ method: 'TRANSFER', amountCents: 1002 }],
    });
    expect(sale.totalCents).toBe(1002);
    expect(
      db
        .prepare('SELECT presentation_price_cents AS price FROM sale_items WHERE sale_id=?')
        .get(sale.id),
    ).toEqual({ price: 501 });
  } finally {
    db.close();
  }
});
