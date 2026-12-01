import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import Database from 'better-sqlite3';
import { MIGRATIONS, migrate } from '../../src/worker/db/migrations';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { OperationalControlService } from '../../src/worker/control/operations';
import { ControlService } from '../../src/worker/control/service';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';
import { PeriodLockService } from '../../src/worker/accounts/period-locks';
import { InstallmentService } from '../../src/worker/accounts/installments';

test('operaciones de facturas rechazan usuarios sin permisos incluso al llamar el servicio directamente', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new SupplierInvoiceService(db);
    const seller = { ...owner, role: 'SELLER' as const };
    const inactive = { ...owner, active: false };
    for (const actor of [seller, inactive]) {
      expect(() =>
        service.create(
          {
            operationKey: randomUUID(),
            supplierId: randomUUID(),
            businessDate: '2026-10-01',
            externalType: 'B',
            externalNumber: '1-123',
            amountCents: 100,
          },
          actor,
        ),
      ).toThrow('permiso');
      expect(() =>
        service.match(
          {
            operationKey: randomUUID(),
            allocations: [
              {
                invoiceLineId: randomUUID(),
                receiptLineId: randomUUID(),
                quantityBase: 1,
                amountCents: 100,
              },
            ],
          },
          actor,
        ),
      ).toThrow('permiso');
      expect(() =>
        service.reverse(
          { operationKey: randomUUID(), invoiceId: randomUUID(), reason: 'Error de carga' },
          actor,
        ),
      ).toThrow('permiso');
    }
  } finally {
    db.close();
  }
});

test('anular factura sin pagos cancela sus cuotas sin borrar historia', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const supplier = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Proveedor','proveedor',1,1,'2026-01-01','2026-01-01')",
    ).run(supplier);
    const service = new SupplierInvoiceService(db);
    const invoice = service.create(
      {
        operationKey: randomUUID(),
        supplierId: supplier,
        businessDate: '2026-10-01',
        externalType: 'B',
        externalNumber: '1-456',
        amountCents: 100,
      },
      actor,
    );
    new InstallmentService(db).schedule(
      { kind: 'INVOICE', obligationId: invoice.id, dueDates: ['2026-11-10', '2026-12-10'] },
      actor,
    );
    const input = { invoiceId: invoice.id, operationKey: randomUUID(), reason: 'Error de carga' };
    expect(service.reverse(input, actor)).toEqual(service.reverse(input, actor));
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual([{ balance: 0 }, { balance: 0 }]);
    expect(
      db
        .prepare(
          "SELECT SUM(amount_cents) AS amount FROM installment_adjustments WHERE kind='INVOICE_VOID'",
        )
        .get(),
    ).toEqual({ amount: 100 });
  } finally {
    db.close();
  }
});

test('el cierre impide facturas retroactivas y anular documentos cerrados, sin impedir reintentos', () => {
  const db = openDatabase(':memory:');
  try {

    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const supplier = new PurchaseService(
      db,
      catalog,
      new StockService(db, catalog),
      () => false,
    ).saveSupplier({ name: 'Proveedor prueba' });
    const service = new SupplierInvoiceService(db);
    const input = {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      externalType: 'B',
      externalNumber: '1-1',
      amountCents: 1000,
      lines: [{ productId: null, quantityBase: 1, amountCents: 1000 }],
    };
    const created = service.create(input, actor);
    new PeriodLockService(db).close({ through: '2026-10-31', expectedRevision: 0 }, actor);
    expect(service.create(input, actor)).toEqual(created);
    const lineId = (
      db.prepare('SELECT id FROM supplier_invoice_lines WHERE invoice_id=?').get(created.id) as {
        id: string;
      }
    ).id;
    expect(() =>
      service.match(
        {
          operationKey: randomUUID(),
          allocations: [
            {
              invoiceLineId: lineId,
              receiptLineId: 'inexistente',
              quantityBase: 1,
              amountCents: 1000,
            },
          ],
        },
        actor,
      ),
    ).toThrow('cerrado');
    expect(() =>
      service.create({ ...input, operationKey: randomUUID(), externalNumber: '1-2' }, actor),
    ).toThrow('cerrado');
    expect(() =>
      service.reverse(
        { invoiceId: created.id, operationKey: randomUUID(), reason: 'Error de carga' },
        actor,
      ),
    ).toThrow('cerrado');
    expect(() =>
      service.recognizePeriodAdjustment(
        {
          invoiceLineId: 'inexistente',
          operationKey: randomUUID(),
          businessDate: '2026-10-01',
          reason: 'Ajuste válido',
        },
        actor,
      ),
    ).toThrow('cerrado');
    expect(db.prepare('SELECT status FROM supplier_invoices WHERE id=?').get(created.id)).toEqual({
      status: 'POSTED',
    });
  } finally {
    db.close();
  }
});

test('factura sin recepción crea deuda propia sin stock y se puede reintentar', () => {
  const db = openDatabase(':memory:');
  try {

    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const purchases = new PurchaseService(db, catalog, new StockService(db, catalog), () => false);
    const supplier = purchases.saveSupplier({ name: 'Proveedor prueba' });
    const service = new SupplierInvoiceService(db);
    const input = {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      externalType: 'B',
      externalNumber: '0001-00001234',
      amountCents: 1000,
      dueOn: '2026-11-01',
    };
    const first = service.create(input, actor);
    expect(
      db
        .prepare(
          "SELECT COUNT(*) n FROM audit_events WHERE operation='supplierInvoices.create' AND entity_id=?",
        )
        .get(first.id),
    ).toEqual({ n: 1 });
    expect(service.list({ supplierId: supplier.id, limit: 1 }).items[0]).toMatchObject({
      id: first.id,
      balanceCents: 1000,
      dueOn: '2026-11-01',
    });
    const next = service.create(
      { ...input, operationKey: randomUUID(), externalNumber: '1-9999' },
      actor,
    );
    const firstPage = service.list({ supplierId: supplier.id, limit: 1 });
    expect(firstPage.items.map((x) => x.id)).toEqual([next.id]);
    expect(
      service
        .list({ supplierId: supplier.id, limit: 1, cursor: firstPage.nextCursor! })
        .items.map((x) => x.id),
    ).toEqual([first.id]);
    expect(service.create(input, actor)).toEqual(first);
    expect(
      db
        .prepare(
          "SELECT COUNT(*) n FROM audit_events WHERE operation='supplierInvoices.create' AND entity_id=?",
        )
        .get(first.id),
    ).toEqual({ n: 1 });
    db.prepare('UPDATE supplier_invoices SET balance_cents=500 WHERE id=?').run(first.id);
    expect(service.create(input, actor)).toEqual(first);
    expect(() => service.create({ ...input, amountCents: 2000 }, actor)).toThrow();
    expect(() => service.create({ ...input, dueOn: '2026-11-02' }, actor)).toThrow();
    expect(() =>
      service.create({ ...input, operationKey: randomUUID(), dueOn: 'fecha-inválida' }, actor),
    ).toThrow();
    expect(first.balanceCents).toBe(1000);
    expect((db.prepare('SELECT COUNT(*) n FROM purchases').get() as { n: number }).n).toBe(0);
    expect(() => service.create({ ...input, operationKey: randomUUID() }, actor)).toThrow();
    expect(() =>
      service.reverse(
        { invoiceId: first.id, operationKey: randomUUID(), reason: 'Error de carga' },
        actor,
      ),
    ).toThrow(/pago/i);
    db.prepare('UPDATE supplier_invoices SET balance_cents=1000 WHERE id=?').run(first.id);
    const reversal = { invoiceId: first.id, operationKey: randomUUID(), reason: 'Error de carga' };
    expect(service.reverse(reversal, actor)).toEqual({ id: first.id, status: 'REVERSED' });
    expect(service.reverse(reversal, actor)).toEqual({ id: first.id, status: 'REVERSED' });
  } finally {
    db.close();
  }
});

test('la API de facturas requiere activación explícita y esquema compatible', () => {
  const db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  migrate(db, MIGRATIONS.filter((item) => item.version <= 44));
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    });
    const features = new FeatureService(db);
    const selection = {
      SUPPLIERS_PURCHASES: true,
      SUPPLIER_ACCOUNTS: true,
      PURCHASE_INVOICING: true,
    };
    expect(() =>
      features.change(
        { expectedRevision: features.status().revision, enabled: selection },
        grant.user,
      ),
    ).toThrow(/disponible/);

    migrate(db, MIGRATIONS);
    features.change(
      { expectedRevision: features.status().revision, enabled: selection },
      grant.user,
    );
    const catalog = new CatalogRepository(db);
    const supplier = new PurchaseService(
      db,
      catalog,
      new StockService(db, catalog),
      () => false,
    ).saveSupplier({ name: 'Proveedor facturas' });
    const app = new Application(db, auth);
    const product = catalog.save({
      sku: 'REC-ONLY',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const receipt = {
      receiptKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          expectedProductRevision: product.revision,
          quantityBase: 2,
          unitCostCents: 100,
        },
      ],
    };
    const received = app.dispatch('supplierInvoices.receive', receipt, grant.sessionToken);
    expect(app.dispatch('supplierInvoices.receive', receipt, grant.sessionToken)).toEqual(received);
    expect(db.prepare('SELECT count(*) n FROM supplier_invoices').get()).toEqual({ n: 0 });
    expect(
      features.preview(
        { expectedRevision: features.status().revision, enabled: { PURCHASE_INVOICING: false } },
        grant.user,
      ).pending,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ feature: 'PURCHASE_INVOICING', count: 1 }),
      ]),
    );
    expect(() =>
      features.change(
        { expectedRevision: features.status().revision, enabled: { PURCHASE_INVOICING: false } },
        grant.user,
      ),
    ).toThrow(/recepciones pendientes/i);
    const input = {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      externalType: 'B',
      externalNumber: '1-99',
      amountCents: 500,
    };
    const invoice = app.dispatch('supplierInvoices.create', input, grant.sessionToken);
    expect(app.dispatch('supplierInvoices.create', input, grant.sessionToken)).toEqual(invoice);
    expect(
      features.preview(
        { expectedRevision: features.status().revision, enabled: { PURCHASE_INVOICING: false } },
        grant.user,
      ).pending,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          description: 'Facturas pendientes de pago o conciliación',
          count: 1,
        }),
      ]),
    );
    expect(
      app.dispatch(
        'supplierInvoices.list',
        { supplierId: supplier.id, limit: 50 },
        grant.sessionToken,
      ),
    ).toMatchObject({ items: [{ balanceCents: 500 }] });
    const receiptLine = db.prepare('SELECT id FROM purchase_items').get() as { id: string };
    app.dispatch(
      'supplierInvoices.create',
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        externalType: 'B',
        externalNumber: '1-100',
        amountCents: 200,
        lines: [
          {
            productId: product.id,
            quantityBase: 2,
            amountCents: 200,
            receipts: [{ receiptLineId: receiptLine.id, quantityBase: 2, amountCents: 200 }],
          },
        ],
      },
      grant.sessionToken,
    );
    db.prepare('UPDATE supplier_invoices SET balance_cents=0').run();
    expect(
      features.change(
        { expectedRevision: features.status().revision, enabled: { PURCHASE_INVOICING: false } },
        grant.user,
      ).enabled.PURCHASE_INVOICING,
    ).toBe(false);
  } finally {
    db.close();
  }
});

test('el despacho de cuentas reconoce una factura sin recepción luego de migrar', () => {
  const db = openDatabase(':memory:');
  try {

    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    });
    const catalog = new CatalogRepository(db);
    const supplier = new PurchaseService(
      db,
      catalog,
      new StockService(db, catalog),
      () => false,
    ).saveSupplier({ name: 'Proveedor prueba' });
    const invoice = new SupplierInvoiceService(db).create(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        externalType: 'B',
        externalNumber: '1-555',
        amountCents: 1000,
      },
      grant.user,
    );
    db.prepare(
      "UPDATE business_features SET enabled=1 WHERE feature_key IN ('SUPPLIERS_PURCHASES','SUPPLIER_ACCOUNTS')",
    ).run();
    const app = new Application(db, auth);
    const newInvoice = {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      externalType: 'B',
      externalNumber: '1-556',
      amountCents: 200,
    };
    expect(() => app.dispatch('supplierInvoices.create', newInvoice, grant.sessionToken)).toThrow(
      /desactivada/,
    );
    expect(
      app.dispatch('supplierAccounts.detail', { supplierId: supplier.id }, grant.sessionToken),
    ).toMatchObject({
      balanceCents: 1000,
      payables: [{ purchaseId: invoice.id, balanceCents: 1000 }],
    });
    const payment = {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-02',
      method: 'TRANSFER',
      amountCents: 400,
      allocations: [{ purchaseId: invoice.id, amountCents: 400, expectedBalanceCents: 1000 }],
    };
    const result = app.dispatch('supplierAccounts.pay', payment, grant.sessionToken);
    expect(app.dispatch('supplierAccounts.pay', payment, grant.sessionToken)).toEqual(result);
    expect(
      app.dispatch('supplierAccounts.detail', { supplierId: supplier.id }, grant.sessionToken),
    ).toMatchObject({
      balanceCents: 600,
      payables: [{ purchaseId: invoice.id, balanceCents: 600 }],
    });
    expect(
      app.dispatch(
        'control.execute',
        {
          area: 'operations',
          action: 'agendaDate',
          input: {
            kind: 'SUPPLIER',
            obligationId: invoice.id,
            expectedRevision: 1,
            expectedBalanceCents: 600,
            dueOn: '2026-11-05',
            reason: 'Fecha acordada',
          },
        },
        grant.sessionToken,
      ),
    ).toEqual({ dueOn: '2026-11-05', revision: 2 });
    expect(db.prepare('SELECT COUNT(*) n FROM purchases').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('la factura guarda líneas económicas y rechaza totales incoherentes sin dejar deuda', () => {
  const db = openDatabase(':memory:');
  try {

    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const supplier = new PurchaseService(
      db,
      catalog,
      new StockService(db, catalog),
      () => false,
    ).saveSupplier({ name: 'Proveedor' });
    const product = catalog.save({
      sku: 'P',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const service = new SupplierInvoiceService(db);
    const input = {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      externalType: 'B',
      externalNumber: '1-234',
      amountCents: 1000,
      lines: [{ productId: product.id, quantityBase: 10, amountCents: 1000 }],
    };
    const invoice = service.create(input, actor);
    const original = db
      .prepare('SELECT business_date,balance_cents FROM supplier_invoices WHERE id=?')
      .get(invoice.id);
    const dueInput = {
      invoiceId: invoice.id,
      expectedRevision: 1,
      expectedBalanceCents: 1000,
      dueOn: '2026-11-05',
      reason: 'Fecha acordada',
    };
    expect(() => service.setDueDate(dueInput, { ...actor, active: false })).toThrow(/permiso/i);
    expect(() => service.setDueDate(dueInput, { ...actor, role: 'SELLER' })).toThrow(/permiso/i);
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,'now')",
    ).run(JSON.stringify({ revision: 1, through: '2099-12-31' }));
    expect(
      service.setDueDate(
        {
          invoiceId: invoice.id,
          expectedRevision: 1,
          expectedBalanceCents: 1000,
          dueOn: '2026-11-05',
          reason: 'Fecha acordada',
        },
        actor,
      ),
    ).toEqual({ revision: 2 });
    expect(
      db
        .prepare('SELECT business_date,balance_cents FROM supplier_invoices WHERE id=?')
        .get(invoice.id),
    ).toEqual(original);
    expect(() =>
      service.setDueDate(
        {
          invoiceId: invoice.id,
          expectedRevision: 1,
          expectedBalanceCents: 1000,
          dueOn: '2026-11-06',
          reason: 'Cambio de fecha',
        },
        actor,
      ),
    ).toThrow();
    expect(
      db
        .prepare(
          'SELECT previous_due_on,due_on,revision FROM control_due_history WHERE obligation_id=?',
        )
        .all(invoice.id),
    ).toEqual([{ previous_due_on: null, due_on: '2026-11-05', revision: 2 }]);
    const controls = new OperationalControlService(db, service);
    expect(
      controls.execute(
        'agendaDate',
        {
          kind: 'SUPPLIER',
          obligationId: invoice.id,
          expectedRevision: 2,
          expectedBalanceCents: 1000,
          dueOn: '2026-11-07',
          reason: 'Cambio acordado',
        },
        actor,
      ),
    ).toEqual({ dueOn: '2026-11-07', revision: 3 });
    expect(
      new ControlService(db, service).execute(
        {
          area: 'operations',
          action: 'agendaDate',
          input: {
            kind: 'SUPPLIER',
            obligationId: invoice.id,
            expectedRevision: 3,
            expectedBalanceCents: 1000,
            dueOn: '2026-11-08',
            reason: 'Fecha revisada',
          },
        },
        actor,
      ),
    ).toEqual({ dueOn: '2026-11-08', revision: 4 });
    expect(
      db
        .prepare(
          'SELECT product_id,quantity_base,amount_cents FROM supplier_invoice_lines WHERE invoice_id=?',
        )
        .all(invoice.id),
    ).toEqual([{ product_id: product.id, quantity_base: 10, amount_cents: 1000 }]);
    expect(() =>
      service.create(
        { ...input, operationKey: randomUUID(), externalNumber: '1-235', amountCents: 900 },
        actor,
      ),
    ).toThrow();
    expect(() =>
      service.create(
        {
          ...input,
          operationKey: randomUUID(),
          externalNumber: '1-236',
          lines: [{ productId: 'producto-inexistente', quantityBase: 10, amountCents: 1000 }],
        },
        actor,
      ),
    ).toThrow();
    expect((db.prepare('SELECT COUNT(*) n FROM supplier_invoices').get() as { n: number }).n).toBe(
      1,
    );
  } finally {
    db.close();
  }
});
