import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';

test('activación normal: anticipos y fondos concilian reintentos y respetan cierre', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'owner',
      password: 'Prueba-Perla-2026!',
    });
    const app = new Application(db, auth);
    const features = new FeatureService(db);
    features.change(
      {
        expectedRevision: features.status().revision,
        enabled: {
          CUSTOMERS: true,
          CUSTOMER_CREDIT: true,
          SUPPLIERS_PURCHASES: true,
          SUPPLIER_ACCOUNTS: true,
          CUSTOMER_ADVANCES: true,
          SUPPLIER_ADVANCES: true,
          MANUAL_TREASURY: true,
          PERIOD_LOCKS: true,
        },
      },
      grant.user,
    );
    const call = <T = unknown>(operation: string, input: unknown) =>
      app.dispatch(operation, input, grant.sessionToken) as T;
    const date = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date());
    const bank = call<{ id: string }>('funds.open', {
      name: 'Banco',
      openingCents: 10000,
      businessDate: date,
      operationKey: randomUUID(),
    });
    const customer = call<{ id: string }>('customers.save', { name: 'Cliente' });
    const supplier = call<{ id: string }>('suppliers.save', { name: 'Proveedor' });
    for (const [prefix, partyId, direction] of [
      ['customerAdvances', customer.id, 'IN'],
      ['supplierAdvances', supplier.id, 'OUT'],
    ] as const) {
      const receive = {
        operationKey: randomUUID(),
        partyId,
        direction,
        businessDate: date,
        method: 'TRANSFER',
        fundAccountId: bank.id,
        amountCents: 1000,
      };
      const payment = call<{ paymentId: string }>(prefix + '.receive', receive);
      expect(call(prefix + '.receive', receive)).toEqual(payment);
      expect(
        call<{ availableCents: number }>(prefix + '.summary', { partyId }).availableCents,
      ).toBe(1000);
      const refund = {
        operationKey: randomUUID(),
        paymentId: payment.paymentId,
        businessDate: date,
        method: 'TRANSFER',
        fundAccountId: bank.id,
        amountCents: 400,
        reason: 'Reintegro parcial',
      };
      const result = call(prefix + '.refund', refund);
      expect(call(prefix + '.refund', refund)).toEqual(result);
      expect(
        call<{ availableCents: number }>(prefix + '.summary', { partyId }).availableCents,
      ).toBe(600);
    }
    const balance = () =>
      call<{ items: { id: string; balanceCents: number }[] }>('funds.accounts', {}).items.find(
        (item) => item.id === bank.id,
      )?.balanceCents;
    expect(balance()).toBe(10000);
    const lock = call('periodLocks.close', { through: date, expectedRevision: 0 });
    expect(() =>
      call('funds.record', {
        accountId: bank.id,
        kind: 'MANUAL_OUT',
        amountCents: 10,
        businessDate: date,
        reason: 'Salida de prueba',
        operationKey: randomUUID(),
      }),
    ).toThrow(/cerrado/i);
    expect(balance()).toBe(10000);
    expect(lock).toBeTruthy();
  } finally {
    db.close();
  }
});

test('activación normal: devolución descuenta stock una vez y bloquea apagado con recupero', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'owner',
      password: 'Prueba-Perla-2026!',
    });
    const app = new Application(db, auth);
    const features = new FeatureService(db);
    features.change(
      {
        expectedRevision: features.status().revision,
        enabled: {
          STOCK_CONTROL: true,
          SUPPLIERS_PURCHASES: true,
          SUPPLIER_ACCOUNTS: true,
          SUPPLIER_RETURNS: true,
        },
      },
      grant.user,
    );
    const call = <T = unknown>(operation: string, input: unknown) =>
      app.dispatch(operation, input, grant.sessionToken) as T;
    const date = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date());
    const product = call<{ id: string; revision: number }>('products.save', {
      sku: 'RET-NORMAL',
      barcode: null,
      name: 'Artículo',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    call('stock.opening', {
      productId: product.id,
      countedBase: 0,
      reason: 'Apertura prueba',
      operationKey: randomUUID(),
      expectedRevision: 0,
      expectedProductRevision: product.revision,
    });
    const supplier = call<{ id: string }>('suppliers.save', { name: 'Proveedor devolución' });
    const revision = (
      db.prepare('SELECT revision FROM products WHERE id=?').get(product.id) as { revision: number }
    ).revision;
    const purchase = call<{ id: string }>('purchases.receive', {
      receiptKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: date,
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          expectedProductRevision: revision,
          quantityBase: 10,
          unitCostCents: 100,
        },
      ],
    });
    const item = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(purchase.id) as { id: string };
    const draft = call<{ id: string }>('supplierReturns.create', {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      reason: 'Mercadería dañada',
      lines: [{ purchaseItemId: item.id, quantityBase: 3 }],
    });
    const location = db.prepare('SELECT id FROM locations WHERE is_default=1').get() as {
      id: string;
    };
    const send = {
      returnId: draft.id,
      locationId: location.id,
      expectedRevision: 1,
      operationKey: randomUUID(),
    };
    const sent = call('supplierReturns.send', send);
    expect(call('supplierReturns.send', send)).toEqual(sent);
    expect(
      db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id),
    ).toEqual({ quantity_base: 7 });
    expect(() =>
      features.change(
        { expectedRevision: features.status().revision, enabled: { SUPPLIER_RETURNS: false } },
        grant.user,
      ),
    ).toThrow(/pendiente|recupero|devoluci/i);
  } finally {
    db.close();
  }
});
