import { randomUUID } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';
import { CashService } from '../../src/worker/operations/cash';
import { InstallmentService } from '../../src/worker/accounts/installments';

const password = 'Prueba-Clientes-2026!';

function fixture() {
  const db = openDatabase(':memory:');
  const auth = new AuthService(db);
  const grant = auth.bootstrap({ name: 'Dueña', username: 'jefe', password });
  const app = new Application(db, auth);
  const features = new FeatureService(db);
  const status = features.status();
  features.change(
    { expectedRevision: status.revision, enabled: { CUSTOMERS: true, CUSTOMER_CREDIT: true } },
    grant.user,
  );
  const product = app.dispatch(
    'products.save',
    {
      sku: 'CLIENTE-01',
      barcode: null,
      name: 'Producto de prueba',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 12_000,
      active: true,
      trackStock: false,
      minStockBase: 0,
    },
    grant.sessionToken,
  ) as { id: string; revision: number; priceCents: number };
  return { db, app, token: grant.sessionToken, owner: grant.user, product };
}

describe('clientes y cuenta corriente', () => {
  test('con fondos activo el cobro por transferencia se registra atómicamente en la cuenta elegida', () => {
    const f = fixture();
    try {
      f.db
        .prepare(
          "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('MANUAL_TREASURY',1,'2026-01-01','ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
        )
        .run();
      const customer = f.app.dispatch('customers.save', { name: 'Cliente fondos' }, f.token) as {
        id: string;
        revision: number;
      };
      f.app.dispatch(
        'customers.setCredit',
        {
          customerId: customer.id,
          expectedRevision: customer.revision,
          creditEnabled: true,
          creditLimitCents: 20000,
        },
        f.token,
      );
      f.app.dispatch(
        'sales.complete',
        {
          checkoutKey: randomUUID(),
          lines: [
            {
              lineId: randomUUID(),
              productId: f.product.id,
              quantityBase: 1,
              expectedProductRevision: f.product.revision,
              expectedPriceCents: f.product.priceCents,
            },
          ],
          discount: { type: 'NONE' },
          customerId: customer.id,
          onAccountCents: 12000,
          payments: [],
        },
        f.token,
      );
      const fund = f.app.dispatch(
        'funds.open',
        {
          name: 'Banco prueba',
          openingCents: 0,
          businessDate: '2026-01-01',
          operationKey: randomUUID(),
        },
        f.token,
      ) as { id: string };
      const input = {
        operationKey: randomUUID(),
        customerId: customer.id,
        amountCents: 5000,
        businessDate: '2026-10-05',
        method: 'TRANSFER',
        fundAccountId: fund.id,
      };
      const result = f.app.dispatch('customerAccounts.collect', input, f.token) as { id: string };
      expect(f.app.dispatch('customerAccounts.collect', input, f.token)).toEqual(result);
      expect(
        f.db
          .prepare('SELECT amount_cents FROM fund_movements WHERE account_payment_id=?')
          .get(result.id),
      ).toEqual({ amount_cents: 5000 });
      expect(() =>
        f.app.dispatch(
          'customerAccounts.collect',
          { ...input, operationKey: randomUUID(), fundAccountId: randomUUID() },
          f.token,
        ),
      ).toThrow();
      expect(
        f.db.prepare('SELECT count(*) n FROM account_payments WHERE party_id=?').get(customer.id),
      ).toEqual({ n: 1 });
    } finally {
      f.db.close();
    }
  });
  test('cobrar una venta con cuotas distribuye el pago FIFO sin duplicar deuda', () => {
    const f = fixture();
    try {
      const customer = f.app.dispatch('customers.save', { name: 'Cliente cuotas' }, f.token) as {
        id: string;
        revision: number;
      };
      f.app.dispatch(
        'customers.setCredit',
        {
          customerId: customer.id,
          expectedRevision: customer.revision,
          creditEnabled: true,
          creditLimitCents: 20000,
        },
        f.token,
      );
      const sale = f.app.dispatch(
        'sales.complete',
        {
          checkoutKey: randomUUID(),
          lines: [
            {
              lineId: randomUUID(),
              productId: f.product.id,
              quantityBase: 1,
              expectedProductRevision: f.product.revision,
              expectedPriceCents: f.product.priceCents,
            },
          ],
          discount: { type: 'NONE' },
          customerId: customer.id,
          onAccountCents: 12000,
          payments: [],
        },
        f.token,
      ) as { id: string };
      new InstallmentService(f.db).schedule(
        {
          kind: 'SALE',
          obligationId: sale.id,
          dueDates: ['2026-11-10', '2026-12-10', '2027-01-10'],
        },
        f.owner,
      );
      const input = {
        operationKey: randomUUID(),
        customerId: customer.id,
        amountCents: 5000,
        businessDate: '2026-10-05',
        method: 'TRANSFER' as const,
      };
      const first = f.app.dispatch('customerAccounts.collect', input, f.token);
      expect(f.app.dispatch('customerAccounts.collect', input, f.token)).toEqual(first);
      expect(
        f.db
          .prepare(
            'SELECT balance_cents AS balance FROM obligation_installments WHERE sale_id=? ORDER BY position',
          )
          .all(sale.id),
      ).toEqual([{ balance: 0 }, { balance: 3000 }, { balance: 4000 }]);
      expect(
        f.db.prepare('SELECT debt_balance_cents AS balance FROM sales WHERE id=?').get(sale.id),
      ).toEqual({ balance: 7000 });
    } finally {
      f.db.close();
    }
  });
  test('búsqueda permite recorrer nombres repetidos sin perder clientes', () => {
    const f = fixture();
    try {
      for (let i = 0; i < 5; i++)
        f.app.dispatch('customers.save', { name: 'Cliente igual' }, f.token);
      const first = f.app.dispatch(
        'customers.search',
        { query: 'Cliente igual', activeOnly: false, limit: 2 },
        f.token,
      ) as { items: { id: string }[]; nextCursor: string };
      const second = f.app.dispatch(
        'customers.search',
        { query: 'Cliente igual', activeOnly: false, limit: 2, cursor: first.nextCursor },
        f.token,
      ) as { items: { id: string }[]; nextCursor: string };
      const third = f.app.dispatch(
        'customers.search',
        { query: 'Cliente igual', activeOnly: false, limit: 2, cursor: second.nextCursor },
        f.token,
      ) as { items: { id: string }[]; nextCursor: string | null };
      expect(new Set([...first.items, ...second.items, ...third.items].map((x) => x.id)).size).toBe(
        5,
      );
      expect(third.nextCursor).toBeNull();
      for (const item of [...first.items, ...second.items, ...third.items]) {
        expect(f.app.dispatch('customers.get', { customerId: item.id }, f.token)).toMatchObject(
          item,
        );
      }
    } finally {
      f.db.close();
    }
  });
  test('caja permite al vendedor crear un cliente, pero no editarlo ni habilitar crédito', () => {
    const f = fixture();
    try {
      const auth = new AuthService(f.db);
      auth.saveUser(f.token, {
        username: 'caja-cliente',
        name: 'Caja',
        role: 'SELLER',
        active: true,
        password,
      });
      const seller = auth.login({ username: 'caja-cliente', password }).sessionToken;
      const customer = f.app.dispatch('customers.save', { name: 'Cliente desde caja' }, seller) as {
        id: string;
        revision: number;
        creditEnabled: boolean;
      };
      expect(customer.creditEnabled).toBe(false);
      expect(() =>
        f.app.dispatch(
          'customers.save',
          { id: customer.id, expectedRevision: customer.revision, name: 'Cambio no autorizado' },
          seller,
        ),
      ).toThrow();
      expect(() =>
        f.app.dispatch(
          'customers.setCredit',
          {
            customerId: customer.id,
            expectedRevision: customer.revision,
            creditEnabled: true,
            creditLimitCents: 100000,
          },
          seller,
        ),
      ).toThrow();
    } finally {
      f.db.close();
    }
  });
  test('vende a cuenta, controla el límite y aplica cobros parciales sin duplicar ventas', () => {
    const f = fixture();
    try {
      const customer = f.app.dispatch(
        'customers.save',
        { name: 'Cliente del puerto', phone: '2494000000' },
        f.token,
      ) as { id: string; revision: number };
      f.app.dispatch(
        'customers.setCredit',
        {
          customerId: customer.id,
          expectedRevision: customer.revision,
          creditEnabled: true,
          creditLimitCents: 20_000,
        },
        f.token,
      );
      const sale = f.app.dispatch(
        'sales.complete',
        {
          checkoutKey: randomUUID(),
          lines: [
            {
              lineId: randomUUID(),
              productId: f.product.id,
              quantityBase: 1,
              expectedProductRevision: f.product.revision,
              expectedPriceCents: f.product.priceCents,
            },
          ],
          discount: { type: 'NONE' },
          customerId: customer.id,
          onAccountCents: 12_000,
          payments: [],
        },
        f.token,
      ) as { id: string; customerId: string; onAccountCents: number };
      expect(sale).toMatchObject({ customerId: customer.id, onAccountCents: 12_000 });
      expect(() =>
        f.app.dispatch(
          'sales.complete',
          {
            checkoutKey: randomUUID(),
            lines: [
              {
                lineId: randomUUID(),
                productId: f.product.id,
                quantityBase: 1,
                expectedProductRevision: f.product.revision,
                expectedPriceCents: f.product.priceCents,
              },
            ],
            discount: { type: 'NONE' },
            customerId: customer.id,
            onAccountCents: 12_000,
            payments: [],
          },
          f.token,
        ),
      ).toThrow('límite');
      const collection = f.app.dispatch(
        'customerAccounts.collect',
        {
          operationKey: randomUUID(),
          customerId: customer.id,
          amountCents: 5_000,
          businessDate: '2026-10-05',
          method: 'TRANSFER',
        },
        f.token,
      ) as { amountCents: number };
      expect(collection.amountCents).toBe(5_000);
      expect(
        f.app.dispatch('customerAccounts.detail', { customerId: customer.id }, f.token),
      ).toMatchObject({
        balanceCents: 7_000,
        availableCents: 13_000,
        receivables: [{ saleId: sale.id, balanceCents: 7_000, status: 'OPEN' }],
      });
      expect(f.app.dispatch('sales.list', { status: 'ALL', limit: 10 }, f.token)).toMatchObject({
        total: 1,
      });
    } finally {
      f.db.close();
    }
  });

  test('el cobro en efectivo entra una sola vez a la caja', () => {
    const f = fixture();
    try {
      const customer = f.app.dispatch('customers.save', { name: 'Marina Sur' }, f.token) as {
        id: string;
        revision: number;
      };
      f.app.dispatch(
        'customers.setCredit',
        {
          customerId: customer.id,
          expectedRevision: customer.revision,
          creditEnabled: true,
          creditLimitCents: 20_000,
        },
        f.token,
      );
      f.app.dispatch(
        'sales.complete',
        {
          checkoutKey: randomUUID(),
          lines: [
            {
              lineId: randomUUID(),
              productId: f.product.id,
              quantityBase: 1,
              expectedProductRevision: f.product.revision,
              expectedPriceCents: f.product.priceCents,
            },
          ],
          discount: { type: 'NONE' },
          customerId: customer.id,
          onAccountCents: 12_000,
          payments: [],
        },
        f.token,
      );
      const terminalId = randomUUID();
      f.db
        .prepare(
          'INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES (?,?,1,1,?,?)',
        )
        .run(terminalId, 'Caja clientes', 'now', 'now');
      const cash = new CashService(f.db);
      const shift = cash.open(
        { terminalId, openingCashCents: 10_000, operationKey: randomUUID() },
        f.owner,
      ) as { id: string };
      const operationKey = randomUUID();
      const input = {
        operationKey,
        customerId: customer.id,
        amountCents: 12_000,
        businessDate: '2026-10-05',
        method: 'CASH',
        shiftId: shift.id,
      };
      const first = f.app.dispatch('customerAccounts.collect', input, f.token);
      expect(f.app.dispatch('customerAccounts.collect', input, f.token)).toEqual(first);
      expect(cash.expected(cash.detail(shift.id, f.owner))).toBe(22_000);
    } finally {
      f.db.close();
    }
  });

  test('una devolución cancela primero la deuda y reintegra sólo lo ya cobrado', () => {
    const f = fixture();
    try {
      const customer = f.app.dispatch(
        'customers.save',
        { name: 'Cliente devolución' },
        f.token,
      ) as { id: string; revision: number };
      f.app.dispatch(
        'customers.setCredit',
        {
          customerId: customer.id,
          expectedRevision: customer.revision,
          creditEnabled: true,
          creditLimitCents: 20_000,
        },
        f.token,
      );
      const sale = f.app.dispatch(
        'sales.complete',
        {
          checkoutKey: randomUUID(),
          lines: [
            {
              lineId: randomUUID(),
              productId: f.product.id,
              quantityBase: 1,
              expectedProductRevision: f.product.revision,
              expectedPriceCents: f.product.priceCents,
            },
          ],
          discount: { type: 'NONE' },
          customerId: customer.id,
          onAccountCents: 12_000,
          payments: [],
        },
        f.token,
      ) as { id: string; items: { id: string }[] };
      f.app.dispatch(
        'customerAccounts.collect',
        {
          operationKey: randomUUID(),
          customerId: customer.id,
          amountCents: 5_000,
          businessDate: '2026-10-05',
          method: 'TRANSFER',
        },
        f.token,
      );
      const returned = f.app.dispatch(
        'sales.return',
        {
          saleId: sale.id,
          operationKey: randomUUID(),
          reason: 'Producto devuelto',
          refundMethod: 'TRANSFER',
          items: [{ saleItemId: sale.items[0]!.id, quantityBase: 1, disposition: 'NONE' }],
        },
        f.token,
      ) as { totalCents: number; accountOffsetCents: number; refundCents: number };
      expect(returned).toMatchObject({
        totalCents: 12_000,
        accountOffsetCents: 7_000,
        refundCents: 5_000,
      });
      expect(
        f.app.dispatch('customerAccounts.detail', { customerId: customer.id }, f.token),
      ).toMatchObject({ balanceCents: 0 });
    } finally {
      f.db.close();
    }
  });
});
