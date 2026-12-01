import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { CommercialOrderService } from '../../src/worker/commercial-orders/service';
import { CommercialDeliveryService } from '../../src/worker/commercial-orders/delivery';
import { StockService } from '../../src/worker/stock/service';
import { SalesService } from '../../src/worker/sales/service';
import { DraftRepository } from '../../src/worker/drafts';
import { DeliveryNoteService } from '../../src/worker/delivery-notes/service';
import { DraftReservations } from '../../src/worker/commercial-orders/reservations';
import { CustomerService } from '../../src/worker/customers/service';
import { CashService, type RegisterShift } from '../../src/worker/operations/cash';
import { LotService } from '../../src/worker/lots/service';
import { CommercialOrderQueries } from '../../src/worker/commercial-orders/queries';
import { Application } from '../../src/worker/application';
import { AdvanceService } from '../../src/worker/accounts/advances';
import { FeatureService } from '../../src/worker/features/service';

test('un usuario inactivo no puede crear documentos comerciales', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new CommercialOrderService(db);
    expect(() =>
      service.createOrder(
        {
          operationKey: randomUUID(),
          customerId: null,
          lines: [{ productId: randomUUID(), quantityBase: 1, unitPriceCents: 100 }],
        },
        { ...owner, active: false },
      ),
    ).toThrow(/permiso/i);
    expect(db.prepare('SELECT COUNT(*) AS n FROM commercial_documents').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('reducir un pedido confirmado exige liberar reservas y audita el motivo', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'RC01',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const service = new CommercialOrderService(db);
    const order = service.createOrder(
      {
        operationKey: randomUUID(),
        customerId: null,
        lines: [{ productId: product.id, quantityBase: 10, unitPriceCents: 100 }],
      },
      owner,
    );
    const confirmed = service.confirmOrder(order.id, order.revision, owner);
    const line = db
      .prepare('SELECT id FROM commercial_lines WHERE document_id=?')
      .get(order.id) as { id: string };
    const location = db.prepare('SELECT id FROM locations WHERE is_default=1').get() as {
      id: string;
    };
    db.prepare(
      'INSERT INTO stock_reservations(id,line_id,location_id,quantity_base) VALUES(?,?,?,?)',
    ).run(randomUUID(), line.id, location.id, 6);
    expect(() =>
      service.reduceLine(order.id, line.id, 5, confirmed.revision, 'Cambio acordado', owner),
    ).toThrow('Liberá');
    expect(
      db.prepare('SELECT quantity_base FROM commercial_lines WHERE id=?').get(line.id),
    ).toEqual({ quantity_base: 10 });
    db.prepare('UPDATE stock_reservations SET quantity_base=5 WHERE line_id=?').run(line.id);
    const reduced = service.reduceLine(
      order.id,
      line.id,
      5,
      confirmed.revision,
      'Cambio acordado',
      owner,
    );
    expect(reduced.revision).toBe(confirmed.revision + 1);
    expect(reduced.lines[0]?.quantityBase).toBe(5);
    expect(
      db
        .prepare(
          "SELECT reason FROM audit_events WHERE operation='commercial.order.reduce_line' AND entity_id=?",
        )
        .get(order.id),
    ).toEqual({ reason: 'Cambio acordado' });
    expect(() =>
      service.reduceLine(order.id, line.id, 4, confirmed.revision, 'Cambio acordado', owner),
    ).toThrow('cambió');
  } finally {
    db.close();
  }
});

test('no apaga pedidos cuando hay pedidos abiertos o reservas pendientes', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('CUSTOMER_ORDERS',1,?,'ACTIVE')",
    ).run(new Date().toISOString());
    const product = new CatalogRepository(db).save({
      sku: 'CIERRE',
      barcode: null,
      name: 'Producto cierre',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const orders = new CommercialOrderService(db);
    const order = orders.createOrder(
      {
        operationKey: randomUUID(),
        customerId: null,
        lines: [{ productId: product.id, quantityBase: 1, unitPriceCents: 100 }],
      },
      owner,
    );
    const features = new FeatureService(db);
    const disablingStock = {
      expectedRevision: features.status().revision,
      enabled: { STOCK_CONTROL: false },
    };
    expect(features.preview(disablingStock, owner).dependencies).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ feature: 'CUSTOMER_ORDERS', requires: 'STOCK_CONTROL' }),
      ]),
    );
    expect(() => features.change(disablingStock, owner)).toThrow(/stock/i);
    const changed = features.change(
      { expectedRevision: features.status().revision, enabled: { PRODUCT_LABELS: false } },
      owner,
    );
    expect(changed.enabled.CUSTOMER_ORDERS).toBe(true);
    const input = {
      expectedRevision: features.status().revision,
      enabled: { CUSTOMER_ORDERS: false },
    };
    expect(features.preview(input, owner).pending).toEqual(
      expect.arrayContaining([expect.objectContaining({ feature: 'CUSTOMER_ORDERS', count: 1 })]),
    );
    expect(() => features.change(input, owner)).toThrow(/pedido/i);
    orders.cancelOrder(order.id, order.revision, 'Cliente cancela', owner);
    expect(features.change(input, owner).enabled.CUSTOMER_ORDERS).toBe(false);
  } finally {
    db.close();
  }
});

test('una seña cubre entrega sin consumir límite de crédito y reintentos no duplican', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.prepare(
      "UPDATE business_features SET enabled=1 WHERE feature_key='DELIVERY_NOTES_SALES'",
    ).run();
    const customerId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,credit_enabled,credit_limit_cents,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,0,0,'now','now')",
    ).run(customerId);
    const advance = new AdvanceService(db).receive(
      {
        operationKey: randomUUID(),
        partyId: customerId,
        businessDate: '2026-11-01',
        direction: 'IN',
        method: 'TRANSFER',
        amountCents: 300,
      },
      owner,
    );
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'SENA',
      barcode: null,
      name: 'Producto seña',
      saleUnit: 'UNIT',
      priceCents: 200,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const orders = new CommercialOrderService(db);
    const order = orders.createOrder(
      {
        operationKey: randomUUID(),
        customerId,
        lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 200 }],
      },
      owner,
    );
    const confirmed = orders.confirmOrder(order.id, order.revision, owner);
    const line = db
      .prepare('SELECT id FROM commercial_lines WHERE document_id=?')
      .get(order.id) as { id: string };
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
      () => true,
      undefined,
      () => true,
      undefined,
      () => false,
      new CustomerService(db, new CashService(db)),
      () => true,
    );
    const delivery = new CommercialDeliveryService(db, sales, new DeliveryNoteService(db));
    const input = {
      orderId: order.id,
      expectedRevision: confirmed.revision,
      operationKey: randomUUID(),
      locationId: '00000000-0000-4000-8000-000000000022',
      recipient: 'Cliente',
      items: [{ lineId: line.id, quantityBase: 1 }],
      payments: [],
      onAccountCents: 200,
      advance: { paymentId: advance.paymentId, amountCents: 200 },
    };
    const result = delivery.deliver(input, owner);
    expect(delivery.deliver(input, owner).sale.id).toBe(result.sale.id);
    expect(new AdvanceService(db).available(advance.paymentId)).toBe(100);
    expect(
      db.prepare('SELECT debt_balance_cents n FROM sales WHERE id=?').get(result.sale.id),
    ).toEqual({ n: 0 });
    expect(db.prepare('SELECT count(*) n FROM account_payment_allocations').get()).toEqual({
      n: 1,
    });
    const second = {
      ...input,
      operationKey: randomUUID(),
      expectedRevision: result.orderRevision,
      advance: { paymentId: advance.paymentId, amountCents: 100 },
    };
    expect(() => delivery.deliver(second, owner)).toThrow(/cuenta corriente|autorizado/i);
    expect(new AdvanceService(db).available(advance.paymentId)).toBe(100);
    db.prepare('UPDATE parties SET credit_enabled=1, credit_limit_cents=100 WHERE id=?').run(
      customerId,
    );
    const secondResult = delivery.deliver(second, owner);
    expect(
      db.prepare('SELECT debt_balance_cents n FROM sales WHERE id=?').get(secondResult.sale.id),
    ).toEqual({ n: 100 });
    expect(new AdvanceService(db).available(advance.paymentId)).toBe(0);
  } finally {
    db.close();
  }
});

test('despacho comercial exige banderas y habilita creación y conversión con esquema de prueba', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });
    const app = new Application(db, auth);
    const product = new CatalogRepository(db).save({
      sku: 'API-QUO',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const input = {
      operationKey: randomUUID(),
      customerId: null,
      validUntil: '2099-12-31',
      lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 100 }],
    };
    expect(() => app.dispatch('commercialQuotes.create', input, grant.sessionToken)).toThrow(
      /desactivada/i,
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('QUOTATIONS',1,?,'ACTIVE'),('CUSTOMER_ORDERS',1,?,'ACTIVE')",
    ).run(new Date().toISOString(), new Date().toISOString());
    const quote = app.dispatch('commercialQuotes.create', input, grant.sessionToken) as {
      id: string;
      revision: number;
    };
    expect(() =>
      app.dispatch('commercialOrders.detail', { id: quote.id }, grant.sessionToken),
    ).toThrow(/no existe/i);
    expect(
      app.dispatch('commercialQuotes.detail', { id: quote.id }, grant.sessionToken),
    ).toMatchObject({ document: { id: quote.id } });
    app.dispatch(
      'commercialQuotes.accept',
      { id: quote.id, expectedRevision: quote.revision },
      grant.sessionToken,
    );
    const key = randomUUID();
    const converted = app.dispatch(
      'commercialOrders.convert',
      { id: quote.id, operationKey: key },
      grant.sessionToken,
    );
    expect(
      app.dispatch(
        'commercialOrders.convert',
        { id: quote.id, operationKey: key },
        grant.sessionToken,
      ),
    ).toEqual(converted);
  } finally {
    db.close();
  }
});

test('la entrega no puede aplicar una seña cuando la función está apagada', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('CUSTOMER_ORDERS',1,?,'ACTIVE')",
    ).run(new Date().toISOString());
    db.prepare(
      "UPDATE business_features SET enabled=1 WHERE feature_key='DELIVERY_NOTES_SALES'",
    ).run();
    const app = new Application(db, auth);
    expect(() =>
      app.dispatch(
        'commercialOrders.deliver',
        {
          orderId: randomUUID(),
          expectedRevision: 1,
          operationKey: randomUUID(),
          locationId: randomUUID(),
          recipient: 'Cliente',
          items: [{ lineId: randomUUID(), quantityBase: 1 }],
          payments: [],
          onAccountCents: 100,
          advance: { paymentId: randomUUID(), amountCents: 100 },
        },
        grant.sessionToken,
      ),
    ).toThrow(/desactivada/i);
  } finally {
    db.close();
  }
});

test('listado comercial pagina documentos sin repetir ni perder registros', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'LIST',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const orders = new CommercialOrderService(db);
    for (let i = 0; i < 3; i++)
      orders.createOrder(
        {
          operationKey: randomUUID(),
          customerId: null,
          lines: [{ productId: product.id, quantityBase: 1, unitPriceCents: 100 }],
        },
        owner,
      );
    const queries = new CommercialOrderQueries(db);
    const first = queries.list({ kind: 'ORDER', limit: 2 }, owner);
    const second = queries.list({ kind: 'ORDER', limit: 2, cursor: first.nextCursor! }, owner);
    expect(first.items).toHaveLength(2);
    expect(second.items).toHaveLength(1);
    expect(new Set([...first.items, ...second.items].map((x) => x.id)).size).toBe(3);
    expect(second.nextCursor).toBeNull();
    expect(queries.detail(first.items[0]!.id, owner).lines).toHaveLength(1);
    expect(() => queries.list({ kind: 'QUOTE', cursor: first.nextCursor! }, owner)).toThrow(
      /listado/i,
    );
    expect(() => queries.list({ kind: 'ORDER', cursor: 'invalido' }, owner)).toThrow(/página/i);
  } finally {
    db.close();
  }
});

test('entrega parcial consume el lote reservado aun cuando otro vence antes', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.prepare(
      "UPDATE business_features SET enabled=1 WHERE feature_key='DELIVERY_NOTES_SALES'",
    ).run();
    const catalog = new CatalogRepository(db);
    const p = catalog.save({
      sku: 'LOTS-ORDER',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const stock = new StockService(db, catalog);
    stock.opening({
      productId: p.id,
      countedBase: 5,
      expectedRevision: 0,
      expectedProductRevision: p.revision,
      reason: 'Inicio',
      operationKey: randomUUID(),
    });
    const lots = new LotService(db);
    lots.enable(p.id, owner);
    const [early, reservedLot] = lots.reconcile({
      productId: p.id,
      operationKey: randomUUID(),
      actor: owner,
      lots: [
        { code: 'A', expiresOn: '2099-01-01', quantityBase: 3 },
        { code: 'B', expiresOn: '2099-02-01', quantityBase: 2 },
      ],
    });
    const orders = new CommercialOrderService(db);
    const order = orders.createOrder(
      {
        operationKey: randomUUID(),
        customerId: null,
        lines: [{ productId: p.id, quantityBase: 2, unitPriceCents: 80 }],
      },
      owner,
    );
    const confirmed = orders.confirmOrder(order.id, order.revision, owner);
    const line = db
      .prepare('SELECT id FROM commercial_lines WHERE document_id=?')
      .get(order.id) as { id: string };
    const locationId = '00000000-0000-4000-8000-000000000022';
    const reserved = new DraftReservations(db).reserve(
      line.id,
      locationId,
      2,
      randomUUID(),
      confirmed.revision,
      owner,
      reservedLot!.id,
    );
    const sales = new SalesService(
      db,
      catalog,
      stock,
      new DraftRepository(db),
      () => true,
      lots,
      () => true,
    );
    const delivery = new CommercialDeliveryService(db, sales, new DeliveryNoteService(db));
    const input = {
      orderId: order.id,
      expectedRevision: reserved.orderRevision,
      operationKey: randomUUID(),
      locationId,
      recipient: 'Cliente',
      items: [{ lineId: line.id, quantityBase: 1 }],
      payments: [{ method: 'DEBIT' as const, amountCents: 80 }],
    };
    db.prepare("UPDATE inventory_lots SET status='BLOCKED' WHERE id=?").run(reservedLot!.id);
    expect(() => delivery.deliver(input, owner)).toThrow(/lote reservado/i);
    expect(
      db.prepare('SELECT quantity_base FROM stock_reservations WHERE line_id=?').get(line.id),
    ).toEqual({ quantity_base: 2 });
    expect(db.prepare('SELECT count(*) n FROM sales').get()).toEqual({ n: 0 });
    db.prepare("UPDATE inventory_lots SET status='ACTIVE' WHERE id=?").run(reservedLot!.id);
    const result = delivery.deliver(input, owner);
    const allocations = db
      .prepare('SELECT lot_id,quantity_base FROM sale_item_lots WHERE sale_item_id=?')
      .all(result.sale.items[0]!.id);
    expect(allocations).toEqual([{ lot_id: reservedLot!.id, quantity_base: 1 }]);
    expect(lots.get(early!.id).quantityBase).toBe(3);
  } finally {
    db.close();
  }
});

test('entrega parcial a cuenta respeta límite del cliente y crea deuda una vez', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.prepare(
      "UPDATE business_features SET enabled=1 WHERE feature_key='DELIVERY_NOTES_SALES'",
    ).run();
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'CREDIT',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const customers = new CustomerService(db, new CashService(db));
    const customer = customers.save({ name: 'Cliente' });
    const limited = customers.setCredit({
      customerId: customer.id,
      expectedRevision: customer.revision,
      creditEnabled: true,
      creditLimitCents: 79,
    });
    const orders = new CommercialOrderService(db);
    const order = orders.createOrder(
      {
        operationKey: randomUUID(),
        customerId: customer.id,
        lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 80 }],
      },
      owner,
    );
    const confirmed = orders.confirmOrder(order.id, order.revision, owner);
    const line = db
      .prepare('SELECT id FROM commercial_lines WHERE document_id=?')
      .get(order.id) as { id: string };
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
      () => true,
    );
    const delivery = new CommercialDeliveryService(db, sales, new DeliveryNoteService(db));
    const input = {
      orderId: order.id,
      expectedRevision: confirmed.revision,
      operationKey: randomUUID(),
      locationId: '00000000-0000-4000-8000-000000000022',
      recipient: 'Cliente',
      items: [{ lineId: line.id, quantityBase: 1 }],
      payments: [],
      onAccountCents: 80,
    };
    expect(() => delivery.deliver(input, owner)).toThrow();
    expect(db.prepare('SELECT count(*) n FROM sales').get()).toEqual({ n: 0 });
    customers.setCredit({
      customerId: customer.id,
      expectedRevision: limited.revision,
      creditEnabled: true,
      creditLimitCents: 1000,
    });
    expect(delivery.deliver(input, owner).sale.onAccountCents).toBe(80);
    expect(delivery.deliver(input, owner).sale.onAccountCents).toBe(80);
    expect(customers.get(customer.id).balanceCents).toBe(80);
    const terminalId = randomUUID();
    db.prepare(
      "INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES (?, 'Caja', 1, 1, 'now', 'now')",
    ).run(terminalId);
    const cash = new CashService(db);
    const shift = cash.open(
      { terminalId, openingCashCents: 100, operationKey: randomUUID() },
      owner,
    ) as RegisterShift;
    const cashInput = {
      ...input,
      operationKey: randomUUID(),
      expectedRevision: confirmed.revision + 1,
      payments: [{ method: 'CASH' as const, amountCents: 80 }],
      onAccountCents: 0,
    };
    const cashSale = delivery.deliver(cashInput, owner, terminalId);
    expect(delivery.deliver(cashInput, owner, terminalId).sale.id).toBe(cashSale.sale.id);
    expect(cash.detail(shift.id, owner).status).toBe('OPEN');
    expect(
      db.prepare('SELECT register_shift_id FROM sales WHERE id=?').get(cashSale.sale.id),
    ).toEqual({ register_shift_id: shift.id });
    expect(
      db
        .prepare(
          "SELECT SUM(p.amount_cents) amount FROM sale_order_payments p JOIN sales s ON s.id=p.sale_id WHERE s.register_shift_id=? AND p.method='CASH'",
        )
        .get(shift.id),
    ).toEqual({ amount: 80 });
  } finally {
    db.close();
  }
});

test('presupuesto aceptado se convierte una sola vez y conserva precios históricos', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'C01',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const service = new CommercialOrderService(db, () => '2026-10-31');
    const quoteOperationKey = randomUUID();
    const quote = service.createQuote(
      {
        operationKey: quoteOperationKey,
        customerId: null,
        validUntil: '2099-12-31',
        conditions: 'Entrega acordada en depósito',
        lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 100 }],
      },
      owner,
    );
    const retryInput = {
      operationKey: randomUUID(),
      customerId: null,
      validUntil: '2099-12-31',
      lines: [{ productId: product.id, quantityBase: 1, unitPriceCents: 100 }],
    };
    const retryVersion = service.newQuoteVersion(quote.id, quote.revision, retryInput, owner);
    const accepted = service.acceptQuote(quote.id, quote.revision, owner);
    expect(service.newQuoteVersion(quote.id, quote.revision, retryInput, owner).id).toBe(
      retryVersion.id,
    );
    const versionInput = {
      operationKey: randomUUID(),
      customerId: null,
      validUntil: '2099-12-31',
      lines: [{ productId: product.id, quantityBase: 3, unitPriceCents: 120 }],
    };
    const version = service.newQuoteVersion(quote.id, accepted.revision, versionInput, owner);
    expect(service.newQuoteVersion(quote.id, accepted.revision, versionInput, owner).id).toBe(
      version.id,
    );
    expect(
      db.prepare('SELECT source_version_id FROM commercial_documents WHERE id=?').get(version.id),
    ).toEqual({ source_version_id: quote.id });
    expect(version.status).toBe('DRAFT');
    expect(quote.lines[0]?.quantityBase).toBe(2);
    expect(() => service.convertQuote(quote.id, quoteOperationKey, owner)).toThrow(
      'Ese identificador corresponde a otra operación.',
    );
    const first = service.convertQuote(quote.id, randomUUID(), owner);
    expect(
      db.prepare('SELECT conditions FROM commercial_documents WHERE id=?').get(first.id),
    ).toEqual({ conditions: 'Entrega acordada en depósito' });
    expect(new CommercialOrderQueries(db).detail(first.id, owner).document).toMatchObject({
      sourceQuoteId: quote.id,
      conditions: 'Entrega acordada en depósito',
    });
    expect(new CommercialOrderQueries(db).detail(version.id, owner).document).toMatchObject({
      sourceVersionId: quote.id,
    });
    expect(service.convertQuote(quote.id, randomUUID(), owner).id).toBe(first.id);
    expect(() => service.convertQuote(quote.id, quoteOperationKey, owner)).toThrow(
      'Ese identificador corresponde a otra operación.',
    );
    expect(first.lines[0]?.unitPriceCents).toBe(100);
    expect(accepted.status).toBe('ACCEPTED');
    expect(db.prepare('SELECT count(*) AS n FROM sales').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('pedido directo conserva líneas y no genera venta ni stock al confirmarse', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'DIRECT',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const service = new CommercialOrderService(db);
    const input = {
      operationKey: randomUUID(),
      customerId: null,
      lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 100 }],
    };
    const order = service.createOrder(input, owner);
    expect(service.createOrder(input, owner).id).toBe(order.id);
    expect(service.confirmOrder(order.id, order.revision, owner).status).toBe('CONFIRMED');
    expect(db.prepare('SELECT count(*) n FROM sales').get()).toEqual({ n: 0 });
    expect(db.prepare('SELECT count(*) n FROM stock_movements').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('entrega parcial usa precio acordado y crea venta y remito atómicamente', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.prepare(
      "UPDATE business_features SET enabled=1 WHERE feature_key='DELIVERY_NOTES_SALES'",
    ).run();
    const catalog = new CatalogRepository(db);
    const p = catalog.save({
      sku: 'DELIVERY',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const stock = new StockService(db, catalog);
    stock.opening({
      productId: p.id,
      countedBase: 10,
      expectedRevision: 0,
      expectedProductRevision: p.revision,
      reason: 'Inicio',
      operationKey: randomUUID(),
    });
    const orders = new CommercialOrderService(db);
    const order = orders.createOrder(
      {
        operationKey: randomUUID(),
        customerId: null,
        lines: [{ productId: p.id, quantityBase: 6, unitPriceCents: 80 }],
      },
      owner,
    );
    const confirmed = orders.confirmOrder(order.id, order.revision, owner);
    const line = db
      .prepare('SELECT id FROM commercial_lines WHERE document_id=?')
      .get(order.id) as { id: string };
    const sales = new SalesService(db, catalog, stock, new DraftRepository(db));
    const service = new CommercialDeliveryService(db, sales, new DeliveryNoteService(db));
    const reservation = new DraftReservations(db).reserve(
      line.id,
      '00000000-0000-4000-8000-000000000022',
      6,
      randomUUID(),
      confirmed.revision,
      owner,
    );
    const request = {
      orderId: order.id,
      expectedRevision: reservation.orderRevision,
      operationKey: randomUUID(),
      locationId: '00000000-0000-4000-8000-000000000022',
      recipient: 'Cliente',
      items: [{ lineId: line.id, quantityBase: 2 }],
      payments: [{ method: 'DEBIT' as const, amountCents: 160 }],
    };
    const otherLocation = randomUUID();
    db.prepare(
      'INSERT INTO locations(id,name,code,active,is_default,revision,created_at_utc,updated_at_utc) VALUES(?,?,?,1,0,1,?,?)',
    ).run(
      otherLocation,
      'Depósito alternativo',
      'ALT',
      new Date().toISOString(),
      new Date().toISOString(),
    );
    db.prepare('UPDATE stock_reservations SET quantity_base=4 WHERE line_id=?').run(line.id);
    db.prepare(
      'INSERT INTO stock_reservations(id,line_id,location_id,quantity_base) VALUES(?,?,?,2)',
    ).run(randomUUID(), line.id, otherLocation);
    expect(() =>
      service.deliver(
        {
          ...request,
          items: [{ lineId: line.id, quantityBase: 5 }],
          payments: [{ method: 'DEBIT', amountCents: 400 }],
        },
        owner,
      ),
    ).toThrow(/reservad/i);
    db.prepare('DELETE FROM stock_reservations WHERE location_id=?').run(otherLocation);
    db.prepare('UPDATE stock_reservations SET quantity_base=6 WHERE line_id=?').run(line.id);
    expect(() => service.deliver({ ...request, onAccountCents: 160, payments: [] }, owner)).toThrow(
      /cliente/i,
    );
    expect(() =>
      service.deliver({ ...request, payments: [{ method: 'DEBIT', amountCents: 1 }] }, owner),
    ).toThrow();
    expect(stock.get(p.id).quantityBase).toBe(10);
    expect(new DraftReservations(db).available(p.id, request.locationId)).toBe(4);
    expect(db.prepare('SELECT count(*) n FROM sales').get()).toEqual({ n: 0 });
    expect(() =>
      service.deliver({ ...request, payments: [{ method: 'CASH', amountCents: 160 }] }, owner),
    ).toThrow(/efectivo/i);
    const result = service.deliver(request, owner);
    expect(() =>
      orders.reduceLine(order.id, line.id, 1, result.orderRevision, 'Cambio acordado', owner),
    ).toThrow(/entregado/);
    expect(result.sale.totalCents).toBe(160);
    expect(result.sale.items[0]?.unitPriceCents).toBe(80);
    expect(result.sale.actorUserId).toBe(owner.id);
    expect(result.note.sourceId).toBe(result.sale.id);
    expect(stock.get(p.id).quantityBase).toBe(8);
    expect(new DraftReservations(db).available(p.id, request.locationId)).toBe(4);
    const before = db
      .prepare('SELECT quantity_base FROM stock_reservations WHERE line_id=?')
      .get(line.id);
    expect(() =>
      service.deliver(
        {
          ...request,
          operationKey: randomUUID(),
          expectedRevision: result.orderRevision,
          items: [{ lineId: line.id, quantityBase: 5 }],
          payments: [{ method: 'DEBIT', amountCents: 400 }],
        },
        owner,
      ),
    ).toThrow(/pendiente/i);
    expect(
      db.prepare('SELECT quantity_base FROM stock_reservations WHERE line_id=?').get(line.id),
    ).toEqual(before);
    expect(service.deliver(request, owner).sale.id).toBe(result.sale.id);
    expect(db.prepare('SELECT count(*) n FROM sales').get()).toEqual({ n: 1 });
    const reservations = new DraftReservations(db);
    const releaseKey = randomUUID();
    const released = reservations.release(
      line.id,
      request.locationId,
      'Reasignación',
      owner,
      releaseKey,
      result.orderRevision,
    );
    expect(
      reservations.release(
        line.id,
        request.locationId,
        'Reasignación',
        owner,
        releaseKey,
        result.orderRevision,
      ),
    ).toEqual(released);
    expect(() =>
      reservations.release(
        line.id,
        request.locationId,
        'Otro motivo',
        owner,
        releaseKey,
        result.orderRevision,
      ),
    ).toThrow(/identificador/i);
    expect(released.orderRevision).toBe(result.orderRevision + 1);
    expect(() =>
      reservations.reserve(
        line.id,
        request.locationId,
        4,
        randomUUID(),
        result.orderRevision,
        owner,
      ),
    ).toThrow(/cambió/i);
    expect(() =>
      reservations.reserve(
        line.id,
        request.locationId,
        5,
        randomUUID(),
        result.orderRevision,
        owner,
      ),
    ).toThrow();
    const reassigned = reservations.reserve(
      line.id,
      request.locationId,
      4,
      randomUUID(),
      released.orderRevision,
      owner,
    );
    const cancelled = orders.cancelOrder(
      order.id,
      reassigned.orderRevision,
      'Cancelar saldo',
      owner,
    );
    expect(cancelled.status).toBe('CANCELLED');
    expect(stock.get(p.id).quantityBase).toBe(8);
    expect(new DraftReservations(db).available(p.id, request.locationId)).toBe(8);
    expect(db.prepare('SELECT count(*) n FROM sales').get()).toEqual({ n: 1 });
    sales.void(
      { saleId: result.sale.id, operationKey: randomUUID(), reason: 'Corrección de venta' },
      owner,
    );
    const history = new CommercialOrderQueries(db).detail(order.id, owner);
    expect(history.lines[0]).toMatchObject({ deliveredBase: 2 });
  } finally {
    db.close();
  }
});

test('presupuesto vencido no se acepta y no crea pedido', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'C02',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const service = new CommercialOrderService(db, () => '2026-10-31');
    const quote = service.createQuote(
      {
        operationKey: randomUUID(),
        customerId: null,
        validUntil: '2026-10-01',
        lines: [{ productId: product.id, quantityBase: 1, unitPriceCents: 100 }],
      },
      owner,
    );
    expect(() => service.acceptQuote(quote.id, quote.revision, owner)).toThrow(/vencid/i);
    expect(() => service.convertQuote(quote.id, randomUUID(), owner)).toThrow(/aceptad/i);
  } finally {
    db.close();
  }
});

test('un presupuesto aceptado que venció no se convierte en un pedido nuevo', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'EXP-1',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    let day = '2026-10-01';
    const service = new CommercialOrderService(db, () => day);
    const quote = service.createQuote(
      {
        operationKey: randomUUID(),
        customerId: null,
        validUntil: '2026-10-02',
        lines: [{ productId: product.id, quantityBase: 1, unitPriceCents: 100 }],
      },
      owner,
    );
    service.acceptQuote(quote.id, quote.revision, owner);
    day = '2026-10-03';
    expect(() => service.convertQuote(quote.id, randomUUID(), owner)).toThrow(/vencid/i);
    expect(
      db.prepare("SELECT COUNT(*) n FROM commercial_documents WHERE kind='ORDER'").get(),
    ).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('rechaza reintentos con carga distinta y no guarda líneas parciales', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'C03',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const service = new CommercialOrderService(db);
    const input = {
      operationKey: randomUUID(),
      customerId: null,
      validUntil: '2099-01-01',
      lines: [{ productId: product.id, quantityBase: 1, unitPriceCents: 100 }],
    };
    const first = service.createQuote(input, owner);
    expect(service.createQuote(input, owner).id).toBe(first.id);
    expect(() =>
      service.createQuote({ ...input, lines: [{ ...input.lines[0]!, quantityBase: 2 }] }, owner),
    ).toThrow(/otros datos/);
    expect(() =>
      service.createQuote(
        {
          ...input,
          operationKey: randomUUID(),
          lines: [...input.lines, { ...input.lines[0]!, productId: randomUUID() }],
        },
        owner,
      ),
    ).toThrow(/inválido/);
    expect(db.prepare('SELECT count(*) n FROM commercial_documents').get()).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('presupuesto enviado puede rechazarse y no convertirse', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const product = new CatalogRepository(db).save({
      sku: 'C04',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const service = new CommercialOrderService(db);
    const quote = service.createQuote(
      {
        operationKey: randomUUID(),
        customerId: null,
        validUntil: '2099-12-31',
        lines: [{ productId: product.id, quantityBase: 1, unitPriceCents: 100 }],
      },
      owner,
    );
    const sent = service.transitionQuote(quote.id, quote.revision, 'SENT', owner);
    const rejected = service.transitionQuote(quote.id, sent.revision, 'REJECTED', owner);
    expect(rejected.status).toBe('REJECTED');
    expect(() => service.convertQuote(quote.id, randomUUID(), owner)).toThrow(/aceptad/i);
    expect(() => service.transitionQuote(quote.id, rejected.revision, 'SENT', owner)).toThrow();
  } finally {
    db.close();
  }
});
