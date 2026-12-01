import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { SupplierAccountService } from '../../src/worker/supplier-accounts/service-v45-draft';
import { CashService } from '../../src/worker/operations/cash';
import { InstallmentService } from '../../src/worker/accounts/installments';
import { ExpenseService } from '../../src/worker/expenses/service';
import { OperationalControlService } from '../../src/worker/control/operations';

test('reintegro de pago de gasto restaura cuotas sin duplicar caja', () => {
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
        amountCents: 100,
      },
      actor,
    );
    new InstallmentService(db).schedule(
      {
        kind: 'EXPENSE',
        obligationId: expense.id,
        dueDates: ['2026-11-10', '2026-12-10', '2027-01-10'],
      },
      actor,
    );
    const agenda = new OperationalControlService(db).execute(
      'agenda',
      { kind: 'ALL', bucket: 'ALL', today: '2026-11-01' },
      actor,
    ) as {
      items: { obligationId: string; balanceCents: number; dueOn: string | null }[];
      summary: { payableCents: number };
    };
    expect(
      agenda.items
        .filter((x) => x.obligationId === expense.id)
        .map((x) => [x.balanceCents, x.dueOn]),
    ).toEqual([
      [33, '2026-11-10'],
      [33, '2026-12-10'],
      [34, '2027-01-10'],
    ]);
    expect(agenda.summary.payableCents).toBe(100);
    const key = randomUUID();
    svc.pay(
      {
        expenseId: expense.id,
        operationKey: key,
        expectedRevision: 1,
        businessDate: '2026-10-11',
        method: 'TRANSFER',
        amountCents: 40,
      },
      actor,
    );
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE expense_id=? ORDER BY position',
        )
        .all(expense.id),
    ).toEqual([{ balance: 0 }, { balance: 26 }, { balance: 34 }]);
    const afterPayment = new OperationalControlService(db).execute(
      'agenda',
      { kind: 'ALL', bucket: 'OVERDUE', today: '2027-01-01' },
      actor,
    ) as {
      items: { obligationId: string; balanceCents: number }[];
      summary: { payableCents: number };
    };
    expect(
      afterPayment.items.filter((x) => x.obligationId === expense.id).map((x) => x.balanceCents),
    ).toEqual([26]);
    expect(afterPayment.summary.payableCents).toBe(26);
    const payment = db
      .prepare('SELECT id FROM account_payments WHERE operation_key=?')
      .get(key) as { id: string };
    const refund = {
      paymentId: payment.id,
      operationKey: randomUUID(),
      expectedRevision: 2,
      businessDate: '2026-10-12',
      reason: 'Reintegro recibido',
    };
    expect(svc.refundPayment(refund, actor).balanceCents).toBe(100);
    expect(svc.refundPayment(refund, actor).balanceCents).toBe(100);
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE expense_id=? ORDER BY position',
        )
        .all(expense.id),
    ).toEqual([{ balance: 33 }, { balance: 33 }, { balance: 34 }]);
  } finally {
    db.close();
  }
});

test('pago de factura imputa cuotas sin duplicar saldo ni reintentos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const supplierId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Proveedor','proveedor',1,0,1,'2026-01-01','2026-01-01')",
    ).run(supplierId);
    const invoice = new SupplierInvoiceService(db).create(
      {
        operationKey: randomUUID(),
        supplierId,
        businessDate: '2026-11-01',
        externalType: 'B',
        externalNumber: '1-99',
        amountCents: 100,
      },
      actor,
    );
    new InstallmentService(db).schedule(
      {
        kind: 'INVOICE',
        obligationId: invoice.id,
        dueDates: ['2026-11-10', '2026-12-10', '2027-01-10'],
      },
      actor,
    );
    const service = new SupplierAccountService(db, new CashService(db));
    const input = {
      operationKey: randomUUID(),
      supplierId,
      businessDate: '2026-11-02',
      method: 'TRANSFER' as const,
      amountCents: 40,
    };
    const first = service.pay(input, actor);
    expect(service.pay(input, actor)).toEqual(first);
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual([{ balance: 0 }, { balance: 26 }, { balance: 34 }]);
    expect(
      db
        .prepare('SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?')
        .get(invoice.id),
    ).toEqual({ balance: 60 });
  } finally {
    db.close();
  }
});
