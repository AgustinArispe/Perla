import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { AdvanceService } from '../../src/worker/accounts/advances';
import { CashService } from '../../src/worker/operations/cash';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';
import { InstallmentService } from '../../src/worker/accounts/installments';
import { FundsService } from '../../src/worker/funds/service';

test('anticipo y reintegro por transferencia afectan fondos una sola vez', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',1,?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run(new Date().toISOString());
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const funds = new FundsService(db);
    const account = funds.open(
      { operationKey: randomUUID(), name: 'Banco', businessDate: '2026-01-01', openingCents: 0 },
      owner,
    );
    const advances = new AdvanceService(db);
    expect(() =>
      advances.receive(
        {
          operationKey: randomUUID(),
          partyId,
          direction: 'IN',
          businessDate: '2026-10-01',
          method: 'TRANSFER',
          amountCents: 500,
        },
        owner,
      ),
    ).toThrow(/cuenta de fondos/i);
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual({ n: 0 });
    const input = {
      operationKey: randomUUID(),
      partyId,
      direction: 'IN' as const,
      businessDate: '2026-10-01',
      method: 'TRANSFER' as const,
      amountCents: 500,
      fundAccountId: account.id,
    };
    const received = advances.receive(input, owner);
    expect(advances.receive(input, owner)).toEqual(received);
    expect(funds.balance(account.id)).toBe(500);
    const refund = {
      operationKey: randomUUID(),
      paymentId: received.paymentId,
      businessDate: '2026-10-02',
      method: 'TRANSFER' as const,
      amountCents: 200,
      reason: 'Reintegro',
      fundAccountId: account.id,
    };
    advances.refund(refund, owner);
    advances.refund(refund, owner);
    expect(funds.balance(account.id)).toBe(300);
  } finally {
    db.close();
  }
});

test('el cierre bloquea anticipos y reintegros retroactivos sin romper reintentos', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const service = new AdvanceService(db);
    const input = {
      operationKey: randomUUID(),
      partyId,
      direction: 'IN' as const,
      businessDate: '2026-10-01',
      method: 'TRANSFER' as const,
      amountCents: 500,
    };
    const payment = service.receive(input, actor);
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?)",
    ).run(JSON.stringify({ revision: 1, through: '2026-10-31' }), new Date().toISOString());
    expect(service.receive(input, actor)).toEqual(payment);
    expect(() => service.receive({ ...input, operationKey: randomUUID() }, actor)).toThrow(
      /cerrado/i,
    );
    expect(() =>
      service.refund(
        {
          operationKey: randomUUID(),
          paymentId: payment.paymentId,
          businessDate: '2026-10-02',
          method: 'TRANSFER',
          amountCents: 100,
          reason: 'Reintegro',
        },
        actor,
      ),
    ).toThrow(/cerrado/i);
    expect(service.available(payment.paymentId)).toBe(500);
  } finally {
    db.close();
  }
});

test('paginación de reintegros no pierde registros con fechas iguales', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const service = new AdvanceService(db);
    const { paymentId } = service.receive(
      {
        operationKey: randomUUID(),
        partyId,
        direction: 'IN',
        businessDate: '2026-11-01',
        method: 'TRANSFER',
        amountCents: 5100,
      },
      owner,
    );
    for (let i = 0; i < 51; i++)
      service.refund(
        {
          operationKey: randomUUID(),
          paymentId,
          businessDate: '2026-11-01',
          method: 'TRANSFER',
          amountCents: 100,
          reason: 'Reintegro parcial',
        },
        owner,
      );
    const first = service.refundHistory(paymentId, 'IN');
    expect(first.items).toHaveLength(50);
    expect(first.nextCursor).not.toBeNull();
    const second = service.refundHistory(paymentId, 'IN', first.nextCursor!);
    expect(second.items).toHaveLength(1);
    expect(new Set([...first.items, ...second.items].map((item) => item.id)).size).toBe(51);
  } finally {
    db.close();
  }
});

test('las operaciones de anticipos respetan la dirección y el módulo desactivado', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });
    const app = new Application(db, auth);
    const payload = {
      operationKey: randomUUID(),
      partyId: randomUUID(),
      businessDate: '2026-11-01',
      direction: 'OUT',
      method: 'TRANSFER',
      amountCents: 100,
    };
    expect(() => app.dispatch('customerAdvances.receive', payload, grant.sessionToken)).toThrow(
      'desactivada',
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('CUSTOMER_ADVANCES',1,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run();
    expect(() => app.dispatch('customerAdvances.receive', payload, grant.sessionToken)).toThrow(
      'no corresponde',
    );
  } finally {
    db.close();
  }
});

test('recibe un anticipo sin crear venta; reintentos no duplican y no cruza terceros', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const service = new AdvanceService(db);
    const request = {
      operationKey: randomUUID(),
      partyId,
      businessDate: '2026-11-01',
      direction: 'IN' as const,
      method: 'TRANSFER' as const,
      amountCents: 30000,
    };
    const first = service.receive(request, owner);
    expect(service.receive(request, owner)).toEqual(first);
    expect(service.history(first.paymentId, 'IN').items).toEqual([]);
    expect(() => service.history(first.paymentId, 'OUT')).toThrow();
    expect(service.list(partyId, 'IN').items[0]).toMatchObject({
      id: first.paymentId,
      amountCents: 30000,
      availableCents: 30000,
    });
    expect(service.available(first.paymentId)).toBe(30000);
    expect(() => service.receive({ ...request, amountCents: 1 }, owner)).toThrow();
    expect((db.prepare('SELECT COUNT(*) n FROM sales').get() as { n: number }).n).toBe(0);
    expect((db.prepare('SELECT COUNT(*) n FROM account_payments').get() as { n: number }).n).toBe(
      1,
    );
  } finally {
    db.close();
  }
});

test('efectivo requiere caja abierta y reintento registra un único movimiento', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const terminalId = randomUUID();
    db.prepare(
      "INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES (?,'Caja',1,1,'now','now')",
    ).run(terminalId);
    const cash = new CashService(db);
    const shift = cash.open(
      { terminalId, openingCashCents: 0, operationKey: randomUUID() },
      owner,
    ) as { id: string };
    const input = {
      operationKey: randomUUID(),
      partyId,
      businessDate: '2026-11-01',
      direction: 'IN' as const,
      method: 'CASH' as const,
      amountCents: 30000,
      shiftId: shift.id,
    };
    const service = new AdvanceService(db);
    expect(() => service.receive({ ...input, shiftId: randomUUID() }, owner)).toThrow();
    expect(service.receive(input, owner)).toEqual(service.receive(input, owner));
    expect((db.prepare('SELECT COUNT(*) n FROM register_movements').get() as { n: number }).n).toBe(
      1,
    );
    expect(
      (db.prepare('SELECT register_movement_id id FROM account_payments').get() as { id: string })
        .id,
    ).toBeTruthy();
  } finally {
    db.close();
  }
});

test('aplica y revierte sin mover caja ni duplicar saldo', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID(),
      saleId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    db.prepare(
      `INSERT INTO sales(id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json,document_type,debt_party_id,debt_original_cents,debt_balance_cents,debt_status,debt_created_at_utc,debt_updated_at_utc)
      VALUES (?,1,?,'hash','COMPLETED','2026-11-01','2026-11-01','2026-11',50000,0,50000,'{}','SALE',?,50000,50000,'OPEN','2026-11-01','2026-11-01')`,
    ).run(saleId, randomUUID(), partyId);
    const service = new AdvanceService(db);
    const paymentId = service.receive(
      {
        operationKey: randomUUID(),
        partyId,
        businessDate: '2026-11-01',
        direction: 'IN',
        method: 'TRANSFER',
        amountCents: 30000,
      },
      owner,
    ).paymentId;
    expect(
      db.prepare('SELECT id FROM customer_collections WHERE id=?').get(paymentId),
    ).toBeUndefined();
    const request = {
      operationKey: randomUUID(),
      paymentId,
      targetKind: 'SALE' as const,
      targetId: saleId,
      amountCents: 20000,
    };
    const allocation = service.apply(request, owner);
    expect(
      db
        .prepare('SELECT collection_id FROM customer_collection_allocations WHERE collection_id=?')
        .get(paymentId),
    ).toBeUndefined();
    expect(service.apply(request, owner)).toEqual(allocation);
    expect(service.available(paymentId)).toBe(10000);
    expect(() =>
      service.apply({ ...request, operationKey: randomUUID(), amountCents: 10001 }, owner),
    ).toThrow();
    expect(() => db.prepare("UPDATE sales SET status='VOIDED' WHERE id=?").run(saleId)).toThrow();
    expect(() =>
      db
        .prepare("INSERT INTO sales(document_type,original_sale_id) VALUES ('RETURN',?)")
        .run(saleId),
    ).toThrow('Revertí primero el anticipo');
    expect(
      (db.prepare('SELECT debt_balance_cents n FROM sales WHERE id=?').get(saleId) as { n: number })
        .n,
    ).toBe(30000);
    const reversal = {
      operationKey: randomUUID(),
      allocationId: allocation.allocationId,
      reason: 'corrección',
    };
    expect(service.reverse(reversal, owner)).toEqual(service.reverse(reversal, owner));
    expect(service.available(paymentId)).toBe(30000);
    expect(
      (db.prepare('SELECT debt_balance_cents n FROM sales WHERE id=?').get(saleId) as { n: number })
        .n,
    ).toBe(50000);
    service.apply({ ...request, operationKey: randomUUID() }, owner);
    expect(service.available(paymentId)).toBe(10000);
    const refund = {
      operationKey: randomUUID(),
      paymentId,
      businessDate: '2026-11-01',
      method: 'TRANSFER' as const,
      amountCents: 10000,
      reason: 'reintegro',
    };
    expect(service.refund(refund, owner)).toEqual(service.refund(refund, owner));
    expect(service.refundHistory(paymentId, 'IN').items).toEqual([
      expect.objectContaining({ amountCents: 10000, reason: 'reintegro', method: 'TRANSFER' }),
    ]);
    expect(() => service.refundHistory(paymentId, 'OUT')).toThrow();
    expect(service.available(paymentId)).toBe(0);
    expect(service.summary(partyId)).toEqual({ customerCents: 0, supplierCents: 0 });
    expect(() =>
      service.refund({ ...refund, operationKey: randomUUID(), amountCents: 1 }, owner),
    ).toThrow();
    expect(() =>
      db.prepare('DELETE FROM account_payment_allocations WHERE id=?').run(allocation.allocationId),
    ).toThrow();
  } finally {
    db.close();
  }
});

test('anticipo a proveedor no se cruza con cliente y protege factura aplicada', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID(),
      otherId = randomUUID();
    const insert = db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Proveedor','proveedor',1,0,1,'2026-01-01','2026-01-01')",
    );
    insert.run(partyId);
    insert.run(otherId);
    const invoices = new SupplierInvoiceService(db);
    const invoice = invoices.create(
      {
        operationKey: randomUUID(),
        supplierId: partyId,
        businessDate: '2026-11-01',
        externalType: 'B',
        externalNumber: '1-55',
        amountCents: 50000,
      },
      owner,
    );
    const service = new AdvanceService(db);
    const cuotas = new InstallmentService(db).schedule(
      { kind: 'INVOICE', obligationId: invoice.id, dueDates: ['2026-11-10', '2026-12-10'] },
      owner,
    );
    const paymentId = service.receive(
      {
        operationKey: randomUUID(),
        partyId,
        businessDate: '2026-11-01',
        direction: 'OUT',
        method: 'TRANSFER',
        amountCents: 30000,
      },
      owner,
    ).paymentId;
    const other = invoices.create(
      {
        operationKey: randomUUID(),
        supplierId: otherId,
        businessDate: '2026-11-01',
        externalType: 'B',
        externalNumber: '1-56',
        amountCents: 50000,
      },
      owner,
    );
    const input = {
      operationKey: randomUUID(),
      paymentId,
      targetKind: 'INVOICE' as const,
      targetId: invoice.id,
      amountCents: 20000,
    };
    expect(() => service.apply({ ...input, targetId: other.id }, owner)).toThrow();
    const allocation = service.apply(input, owner);
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual([{ balance: 5000 }, { balance: 25000 }]);
    expect(service.available(paymentId)).toBe(10000);
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?)",
    ).run(JSON.stringify({ revision: 1, through: '9999-12-31' }), new Date().toISOString());
    expect(service.apply(input, owner)).toEqual(allocation);
    expect(() => service.apply({ ...input, operationKey: randomUUID() }, owner)).toThrow(
      /cerrado/i,
    );
    expect(() =>
      service.reverse(
        { operationKey: randomUUID(), allocationId: allocation.allocationId, reason: 'corrección' },
        owner,
      ),
    ).toThrow(/cerrado/i);
    db.prepare("DELETE FROM app_settings WHERE key='administrative_period_lock'").run();
    expect(() =>
      db.prepare("UPDATE supplier_invoices SET status='REVERSED' WHERE id=?").run(invoice.id),
    ).toThrow();
    service.reverse(
      { operationKey: randomUUID(), allocationId: allocation.allocationId, reason: 'corrección' },
      owner,
    );
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual(cuotas.map((c) => ({ balance: c.balanceCents })));
    expect(service.available(paymentId)).toBe(30000);
  } finally {
    db.close();
  }
});

test('dos conexiones no pueden aplicar el mismo saldo simultáneamente', () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-advances-'));
  const path = join(directory, 'test.sqlite');
  const db = openDatabase(path);
  let other: ReturnType<typeof openDatabase> | undefined;
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID(),
      saleId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    db.prepare(
      `INSERT INTO sales(id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json,document_type,debt_party_id,debt_original_cents,debt_balance_cents,debt_status,debt_created_at_utc,debt_updated_at_utc)
      VALUES (?,1,?,'hash','COMPLETED','2026-11-01','2026-11-01','2026-11',50000,0,50000,'{}','SALE',?,50000,50000,'OPEN','2026-11-01','2026-11-01')`,
    ).run(saleId, randomUUID(), partyId);
    const paymentId = new AdvanceService(db).receive(
      {
        operationKey: randomUUID(),
        partyId,
        businessDate: '2026-11-01',
        direction: 'IN',
        method: 'TRANSFER',
        amountCents: 30000,
      },
      owner,
    ).paymentId;
    other = openDatabase(path);
    other.pragma('busy_timeout=0');
    const first = new AdvanceService(db),
      second = new AdvanceService(other);
    const input = { paymentId, targetKind: 'SALE' as const, targetId: saleId, amountCents: 20000 };
    db.transaction(() => {
      first.apply({ ...input, operationKey: randomUUID() }, owner);
      expect(() => second.apply({ ...input, operationKey: randomUUID() }, owner)).toThrow();
    }).immediate();
    expect(() => second.apply({ ...input, operationKey: randomUUID() }, owner)).toThrow();
    expect(first.available(paymentId)).toBe(10000);
  } finally {
    other?.close();
    db.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test('la API de anticipos desactivada rechaza el acceso directo', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    });
    const app = new Application(db, auth);
    const input = {
      operationKey: randomUUID(),
      partyId: randomUUID(),
      businessDate: '2026-11-01',
      direction: 'IN',
      method: 'TRANSFER',
      amountCents: 100,
    };
    expect(() => app.dispatch('customerAdvances.receive', input, grant.sessionToken)).toThrow(
      'desactivada',
    );
  } finally {
    db.close();
  }
});

test('lista anticipos por dirección con cursor estable aun con fechas iguales', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ambos','ambos',1,1,1,'now','now')",
    ).run(partyId);
    const service = new AdvanceService(db);
    for (let n = 0; n < 51; n++)
      service.receive(
        {
          operationKey: randomUUID(),
          partyId,
          businessDate: '2026-11-01',
          direction: 'IN',
          method: 'TRANSFER',
          amountCents: 100,
        },
        actor,
      );
    service.receive(
      {
        operationKey: randomUUID(),
        partyId,
        businessDate: '2026-11-01',
        direction: 'OUT',
        method: 'TRANSFER',
        amountCents: 200,
      },
      actor,
    );
    db.prepare(
      "UPDATE account_payments SET created_at_utc='2026-11-01T12:00:00.000Z' WHERE is_advance=1",
    ).run();
    const first = service.list(partyId, 'IN');
    expect(first.items).toHaveLength(50);
    expect(first.nextCursor).not.toBeNull();
    const second = service.list(partyId, 'IN', first.nextCursor!);
    expect(second.items).toHaveLength(1);
    expect(new Set([...first.items, ...second.items].map((x) => x.id)).size).toBe(51);
    expect(service.list(partyId, 'OUT').items).toHaveLength(1);
  } finally {
    db.close();
  }
});

test('impide apagar señas con dinero pendiente y muestra el motivo en vista previa', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'now','now')",
    ).run(partyId);
    const payment = new AdvanceService(db).receive(
      {
        operationKey: randomUUID(),
        partyId,
        businessDate: '2026-11-01',
        direction: 'IN',
        method: 'TRANSFER',
        amountCents: 100,
      },
      actor,
    );
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES('CUSTOMER_ADVANCES',1,'now','ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
    ).run();
    db.prepare(
      "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key IN ('CUSTOMERS','CUSTOMER_CREDIT')",
    ).run();
    const service = new FeatureService(db);
    const input = {
      expectedRevision: service.status().revision,
      enabled: { CUSTOMER_ADVANCES: false },
    };
    expect(service.preview(input, actor).pending).toContainEqual(
      expect.objectContaining({ feature: 'CUSTOMER_ADVANCES', count: 1 }),
    );
    expect(() => service.change(input, actor)).toThrow(/anticipo|seña/i);
    expect(service.status().enabled.CUSTOMER_ADVANCES).toBe(true);
    const closing = service.change(
      {
        expectedRevision: service.status().revision,
        enabled: { CUSTOMER_ADVANCES: false },
        modes: { CUSTOMER_ADVANCES: 'CLOSING' },
      },
      actor,
    );
    expect(closing.features.find((f) => f.key === 'CUSTOMER_ADVANCES')?.mode).toBe('CLOSING');
    expect(() => service.assertOperation('customerAdvances.receive', actor.role)).toThrow();
    expect(() => service.assertOperation('customerAdvances.refund', actor.role)).not.toThrow();
    expect(() =>
      service.change(
        {
          expectedRevision: closing.revision,
          enabled: { CUSTOMER_ADVANCES: false },
          modes: { CUSTOMER_ADVANCES: 'OFF' },
        },
        actor,
      ),
    ).toThrow(/anticipo|seña/i);
    new AdvanceService(db).refund(
      {
        operationKey: randomUUID(),
        paymentId: payment.paymentId,
        businessDate: '2026-11-01',
        method: 'TRANSFER',
        amountCents: 100,
        reason: 'Devolución de saldo',
      },
      actor,
    );
    const off = service.change(
      {
        expectedRevision: closing.revision,
        enabled: { CUSTOMER_ADVANCES: false },
        modes: { CUSTOMER_ADVANCES: 'OFF' },
      },
      actor,
    );
    expect(off.features.find((f) => f.key === 'CUSTOMER_ADVANCES')?.mode).toBe('OFF');
    expect(off.features.find((f) => f.key === 'CUSTOMER_ADVANCES')?.previouslyConfigured).toBe(
      true,
    );
    expect(() => service.assertOperation('customerAdvances.list', actor.role)).not.toThrow();
    expect(() => service.assertOperation('customerAdvances.history', actor.role)).not.toThrow();
    expect(() => service.assertOperation('customerAdvances.receive', actor.role)).toThrow();
    expect(() => service.assertOperation('customerAdvances.refund', actor.role)).toThrow();
    expect(() => service.assertOperation('customerAdvances.list', 'SELLER')).toThrow();
  } finally {
    db.close();
  }
});
