import { expect, test, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { InstallmentService } from '../../src/worker/accounts/installments';
import { openDatabase } from '../../src/worker/db/connection';
import { OpeningImportService } from '../../src/worker/imports/openings';
import { OpeningPreviewService } from '../../src/worker/imports/opening-previews';
import { OpeningAccountService } from '../../src/worker/imports/opening-accounts';
import { AuthService } from '../../src/worker/auth/service';
import { OperationalControlService } from '../../src/worker/control/operations';
import { CashService } from '../../src/worker/operations/cash';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { CustomerService } from '../../src/worker/customers/service';
import { SupplierAccountService as SupplierV45 } from '../../src/worker/supplier-accounts/service-v45-draft';
import { PurchaseRepository } from '../../src/worker/purchases/repository';
import { ControlService } from '../../src/worker/control/service';
import { FundsService } from '../../src/worker/funds/service';
import { previewOnboardingCsv } from '../../src/worker/imports/preview';

test('la vista preparada externamente conserva propiedad y no comparte referencias', () => {
  const db = openDatabase(':memory:');
  try {
    const service = new OpeningPreviewService(db);
    const prepared = previewOnboardingCsv(Buffer.from('id,nombre,tipo,importe\n001,Ana,COBRAR,1'), {
      externalId: 'id',
      name: 'nombre',
      direction: 'tipo',
      amount: 'importe',
    });
    const preview = service.previewPrepared('owner', prepared);
    prepared.rows[0]!.externalId = 'alterado';
    expect(preview.rows[0]!.externalId).toBe('001');
    expect(() => service.commit('otro', preview.token, 'a.csv', '2026-10-01', {})).toThrow(
      'venció',
    );
  } finally {
    db.close();
  }
});

test('la publicación de una vista aislada vuelve a comprobar usuario y función', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const prepared = previewOnboardingCsv(Buffer.from('id,nombre,tipo,importe\n001,Ana,COBRAR,1'), {
      externalId: 'id',
      name: 'nombre',
      direction: 'tipo',
      amount: 'importe',
    });
    const control = new ControlService(db);
    expect(() => control.previewPreparedOpenings(actor, prepared)).toThrow('no disponible');
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('OPENING_IMPORTS',1,'2026-01-01')",
    ).run();
    expect(() => control.previewPreparedOpenings({ ...actor, active: false }, prepared)).toThrow(
      'Solo el jefe',
    );
    expect(control.previewPreparedOpenings(actor, prepared).rows[0]!.externalId).toBe('001');
    db.prepare("UPDATE business_features SET enabled=0 WHERE feature_key='OPENING_IMPORTS'").run();
    expect(() => control.previewPreparedOpenings(actor, prepared)).toThrow('no disponible');
  } finally {
    db.close();
  }
});

test('aperturas grandes avanzan por lotes y se reanudan sin duplicar', () => {
  const db = openDatabase(':memory:');
  try {
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const input = {
      sourceHash: 'f'.repeat(64),
      sourceName: 'a.csv',
      businessDate: '2026-10-01',
      rows: Array.from({ length: 501 }, (_, i) => ({
        row: i + 2,
        partyId,
        direction: 'RECEIVABLE' as const,
        amountCents: 100,
      })),
    };
    const first = new OpeningImportService(db).commit(input);
    expect(first).toMatchObject({ applied: 500, complete: false });
    expect(db.prepare('SELECT rows_applied FROM import_batches').get()).toEqual({
      rows_applied: 500,
    });
    expect(db.prepare('SELECT count(*) n FROM opening_balances').get()).toEqual({ n: 500 });
    expect(() =>
      new OpeningImportService(db).commit({ ...input, businessDate: '2026-10-02' }),
    ).toThrow(/otra configuración/);
    const second = new OpeningImportService(db).commit(input);
    expect(second).toMatchObject({ applied: 501, complete: true });
    expect(db.prepare('SELECT rows_applied FROM import_batches').get()).toEqual({
      rows_applied: 501,
    });
    expect(new OpeningImportService(db).commit(input)).toMatchObject({
      alreadyApplied: true,
      applied: 501,
    });
    expect(db.prepare('SELECT count(*) n FROM opening_balances').get()).toEqual({ n: 501 });
  } finally {
    db.close();
  }
});

test('micro-lotes adaptativos reanudan con progreso exacto y no duplican al reintentar', () => {
  const previous = process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS;
  process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS = '1';
  const db = openDatabase(':memory:');
  try {
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const input = {
      sourceHash: 'a'.repeat(64),
      sourceName: 'adaptive.csv',
      businessDate: '2026-10-01',
      rows: Array.from({ length: 101 }, (_, i) => ({
        row: i + 2,
        partyId,
        direction: 'RECEIVABLE' as const,
        amountCents: 100,
      })),
    };
    const service = new OpeningImportService(db);
    let result = service.commit(input);
    expect(result.applied).toBe(1);
    while (!result.complete) result = service.commit(input);
    expect(result.applied).toBe(101);
    expect(service.commit(input)).toMatchObject({ alreadyApplied: true, applied: 101 });
    expect(
      db.prepare('SELECT count(*) n, sum(amount_cents) total FROM opening_balances').get(),
    ).toEqual({ n: 101, total: 10100 });
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    if (previous === undefined) delete process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS;
    else process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS = previous;
    db.close();
  }
});

test('la preparación conserva una copia inmutable de los datos confirmados', () => {
  const db = openDatabase(':memory:');
  try {
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const input = {
      sourceHash: 'd'.repeat(64),
      sourceName: 'c.csv',
      businessDate: '2026-10-01',
      rows: [{ row: 2, partyId, direction: 'RECEIVABLE' as const, amountCents: 100 }],
    };
    const confirm = new OpeningImportService(db).prepare(input);
    input.rows[0]!.amountCents = 999;
    expect(confirm()).toMatchObject({ applied: 1, complete: true });
    expect(db.prepare('SELECT amount_cents FROM opening_balances').get()).toEqual({
      amount_cents: 100,
    });
  } finally {
    db.close();
  }
});

test('un fallo posterior conserva los lotes confirmados y permite reanudar sin duplicar', () => {
  const db = openDatabase(':memory:');
  try {
    const active = randomUUID();
    const inactive = randomUUID();
    const createParty = db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',?,1,0,'2026-01-01','2026-01-01')",
    );
    createParty.run(active, 1);
    createParty.run(inactive, 0);
    const input = {
      sourceHash: 'e'.repeat(64),
      sourceName: 'saldos.csv',
      businessDate: '2026-10-01',
      rows: Array.from({ length: 1001 }, (_, i) => ({
        row: i + 2,
        partyId: i === 1000 ? inactive : active,
        direction: 'RECEIVABLE' as const,
        amountCents: 100,
      })),
    };
    const service = new OpeningImportService(db);
    expect(service.commit(input)).toMatchObject({ applied: 500, complete: false });
    expect(service.commit(input)).toMatchObject({ applied: 1000, complete: false });
    expect(() => service.commit(input)).toThrow(/Tercero inválido/);
    expect(
      db.prepare('SELECT count(*) n, sum(amount_cents) total FROM opening_balances').get(),
    ).toEqual({ n: 1000, total: 100000 });
    expect(db.prepare('SELECT rows_applied FROM import_batches').get()).toEqual({
      rows_applied: 1000,
    });
    db.prepare('UPDATE parties SET active=1 WHERE id=?').run(inactive);
    expect(new OpeningImportService(db).commit(input)).toMatchObject({
      applied: 1001,
      complete: true,
    });
    expect(
      db.prepare('SELECT count(*) n, sum(amount_cents) total FROM opening_balances').get(),
    ).toEqual({ n: 1001, total: 100100 });
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});

test('cobrar apertura transfiere a fondos una sola vez', () => {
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
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    new OpeningImportService(db).commit({
      sourceHash: 'a'.repeat(64),
      sourceName: 'saldos.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId, direction: 'RECEIVABLE', amountCents: 1000 }],
    });
    const openingId = (db.prepare('SELECT id FROM opening_balances').get() as { id: string }).id;
    const funds = new FundsService(db),
      account = funds.open(
        { name: 'Banco', businessDate: '2026-01-01', openingCents: 0, operationKey: randomUUID() },
        owner,
      );
    const service = new OpeningAccountService(db),
      input = {
        openingId,
        operationKey: randomUUID(),
        businessDate: '2026-10-01',
        method: 'TRANSFER' as const,
        amountCents: 400,
        fundAccountId: account.id,
      };
    const payment = service.settle(input, owner);
    expect(service.settle(input, owner)).toEqual(payment);
    expect(funds.balance(account.id)).toBe(400);
  } finally {
    db.close();
  }
});

test('el cierre impide importar aperturas retroactivas sin impedir reintentos confirmados', () => {
  const db = openDatabase(':memory:');
  try {
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    const service = new OpeningImportService(db);
    const input = {
      sourceHash: 'a'.repeat(64),
      sourceName: 'saldos.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId, direction: 'RECEIVABLE' as const, amountCents: 1000 }],
    };
    expect(service.commit(input)).toMatchObject({ applied: 1 });
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?)",
    ).run(JSON.stringify({ revision: 1, through: '2026-01-31' }), new Date().toISOString());
    expect(service.commit(input)).toMatchObject({ alreadyApplied: true });
    expect(() => service.commit({ ...input, sourceHash: 'b'.repeat(64) })).toThrow(
      /período está cerrado/i,
    );
    expect(db.prepare('SELECT count(*) n FROM opening_balances').get()).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('vista de importación desde control conserva sesión y confirma una sola vez', () => {
  const db = openDatabase(':memory:');
  try {
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('OPENING_IMPORTS',1,'2026-01-01')",
    ).run();
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    const control = new ControlService(db);
    const p = control.execute(
      {
        area: 'operations',
        action: 'openingImportPreview',
        input: {
          contentBase64: Buffer.from('id,nombre,tipo,importe\n1,Ana,COBRAR,100').toString('base64'),
          mapping: { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' },
        },
      },
      actor,
    ) as { token: string };
    expect(() =>
      control.execute(
        { area: 'operations', action: 'openingImportPreview', input: {} },
        { ...actor, role: 'CONSULTANT' },
      ),
    ).toThrow('Solo el jefe');
    const request = {
      area: 'operations',
      action: 'openingImportCommit',
      input: {
        token: p.token,
        sourceName: 'saldos.csv',
        businessDate: '2026-01-01',
        parties: { '1': party },
      },
    };
    expect(() => control.execute(request, { ...actor, id: randomUUID() })).toThrow(
      'no está disponible',
    );
    expect(control.execute(request, actor)).toMatchObject({ applied: 1 });
    expect(control.execute(request, actor)).toMatchObject({ alreadyApplied: true });
    expect(
      db
        .prepare(
          "SELECT COUNT(*) n FROM audit_events WHERE operation='openingImports.commit' AND actor_user_id=?",
        )
        .get(actor.id),
    ).toEqual({ n: 1 });
    expect(db.prepare('SELECT SUM(balance_cents) n FROM opening_balances').get()).toEqual({
      n: 10000,
    });
  } finally {
    db.close();
  }
});

test('cuenta proveedor incluye apertura y aplica pago parcial sin compra ficticia', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Proveedor','proveedor',1,0,1,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'f'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [
        { row: 2, partyId: party, direction: 'PAYABLE', amountCents: 9000 },
        { row: 3, partyId: party, direction: 'SUPPLIER_CREDIT', amountCents: 2000 },
      ],
    });
    const service = new SupplierV45(db, new CashService(db));
    expect(service.detail(party).balanceCents).toBe(9000);
    expect(new PurchaseRepository(db).supplier(party).balanceCents).toBe(9000);
    expect(service.detail(party).openingCredits?.[0]?.balanceCents).toBe(2000);
    const input = {
      supplierId: party,
      operationKey: randomUUID(),
      businessDate: '2026-01-02',
      method: 'TRANSFER' as const,
      amountCents: 4000,
    };
    const result = service.pay(input, actor);
    expect(result.openingAllocations).toHaveLength(1);
    expect(service.pay(input, actor)).toEqual(result);
    expect(service.detail(party).balanceCents).toBe(5000);
    expect(db.prepare('SELECT COUNT(*) n FROM purchases').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('rechaza dos identificadores externos vinculados al mismo tercero y dirección', () => {
  const db = openDatabase(':memory:');
  try {
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    const service = new OpeningPreviewService(db);
    const preview = service.preview(
      'owner',
      Buffer.from('id,nombre,tipo,importe\n1,Ana,COBRAR,1\n2,Ana,COBRAR,1'),
      { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' },
    );
    expect(() =>
      service.commit('owner', preview.token, 'apertura.csv', '2026-01-01', {
        '1': party,
        '2': party,
      }),
    ).toThrow('mismo tercero');
    expect(db.prepare('SELECT COUNT(*) n FROM opening_balances').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('continuación compacta exige configuración previamente confirmada y mismo usuario', () => {
  const db = openDatabase(':memory:');
  try {
    const party = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')",
    ).run(party);
    const service = new OpeningPreviewService(db);
    const preview = service.preview(
      'owner',
      Buffer.from('id,nombre,tipo,importe\n1,Ana,COBRAR,1'),
      { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' },
    );
    expect(() =>
      service.commit('owner', preview.token, 'apertura.csv', '2026-01-01', undefined),
    ).toThrow();
    expect(
      service.commit('owner', preview.token, 'apertura.csv', '2026-01-01', { '1': party }).applied,
    ).toBe(1);
    expect(
      service.commit('owner', preview.token, 'apertura.csv', '2026-01-01', undefined)
        .alreadyApplied,
    ).toBe(true);
    expect(() =>
      service.commit('other', preview.token, 'apertura.csv', '2026-01-01', undefined),
    ).toThrow();
    expect(() =>
      service.commit('owner', preview.token, 'otro.csv', '2026-01-01', undefined),
    ).toThrow();
  } finally {
    db.close();
  }
});

test('exige un vínculo explícito incluso si el identificador coincide con una propiedad heredada', () => {
  const db = openDatabase(':memory:');
  try {
    const service = new OpeningPreviewService(db);
    const preview = service.preview(
      'owner',
      Buffer.from('id,nombre,tipo,importe\ntoString,Ana,COBRAR,1'),
      { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' },
    );
    expect(() => service.commit('owner', preview.token, 'apertura.csv', '2026-01-01', {})).toThrow(
      'vinculá cada tercero',
    );
  } finally {
    db.close();
  }
});

test('cuenta de cliente incluye apertura y cobra parcialmente sin crear venta', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'a'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [
        { row: 2, partyId: party, direction: 'RECEIVABLE', amountCents: 9000 },
        { row: 3, partyId: party, direction: 'CUSTOMER_CREDIT', amountCents: 2000 },
      ],
    });
    const customers = new CustomerService(db, new CashService(db));
    expect(customers.get(party).balanceCents).toBe(9000);
    expect(customers.detail(party).openingReceivables).toHaveLength(1);
    expect(customers.detail(party).openingCredits).toEqual([
      expect.objectContaining({ balanceCents: 2000 }),
    ]);
    const input = {
      customerId: party,
      operationKey: randomUUID(),
      businessDate: '2026-01-02',
      method: 'TRANSFER' as const,
      amountCents: 4000,
    };
    const result = customers.collect(input, actor);
    expect(customers.collect(input, actor)).toEqual(result);
    expect(customers.detail(party).balanceCents).toBe(5000);
    expect(result.openingAllocations[0]?.amountCents).toBe(4000);
    expect(db.prepare('SELECT COUNT(*) n FROM sales').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('crédito inicial de cliente cancela venta y su reversión repone la deuda sin cobrar', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID(),
      sale = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Cliente','cliente',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    db.prepare(
      `INSERT INTO sales(id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json,debt_party_id,debt_original_cents,debt_balance_cents,debt_status,debt_created_at_utc,debt_updated_at_utc) VALUES (?,1,?,'hash','COMPLETED','2026-01-01','2026-01-01','2026-01',5000,0,5000,'{}',?,5000,5000,'OPEN','2026-01-01','2026-01-01')`,
    ).run(sale, randomUUID(), party);
    new InstallmentService(db).schedule(
      { kind: 'SALE', obligationId: sale, dueDates: ['2026-11-10', '2026-12-10'] },
      actor,
    );
    new OpeningImportService(db).commit({
      sourceHash: 'b'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'CUSTOMER_CREDIT', amountCents: 6000 }],
    });
    const credit = db.prepare('SELECT id FROM opening_balances').get() as { id: string };
    const service = new OpeningAccountService(db);
    const result = service.applyCredit(
      {
        creditId: credit.id,
        targetKind: 'SALE',
        targetId: sale,
        operationKey: randomUUID(),
        amountCents: 5000,
      },
      actor,
    );
    expect(
      db.prepare('SELECT debt_balance_cents,debt_status FROM sales WHERE id=?').get(sale),
    ).toEqual({ debt_balance_cents: 0, debt_status: 'PAID' });
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE sale_id=? ORDER BY position',
        )
        .all(sale),
    ).toEqual([{ balance: 0 }, { balance: 0 }]);
    const customers = new CustomerService(db, new CashService(db));
    expect(() => db.transaction(() => customers.reverseSale(sale, 'Anular'))()).toThrow(/crédito/i);
    expect(() => db.transaction(() => customers.applyReturn(sale, 1000))()).toThrow(/crédito/i);
    service.reverseCreditApplication(
      { allocationId: result.allocationId, operationKey: randomUUID(), reason: 'Error' },
      actor,
    );
    expect(
      db.prepare('SELECT debt_balance_cents,debt_status FROM sales WHERE id=?').get(sale),
    ).toEqual({ debt_balance_cents: 5000, debt_status: 'OPEN' });
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE sale_id=? ORDER BY position',
        )
        .all(sale),
    ).toEqual([{ balance: 2500 }, { balance: 2500 }]);
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual({ n: 0 });
    db.transaction(() => customers.applyReturn(sale, 1000))();
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE sale_id=? ORDER BY position',
        )
        .all(sale),
    ).toEqual([{ balance: 1500 }, { balance: 2500 }]);
    db.transaction(() => customers.reverseSale(sale, 'Anular'))();
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE sale_id=? ORDER BY position',
        )
        .all(sale),
    ).toEqual([{ balance: 0 }, { balance: 0 }]);
    expect(
      db.prepare('SELECT COUNT(*) AS n FROM account_credits WHERE sale_id=?').get(sale),
    ).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('aplica crédito de proveedor a factura y permite revertir sin crear movimiento de dinero', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Proveedor','proveedor',1,0,1,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'd'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'SUPPLIER_CREDIT', amountCents: 6000 }],
    });
    const credit = db.prepare('SELECT id FROM opening_balances').get() as { id: string };
    const invoice = new SupplierInvoiceService(db).create(
      {
        operationKey: randomUUID(),
        supplierId: party,
        businessDate: '2026-01-02',
        externalType: 'B',
        externalNumber: '1-2',
        amountCents: 10000,
      },
      actor,
    );
    const service = new OpeningAccountService(db);
    const input = {
      creditId: credit.id,
      targetKind: 'INVOICE' as const,
      targetId: invoice.id,
      operationKey: randomUUID(),
      amountCents: 4000,
    };
    const result = service.applyCredit(input, actor);
    expect(service.applyCredit(input, actor)).toEqual(result);
    expect(
      db.prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?').get(invoice.id),
    ).toEqual({ balance_cents: 6000 });
    expect(service.summary(party).supplierCreditCents).toBe(2000);
    expect(() =>
      new SupplierInvoiceService(db).reverse(
        { invoiceId: invoice.id, operationKey: randomUUID(), reason: 'Factura errónea' },
        actor,
      ),
    ).toThrow();
    service.reverseCreditApplication(
      { allocationId: result.allocationId, operationKey: randomUUID(), reason: 'Error' },
      actor,
    );
    expect(
      db.prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?').get(invoice.id),
    ).toEqual({ balance_cents: 10000 });
    expect(service.summary(party).supplierCreditCents).toBe(6000);
    expect(() =>
      new SupplierInvoiceService(db).reverse(
        { invoiceId: invoice.id, operationKey: randomUUID(), reason: 'Factura errónea' },
        actor,
      ),
    ).not.toThrow();
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('apertura repetida no duplica saldo ni crea ventas y falla atómicamente con tercero inválido', () => {
  const db = openDatabase(':memory:');
  try {
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    const service = new OpeningImportService(db);
    const input = {
      sourceHash: 'a'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'RECEIVABLE' as const, amountCents: 100000 }],
    };
    expect(service.commit(input).applied).toBe(1);
    expect(service.commit(input).alreadyApplied).toBe(true);
    expect(() =>
      service.commit({ ...input, rows: [{ ...input.rows[0]!, amountCents: 200000 }] }),
    ).toThrow('otra configuración');
    expect(db.prepare('SELECT SUM(balance_cents) total FROM opening_balances').get()).toEqual({
      total: 100000,
    });
    expect(db.prepare('SELECT COUNT(*) n FROM sales').get()).toEqual({ n: 0 });
    expect(() =>
      service.commit({
        ...input,
        sourceHash: 'b'.repeat(64),
        rows: [input.rows[0]!, { ...input.rows[0]!, row: 3, partyId: randomUUID() }],
      }),
    ).toThrow();
    expect(db.prepare('SELECT COUNT(*) n FROM opening_balances').get()).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('vista previa pertenece a su usuario y exige su token y filas validadas', () => {
  const db = openDatabase(':memory:');
  try {
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    const service = new OpeningPreviewService(db);
    const preview = service.preview(
      'owner',
      Buffer.from('id,nombre,tipo,importe\n1,Ana,COBRAR,1000.00'),
      { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' },
    );
    preview.rows[0]!.amountCents = 1;
    expect(() =>
      service.commit('other', preview.token, 'apertura.csv', '2026-01-01', { 1: party }),
    ).toThrow();
    expect(
      service.commit('owner', preview.token, 'apertura.csv', '2026-01-01', { 1: party }).applied,
    ).toBe(1);
    expect(db.prepare('SELECT balance_cents FROM opening_balances').get()).toEqual({
      balance_cents: 100000,
    });
    expect(
      service.commit('owner', preview.token, 'apertura.csv', '2026-01-01', { 1: party })
        .alreadyApplied,
    ).toBe(true);
  } finally {
    db.close();
  }
});

test('el mismo archivo no puede aplicarse de nuevo con otra asignación de columnas', () => {
  const db = openDatabase(':memory:');
  try {
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    const service = new OpeningPreviewService(db);
    const file = Buffer.from('id,nombre,tipo,importe,otro\n1,Ana,COBRAR,100,200');
    const mapping = { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' };
    const first = service.preview('owner', file, mapping);
    service.commit('owner', first.token, 'apertura.csv', '2026-01-01', { 1: party });
    const second = service.preview('owner', file, { ...mapping, amount: 'otro' });
    expect(() =>
      service.commit('owner', second.token, 'apertura.csv', '2026-01-01', { 1: party }),
    ).toThrow('otra configuración');
    expect(db.prepare('SELECT SUM(balance_cents) total FROM opening_balances').get()).toEqual({
      total: 10000,
    });
  } finally {
    db.close();
  }
});

test('un nuevo mapeo no se acepta aunque produzca los mismos valores', () => {
  const db = openDatabase(':memory:');
  try {
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    const service = new OpeningPreviewService(db);
    const file = Buffer.from('id,nombre,tipo,importe,otro\n1,Ana,COBRAR,100,100');
    const mapping = { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' };
    const first = service.preview('owner', file, mapping);
    service.commit('owner', first.token, 'apertura.csv', '2026-01-01', { 1: party });
    const second = service.preview('owner', file, { ...mapping, amount: 'otro' });
    expect(() =>
      service.commit('owner', second.token, 'apertura.csv', '2026-01-01', { 1: party }),
    ).toThrow('otra configuración');
  } finally {
    db.close();
  }
});

test('la validación masiva no consulta individualmente al mismo tercero por cada fila', () => {
  const db = openDatabase(':memory:');
  try {
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    const originalPrepare = db.prepare.bind(db);
    const gets = vi.fn();
    const spy = vi.spyOn(db, 'prepare').mockImplementation(((source: string) => {
      const statement = originalPrepare(source);
      if (/SELECT active,is_customer,is_supplier FROM parties WHERE id=\?/.test(source)) {
        const originalGet = statement.get.bind(statement);
        vi.spyOn(statement, 'get').mockImplementation((...args: unknown[]) => {
          gets();
          return originalGet(...args);
        });
      }
      return statement;
    }) as typeof db.prepare);
    new OpeningImportService(db).commit({
      sourceHash: 'c'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: Array.from({ length: 100 }, (_, index) => ({
        row: index + 2,
        partyId: party,
        direction: 'RECEIVABLE' as const,
        amountCents: 1,
      })),
    });
    expect(gets.mock.calls.length).toBeLessThanOrEqual(1);
    spy.mockRestore();
  } finally {
    db.close();
  }
});

test('los saldos de apertura distinguen deuda y crédito de cliente y proveedor', () => {
  const db = openDatabase(':memory:');
  try {
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,1,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'd'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [
        { row: 2, partyId: party, direction: 'RECEIVABLE', amountCents: 10000 },
        { row: 3, partyId: party, direction: 'PAYABLE', amountCents: 2500 },
        { row: 4, partyId: party, direction: 'CUSTOMER_CREDIT', amountCents: 500 },
        { row: 5, partyId: party, direction: 'SUPPLIER_CREDIT', amountCents: 300 },
      ],
    });
    const service = new OpeningAccountService(db);
    expect(service.summary(party)).toEqual({
      receivableCents: 10000,
      payableCents: 2500,
      customerCreditCents: 500,
      supplierCreditCents: 300,
    });
    expect(service.summary(randomUUID())).toEqual({
      receivableCents: 0,
      payableCents: 0,
      customerCreditCents: 0,
      supplierCreditCents: 0,
    });
    expect(service.pending('CUSTOMER', 50).map((row) => row.direction)).toEqual(['RECEIVABLE']);
    expect(service.pending('SUPPLIER', 50).map((row) => row.direction)).toEqual(['PAYABLE']);
  } finally {
    db.close();
  }
});

test('aplica un cobro parcial a una apertura una sola vez y rechaza el exceso', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'e'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'RECEIVABLE', amountCents: 10000 }],
    });
    const opening = db.prepare('SELECT id FROM opening_balances').get() as { id: string };
    const service = new OpeningAccountService(db);
    const input = {
      openingId: opening.id,
      operationKey: randomUUID(),
      businessDate: '2026-01-02',
      method: 'TRANSFER' as const,
      amountCents: 4000,
    };
    const first = service.settle(input, actor);
    expect(service.settle(input, actor)).toEqual(first);
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?)",
    ).run(JSON.stringify({ revision: 1, through: '2026-01-31' }), new Date().toISOString());
    expect(service.settle(input, actor)).toEqual(first);
    expect(() =>
      service.settle({ ...input, operationKey: randomUUID(), amountCents: 1000 }, actor),
    ).toThrow(/cerrado/i);
    expect(service.summary(party).receivableCents).toBe(6000);
    expect(() =>
      db.prepare('DELETE FROM opening_balance_allocations WHERE payment_id=?').run(first.paymentId),
    ).toThrow('inmutable');
    expect(() =>
      service.settle({ ...input, operationKey: randomUUID(), amountCents: 7000 }, actor),
    ).toThrow();
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('pago de apertura en efectivo sin caja abierta revierte la transacción completa', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Proveedor','proveedor',1,0,1,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'f'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'PAYABLE', amountCents: 10000 }],
    });
    const opening = db.prepare('SELECT id FROM opening_balances').get() as { id: string };
    const service = new OpeningAccountService(db);
    expect(() =>
      service.settle(
        {
          openingId: opening.id,
          operationKey: randomUUID(),
          businessDate: '2026-01-02',
          method: 'CASH',
          shiftId: randomUUID(),
          amountCents: 4000,
        },
        actor,
      ),
    ).toThrow();
    expect(service.summary(party).payableCents).toBe(10000);
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual({ n: 0 });
    expect(db.prepare('SELECT COUNT(*) n FROM opening_balance_allocations').get()).toEqual({
      n: 0,
    });
  } finally {
    db.close();
  }
});

test('permite pactar vencimiento con revisión y conserva auditoría', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'a'.repeat(64),
      sourceName: 'fecha.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'RECEIVABLE', amountCents: 10000 }],
    });
    const opening = db.prepare('SELECT id FROM opening_balances').get() as { id: string };
    const original = db
      .prepare('SELECT business_date,balance_cents FROM opening_balances WHERE id=?')
      .get(opening.id);
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,'now')",
    ).run(JSON.stringify({ revision: 1, through: '2099-12-31' }));
    const service = new OpeningAccountService(db);
    const input = {
      openingId: opening.id,
      expectedRevision: 1,
      expectedBalanceCents: 10000,
      dueOn: '2026-02-01',
      reason: 'Fecha acordada',
    };
    expect(service.setDueDate(input, actor)).toEqual({ dueOn: '2026-02-01', revision: 2 });
    expect(
      db
        .prepare('SELECT business_date,balance_cents FROM opening_balances WHERE id=?')
        .get(opening.id),
    ).toEqual(original);
    const paymentsBefore = db.prepare('SELECT COUNT(*) n FROM account_payments').get();
    expect(() =>
      service.settle(
        {
          openingId: opening.id,
          operationKey: randomUUID(),
          businessDate: '2026-02-01',
          method: 'TRANSFER',
          amountCents: 1000,
        },
        actor,
      ),
    ).toThrow(/cerrado/i);
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual(paymentsBefore);
    expect(() => service.setDueDate(input, actor)).toThrow();
    expect(
      db.prepare("SELECT COUNT(*) n FROM audit_events WHERE operation='opening.agendaDate'").get(),
    ).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('las aperturas y sus imputaciones son compatibles con el esquema de facturas propuesto', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Proveedor','proveedor',1,0,1,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'b'.repeat(64),
      sourceName: 'proveedor.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'PAYABLE', amountCents: 5000 }],
    });
    const opening = db.prepare('SELECT id FROM opening_balances').get() as { id: string };
    const service = new OpeningAccountService(db);
    service.settle(
      {
        openingId: opening.id,
        operationKey: randomUUID(),
        businessDate: '2026-01-02',
        method: 'TRANSFER',
        amountCents: 2000,
      },
      actor,
    );
    expect(service.summary(party).payableCents).toBe(3000);
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});

test('la agenda preparada muestra y actualiza apertura sin confundirla con una venta', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'a'.repeat(64),
      sourceName: 'agenda.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'RECEIVABLE', amountCents: 10000 }],
    });
    const opening = db.prepare('SELECT id FROM opening_balances').get() as { id: string };
    const control = new OperationalControlService(db, undefined, new OpeningAccountService(db));
    const realControl = new ControlService(db);
    const fromDispatcher = realControl.execute(
      { area: 'operations', action: 'agenda', input: { kind: 'CUSTOMER', page: 1, limit: 25 } },
      actor,
    ) as { summary: { receivableCents: number } };
    expect(fromDispatcher.summary.receivableCents).toBe(10000);
    const page = control.execute('agenda', { kind: 'CUSTOMER', page: 1, limit: 25 }, actor) as {
      items: { obligationId: string; source: string }[];
      summary: { receivableCents: number };
    };
    expect(page.summary.receivableCents).toBe(10000);
    expect(page.items).toContainEqual(
      expect.objectContaining({ obligationId: opening.id, source: 'OPENING' }),
    );
    const settlement = {
      openingId: opening.id,
      operationKey: randomUUID(),
      businessDate: '2026-01-02',
      method: 'TRANSFER',
      amountCents: 2000,
    };
    const paid = control.execute('agendaSettlement', settlement, actor);
    expect(control.execute('agendaSettlement', settlement, actor)).toEqual(paid);
    expect(
      db.prepare('SELECT balance_cents FROM opening_balances WHERE id=?').get(opening.id),
    ).toEqual({ balance_cents: 8000 });
    expect(
      control.execute(
        'agendaDate',
        {
          kind: 'CUSTOMER',
          source: 'OPENING',
          obligationId: opening.id,
          expectedRevision: 1,
          expectedBalanceCents: 8000,
          dueOn: '2026-02-01',
          reason: 'Acuerdo',
        },
        actor,
      ),
    ).toEqual({ dueOn: '2026-02-01', revision: 2 });
    expect(
      control.execute(
        'agendaHistory',
        { kind: 'CUSTOMER', source: 'OPENING', obligationId: opening.id },
        actor,
      ),
    ).toEqual([expect.objectContaining({ dueOn: '2026-02-01', revision: 2, reason: 'Acuerdo' })]);
    expect(db.prepare('SELECT COUNT(*) n FROM sales').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('un cobro de apertura en efectivo mueve caja sólo una vez', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID(),
      terminalId = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    db.prepare(
      'INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc) VALUES (?,?,1,1,?,?)',
    ).run(terminalId, 'Caja', 'now', 'now');
    const cash = new CashService(db);
    const shift = cash.open(
      { terminalId, openingCashCents: 5000, operationKey: randomUUID() },
      actor,
    ) as { id: string };
    new OpeningImportService(db).commit({
      sourceHash: 'f'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [{ row: 2, partyId: party, direction: 'RECEIVABLE', amountCents: 10000 }],
    });
    const opening = db.prepare('SELECT id FROM opening_balances').get() as { id: string };
    const service = new OpeningAccountService(db);
    const input = {
      openingId: opening.id,
      operationKey: randomUUID(),
      businessDate: '2026-01-02',
      method: 'CASH' as const,
      shiftId: shift.id,
      amountCents: 4000,
    };
    service.settle(input, actor);
    service.settle(input, actor);
    expect(cash.expected(cash.detail(shift.id, actor))).toBe(9000);
  } finally {
    db.close();
  }
});

test('aplica saldo a favor de apertura a deuda inicial sin crear un pago ni duplicar aplicación', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID();
    db.prepare(
      `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,0,'2026-01-01','2026-01-01')`,
    ).run(party);
    new OpeningImportService(db).commit({
      sourceHash: 'c'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [
        { row: 2, partyId: party, direction: 'RECEIVABLE', amountCents: 10000 },
        { row: 3, partyId: party, direction: 'CUSTOMER_CREDIT', amountCents: 6000 },
      ],
    });
    const debt = db
      .prepare("SELECT id FROM opening_balances WHERE direction='RECEIVABLE'")
      .get() as { id: string };
    const credit = db
      .prepare("SELECT id FROM opening_balances WHERE direction='CUSTOMER_CREDIT'")
      .get() as { id: string };
    const service = new OpeningAccountService(db);
    const input = {
      creditId: credit.id,
      targetKind: 'OPENING' as const,
      targetId: debt.id,
      operationKey: randomUUID(),
      amountCents: 4000,
    };
    const control = new ControlService(db);
    const result = control.execute(
      { area: 'operations', action: 'openingCreditApply', input },
      actor,
    ) as { allocationId: string };
    const history = control.execute(
      { area: 'operations', action: 'openingCreditHistory', input: { creditId: credit.id } },
      actor,
    ) as { items: { id: string; amountCents: number }[] };
    expect(history.items).toEqual([
      expect.objectContaining({ id: result.allocationId, amountCents: 4000 }),
    ]);
    expect(() =>
      control.execute(
        { area: 'operations', action: 'openingCreditApply', input },
        { ...actor, role: 'SELLER' },
      ),
    ).toThrow();
    expect(service.applyCredit(input, actor)).toEqual(result);
    expect(service.summary(party)).toMatchObject({
      receivableCents: 6000,
      customerCreditCents: 2000,
    });
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual({ n: 0 });
    expect(() =>
      service.applyCredit({ ...input, operationKey: randomUUID(), amountCents: 3000 }, actor),
    ).toThrow();
    expect(() => service.applyCredit({ ...input, amountCents: 1000 }, actor)).toThrow();
    expect(() => db.prepare('DELETE FROM opening_credit_allocations').run()).toThrow();
    expect(service.summary(party)).toMatchObject({
      receivableCents: 6000,
      customerCreditCents: 2000,
    });
    const reversal = {
      allocationId: result.allocationId,
      operationKey: randomUUID(),
      reason: 'Aplicación incorrecta',
    };
    db.prepare(
      "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?)",
    ).run(JSON.stringify({ revision: 1, through: '9999-12-31' }), new Date().toISOString());
    expect(service.applyCredit(input, actor)).toEqual(result);
    expect(() =>
      service.applyCredit({ ...input, operationKey: randomUUID(), amountCents: 1000 }, actor),
    ).toThrow(/cerrado/i);
    expect(() => service.reverseCreditApplication(reversal, actor)).toThrow(/cerrado/i);
    db.prepare("DELETE FROM app_settings WHERE key='administrative_period_lock'").run();
    const reversed = control.execute(
      { area: 'operations', action: 'openingCreditReverse', input: reversal },
      actor,
    );
    expect(service.reverseCreditApplication(reversal, actor)).toEqual(reversed);
    expect(service.summary(party)).toMatchObject({
      receivableCents: 10000,
      customerCreditCents: 6000,
    });
    expect(() =>
      service.reverseCreditApplication({ ...reversal, operationKey: randomUUID() }, actor),
    ).toThrow();
    expect(db.prepare('SELECT COUNT(*) n FROM account_payments').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('no compensa crédito de proveedor con deuda de cliente ni cruza terceros', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const party = randomUUID(),
      other = randomUUID();
    for (const id of [party, other])
      db.prepare(
        `INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?, 'Ana','ana',1,1,1,'2026-01-01','2026-01-01')`,
      ).run(id);
    new OpeningImportService(db).commit({
      sourceHash: 'e'.repeat(64),
      sourceName: 'apertura.csv',
      businessDate: '2026-01-01',
      rows: [
        { row: 2, partyId: party, direction: 'SUPPLIER_CREDIT', amountCents: 6000 },
        { row: 3, partyId: party, direction: 'RECEIVABLE', amountCents: 5000 },
        { row: 4, partyId: other, direction: 'PAYABLE', amountCents: 5000 },
      ],
    });
    const getId = (direction: string) =>
      (
        db.prepare('SELECT id FROM opening_balances WHERE direction=?').get(direction) as {
          id: string;
        }
      ).id;
    const service = new OpeningAccountService(db);
    for (const targetId of [getId('RECEIVABLE'), getId('PAYABLE')])
      expect(() =>
        service.applyCredit(
          {
            creditId: getId('SUPPLIER_CREDIT'),
            targetKind: 'OPENING',
            targetId,
            operationKey: randomUUID(),
            amountCents: 1000,
          },
          actor,
        ),
      ).toThrow();
    expect(db.prepare('SELECT COUNT(*) n FROM opening_credit_allocations').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});
