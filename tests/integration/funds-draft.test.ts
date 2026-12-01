import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { FundsService } from '../../src/worker/funds/service';
import { PeriodLockService } from '../../src/worker/accounts/period-locks';
import { ExpenseService } from '../../src/worker/expenses/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SalesService } from '../../src/worker/sales/service';
import { DraftRepository } from '../../src/worker/drafts';
import { CustomerService } from '../../src/worker/customers/service';
import { SupplierAccountService } from '../../src/worker/supplier-accounts/service';
import { CashService } from '../../src/worker/operations/cash';
import { ReturnService } from '../../src/worker/returns/service';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';
import { StockRepository } from '../../src/worker/stock/repository';

test('la consulta reutilizada del cierre observa cambios durante la transacción', () => {
  const db = openDatabase(':memory:');
  try {
    const lock = new PeriodLockService(db);
    db.transaction(() => {
      lock.assertOpen('2026-10-30');
      db.prepare(
        "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?)",
      ).run(JSON.stringify({ revision: 1, through: '2026-10-31' }), 'now');
      expect(() => lock.assertOpen('2026-10-30')).toThrow('cerrado');
      db.prepare("DELETE FROM app_settings WHERE key='administrative_period_lock'").run();
      expect(() => lock.assertOpen('2026-10-30')).not.toThrow();
    })();
  } finally {
    db.close();
  }
});

test('el registro físico central rechaza fechas cerradas antes de modificar saldos', () => {
  const db = openDatabase(':memory:');
  try {
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?)",
    ).run(JSON.stringify({ revision: 1, through: '2026-10-31' }), 'now');
    const ledger = new StockRepository(db);
    const input = {
      productId: 'inexistente',
      deltaBase: 1,
      nextBase: 1,
      revision: 1,
      kind: 'ADJUSTMENT' as const,
      reason: 'conteo',
      operationKey: randomUUID(),
      hash: 'prueba',
      result: {} as never,
      timestamp: '2026-10-30T12:00:00.000Z',
    };
    expect(() => db.transaction(() => ledger.appendWithinTransaction(input))()).toThrow('cerrado');
    expect(db.prepare('SELECT count(*) n FROM stock_movements').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('cuentas históricas de fondos apagados sólo se consultan por roles autorizados', () => {
  const db = openDatabase(':memory:');
  try {

    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',0,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=0",
    ).run();
    const features = new FeatureService(db);
    expect(() => features.assertOperation('funds.paymentAccounts', 'OWNER')).not.toThrow();
    expect(() => features.assertOperation('funds.paymentAccounts', 'SUPERVISOR')).not.toThrow();
    expect(() => features.assertOperation('funds.paymentAccounts', 'SELLER')).toThrow();
    expect(() => features.assertOperation('funds.open', 'OWNER')).toThrow();
  } finally {
    db.close();
  }
});

test('venta no efectiva se registra una vez en fondos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',1,?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run(new Date().toISOString());
    const funds = new FundsService(db);
    const account = funds.open(
      { name: 'Banco', openingCents: 0, businessDate: '2020-01-01', operationKey: randomUUID() },
      actor,
    );
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'F-VENTA',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 500,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
    );
    const input = {
      checkoutKey: randomUUID(),
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 1,
          expectedProductRevision: product.revision,
          expectedPriceCents: 500,
        },
      ],
      discount: { type: 'NONE' as const },
      payments: [{ method: 'DEBIT' as const, amountCents: 500, fundAccountId: account.id }],
    };
    const sale = sales.complete(input, actor);
    expect(sales.complete(input, actor).id).toBe(sale.id);
    expect(funds.balance(account.id)).toBe(500);
    const returns = new ReturnService(db, new StockService(db, catalog), sales);
    const ret = {
      saleId: sale.id,
      operationKey: randomUUID(),
      reason: 'Devolución',
      refundMethod: 'DEBIT' as const,
      fundAccountId: account.id,
      items: [{ saleItemId: sale.items[0]!.id, quantityBase: 1, disposition: 'NONE' as const }],
    };
    const other = funds.open(
      {
        name: 'Otra cuenta',
        openingCents: 0,
        businessDate: '2020-01-01',
        operationKey: randomUUID(),
      },
      actor,
    );
    expect(() => returns.confirm({ ...ret, fundAccountId: other.id }, actor)).toThrow(
      /saldo suficiente/i,
    );
    expect(funds.balance(account.id)).toBe(500);
    expect(
      db.prepare("SELECT COUNT(*) count FROM sales WHERE document_type='RETURN'").get(),
    ).toEqual({ count: 0 });
    expect(returns.confirm(ret, actor).id).toBe(returns.confirm(ret, actor).id);
    expect(funds.balance(account.id)).toBe(0);
    const second = sales.complete({ ...input, checkoutKey: randomUUID() }, actor);
    const voidInput = { saleId: second.id, operationKey: randomUUID(), reason: 'Corrección' };
    expect(sales.void(voidInput, actor).status).toBe('VOIDED');
    expect(sales.void(voidInput, actor).status).toBe('VOIDED');
    expect(funds.balance(account.id)).toBe(0);
  } finally {
    db.close();
  }
});

test('anular pago mixto revierte ambas cuentas o ninguna ante saldo insuficiente', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',1,?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run(new Date().toISOString());
    const funds = new FundsService(db);
    const a = funds.open(
      { name: 'Banco A', openingCents: 0, businessDate: '2020-01-01', operationKey: randomUUID() },
      actor,
    );
    const b = funds.open(
      { name: 'Banco B', openingCents: 0, businessDate: '2020-01-01', operationKey: randomUUID() },
      actor,
    );
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'MIX-FUND',
      barcode: null,
      name: 'Producto mixto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 500,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
    );
    const sale = sales.complete(
      {
        checkoutKey: randomUUID(),
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            quantityBase: 1,
            expectedProductRevision: product.revision,
            expectedPriceCents: 500,
          },
        ],
        discount: { type: 'NONE' },
        payments: [
          { method: 'DEBIT', amountCents: 200, fundAccountId: a.id },
          { method: 'TRANSFER', amountCents: 300, fundAccountId: b.id },
        ],
      },
      actor,
    );
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date());
    funds.record(
      {
        accountId: b.id,
        kind: 'MANUAL_OUT',
        amountCents: 100,
        businessDate: today,
        reason: 'Retiro parcial',
        operationKey: randomUUID(),
      },
      actor,
    );
    const input = { saleId: sale.id, operationKey: randomUUID(), reason: 'Corrección' };
    expect(() => sales.void(input, actor)).toThrow(/saldo suficiente/i);
    expect([funds.balance(a.id), funds.balance(b.id)]).toEqual([200, 200]);
    expect(sales.detail(sale.id).status).toBe('COMPLETED');
    funds.record(
      {
        accountId: b.id,
        kind: 'MANUAL_IN',
        amountCents: 100,
        businessDate: today,
        reason: 'Restitución',
        operationKey: randomUUID(),
      },
      actor,
    );
    expect(sales.void(input, actor).status).toBe('VOIDED');
    expect(sales.void(input, actor).status).toBe('VOIDED');
    expect([funds.balance(a.id), funds.balance(b.id)]).toEqual([0, 0]);
  } finally {
    db.close();
  }
});

test('cierre bloquea movimientos retroactivos pero conserva reintentos y saldos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    const funds = new FundsService(db);
    const first = funds.open(
      {
        name: 'Banco A',
        openingCents: 1000,
        businessDate: '2026-10-01',
        operationKey: randomUUID(),
      },
      actor,
    );
    const second = funds.open(
      { name: 'Banco B', openingCents: 0, businessDate: '2026-10-01', operationKey: randomUUID() },
      actor,
    );
    const transfer = {
      fromId: first.id,
      toId: second.id,
      amountCents: 200,
      businessDate: '2026-10-02',
      operationKey: randomUUID(),
    };
    const result = funds.transfer(transfer, actor);
    new PeriodLockService(db).close({ through: '2026-10-02', expectedRevision: 0 }, actor);
    expect(funds.transfer(transfer, actor)).toEqual(result);
    expect(() => funds.transfer({ ...transfer, operationKey: randomUUID() }, actor)).toThrow(
      /cerrado/i,
    );
    expect(() =>
      funds.record(
        {
          accountId: first.id,
          kind: 'MANUAL_OUT',
          amountCents: 100,
          businessDate: '2026-10-02',
          reason: 'Pago manual',
          operationKey: randomUUID(),
        },
        actor,
      ),
    ).toThrow(/cerrado/i);
    expect([funds.balance(first.id), funds.balance(second.id)]).toEqual([800, 200]);
  } finally {
    db.close();
  }
});

test('un cierre permanece vigente al desactivar la función y conserva el saldo de fondos', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const { user: owner, sessionToken } = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });

    const funds = new FundsService(db);
    const account = funds.open(
      { name: 'Banco', openingCents: 1000, businessDate: '2026-10-01', operationKey: randomUUID() },
      owner,
    );
    const lock = new PeriodLockService(db);
    lock.close({ through: '2026-10-02', expectedRevision: 0 }, owner);
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('PERIOD_LOCKS',0,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=0",
    ).run();
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',0,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=0",
    ).run();
    expect(() =>
      funds.record(
        {
          accountId: account.id,
          kind: 'MANUAL_IN',
          amountCents: 1,
          businessDate: '2026-10-02',
          reason: 'Aporte',
          operationKey: randomUUID(),
        },
        owner,
      ),
    ).toThrow('cerrado');
    expect(funds.balance(account.id)).toBe(1000);
    const app = new Application(db, auth);
    expect(lock.status()).toEqual({ through: '2026-10-02', revision: 1 });
    expect(app.dispatch('funds.accounts', {}, sessionToken)).toMatchObject({
      items: [{ id: account.id, balanceCents: 1000 }],
    });
    expect(() =>
      app.dispatch(
        'funds.open',
        { name: 'Otra', openingCents: 0, businessDate: '2026-10-03', operationKey: randomUUID() },
        sessionToken,
      ),
    ).toThrow('desactivada');
    expect(app.dispatch('periodLocks.status', {}, sessionToken)).toEqual({
      through: '2026-10-02',
      revision: 1,
    });
    expect(
      app.dispatch('periodLocks.reopen', { expectedRevision: 1, reason: 'Revisión' }, sessionToken),
    ).toEqual({ through: null, revision: 2 });
  } finally {
    db.close();
  }
});

test('cargo bancario registra un gasto y movimiento de fondos, con reintentos atómicos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    const funds = new FundsService(db);
    const account = funds.open(
      {
        name: 'Banco',
        openingCents: 10000,
        businessDate: '2026-10-01',
        operationKey: randomUUID(),
      },
      actor,
    );
    const input = {
      accountId: account.id,
      amountCents: 1000,
      businessDate: '2026-10-02',
      description: 'Comisión bancaria',
      category: 'Bancos',
      operationKey: randomUUID(),
    };
    const first = funds.charge(input, actor);
    expect(funds.charge(input, actor)).toEqual(first);
    expect(funds.balance(account.id)).toBe(9000);
    expect(db.prepare('SELECT COUNT(*) n FROM expenses').get()).toEqual({ n: 1 });
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual({ n: 1 });
    expect(
      db.prepare('SELECT COUNT(*) n FROM fund_movements WHERE expense_id=?').get(first.expenseId),
    ).toEqual({ n: 1 });
    expect(() => funds.charge({ ...input, amountCents: 1001 }, actor)).toThrow();
    expect(() =>
      funds.charge({ ...input, amountCents: 10000, operationKey: randomUUID() }, actor),
    ).toThrow('Saldo insuficiente');
    expect(db.prepare('SELECT COUNT(*) n FROM expenses').get()).toEqual({ n: 1 });
    const payment = db.prepare('SELECT id FROM account_payments').get() as { id: string };
    expect(() =>
      new ExpenseService(db).refundPayment(
        {
          paymentId: payment.id,
          operationKey: randomUUID(),
          expectedRevision: 2,
          businessDate: '2026-10-02',
          reason: 'Corrección',
        },
        actor,
      ),
    ).toThrow(/fondos/i);
    const refund = {
      movementId: first.id,
      operationKey: randomUUID(),
      expectedExpenseRevision: 2,
      businessDate: '2026-10-03',
      reason: 'El banco reintegró la comisión',
    };
    const reversal = funds.refundCharge(refund, actor);
    expect(funds.refundCharge(refund, actor)).toEqual(reversal);
    expect(funds.balance(account.id)).toBe(10000);
    expect(new ExpenseService(db).get(first.expenseId).balanceCents).toBe(1000);
    const expenses = new ExpenseService(db);
    const replacementKey = randomUUID();
    const repaid = expenses.pay(
      {
        expenseId: first.expenseId,
        operationKey: replacementKey,
        expectedRevision: 3,
        businessDate: '2026-10-04',
        method: 'TRANSFER',
        amountCents: 1000,
      },
      actor,
    );
    const replacement = db
      .prepare('SELECT id FROM account_payments WHERE operation_key=?')
      .get(replacementKey) as { id: string };
    expect(
      expenses.refundPayment(
        {
          paymentId: replacement.id,
          operationKey: randomUUID(),
          expectedRevision: repaid.revision,
          businessDate: '2026-10-05',
          reason: 'Nuevo reintegro',
        },
        actor,
      ).balanceCents,
    ).toBe(1000);
    expect(
      db.prepare("SELECT COUNT(*) n FROM fund_movements WHERE kind='REFUND_IN'").get(),
    ).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('traspaso de caja a fondos es atómico, enlazado y no duplica efectivo', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    db.prepare(
      "INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES ('terminal','Caja',1,1,'now','now')",
    ).run();
    const cash = new CashService(db);
    const shift = cash.open(
      { terminalId: 'terminal', openingCashCents: 10000, operationKey: randomUUID() },
      actor,
    ) as { id: string };
    const funds = new FundsService(db);
    const account = funds.open(
      { name: 'Banco', openingCents: 0, businessDate: '2026-01-01', operationKey: randomUUID() },
      actor,
    );
    const input = {
      accountId: account.id,
      shiftId: shift.id,
      amountCents: 3000,
      operationKey: randomUUID(),
      reason: 'Depósito bancario',
    };
    const result = funds.depositFromCash(input, actor);
    expect(funds.depositFromCash(input, actor)).toEqual(result);
    expect(funds.balance(account.id)).toBe(3000);
    expect(cash.detail(shift.id, actor).openingCashCents).toBe(10000);
    expect(db.prepare("SELECT COUNT(*) n FROM register_movements WHERE kind='OUT'").get()).toEqual({
      n: 1,
    });
    expect(
      db.prepare('SELECT register_movement_id AS id FROM fund_movements WHERE id=?').get(result.id),
    ).toEqual({ id: result.cashMovementId });
    expect(() => funds.depositFromCash({ ...input, amountCents: 4000 }, actor)).toThrow();
    expect(funds.balance(account.id)).toBe(3000);
    expect(() =>
      funds.depositFromCash({ ...input, amountCents: 8000, operationKey: randomUUID() }, actor),
    ).toThrow(/efectivo disponible/);
    expect(funds.balance(account.id)).toBe(3000);
    expect(db.prepare("SELECT COUNT(*) n FROM register_movements WHERE kind='OUT'").get()).toEqual({
      n: 1,
    });
  } finally {
    db.close();
  }
});

test('depósito por dispatcher exige terminal confiable e impide enviar caja arbitraria', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });

    db.prepare(
      "INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES ('terminal','Caja',1,1,'now','now')",
    ).run();
    new CashService(db).open(
      { terminalId: 'terminal', openingCashCents: 10000, operationKey: randomUUID() },
      grant.user,
    );
    const funds = new FundsService(db);
    const account = funds.open(
      { name: 'Banco', openingCents: 0, businessDate: '2026-01-01', operationKey: randomUUID() },
      grant.user,
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',1,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run();
    const app = new Application(db, auth);
    const input = {
      accountId: account.id,
      amountCents: 3000,
      operationKey: randomUUID(),
      reason: 'Depósito bancario',
    };
    expect(() => app.dispatch('funds.depositFromCash', input, grant.sessionToken)).toThrow();
    expect(() =>
      app.dispatch(
        'funds.depositFromCash',
        { ...input, shiftId: 'otra' },
        grant.sessionToken,
        'terminal',
      ),
    ).toThrow();
    const result = app.dispatch('funds.depositFromCash', input, grant.sessionToken, 'terminal');
    expect(app.dispatch('funds.depositFromCash', input, grant.sessionToken, 'terminal')).toEqual(
      result,
    );
    expect(() =>
      app.dispatch('funds.depositFromCash', input, grant.sessionToken, 'otra-terminal'),
    ).toThrow('La caja no corresponde a esta sesión');
    expect(() =>
      app.dispatch(
        'funds.depositFromCash',
        { ...input, amountCents: 4000 },
        grant.sessionToken,
        'terminal',
      ),
    ).toThrow('otros datos');
    expect(funds.balance(account.id)).toBe(3000);
  } finally {
    db.close();
  }
});

test('cierre de caja respeta el período y conserva reintentos confirmados', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.prepare(
      "INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES ('caja','Caja',1,1,'now','now')",
    ).run();
    const cash = new CashService(db);
    const shift = cash.open(
      { terminalId: 'caja', openingCashCents: 100, operationKey: randomUUID() },
      actor,
    ) as { id: string };
    const close = { shiftId: shift.id, countedCashCents: 100, operationKey: randomUUID() };
    const locks = new PeriodLockService(db);
    locks.close({ through: '9999-12-31', expectedRevision: 0 }, actor);
    expect(() => cash.close(close, actor)).toThrow('cerrado');
    locks.reopen({ expectedRevision: 1, reason: 'Corrección de cierre' }, actor);
    const result = cash.close(close, actor);
    locks.close({ through: '9999-12-31', expectedRevision: 2 }, actor);
    expect(cash.close(close, actor)).toEqual(result);
  } finally {
    db.close();
  }
});

test('operaciones de fondos y cierres exigen función activa y permiso', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });

    const app = new Application(db, auth);
    expect(() => app.dispatch('funds.accounts', {}, grant.sessionToken)).toThrow('desactivada');
    expect(() => app.dispatch('periodLocks.status', {}, grant.sessionToken)).toThrow('desactivada');
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',1,'now'),('PERIOD_LOCKS',1,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run();
    const account = app.dispatch(
      'funds.open',
      { name: 'Banco', openingCents: 1000, businessDate: '2026-10-01', operationKey: randomUUID() },
      grant.sessionToken,
    ) as { id: string };
    expect(app.dispatch('funds.accounts', {}, grant.sessionToken)).toMatchObject({
      items: [{ id: account.id, balanceCents: 1000 }],
    });
    expect(
      app.dispatch(
        'periodLocks.close',
        { through: '2026-10-01', expectedRevision: 0 },
        grant.sessionToken,
      ),
    ).toEqual({ through: '2026-10-01', revision: 1 });
    expect(() =>
      app.dispatch(
        'funds.record',
        {
          accountId: account.id,
          kind: 'MANUAL_IN',
          amountCents: 1,
          businessDate: '2026-10-01',
          reason: 'Aporte',
          operationKey: randomUUID(),
        },
        grant.sessionToken,
      ),
    ).toThrow('cerrado');
  } finally {
    db.close();
  }
});

test('cargo bancario por dispatcher exige fondos y gastos y no duplica al reintentar', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });

    const funds = new FundsService(db);
    const account = funds.open(
      {
        name: 'Banco',
        openingCents: 10000,
        businessDate: '2026-10-01',
        operationKey: randomUUID(),
      },
      grant.user,
    );
    const app = new Application(db, auth);
    const input = {
      accountId: account.id,
      amountCents: 1000,
      businessDate: '2026-10-02',
      category: 'Bancos',
      description: 'Comisión bancaria',
      operationKey: randomUUID(),
    };
    expect(() => app.dispatch('funds.charge', input, grant.sessionToken)).toThrow('desactivada');
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',1,'now'),('EXPENSES',0,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=excluded.enabled",
    ).run();
    expect(() => app.dispatch('funds.charge', input, grant.sessionToken)).toThrow('desactivada');
    expect(funds.balance(account.id)).toBe(10000);
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',1,'now'),('EXPENSES',1,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run();
    const charge = app.dispatch('funds.charge', input, grant.sessionToken) as {
      id: string;
      expenseId: string;
    };
    expect(app.dispatch('funds.charge', input, grant.sessionToken)).toEqual(charge);
    expect(funds.balance(account.id)).toBe(9000);
    const refund = {
      movementId: charge.id,
      operationKey: randomUUID(),
      expectedExpenseRevision: 2,
      businessDate: '2026-10-03',
      reason: 'Reintegro del banco',
    };
    const result = app.dispatch('funds.refundCharge', refund, grant.sessionToken);
    expect(app.dispatch('funds.refundCharge', refund, grant.sessionToken)).toEqual(result);
    expect(funds.balance(account.id)).toBe(10000);
  } finally {
    db.close();
  }
});

test('cierre impide movimientos de caja nuevos pero permite reintentos confirmados', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.prepare(
      "INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES ('terminal', 'Caja', 1, 1, 'now', 'now')",
    ).run();
    const cash = new CashService(db);
    const shift = cash.open(
      { terminalId: 'terminal', openingCashCents: 100, operationKey: randomUUID() },
      actor,
    ) as { id: string };
    const input = {
      shiftId: shift.id,
      kind: 'IN' as const,
      amountCents: 50,
      reason: 'Aporte',
      operationKey: randomUUID(),
    };
    const first = cash.movement(input, actor);
    new PeriodLockService(db).close({ through: '9999-12-31', expectedRevision: 0 }, actor);
    expect(cash.movement(input, actor)).toEqual(first);
    expect(() => cash.movement({ ...input, operationKey: randomUUID() }, actor)).toThrow('cerrado');
    db.prepare(
      "INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES ('otra', 'Caja 2', 1, 1, 'now', 'now')",
    ).run();
    expect(() =>
      cash.open({ terminalId: 'otra', openingCashCents: 0, operationKey: randomUUID() }, actor),
    ).toThrow('cerrado');
  } finally {
    db.close();
  }
});

test('traspasos son atómicos, idempotentes y no crean ventas ni gastos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    const service = new FundsService(db);
    const a = service.open(
      {
        name: 'Banco A',
        openingCents: 100000,
        businessDate: '2026-10-01',
        operationKey: randomUUID(),
      },
      actor,
    );
    const b = service.open(
      { name: 'Banco B', openingCents: 0, businessDate: '2026-10-01', operationKey: randomUUID() },
      actor,
    );
    const input = {
      fromId: a.id,
      toId: b.id,
      amountCents: 20000,
      businessDate: '2026-10-02',
      operationKey: randomUUID(),
    };
    expect(service.transfer(input, actor)).toEqual(service.transfer(input, actor));
    expect(service.balance(a.id)).toBe(80000);
    expect(service.balance(b.id)).toBe(20000);
    expect(service.movements(a.id).items.map((item) => item.kind)).toEqual([
      'TRANSFER_OUT',
      'OPENING',
    ]);
    expect(
      service.reconcile(
        {
          movementId: service.transfer(input, actor).outId,
          reference: 'extracto-1',
          externalDate: '2026-10-03',
          expectedRevision: 0,
        },
        actor,
      ).revision,
    ).toBe(1);
    const reconciliationAudit = db
      .prepare(
        "SELECT before_json beforeJson, after_json afterJson FROM audit_events WHERE operation='funds.reconcile' AND event_type='DETAIL' AND entity_id=?",
      )
      .get(service.transfer(input, actor).outId) as { beforeJson: string; afterJson: string };
    expect(JSON.parse(reconciliationAudit.beforeJson)).toEqual({
      reference: null,
      externalDate: null,
      revision: 0,
    });
    expect(JSON.parse(reconciliationAudit.afterJson)).toEqual({
      reference: 'extracto-1',
      externalDate: '2026-10-03',
      revision: 1,
    });
    expect(
      service.unreconcile(
        {
          movementId: service.transfer(input, actor).outId,
          reason: 'Referencia incorrecta',
          expectedRevision: 1,
        },
        actor,
      ).revision,
    ).toBe(2);
    new PeriodLockService(db).close({ through: '2026-10-02', expectedRevision: 0 }, actor);
    expect(() =>
      service.reconcile(
        {
          movementId: service.transfer(input, actor).outId,
          reference: 'otro extracto',
          externalDate: '2026-10-04',
          expectedRevision: 2,
        },
        actor,
      ),
    ).toThrow('cerrado');
    expect(service.transfer(input, actor)).toEqual(service.transfer(input, actor));
    expect(() => service.transfer({ ...input, operationKey: randomUUID() }, actor)).toThrow(
      'cerrado',
    );
    expect(() => service.transfer({ ...input, amountCents: 30000 }, actor)).toThrow();
    expect(() =>
      service.transfer({ ...input, amountCents: 90000, operationKey: randomUUID() }, actor),
    ).toThrow();
    expect(() =>
      service.transfer(
        {
          ...input,
          fromId: b.id,
          toId: a.id,
          businessDate: '2026-10-01',
          operationKey: randomUUID(),
        },
        actor,
      ),
    ).toThrow();
    expect(service.balance(a.id)).toBe(80000);
    expect((db.prepare('SELECT count(*) n FROM sales').get() as { n: number }).n).toBe(0);
    expect((db.prepare('SELECT count(*) n FROM expenses').get() as { n: number }).n).toBe(0);
  } finally {
    db.close();
  }
});

test('movimientos manuales son idempotentes y no permiten saldo negativo ni fechas cerradas', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    const funds = new FundsService(db);
    const account = funds.open(
      { name: 'Banco', openingCents: 500, businessDate: '2026-10-01', operationKey: randomUUID() },
      actor,
    );
    expect(() =>
      funds.open(
        { name: 'Otra', openingCents: 0, businessDate: '2026-10-01', operationKey: randomUUID() },
        { ...actor, active: false },
      ),
    ).toThrow('permiso');
    expect(() =>
      new PeriodLockService(db).close(
        { through: '2026-10-02', expectedRevision: 0 },
        { ...actor, active: false },
      ),
    ).toThrow('permiso');
    expect(funds.accounts().items).toEqual([
      expect.objectContaining({ id: account.id, name: 'Banco', balanceCents: 500 }),
    ]);
    const input = {
      accountId: account.id,
      kind: 'MANUAL_OUT' as const,
      amountCents: 200,
      businessDate: '2026-10-02',
      reason: 'Retiro personal',
      operationKey: randomUUID(),
    };
    expect(funds.record(input, actor)).toEqual(funds.record(input, actor));
    expect(funds.balance(account.id)).toBe(300);
    expect(() =>
      funds.record({ ...input, operationKey: randomUUID(), amountCents: 301 }, actor),
    ).toThrow('Saldo insuficiente');
    new PeriodLockService(db).close({ through: '2026-10-02', expectedRevision: 0 }, actor);
    expect(funds.record(input, actor)).toBeDefined();
    expect(() => funds.record({ ...input, operationKey: randomUUID() }, actor)).toThrow('cerrado');
    expect(funds.balance(account.id)).toBe(300);
  } finally {
    db.close();
  }
});

test('la consulta de cuentas pagina sin perder nombres iguales', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    const funds = new FundsService(db);
    for (let i = 0; i < 51; i++)
      funds.open(
        { name: 'Banco', openingCents: i, businessDate: '2026-10-01', operationKey: randomUUID() },
        actor,
      );
    const first = funds.accounts();
    expect(first.items).toHaveLength(50);
    expect(first.nextCursor).not.toBeNull();
    const second = funds.accounts(first.nextCursor!);
    expect(second.items).toHaveLength(1);
    expect(second.nextCursor).toBeNull();
    expect(new Set([...first.items, ...second.items].map((a) => a.id)).size).toBe(51);
  } finally {
    db.close();
  }
});

test('cierre impide recibir o anular compras en período cerrado sin romper reintentos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const purchases = new PurchaseService(db, catalog, new StockService(db, catalog), () => false);
    const supplier = purchases.saveSupplier({ name: 'Proveedor' });
    const product = catalog.save({
      sku: 'PER-1',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 500,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const input = {
      receiptKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          expectedProductRevision: product.revision,
          quantityBase: 1,
          unitCostCents: 100,
        },
      ],
    };
    const purchase = purchases.receive(input, actor);
    new PeriodLockService(db).close({ through: '2026-10-31', expectedRevision: 0 }, actor);
    expect(purchases.receive(input, actor).id).toBe(purchase.id);
    expect(() => purchases.receive({ ...input, receiptKey: randomUUID() }, actor)).toThrow(
      'cerrado',
    );
    expect(() =>
      purchases.void(
        { purchaseId: purchase.id, operationKey: randomUUID(), reason: 'Corrección' },
        actor,
      ),
    ).toThrow('cerrado');
  } finally {
    db.close();
  }
});

test('cierre impide registrar, pagar o revertir gastos de un período cerrado', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const expenses = new ExpenseService(db);
    const input = {
      operationKey: randomUUID(),
      businessDate: '2026-10-01',
      category: 'Servicios',
      description: 'Luz',
      amountCents: 1000,
    };
    const expense = expenses.post(input, actor);
    new PeriodLockService(db).close({ through: '2026-10-31', expectedRevision: 0 }, actor);
    expect(expenses.post(input, actor).id).toBe(expense.id);
    expect(() => expenses.post({ ...input, operationKey: randomUUID() }, actor)).toThrow('cerrado');
    expect(() =>
      expenses.reverse({ id: expense.id, expectedRevision: 1, reason: 'Corrección' }, actor),
    ).toThrow('cerrado');
    expect(() =>
      expenses.pay(
        {
          expenseId: expense.id,
          operationKey: randomUUID(),
          expectedRevision: 1,
          businessDate: '2026-10-20',
          method: 'TRANSFER',
          amountCents: 1000,
        },
        actor,
      ),
    ).toThrow('cerrado');
    expect(expenses.get(expense.id).balanceCents).toBe(1000);
  } finally {
    db.close();
  }
});

test('cierre impide registrar movimientos físicos incluso si el módulo de períodos no está activo', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'PER-2',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 500,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const stock = new StockService(db, catalog);
    new PeriodLockService(db).close({ through: '9999-12-31', expectedRevision: 0 }, actor);
    expect(() =>
      stock.opening({
        productId: product.id,
        expectedRevision: 0,
        expectedProductRevision: product.revision,
        countedBase: 5,
        operationKey: randomUUID(),
        reason: 'Conteo inicial',
      }),
    ).toThrow('cerrado');
    expect(stock.get(product.id).initialized).toBe(false);
  } finally {
    db.close();
  }
});

test('cierre impide crear y anular ventas cerradas pero permite recuperar reintentos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'PER-3',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 500,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
    );
    const input = {
      checkoutKey: randomUUID(),
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 1,
          expectedProductRevision: product.revision,
          expectedPriceCents: 500,
        },
      ],
      discount: { type: 'NONE' as const },
      payments: [{ method: 'DEBIT' as const, amountCents: 500 }],
    };
    const sale = sales.complete(input, actor);
    new PeriodLockService(db).close({ through: '9999-12-31', expectedRevision: 0 }, actor);
    expect(sales.complete(input, actor).id).toBe(sale.id);
    expect(() => sales.complete({ ...input, checkoutKey: randomUUID() }, actor)).toThrow('cerrado');
    expect(() =>
      sales.void({ saleId: sale.id, operationKey: randomUUID(), reason: 'Corrección' }, actor),
    ).toThrow('cerrado');
    const returns = new ReturnService(db, new StockService(db, catalog), sales);
    expect(() =>
      returns.confirm(
        {
          saleId: sale.id,
          operationKey: randomUUID(),
          reason: 'Devolución',
          refundMethod: 'DEBIT',
          items: [{ saleItemId: sale.items[0]!.id, quantityBase: 1, disposition: 'NONE' }],
        },
        actor,
      ),
    ).toThrow('cerrado');
  } finally {
    db.close();
  }
});

test('cierre bloquea cobros y pagos retroactivos antes de afectar cuentas', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const cash = new CashService(db);
    const customers = new CustomerService(db, cash);
    const suppliers = new SupplierAccountService(db, cash);
    new PeriodLockService(db).close({ through: '2026-10-31', expectedRevision: 0 }, actor);
    expect(() =>
      customers.collect(
        {
          operationKey: randomUUID(),
          customerId: randomUUID(),
          amountCents: 100,
          businessDate: '2026-10-20',
          method: 'TRANSFER',
        },
        actor,
      ),
    ).toThrow('cerrado');
    expect(() =>
      suppliers.pay(
        {
          operationKey: randomUUID(),
          supplierId: randomUUID(),
          amountCents: 100,
          businessDate: '2026-10-20',
          method: 'TRANSFER',
        },
        actor,
      ),
    ).toThrow('cerrado');
  } finally {
    db.close();
  }
});

test('cierre exige revisión y reapertura auditada, sin depender de la función activada', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new PeriodLockService(db);
    const closed = service.close({ through: '2026-10-31', expectedRevision: 0 }, actor);
    expect(() => service.assertOpen('2026-10-30')).toThrow();
    expect(() => service.close({ through: '2026-11-30', expectedRevision: 0 }, actor)).toThrow();
    expect(() =>
      service.reopen({ expectedRevision: closed.revision, reason: 'x' }, actor),
    ).toThrow();
    service.reopen({ expectedRevision: closed.revision, reason: 'Corrección documentada' }, actor);
    expect(() => service.assertOpen('2026-10-30')).not.toThrow();
    expect(
      (
        db
          .prepare("SELECT count(*) n FROM audit_events WHERE operation='funds.period.reopen'")
          .get() as { n: number }
      ).n,
    ).toBe(1);
  } finally {
    db.close();
  }
});

test('sólo el dueño activo puede reabrir y fallos de permiso no cambian el cierre', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new PeriodLockService(db);
    const closed = service.close({ through: '2026-10-31', expectedRevision: 0 }, owner);
    for (const role of ['ADMIN', 'SUPERVISOR', 'SELLER'] as const) {
      expect(() =>
        service.reopen(
          { expectedRevision: closed.revision, reason: 'Corrección' },
          { ...owner, role },
        ),
      ).toThrow(/permiso|dueño/i);
    }
    expect(() =>
      service.reopen(
        { expectedRevision: closed.revision, reason: 'Corrección' },
        { ...owner, active: false },
      ),
    ).toThrow(/permiso|dueño/i);
    expect(service.status()).toEqual(closed);
    expect(() => service.assertOpen('2026-10-31')).toThrow(/cerrado/i);
  } finally {
    db.close();
  }
});
