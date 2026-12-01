import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { expect, test } from 'vitest';
import { InstallmentService } from '../../src/worker/accounts/installments';
import type { User } from '../../src/shared/auth';

const owner = { id: 'owner', name: 'Dueña', role: 'OWNER', active: true } as User;

test('programar cuotas conserva suma exacta y rechaza un cronograma duplicado', () => {
  const db = new Database(':memory:');
  try {
    db.pragma('foreign_keys = ON');
    db.exec(`CREATE TABLE app_settings(key TEXT PRIMARY KEY,value_json TEXT NOT NULL) STRICT; CREATE TABLE operation_results(scope TEXT,operation_key TEXT,payload_hash TEXT,result_json TEXT,created_at_utc TEXT,UNIQUE(scope,operation_key)) STRICT; CREATE TABLE parties(id TEXT PRIMARY KEY) STRICT; CREATE TABLE products(id TEXT PRIMARY KEY,barcode TEXT,internal_barcode TEXT) STRICT;
      CREATE TABLE sales(id TEXT PRIMARY KEY, debt_balance_cents INTEGER, debt_status TEXT) STRICT; CREATE TABLE sale_items(id TEXT PRIMARY KEY) STRICT; CREATE TABLE purchase_items(id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE supplier_invoices(id TEXT PRIMARY KEY,balance_cents INTEGER,status TEXT) STRICT;
      CREATE TABLE expenses(id TEXT PRIMARY KEY,balance_cents INTEGER,status TEXT) STRICT;
      CREATE TABLE account_payments(id TEXT PRIMARY KEY,refund_operation_key TEXT) STRICT;
      CREATE TABLE account_payment_allocations(id INTEGER PRIMARY KEY,payment_id TEXT,sale_id TEXT,invoice_id TEXT,expense_id TEXT,amount_cents INTEGER,reversed_at_utc TEXT) STRICT;
      INSERT INTO account_payments VALUES('payment',NULL);
      CREATE TABLE audit_events(id TEXT PRIMARY KEY,operation TEXT,entity_id TEXT,actor_user_id TEXT,actor_name TEXT,created_at_utc TEXT) STRICT;
      INSERT INTO sales VALUES('sale',100,'OPEN');`);
    db.exec(readFileSync('src/worker/db/migrations/052_wholesale_draft.sql', 'utf8'));
    const svc = new InstallmentService(db);
    db.prepare('INSERT INTO app_settings(key,value_json) VALUES (?,?)').run(
      'administrative_period_lock',
      JSON.stringify({ revision: 1, through: '9999-12-31' }),
    );
    expect(() =>
      svc.schedule({ kind: 'SALE', obligationId: 'sale', dueDates: ['2026-11-10'] }, owner),
    ).toThrow('cerrado');
    expect(db.prepare('SELECT COUNT(*) AS n FROM obligation_installments').get()).toEqual({ n: 0 });
    db.prepare('DELETE FROM app_settings WHERE key=?').run('administrative_period_lock');
    const items = svc.schedule(
      {
        kind: 'SALE',
        operationKey: '11111111-1111-4111-8111-111111111111',
        obligationId: 'sale',
        dueDates: ['2026-11-10', '2026-12-10', '2027-01-10'],
      },
      owner,
    );
    expect(items.map((item) => item.balanceCents)).toEqual([33, 33, 34]);
    expect(
      svc.schedule(
        {
          kind: 'SALE',
          obligationId: 'sale',
          dueDates: ['2026-11-10', '2026-12-10', '2027-01-10'],
          operationKey: '11111111-1111-4111-8111-111111111111',
        },
        owner,
      ),
    ).toEqual(items);
    expect(() =>
      svc.schedule(
        {
          kind: 'SALE',
          obligationId: 'sale',
          dueDates: ['2026-11-10'],
          operationKey: '11111111-1111-4111-8111-111111111111',
        },
        owner,
      ),
    ).toThrow('otros datos');
    expect(svc.list({ kind: 'SALE', obligationId: 'sale' }, owner)).toEqual(items);
    expect(() =>
      svc.list({ kind: 'SALE', obligationId: 'sale' }, { ...owner, role: 'SELLER' }),
    ).toThrow('responsable');
    expect(() =>
      svc.schedule({ kind: 'SALE', obligationId: 'sale', dueDates: ['2026-11-10'] }, owner),
    ).toThrow();
    expect(db.prepare('SELECT COUNT(*) AS n FROM obligation_installments').get()).toEqual({ n: 3 });
    expect(
      db
        .prepare("SELECT COUNT(*) AS n FROM audit_events WHERE operation='installments.schedule'")
        .get(),
    ).toEqual({ n: 1 });
    expect(() =>
      svc.schedule(
        { kind: 'SALE', obligationId: 'sale', dueDates: ['2026-11-10'] },
        { ...owner, role: 'SELLER' },
      ),
    ).toThrow('responsable');
    db.prepare("INSERT INTO sales VALUES('tiny',1,'OPEN')").run();
    expect(() =>
      svc.schedule(
        { kind: 'SALE', obligationId: 'tiny', dueDates: ['2026-11-10', '2026-12-10'] },
        owner,
      ),
    ).toThrow('al menos un centavo');
    db.transaction(() => {
      db.prepare('UPDATE sales SET debt_balance_cents=60 WHERE id=?').run('sale');
      db.prepare(
        "INSERT INTO account_payment_allocations(id,payment_id,sale_id,amount_cents) VALUES(1,'payment',?,40)",
      ).run('sale');
      svc.applyAllocationWithinTransaction(1);
    })();
    expect(
      db
        .prepare('SELECT balance_cents AS balance FROM obligation_installments ORDER BY position')
        .all(),
    ).toEqual([{ balance: 0 }, { balance: 26 }, { balance: 34 }]);
    expect(
      db
        .prepare(
          'SELECT SUM(amount_cents) AS total FROM installment_allocations WHERE allocation_id=1',
        )
        .get(),
    ).toEqual({ total: 40 });
    expect(() =>
      db.prepare('DELETE FROM installment_allocations WHERE allocation_id=1').run(),
    ).toThrow();
    expect(() =>
      db
        .prepare(
          "UPDATE installment_allocations SET reversed_at_utc='2026-11-01' WHERE allocation_id=1",
        )
        .run(),
    ).toThrow();
    expect(() => svc.applyAllocationWithinTransaction(1)).toThrow('transacción');
    db.transaction(() => {
      db.prepare(
        "UPDATE account_payment_allocations SET reversed_at_utc='2026-11-01' WHERE id=1",
      ).run();
      db.prepare('UPDATE sales SET debt_balance_cents=100 WHERE id=?').run('sale');
      svc.reverseAllocationWithinTransaction(1);
    })();
    expect(
      db
        .prepare('SELECT balance_cents AS balance FROM obligation_installments ORDER BY position')
        .all(),
    ).toEqual([{ balance: 33 }, { balance: 33 }, { balance: 34 }]);
    expect(() => db.transaction(() => svc.reverseAllocationWithinTransaction(1))()).toThrow();
    db.prepare("INSERT INTO supplier_invoices VALUES('invoice',100,'POSTED')").run();
    svc.schedule(
      { kind: 'INVOICE', obligationId: 'invoice', dueDates: ['2026-11-10', '2026-12-10'] },
      owner,
    );
    db.transaction(() => {
      db.prepare(
        "UPDATE supplier_invoices SET balance_cents=0,status='REVERSED' WHERE id='invoice'",
      ).run();
      svc.reduceDebtWithinTransaction('INVOICE_VOID', 'invoice', 100);
    })();
    expect(
      db
        .prepare(
          "SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id='invoice' ORDER BY position",
        )
        .all(),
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
