import { performance } from 'node:perf_hooks';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { OperationalControlService } from '../../src/worker/control/operations';

test('agenda con cuotas conserva totales y mide consulta sobre 15.000 cuotas', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-2026!',
    }).user;
    db.transaction(() => {
      const expense = db.prepare(
        `INSERT INTO expenses(id,operation_key,payload_hash,business_date,category,description,amount_cents,balance_cents,status,actor_user_id,actor_name,created_at_utc) VALUES(?,?,?, '2026-10-01','Servicios','Gasto',100,100,'POSTED',?,'Jefe','2026-10-01')`,
      );
      const installment = db.prepare(
        'INSERT INTO obligation_installments(id,expense_id,position,due_on,original_cents,balance_cents) VALUES(?,?,?, ?,?,?)',
      );
      for (let n = 0; n < 5000; n++) {
        const id = `e-${n}`;
        expense.run(id, `k-${n}`, 'hash', actor.id);
        for (let p = 1; p <= 3; p++)
          installment.run(
            `${id}-${p}`,
            id,
            p,
            `2027-0${p}-10`,
            p === 3 ? 34 : 33,
            p === 3 ? 34 : 33,
          );
      }
    })();
    const plan = db.prepare(`EXPLAIN QUERY PLAN SELECT i.id FROM obligation_installments i
      WHERE i.sale_id=? OR i.invoice_id=? OR i.expense_id=?`).all('s', 'i', 'e') as { detail: string }[];
    const planText = plan.map((row) => row.detail).join(' | ');
    expect(planText).toContain('installments_sale_position');
    expect(planText).toContain('installments_invoice_position');
    expect(planText).toContain('installments_expense_position');
    const service = new OperationalControlService(db);
    const samples: number[] = [];
    for (let i = 0; i < 7; i++) {
      const start = performance.now();
      const result = service.execute(
        'agenda',
        { kind: 'ALL', bucket: 'ALL', page: 1, limit: 25 },
        actor,
      ) as { total: number; summary: { payableCents: number } };
      const elapsed = performance.now() - start;
      expect(result.total).toBe(15000);
      expect(result.summary.payableCents).toBe(500000);
      if (i >= 2) samples.push(elapsed);
    }
    samples.sort((a, b) => a - b);
    process.stderr.write(
      `Agenda 5.000 obligaciones / 15.000 cuotas, mediana ${samples[2]!.toFixed(1)} ms, máximo ${samples[4]!.toFixed(1)} ms (SQLite memoria, 5 muestras)`,
    );
  } finally {
    db.close();
  }
}, 30000);
