import { randomUUID } from 'node:crypto';
import { CashService } from '../../src/worker/operations/cash';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { CustomerService } from '../../src/worker/customers/service';
import { StockService } from '../../src/worker/stock/service';
import { DraftRepository } from '../../src/worker/drafts';
import { SalesService } from '../../src/worker/sales/service';
import { PriceListService } from '../../src/worker/pricing/price-lists';
import { PromotionService } from '../../src/worker/promotions/service';
import { Application } from '../../src/worker/application';

test('operaciones de listas exigen módulo activo y conservan revisión', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });
    const app = new Application(db, auth);
    const input = {
      name: 'Comercios',
      active: true,
      validFrom: null,
      validUntil: null,
      allowPromotion: false,
      items: [],
    };
    expect(() =>
      app.dispatch('priceLists.save' as never, input as never, grant.sessionToken),
    ).toThrow();
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('CUSTOMER_PRICE_LISTS',1,'2026-01-01')",
    ).run();
    const saved = app.dispatch('priceLists.save' as never, input as never, grant.sessionToken) as {
      id: string;
      revision: number;
    };
    expect(saved.revision).toBe(1);
    expect(
      app.dispatch(
        'priceLists.save' as never,
        {
          mode: 'PATCH',
          id: saved.id,
          expectedRevision: 1,
          name: 'Actualizada',
          active: true,
          validFrom: null,
          validUntil: null,
          allowPromotion: false,
          upsert: [],
          remove: [],
        } as never,
        grant.sessionToken,
      ),
    ).toMatchObject({ revision: 2 });
    expect(app.dispatch('priceLists.list' as never, {} as never, grant.sessionToken)).toMatchObject(
      { items: [{ id: saved.id, name: 'Actualizada' }] },
    );
  } finally {
    db.close();
  }
});

test('editar una página conserva los artículos que no se cargaron y rechaza revisión vencida', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('CUSTOMER_PRICE_LISTS',1,'2026-01-01')",
    ).run();
    const catalog = new CatalogRepository(db);
    const products = Array.from({ length: 105 }, (_, index) =>
      catalog.save({
        sku: `PAGE-${index}`,
        barcode: null,
        name: `Producto ${index}`,
        category: null,
        saleUnit: 'UNIT',
        priceCents: 100,
        active: true,
        trackStock: false,
        minStockBase: 0,
      }),
    );
    const app = new Application(db, auth);
    const created = app.dispatch(
      'priceLists.save' as never,
      {
        name: 'Grande',
        active: true,
        validFrom: null,
        validUntil: null,
        allowPromotion: false,
        items: products.map((p) => ({ productId: p.id, presentationId: null, priceCents: 90 })),
      } as never,
      grant.sessionToken,
    ) as { id: string; revision: number };
    const service = new PriceListService(db);
    const first = service.detail(created.id, grant.user);
    expect(first.items).toHaveLength(100);
    expect(first.nextCursor).not.toBeNull();
    const unseen = service.detail(created.id, grant.user, first.nextCursor!).items;
    const patch = {
      mode: 'PATCH',
      id: created.id,
      expectedRevision: 1,
      name: 'Grande',
      active: true,
      validFrom: null,
      validUntil: null,
      allowPromotion: false,
      upsert: [],
      remove: [first.items[0]!.id],
    };
    expect(
      app.dispatch('priceLists.save' as never, patch as never, grant.sessionToken),
    ).toMatchObject({ revision: 2 });
    expect(service.detail(created.id, grant.user, first.nextCursor!).items).toEqual(unseen);
    expect(() =>
      app.dispatch('priceLists.save' as never, patch as never, grant.sessionToken),
    ).toThrow('cambió');
    expect(
      db.prepare('SELECT count(*) AS n FROM price_list_items WHERE list_id=?').get(created.id),
    ).toEqual({ n: 104 });
  } finally {
    db.close();
  }
});

test('lista de precios se guarda con revisión y auditoría sin perder historial ante conflicto', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'L01',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const service = new PriceListService(db);
    const input = {
      name: 'Mayorista',
      active: true,
      validFrom: '2026-01-01',
      validUntil: '2026-12-31',
      allowPromotion: false,
      items: [{ productId: product.id, presentationId: null, priceCents: 90 }],
    };
    const created = service.save(input, owner);
    expect(service.list({ limit: 1 }, owner).items).toMatchObject([
      { id: created.id, name: 'Mayorista' },
    ]);
    expect(service.detail(created.id, owner)).toMatchObject({
      id: created.id,
      items: [{ productId: product.id, productName: 'Producto', priceCents: 90 }],
    });
    expect(() => service.list({ limit: 1 }, { ...owner, role: 'SELLER' })).toThrow('responsable');
    expect(service.prices(created.id, '2026-06-01', [product.id])?.prices[0]?.priceCents).toBe(90);
    const second = new CatalogRepository(db).save({
      sku: 'L02',
      barcode: null,
      name: 'Otro',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const changed = service.patch(
      {
        id: created.id,
        expectedRevision: 1,
        name: 'Mayorista',
        active: true,
        validFrom: '2026-01-01',
        validUntil: '2026-12-31',
        allowPromotion: false,
        upsert: [{ productId: second.id, presentationId: null, priceCents: 70 }],
        remove: [],
      },
      owner,
    );
    expect(changed.revision).toBe(2);
    expect(service.detail(created.id, owner).items).toHaveLength(2);
    expect(() =>
      service.patch(
        {
          id: created.id,
          expectedRevision: 1,
          name: 'Mayorista',
          active: true,
          validFrom: null,
          validUntil: null,
          allowPromotion: false,
          upsert: [],
          remove: [],
        },
        owner,
      ),
    ).toThrow('cambió');
    db.prepare('DELETE FROM price_list_items WHERE list_id=? AND product_id=?').run(
      created.id,
      second.id,
    );
    db.prepare('UPDATE price_lists SET revision=1 WHERE id=?').run(created.id);
    expect(service.prices(created.id, '2027-01-01', [product.id])).toBeNull();
    const updated = service.save(
      {
        ...input,
        id: created.id,
        expectedRevision: 1,
        items: [{ productId: product.id, presentationId: null, priceCents: 80 }],
      },
      owner,
    );
    expect(updated.revision).toBe(2);
    expect(() => service.save({ ...input, id: created.id, expectedRevision: 1 }, owner)).toThrow(
      'cambió',
    );
    expect(service.prices(created.id, '2026-06-01', [product.id])?.prices[0]?.priceCents).toBe(80);
    expect(() =>
      service.save(
        {
          ...input,
          id: created.id,
          expectedRevision: 2,
          items: [{ productId: randomUUID(), presentationId: null, priceCents: 5 }],
        },
        owner,
      ),
    ).toThrow();
    expect(service.prices(created.id, '2026-06-01', [product.id])?.prices[0]?.priceCents).toBe(80);
    expect(
      db.prepare("SELECT count(*) AS n FROM audit_events WHERE operation='priceLists.save'").get(),
    ).toEqual({ n: 2 });
    expect(() =>
      service.save(
        { ...input, items: [{ productId: randomUUID(), presentationId: null, priceCents: 90 }] },
        owner,
      ),
    ).toThrow();
    expect(() => service.save(input, { ...owner, role: 'SELLER' })).toThrow('responsable');
  } finally {
    db.close();
  }
});

test('cotización y venta resuelven el precio vigente de la lista del cliente', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });
    const owner = grant.user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'L03',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const customers = new CustomerService(db, new CashService(db));
    const customer = customers.save({ name: 'Cliente', phone: null, email: null, notes: null });
    const lists = new PriceListService(db);
    const list = lists.save(
      {
        name: 'Mayorista',
        active: true,
        validFrom: null,
        validUntil: null,
        allowPromotion: false,
        items: [{ productId: product.id, presentationId: null, priceCents: 90 }],
      },
      owner,
    );
    lists.assignToCustomer(customer.id, list.id, customer.revision, owner);
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('CUSTOMER_PRICE_LISTS',1,'2026-01-01')",
    ).run();
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
      () => true,
      undefined,
      () => false,
      undefined,
      () => false,
      customers,
    );
    const draft = {
      checkoutKey: randomUUID(),
      discount: { type: 'NONE' as const },
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 2,
          expectedProductRevision: product.revision,
          expectedPriceCents: 100,
        },
      ],
    };
    const quote = sales.quoteForCustomer(draft, customer.id);
    expect(quote.totalCents).toBe(180);
    const application = new Application(db, auth);
    expect(
      application.dispatch(
        'sales.quote',
        { ...draft, customerId: customer.id },
        grant.sessionToken,
      ),
    ).toMatchObject({ totalCents: 180 });
    expect(application.dispatch('sales.quote', draft, grant.sessionToken)).toMatchObject({
      totalCents: 200,
    });
    lists.save(
      {
        name: 'Mayorista',
        active: true,
        validFrom: null,
        validUntil: null,
        allowPromotion: false,
        items: [{ productId: product.id, presentationId: null, priceCents: 95 }],
        id: list.id,
        expectedRevision: 1,
      },
      owner,
    );
    expect(() =>
      sales.complete(
        {
          ...draft,
          customerId: customer.id,
          expectedQuoteHash: quote.quoteHash,
          payments: [{ method: 'TRANSFER', amountCents: 180 }],
        },
        owner,
      ),
    ).toThrow();
    lists.save(
      {
        name: 'Mayorista',
        active: true,
        validFrom: null,
        validUntil: null,
        allowPromotion: false,
        items: [{ productId: product.id, presentationId: null, priceCents: 90 }],
        id: list.id,
        expectedRevision: 2,
      },
      owner,
    );
    const refreshedQuote = sales.quoteForCustomer(draft, customer.id);
    const sale = sales.complete(
      {
        ...draft,
        customerId: customer.id,
        expectedQuoteHash: refreshedQuote.quoteHash,
        payments: [{ method: 'TRANSFER', amountCents: 180 }],
      },
      owner,
    );
    expect(sale.totalCents).toBe(180);
    expect(sale.items[0]?.unitPriceCents).toBe(90);
  } finally {
    db.close();
  }
});

test('lista predeterminada del cliente se controla por revisión y se desactiva por vigencia', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'L02',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const customer = new CustomerService(db, new CashService(db)).save({
      name: 'Cliente',
      phone: null,
      email: null,
      notes: null,
    });
    const service = new PriceListService(db);
    const list = service.save(
      {
        name: 'Local',
        active: true,
        validFrom: '2026-01-01',
        validUntil: '2026-12-31',
        allowPromotion: false,
        items: [{ productId: product.id, presentationId: null, priceCents: 90 }],
      },
      owner,
    );
    const revision = service.assignToCustomer(customer.id, list.id, customer.revision, owner);
    expect(
      service.pricesForCustomer(customer.id, '2026-10-01', [product.id])?.prices[0]?.priceCents,
    ).toBe(90);
    expect(service.pricesForCustomer(customer.id, '2027-01-01', [product.id])).toBeNull();
    expect(() => service.assignToCustomer(customer.id, null, customer.revision, owner)).toThrow(
      'cambió',
    );
    service.assignToCustomer(customer.id, null, revision, owner);
    expect(service.pricesForCustomer(customer.id, '2026-10-01', [product.id])).toBeNull();
  } finally {
    db.close();
  }
});

test('promoción sólo acumula cuando la lista del cliente lo permite', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'L04',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const customers = new CustomerService(db, new CashService(db));
    const customer = customers.save({ name: 'Cliente', phone: null, email: null, notes: null });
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
      owner,
    );
    const lists = new PriceListService(db);
    const input = {
      name: 'Mayorista',
      active: true,
      validFrom: null,
      validUntil: null,
      allowPromotion: false,
      items: [{ productId: product.id, presentationId: null, priceCents: 90 }],
    };
    const list = lists.save(input, owner);
    lists.assignToCustomer(customer.id, list.id, customer.revision, owner);
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('CUSTOMER_PRICE_LISTS',1,'2026-01-01')",
    ).run();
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
      customers,
    );
    const draft = {
      checkoutKey: randomUUID(),
      discount: { type: 'NONE' as const },
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 1,
          expectedProductRevision: product.revision,
          expectedPriceCents: 100,
        },
      ],
    };
    expect(sales.quoteForCustomer(draft, customer.id).totalCents).toBe(90);
    lists.save({ ...input, id: list.id, expectedRevision: 1, allowPromotion: true }, owner);
    expect(sales.quoteForCustomer(draft, customer.id).totalCents).toBe(81);
  } finally {
    db.close();
  }
});

test('un responsable inactivo no puede consultar ni modificar listas', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new PriceListService(db);
    const input = {
      name: 'Lista',
      active: true,
      validFrom: null,
      validUntil: null,
      allowPromotion: false,
      items: [],
    };
    const created = service.save(input, owner);
    const inactive = { ...owner, active: false };
    expect(() => service.list({}, inactive)).toThrow('responsable');
    expect(() => service.detail(created.id, inactive)).toThrow('responsable');
    expect(() => service.save(input, inactive)).toThrow('responsable');
    expect(() => service.assignToCustomer(randomUUID(), null, 1, inactive)).toThrow('responsable');
  } finally {
    db.close();
  }
});
