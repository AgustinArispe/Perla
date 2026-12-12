import { creditCustomer } from './fixtures/credit-customer';
import { CustomerService } from '../../src/worker/customers/service';
import { CashService } from '../../src/worker/operations/cash';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { randomUUID } from 'node:crypto';
import { AuthService } from '../../src/worker/auth/service';
import { AdvanceService } from '../../src/worker/accounts/advances';
import { InstallmentService } from '../../src/worker/accounts/installments';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { FundsService } from '../../src/worker/funds/service';
import { PeriodLockService } from '../../src/worker/accounts/period-locks';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SupplierReturnsService } from '../../src/worker/supplier-returns/service';
import { CommercialOrderService } from '../../src/worker/commercial-orders/service';
import { DraftReservations } from '../../src/worker/commercial-orders/reservations';
import { SalesService } from '../../src/worker/sales/service';
import { DraftRepository } from '../../src/worker/drafts';
import { CommercialDeliveryService } from '../../src/worker/commercial-orders/delivery';
import { DeliveryNoteService } from '../../src/worker/delivery-notes/service';

test('contención entre conexiones revierte cierre y fondos sin escrituras parciales', () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-chain-concurrency-'));
  const path = join(directory, 'test.sqlite');
  const first = openDatabase(path);
  let second: ReturnType<typeof openDatabase> | undefined;
  try {
    const owner = new AuthService(first).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const bank = new FundsService(first).open(
      { name: 'Banco', openingCents: 1000, businessDate: '2026-11-01', operationKey: randomUUID() },
      owner,
    );
    second = openDatabase(path);
    second.pragma('busy_timeout = 0');
    const otherFunds = new FundsService(second);
    const debit = {
      accountId: bank.id,
      kind: 'MANUAL_OUT' as const,
      amountCents: 200,
      businessDate: '2026-11-02',
      reason: 'Pago de prueba',
      operationKey: randomUUID(),
    };
    expect(() => otherFunds.record(debit, { ...owner, role: 'SELLER' })).toThrow(/permiso/i);
    expect(() =>
      new PeriodLockService(second!).close(
        { through: '2026-11-02', expectedRevision: 0 },
        { ...owner, active: false },
      ),
    ).toThrow(/permiso/i);
    expect(otherFunds.balance(bank.id)).toBe(1000);
    first.exec('BEGIN IMMEDIATE');
    new PeriodLockService(first).close({ through: '2026-11-02', expectedRevision: 0 }, owner);
    expect(() => otherFunds.record(debit, owner)).toThrow(/locked|busy/i);
    first.exec('ROLLBACK');
    expect(new PeriodLockService(second).status().through).toBeNull();
    expect(otherFunds.balance(bank.id)).toBe(1000);
    const completed = otherFunds.record(debit, owner);
    expect(otherFunds.record(debit, owner)).toEqual(completed);
    expect(otherFunds.balance(bank.id)).toBe(800);
    new PeriodLockService(first).close({ through: '2026-11-02', expectedRevision: 0 }, owner);
    expect(otherFunds.record(debit, owner)).toEqual(completed);
    expect(() => otherFunds.record({ ...debit, operationKey: randomUUID() }, owner)).toThrow(
      /cerrado/i,
    );
    expect(otherFunds.balance(bank.id)).toBe(800);
    expect(first.pragma('foreign_key_check')).toEqual([]);
    expect(first.pragma('integrity_check', { simple: true })).toBe('ok');
  } finally {
    second?.close();
    first.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test('compra, devolución y entrega reservada comparten stock con todos los módulos', () => {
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
      sku: 'TRANSVERSAL',
      barcode: null,
      name: 'Artículo prueba',
      saleUnit: 'UNIT',
      priceCents: 200,
      category: null,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const stock = new StockService(db, catalog);
    stock.opening({
      productId: product.id,
      countedBase: 0,
      reason: 'Inicio',
      operationKey: randomUUID(),
      expectedRevision: 0,
      expectedProductRevision: product.revision,
    });
    const purchases = new PurchaseService(db, catalog, stock, () => true);
    const supplier = purchases.saveSupplier({ name: 'Proveedor prueba' });
    const receipt = purchases.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-11-01',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: catalog.get(product.id).revision,
            quantityBase: 10,
            unitCostCents: 100,
          },
        ],
      },
      owner,
    );
    const item = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(receipt.id) as { id: string };
    const returns = new SupplierReturnsService(db);
    const draft = returns.createDraft(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        reason: 'Daño',
        lines: [{ purchaseItemId: item.id, quantityBase: 3 }],
      },
      owner,
    );
    const locationId = (
      db.prepare('SELECT id FROM locations WHERE is_default=1').get() as { id: string }
    ).id;
    const send = {
      returnId: draft.id,
      locationId,
      expectedRevision: 1,
      operationKey: randomUUID(),
    };
    returns.send(send, owner);
    expect(returns.send(send, owner)).toMatchObject({ status: 'SENT' });
    const returnLine = (
      db.prepare('SELECT id FROM supplier_return_lines WHERE return_id=?').get(draft.id) as {
        id: string;
      }
    ).id;
    const invoice = new SupplierInvoiceService(db).create(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-11-01',
        externalType: 'B',
        externalNumber: '1-201',
        amountCents: 1000,
      },
      owner,
    );
    new InstallmentService(db).schedule(
      { kind: 'INVOICE', obligationId: invoice.id, dueDates: ['2026-11-10', '2026-12-10'] },
      owner,
    );
    returns.resolveCredit(
      {
        returnLineId: returnLine,
        invoiceId: invoice.id,
        operationKey: randomUUID(),
        quantityBase: 1,
        amountCents: 100,
        reason: 'Crédito',
      },
      owner,
    );
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual([{ balance: 400 }, { balance: 500 }]);
    const orders = new CommercialOrderService(db);
    const order = orders.createOrder(
      {
        operationKey: randomUUID(),
        customerId: creditCustomer(db),
        lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 200 }],
      },
      owner,
    );
    const confirmed = orders.confirmOrder(order.id, order.revision, owner);
    const line = (
      db.prepare('SELECT id FROM commercial_lines WHERE document_id=?').get(order.id) as {
        id: string;
      }
    ).id;
    const reserved = new DraftReservations(db).reserve(
      line,
      locationId,
      2,
      randomUUID(),
      confirmed.revision,
      owner,
    );
    const sales = new SalesService(
      db,
      catalog,
      stock,
      new DraftRepository(db),
      () => true,
      undefined,
      () => true, undefined, undefined, new CustomerService(db,new CashService(db)), () => true,
    );
    const delivery = new CommercialDeliveryService(db, sales, new DeliveryNoteService(db));
    const input = {
      orderId: order.id,
      expectedRevision: reserved.orderRevision,
      operationKey: randomUUID(),
      locationId,
      recipient: 'Cliente',
      items: [{ lineId: line, quantityBase: 1 }],
      payments: [],
    };
    const delivered = delivery.deliver(input, owner);
    expect(delivery.deliver(input, owner).sale.id).toBe(delivered.sale.id);
    expect(
      db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id),
    ).toEqual({ quantity_base: 6 });
    expect(
      db.prepare('SELECT quantity_base FROM stock_reservations WHERE line_id=?').get(line),
    ).toEqual({ quantity_base: 1 });
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});

test('las migraciones propuestas se aplican juntas sin violar integridad', () => {
  const db = openDatabase(':memory:');
  try {
    const versions = db.prepare('SELECT version FROM schema_migrations WHERE version >= 45 ORDER BY version').all();
    expect(versions).toEqual([45, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67].map((version) => ({ version })));
    expect(db.pragma('foreign_key_check')).toEqual([]);
    expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
  } finally {
    db.close();
  }
});

test('factura, cuotas, anticipo y cierre concilian con todas las migraciones borrador', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Proveedor','proveedor',1,0,1,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const invoice = new SupplierInvoiceService(db).create(
      {
        operationKey: randomUUID(),
        supplierId: partyId,
        businessDate: '2026-11-01',
        externalType: 'B',
        externalNumber: '1-100',
        amountCents: 10000,
      },
      owner,
    );
    new InstallmentService(db).schedule(
      { kind: 'INVOICE', obligationId: invoice.id, dueDates: ['2026-11-10', '2026-12-10'] },
      owner,
    );
    const advances = new AdvanceService(db);
    const payment = advances.receive(
      {
        operationKey: randomUUID(),
        partyId,
        direction: 'OUT',
        businessDate: '2026-11-01',
        method: 'TRANSFER',
        amountCents: 6000,
      },
      owner,
    );
    const request = {
      operationKey: randomUUID(),
      paymentId: payment.paymentId,
      targetKind: 'INVOICE' as const,
      targetId: invoice.id,
      amountCents: 4000,
    };
    const allocation = advances.apply(request, owner);
    expect(advances.apply(request, owner)).toEqual(allocation);
    expect(advances.available(payment.paymentId)).toBe(2000);
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual([{ balance: 1000 }, { balance: 5000 }]);
    const funds = new FundsService(db);
    const account = funds.open(
      {
        name: 'Banco',
        openingCents: 10000,
        businessDate: '2026-11-01',
        operationKey: randomUUID(),
      },
      owner,
    );
    new PeriodLockService(db).close({ through: '9999-12-31', expectedRevision: 0 }, owner);
    expect(() =>
      advances.reverse(
        { operationKey: randomUUID(), allocationId: allocation.allocationId, reason: 'Corrección' },
        owner,
      ),
    ).toThrow(/cerrado/i);
    expect(() =>
      funds.record(
        {
          accountId: account.id,
          kind: 'MANUAL_OUT',
          amountCents: 100,
          businessDate: '2026-11-01',
          reason: 'Ajuste',
          operationKey: randomUUID(),
        },
        owner,
      ),
    ).toThrow(/cerrado/i);
    expect(advances.available(payment.paymentId)).toBe(2000);
    expect(funds.balance(account.id)).toBe(10000);
    expect(db.pragma('foreign_key_check')).toEqual([]);
    expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
  } finally {
    db.close();
  }
});
