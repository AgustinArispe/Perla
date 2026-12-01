import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { FundsService } from '../../src/worker/funds/service';

test('vincular cobro ordinario a cuenta es idempotente y no duplica el saldo', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    const funds = new FundsService(db);
    const account = funds.open(
      { name: 'Banco', openingCents: 0, businessDate: '2026-01-01', operationKey: randomUUID() },
      actor,
    );
    db.prepare(
      "INSERT INTO parties(id,name,search_name,is_customer,is_supplier,active,revision,created_at_utc,updated_at_utc) VALUES ('p','Cliente','cliente',1,0,1,1,'2026-01-01','2026-01-01')",
    ).run();
    db.prepare(
      "INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,actor_user_id,actor_name,created_at_utc,direction) VALUES ('pay','key','hash','p','2026-10-01','TRANSFER',500,?,?, '2026-10-01','IN')",
    ).run(actor.id, actor.name);
    const input = { accountId: account.id, paymentId: 'pay', operationKey: randomUUID() };
    expect(funds.paymentAccounts().items).toEqual([{ id: account.id, name: 'Banco', active: 1 }]);
    expect(() => funds.linkPayment(input, { ...actor, role: 'SUPERVISOR' })).toThrow();
    expect(funds.unlinkedPayments().items.map((item) => item.id)).toEqual(['pay']);
    expect(funds.linkPayment(input, actor)).toEqual(funds.linkPayment(input, actor));
    expect(funds.unlinkedPayments().items).toEqual([]);
    expect(funds.balance(account.id)).toBe(500);
    expect(() => funds.linkPayment({ ...input, operationKey: randomUUID() }, actor)).toThrow();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,is_customer,is_supplier,active,revision,created_at_utc,updated_at_utc) VALUES ('s','Proveedor','proveedor',0,1,1,1,'2026-01-01','2026-01-01')",
    ).run();
    db.prepare(
      "INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,actor_user_id,actor_name,created_at_utc,direction) VALUES ('out','out-key','hash','s','2026-10-01','TRANSFER',200,?,?, '2026-10-01','OUT')",
    ).run(actor.id, actor.name);
    funds.linkPayment(
      { accountId: account.id, paymentId: 'out', operationKey: randomUUID() },
      actor,
    );
    expect(funds.balance(account.id)).toBe(300);
  } finally {
    db.close();
  }
});

test('el listado de pagos sin vincular pagina por fecha e identificador sin perder empates', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;

    db.prepare(
      "INSERT INTO parties(id,name,search_name,is_customer,is_supplier,active,revision,created_at_utc,updated_at_utc) VALUES ('p','Cliente','cliente',1,0,1,1,'2026-01-01','2026-01-01')",
    ).run();
    const insert = db.prepare(
      "INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,actor_user_id,actor_name,created_at_utc,direction) VALUES (?,?, 'hash','p','2026-10-01','TRANSFER',500,?,?, '2026-10-01','IN')",
    );
    for (let i = 0; i < 51; i++) insert.run(`pay-${i}`, `key-${i}`, actor.id, actor.name);
    const funds = new FundsService(db);
    const first = funds.unlinkedPayments();
    expect(first.items).toHaveLength(50);
    expect(first.nextCursor).not.toBeNull();
    const second = funds.unlinkedPayments(first.nextCursor!);
    expect(second.items).toHaveLength(1);
    expect(new Set([...first.items, ...second.items].map((row) => row.id)).size).toBe(51);
  } finally {
    db.close();
  }
});
