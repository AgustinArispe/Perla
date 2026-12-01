import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { ExpenseService } from '../../src/worker/expenses/service';
import { MonthlyReports } from '../../src/worker/reports/queries';
import Database from 'better-sqlite3';
import { migrate, MIGRATIONS } from '../../src/worker/db/migrations';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';
import { CashService, type RegisterShift } from '../../src/worker/operations/cash';
import { randomUUID } from 'node:crypto';
import { OperationalControlService } from '../../src/worker/control/operations';
import { PeriodLockService } from '../../src/worker/accounts/period-locks';

test('reintegro de pago histórico se registra en período abierto y conserva el gasto reconocido', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const svc = new ExpenseService(db);
    const expense = svc.post(
      {
        operationKey: randomUUID(),
        businessDate: '2026-10-10',
        category: 'Servicios',
        description: 'Luz',
        amountCents: 10000,
      },
      actor,
    );
    const paymentKey = randomUUID();
    svc.pay(
      {
        expenseId: expense.id,
        operationKey: paymentKey,
        expectedRevision: 1,
        businessDate: '2026-10-11',
        method: 'TRANSFER',
        amountCents: 4000,
      },
      actor,
    );
    const payment = db
      .prepare('SELECT id FROM account_payments WHERE operation_key=?')
      .get(paymentKey) as { id: string };
    new PeriodLockService(db).close({ through: '2026-10-31', expectedRevision: 0 }, actor);
    const input = {
      paymentId: payment.id,
      operationKey: randomUUID(),
      expectedRevision: 2,
      businessDate: '2026-11-01',
      reason: 'Reintegro recibido',
    };
    expect(() => svc.refundPayment({ ...input, businessDate: '2026-10-30' }, actor)).toThrow(
      /cerrado/i,
    );
    expect(svc.refundPayment(input, actor).balanceCents).toBe(10000);
    expect(svc.refundPayment(input, actor).balanceCents).toBe(10000);
    expect(
      new MonthlyReports(db).month('2026-10', new Date('2026-11-02T12:00:00Z')).operatingResult,
    ).toMatchObject({ expensesCents: 10000 });
    expect(
      db
        .prepare(
          'SELECT business_date,refund_business_date,refund_reason FROM account_payments WHERE id=?',
        )
        .get(payment.id),
    ).toEqual({
      business_date: '2026-10-11',
      refund_business_date: '2026-11-01',
      refund_reason: input.reason,
    });
  } finally {
    db.close();
  }
});

test('categorías configurables conservan nombre histórico y revisión', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const svc = new ExpenseService(db);
    const initial = svc.categories();
    const saved = svc.saveCategories(
      {
        expectedRevision: initial.revision,
        categories: [{ key: 'servicios', name: 'Servicios', active: true }],
      },
      actor,
    );
    expect(saved.categories).toContainEqual({ key: 'servicios', name: 'Servicios', active: true });
    expect(() =>
      svc.saveCategories({ expectedRevision: initial.revision, categories: [] }, actor),
    ).toThrow();
    expect(
      svc.saveCategories(
        {
          expectedRevision: saved.revision,
          categories: [{ key: 'servicios', name: 'Servicios', active: false }],
        },
        actor,
      ).categories[0]?.active,
    ).toBe(false);
  } finally {
    db.close();
  }
});

test('no se permite registrar un gasto nuevo con una categoría archivada', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    service.saveCategories(
      { expectedRevision: 0, categories: [{ key: 'luz', name: 'Luz', active: false }] },
      actor,
    );
    expect(() =>
      service.post(
        {
          operationKey: randomUUID(),
          businessDate: '2026-10-10',
          category: 'Luz',
          description: 'Electricidad',
          amountCents: 100,
        },
        actor,
      ),
    ).toThrow(/archivada/i);
  } finally {
    db.close();
  }
});

test('no se permiten categorías con nombres equivalentes que anulen el archivo', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    expect(() =>
      service.saveCategories(
        {
          expectedRevision: 0,
          categories: [
            { key: 'uno', name: 'Luz', active: false },
            { key: 'dos', name: 'LUZ', active: true },
          ],
        },
        actor,
      ),
    ).toThrow(/nombre/i);
  } finally {
    db.close();
  }
});

test('las categorías existentes se archivan en lugar de eliminar su clave estable', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    const saved = service.saveCategories(
      { expectedRevision: 0, categories: [{ key: 'luz', name: 'Luz', active: false }] },
      actor,
    );
    expect(() =>
      service.saveCategories({ expectedRevision: saved.revision, categories: [] }, actor),
    ).toThrow(/archiv/i);
  } finally {
    db.close();
  }
});

test('el reintegro real revierte un pago sin borrar su historia ni duplicar efectos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const svc = new ExpenseService(db);
    const expense = svc.post(
      {
        operationKey: randomUUID(),
        businessDate: '2026-10-10',
        category: 'Servicios',
        description: 'Luz',
        amountCents: 10000,
      },
      actor,
    );
    const key = randomUUID();
    svc.pay(
      {
        expenseId: expense.id,
        operationKey: key,
        expectedRevision: 1,
        businessDate: '2026-10-11',
        method: 'TRANSFER',
        amountCents: 4000,
      },
      actor,
    );
    const payment = db
      .prepare('SELECT id FROM account_payments WHERE operation_key=?')
      .get(key) as { id: string };
    const input = {
      paymentId: payment.id,
      operationKey: randomUUID(),
      expectedRevision: 2,
      businessDate: '2026-10-12',
      reason: 'Reintegro recibido',
    };
    expect(svc.refundPayment(input, actor).balanceCents).toBe(10000);
    expect(svc.refundPayment(input, actor).balanceCents).toBe(10000);
    expect(() =>
      svc.refundPayment({ ...input, operationKey: randomUUID(), expectedRevision: 3 }, actor),
    ).toThrow();
    expect(
      db
        .prepare('SELECT count(*) n FROM account_payment_allocations WHERE payment_id=?')
        .get(payment.id),
    ).toEqual({ n: 1 });
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});

test('gasto pendiente figura en agenda y disminuye tras pago parcial', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    const expense = service.post(
      {
        operationKey: randomUUID(),
        businessDate: '2026-10-10',
        category: 'Servicios',
        description: 'Agua',
        amountCents: 10000,
      },
      actor,
    );
    service.pay(
      {
        expenseId: expense.id,
        operationKey: randomUUID(),
        expectedRevision: 1,
        businessDate: '2026-10-10',
        method: 'TRANSFER',
        amountCents: 4000,
      },
      actor,
    );
    const agenda = new OperationalControlService(db).execute(
      'agenda',
      { kind: 'SUPPLIER' },
      actor,
    ) as {
      items: { kind: string; obligationId: string; balanceCents: number }[];
      summary: { payableCents: number };
    };
    expect(agenda.items).toContainEqual(
      expect.objectContaining({ kind: 'EXPENSE', obligationId: expense.id, balanceCents: 6000 }),
    );
    expect(agenda.summary.payableCents).toBe(6000);
    expect(new FeatureService(db).status().enabled.EXPENSES).toBe(false);
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,'now')",
    ).run(JSON.stringify({ revision: 1, through: '2099-12-31' }));
    const original = db
      .prepare('SELECT business_date,balance_cents FROM expenses WHERE id=?')
      .get(expense.id);
    const controls = new OperationalControlService(db);
    controls.execute(
      'agendaDate',
      {
        kind: 'EXPENSE',
        obligationId: expense.id,
        expectedRevision: 1,
        expectedBalanceCents: 6000,
        dueOn: '2026-11-01',
        reason: 'Acuerdo confirmado',
      },
      actor,
    );
    expect(
      controls.execute('agendaHistory', { kind: 'EXPENSE', obligationId: expense.id }, actor),
    ).toEqual([expect.objectContaining({ dueOn: '2026-11-01', previousDueOn: null })]);
    expect(
      db.prepare('SELECT business_date,balance_cents FROM expenses WHERE id=?').get(expense.id),
    ).toEqual(original);
    const paymentsBefore = db.prepare('SELECT COUNT(*) n FROM account_payments').get();
    expect(() =>
      service.pay(
        {
          expenseId: expense.id,
          operationKey: randomUUID(),
          expectedRevision: 2,
          businessDate: '2026-11-02',
          method: 'TRANSFER',
          amountCents: 1000,
        },
        actor,
      ),
    ).toThrow(/cerrado/i);
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual(paymentsBefore);
    expect(
      db.prepare('SELECT business_date,balance_cents FROM expenses WHERE id=?').get(expense.id),
    ).toEqual(original);
    expect(() =>
      controls.execute(
        'agendaDate',
        {
          kind: 'EXPENSE',
          obligationId: expense.id,
          expectedRevision: 1,
          expectedBalanceCents: 6000,
          dueOn: '2026-11-02',
          reason: 'Acuerdo posterior',
        },
        actor,
      ),
    ).toThrow(/cambió/);
    expect(() =>
      controls.execute(
        'agendaDate',
        {
          kind: 'EXPENSE',
          obligationId: expense.id,
          expectedRevision: 2,
          expectedBalanceCents: 10000,
          dueOn: '2026-11-02',
          reason: 'Acuerdo posterior',
        },
        actor,
      ),
    ).toThrow(/cambió/);
  } finally {
    db.close();
  }
});

test('registrar y pagar gasto es atómico e idempotente', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    const input = {
      operationKey: randomUUID(),
      businessDate: '2026-10-10',
      category: 'Servicios',
      description: 'Internet',
      amountCents: 10000,
      payment: { method: 'TRANSFER' as const, amountCents: 4000, businessDate: '2026-10-11' },
    };
    const expense = service.post(input, actor);
    expect(expense.balanceCents).toBe(6000);
    expect(service.post(input, actor).id).toBe(expense.id);
    expect(db.prepare('SELECT count(*) n FROM account_payments').get()).toEqual({ n: 1 });
    const invalid = {
      ...input,
      operationKey: randomUUID(),
      payment: { ...input.payment, amountCents: 11000 },
    };
    expect(() => service.post(invalid, actor)).toThrow();
    expect(db.prepare('SELECT count(*) n FROM expenses').get()).toEqual({ n: 1 });
    expect(() =>
      service.post(
        {
          ...input,
          operationKey: randomUUID(),
          payment: {
            businessDate: '2026-10-11',
            method: 'CASH',
            amountCents: 4000,
            shiftId: randomUUID(),
          },
        },
        actor,
      ),
    ).toThrow();
    expect(db.prepare('SELECT count(*) n FROM expenses').get()).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('reconoce gastos una vez y revierte sin borrar historia', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    const input = {
      operationKey: '123e4567-e89b-42d3-a456-426614174000',
      businessDate: '2026-10-10',
      category: 'Alquiler',
      description: 'Local',
      amountCents: 10000,
    };
    const first = service.post(input, actor);
    expect(service.post(input, actor).id).toBe(first.id);
    expect(service.total('2026-10-01', '2026-10-31')).toBe(10000);
    expect(
      new MonthlyReports(db).month('2026-10', new Date('2026-10-20T12:00:00Z')).operatingResult,
    ).toMatchObject({ expensesCents: 10000, estimatedCents: -10000 });
    expect(service.result('2026-10-01', '2026-10-31')).toMatchObject({
      expensesCents: 10000,
      estimatedOperatingResultCents: -10000,
      missingCostLineCount: 0,
    });
    expect(() => service.post({ ...input, amountCents: 10001 }, actor)).toThrow();
    service.reverse({ id: first.id, reason: 'Carga equivocada', expectedRevision: 1 }, actor);
    expect(service.total('2026-10-01', '2026-10-31')).toBe(0);
    expect(service.get(first.id).status).toBe('REVERSED');
  } finally {
    db.close();
  }
});

test('permite pagos sin contraparte asignados a un gasto, preservando integridad', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    const expense = service.post(
      {
        operationKey: '123e4567-e89b-42d3-a456-426614174001',
        businessDate: '2026-10-10',
        category: 'Servicios',
        description: 'Internet',
        amountCents: 10000,
      },
      actor,
    );
    db.prepare(
      `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,actor_user_id,actor_name,created_at_utc,direction)
      VALUES ('payment','payment-key','hash',NULL,'2026-10-10','TRANSFER',4000,?,?,'2026-10-10T00:00:00Z','OUT')`,
    ).run(actor.id, actor.name);
    db.prepare(
      'INSERT INTO account_payment_allocations(payment_id,expense_id,amount_cents) VALUES (?,?,?)',
    ).run('payment', expense.id, 4000);
    expect(db.pragma('foreign_key_check')).toEqual([]);
    expect(db.prepare("SELECT count(*) n FROM supplier_payments WHERE id='payment'").get()).toEqual(
      { n: 0 },
    );
  } finally {
    db.close();
  }
});

test('paga parcialmente sin duplicar pagos y conserva el gasto en el período', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    const expense = service.post(
      {
        operationKey: '123e4567-e89b-42d3-a456-426614174002',
        businessDate: '2026-10-10',
        category: 'Servicios',
        description: 'Internet',
        amountCents: 10000,
      },
      actor,
    );
    const pay = {
      expenseId: expense.id,
      operationKey: '123e4567-e89b-42d3-a456-426614174003',
      businessDate: '2026-10-11',
      method: 'TRANSFER' as const,
      amountCents: 4000,
      expectedRevision: 1,
    };
    expect(service.pay(pay, actor).balanceCents).toBe(6000);
    expect(service.pay(pay, actor).balanceCents).toBe(6000);
    expect(service.total('2026-10-01', '2026-10-31')).toBe(10000);
    expect(() =>
      service.reverse({ id: expense.id, expectedRevision: 2, reason: 'Error de carga' }, actor),
    ).toThrow();
    expect(
      db
        .prepare('SELECT count(*) n FROM account_payments WHERE operation_key=?')
        .get(pay.operationKey),
    ).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('la migración de pagos conserva cobros y pagos anteriores con sus referencias', () => {
  const db = new Database(':memory:');
  db.pragma('foreign_keys=ON');
  try {
    migrate(
      db,
      MIGRATIONS.filter((m) => m.version <= 40),
    );
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const now = '2026-10-10T00:00:00Z';
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,revision,credit_enabled,credit_limit_cents,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES ('supplier','Proveedor','proveedor',1,1,0,0,0,1,?,?)",
    ).run(now, now);
    db.prepare(
      "INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,actor_user_id,actor_name,created_at_utc,direction) VALUES ('old-payment','old-key','hash','supplier','2026-10-10','TRANSFER',4000,?,?,?,'OUT')",
    ).run(actor.id, actor.name, now);
    migrate(db);
    expect(
      db
        .prepare("SELECT supplier_id,amount_cents FROM supplier_payments WHERE id='old-payment'")
        .get(),
    ).toEqual({ supplier_id: 'supplier', amount_cents: 4000 });
    expect(db.pragma('foreign_key_check')).toEqual([]);
    expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
  } finally {
    db.close();
  }
});

test('la operación requiere habilitación y registra un pago parcial por el canal autorizado', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db),
      grant = auth.bootstrap({ name: 'Dueña', username: 'jefe', password: 'Prueba-Perla-2026!' });
    const app = new Application(db, auth),
      flags = new FeatureService(db);
    const post = {
      operationKey: '123e4567-e89b-42d3-a456-426614174006',
      businessDate: '2026-10-10',
      category: 'Alquiler',
      description: 'Local',
      amountCents: 10000,
    };
    expect(() => app.dispatch('expenses.post', post, grant.sessionToken)).toThrow('desactivada');
    flags.change(
      { expectedRevision: flags.status().revision, enabled: { EXPENSES: true } },
      grant.user,
    );
    const expense = app.dispatch('expenses.post', post, grant.sessionToken) as {
      id: string;
      revision: number;
    };
    expect(
      app.dispatch('expenses.list', { from: '2026-10-01', to: '2026-10-31' }, grant.sessionToken),
    ).toMatchObject({ items: [{ id: expense.id }] });
    const paid = app.dispatch(
      'expenses.pay',
      {
        expenseId: expense.id,
        expectedRevision: expense.revision,
        operationKey: '123e4567-e89b-42d3-a456-426614174007',
        businessDate: '2026-10-11',
        method: 'TRANSFER',
        amountCents: 4000,
      },
      grant.sessionToken,
    ) as { balanceCents: number };
    expect(paid.balanceCents).toBe(6000);
    expect(
      app.dispatch('expenses.payments', { expenseId: expense.id }, grant.sessionToken),
    ).toMatchObject({
      items: [expect.objectContaining({ amountCents: 4000 })],
      nextCursor: null,
    });
    expect(() =>
      flags.change(
        { expectedRevision: flags.status().revision, enabled: { EXPENSES: false } },
        grant.user,
      ),
    ).toThrow('pendientes');
  } finally {
    db.close();
  }
});

test('el jefe puede consultar y corregir gastos históricos con el módulo apagado sin crear gastos nuevos', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });
    const app = new Application(db, auth),
      flags = new FeatureService(db);
    flags.change(
      { expectedRevision: flags.status().revision, enabled: { EXPENSES: true } },
      grant.user,
    );
    const expense = app.dispatch(
      'expenses.post',
      {
        operationKey: randomUUID(),
        businessDate: '2026-10-10',
        category: 'Alquiler',
        description: 'Local',
        amountCents: 100,
        payment: { businessDate: '2026-10-10', method: 'TRANSFER', amountCents: 100 },
      },
      grant.sessionToken,
    ) as { id: string; revision: number };
    const payment = app.dispatch(
      'expenses.payments',
      { expenseId: expense.id },
      grant.sessionToken,
    ) as { items: { id: string }[] };
    flags.change(
      { expectedRevision: flags.status().revision, enabled: { EXPENSES: false } },
      grant.user,
    );
    expect(
      app.dispatch('expenses.list', { from: '2026-10-01', to: '2026-10-31' }, grant.sessionToken),
    ).toMatchObject({ items: [{ id: expense.id }] });
    const refunded = app.dispatch(
      'expenses.refundPayment',
      {
        paymentId: payment.items[0]!.id,
        operationKey: randomUUID(),
        expectedRevision: expense.revision,
        businessDate: '2026-10-11',
        reason: 'Reintegro real',
      },
      grant.sessionToken,
    ) as { revision: number; balanceCents: number };
    expect(refunded.balanceCents).toBe(100);
    const reversed = app.dispatch(
      'expenses.reverse',
      { id: expense.id, expectedRevision: refunded.revision, reason: 'Carga incorrecta' },
      grant.sessionToken,
    );
    expect(reversed).toMatchObject({ status: 'REVERSED' });
    expect(() =>
      app.dispatch(
        'expenses.post',
        {
          operationKey: randomUUID(),
          businessDate: '2026-10-10',
          category: 'Otro',
          description: 'No permitido',
          amountCents: 100,
        },
        grant.sessionToken,
      ),
    ).toThrow('desactivada');
  } finally {
    db.close();
  }
});

test('pago en efectivo requiere caja abierta y registra un único movimiento', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const terminalId = randomUUID();
    db.prepare(
      "INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES (?, 'Caja', 1, 1, 'now', 'now')",
    ).run(terminalId);
    const cash = new CashService(db);
    const shift = cash.open(
      { terminalId, openingCashCents: 20000, operationKey: randomUUID() },
      actor,
    ) as RegisterShift;
    const service = new ExpenseService(db);
    const expense = service.post(
      {
        operationKey: randomUUID(),
        businessDate: '2026-10-10',
        category: 'Servicio',
        description: 'Luz',
        amountCents: 10000,
      },
      actor,
    );
    const payment = {
      expenseId: expense.id,
      operationKey: randomUUID(),
      businessDate: new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'America/Argentina/Buenos_Aires',
      }).format(new Date()),
      method: 'CASH' as const,
      shiftId: shift.id,
      amountCents: 4000,
      expectedRevision: 1,
    };
    expect(() => service.pay({ ...payment, businessDate: '9999-12-31' }, actor)).toThrow(
      /fecha de hoy/i,
    );
    expect(service.pay(payment, actor).balanceCents).toBe(6000);
    service.pay(payment, actor);
    expect(cash.expected(cash.detail(shift.id, actor))).toBe(16000);
    expect(
      db
        .prepare('SELECT COUNT(*) n FROM register_movements WHERE operation_key=?')
        .get(payment.operationKey),
    ).toEqual({ n: 1 });
    const paymentId = (
      db
        .prepare('SELECT id FROM account_payments WHERE operation_key=?')
        .get(payment.operationKey) as { id: string }
    ).id;
    const refund = {
      paymentId,
      operationKey: randomUUID(),
      expectedRevision: 2,
      businessDate: '9999-12-31',
      reason: 'Reintegro recibido',
      shiftId: shift.id,
    };
    expect(() => service.refundPayment(refund, actor)).toThrow(/fecha de hoy/i);
    expect(cash.expected(cash.detail(shift.id, actor))).toBe(16000);
    expect(service.get(expense.id).balanceCents).toBe(6000);
  } finally {
    db.close();
  }
});

test('historial de pagos pagina sin omitir pagos con igual fecha de creación', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const service = new ExpenseService(db);
    const expense = service.post(
      {
        operationKey: randomUUID(),
        businessDate: '2026-10-10',
        category: 'Servicios',
        description: 'Internet',
        amountCents: 200,
      },
      actor,
    );
    for (let i = 0; i < 101; i++)
      service.pay(
        {
          expenseId: expense.id,
          operationKey: randomUUID(),
          expectedRevision: i + 1,
          businessDate: '2026-10-10',
          method: 'TRANSFER',
          amountCents: 1,
        },
        actor,
      );
    db.prepare("UPDATE account_payments SET created_at_utc='2026-10-10T12:00:00Z'").run();
    const first = service.payments(expense.id);
    expect(first.items).toHaveLength(100);
    expect(first.nextCursor).not.toBeNull();
    const second = service.payments(expense.id, first.nextCursor!);
    expect(second.items).toHaveLength(1);
    expect(second.nextCursor).toBeNull();
    expect(new Set([...first.items, ...second.items].map((item) => item.id)).size).toBe(101);
  } finally {
    db.close();
  }
});
