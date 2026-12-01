import { randomUUID } from 'node:crypto';
import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { exportExcel } from '../../src/server/excel';
import { AuthService } from '../../src/worker/auth/service';
import { AdvanceService } from '../../src/worker/accounts/advances';

test('Excel de proveedor distingue saldo a favor por devoluciones', async () => {
  const db = openDatabase(':memory:');
  try {
    const result = await exportExcel(
      db,
      { dataset: 'supplierAccount', filters: { supplierId: randomUUID() } },
      (operation) => operation.endsWith('Advances.list') ? { items: [], nextCursor: null } : ({
        supplierName: 'Proveedor',
        balanceCents: 0,
        creditCents: 0,
        payables: [],
        payments: [],
        credits: [],
        returnCreditBalances: [
          {
            id: randomUUID(),
            returnId: randomUUID(),
            originalCents: 10000,
            balanceCents: 2500,
            reason: 'Dañado',
            createdAt: '2026-11-01T12:00:00Z',
          },
        ],
      }),
    );
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(result.content as never);
    const sheet = book.getWorksheet('Saldos por devolución');
    expect(sheet).toBeDefined();
    expect(JSON.stringify(sheet!.getSheetValues())).toContain('Dañado');
    expect(JSON.stringify(sheet!.getSheetValues())).toContain('25');
  } finally {
    db.close();
  }
});

test.each(['customerAccount', 'supplierAccount'] as const)(
  'Excel %s conserva el detalle de aperturas',
  async (dataset) => {
    const db = openDatabase(':memory:');
    try {
      const id = randomUUID();
      const result = await exportExcel(
        db,
        {
          dataset,
          filters: dataset === 'customerAccount' ? { customerId: id } : { supplierId: id },
        },
        (operation) => operation.endsWith('Advances.list') ? { items: [], nextCursor: null } : ({
          customer: { name: 'Ana' },
          supplierName: 'Ana',
          balanceCents: 9000,
          creditCents: 0,
          receivables: [],
          payables: [],
          collections: [],
          payments: [],
          credits: [],
          openingReceivables: [
            { businessDate: '2026-01-01', originalCents: 9000, balanceCents: 9000, dueOn: null },
          ],
          openingPayables: [
            { businessDate: '2026-01-01', originalCents: 9000, balanceCents: 9000, dueOn: null },
          ],
          openingCredits: [{ businessDate: '2026-01-01', originalCents: 2000, balanceCents: 1500 }],
        }),
      );
      const book = new ExcelJS.Workbook();
      await book.xlsx.load(result.content as never);
      const summary = JSON.stringify(book.getWorksheet('Resumen')!.getSheetValues());
      expect(summary).toContain('Crédito por operaciones');
      expect(summary).toContain('Crédito inicial disponible');
      expect(summary).toContain('15');
      expect(book.getWorksheet('Saldos iniciales')).toBeDefined();
      const sheet = book.getWorksheet('Saldos iniciales')!;
      expect(JSON.stringify(sheet.getSheetValues())).toContain(
        dataset === 'customerAccount' ? 'Por cobrar' : 'Por pagar',
      );
      expect(JSON.stringify(sheet.getSheetValues())).toContain('A favor');
    } finally {
      db.close();
    }
  },
);

test('Excel de cuenta muestra anticipos y reintegros sin duplicar cobros', async () => {
  const db = openDatabase(':memory:');
  try {


    const id = randomUUID();
    const result = await exportExcel(
      db,
      { dataset: 'customerAccount', filters: { customerId: id } },
      (operation) => {
        if (operation === 'customerAdvances.list')
          return {
            items: [
              {
                id: 'advance-1',
                businessDate: '2026-11-01',
                method: 'TRANSFER',
                amountCents: 30000,
                availableCents: 10000,
              },
            ],
            nextCursor: null,
          };
        if (operation === 'customerAccounts.detail')
          return {
            customer: { name: 'Ana' },
            balanceCents: 0,
            receivables: [],
            collections: [{ id: 'advance-1', amountCents: 30000 }],
            credits: [],
            openingCredits: [],
            openingReceivables: [],
          };
        return {};
      },
    );
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(result.content as never);
    expect(book.getWorksheet('Anticipos')).toBeDefined();
    expect(JSON.stringify(book.getWorksheet('Cobros')!.getSheetValues())).not.toContain('300');
  } finally {
    db.close();
  }
});

test('Excel conserva reintegros reales del anticipo', async () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      username: 'jefe',
      name: 'Jefa',
      password: 'Prueba-Perla-2026!',
    }).user;


    const id = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,1,0,'2026-01-01','2026-01-01')",
    ).run(id);
    const service = new AdvanceService(db);
    const paymentId = service.receive(
      {
        operationKey: randomUUID(),
        partyId: id,
        direction: 'IN',
        businessDate: '2026-11-01',
        method: 'TRANSFER',
        amountCents: 30000,
      },
      owner,
    ).paymentId;
    service.refund(
      {
        operationKey: randomUUID(),
        paymentId,
        businessDate: '2026-11-01',
        method: 'TRANSFER',
        amountCents: 10000,
        reason: 'Pedido cancelado',
      },
      owner,
    );
    const result = await exportExcel(
      db,
      { dataset: 'customerAccount', filters: { customerId: id } },
      (operation) => {
        if (operation === 'customerAdvances.list') return service.list(id, 'IN');
        if (operation === 'customerAccounts.detail')
          return {
            customer: { name: 'Ana' },
            receivables: [],
            collections: [{ id: paymentId, amountCents: 30000 }],
            credits: [],
          };
        return {};
      },
    );
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(result.content as never);
    expect(JSON.stringify(book.getWorksheet('Reintegros')!.getSheetValues())).toContain(
      'Pedido cancelado',
    );
    expect(JSON.stringify(book.getWorksheet('Anticipos')!.getSheetValues())).toContain('200');
    expect(JSON.stringify(book.getWorksheet('Cobros')!.getSheetValues())).not.toContain('300');
  } finally {
    db.close();
  }
});
