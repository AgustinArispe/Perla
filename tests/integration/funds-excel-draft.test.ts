import { randomUUID } from 'node:crypto';
import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { FundsService } from '../../src/worker/funds/service';
import { Application } from '../../src/worker/application';
import { exportExcel } from '../../src/server/excel';

test('exportar movimientos de fondos respeta permisos y conserva todas las páginas', async () => {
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
    for (let i = 0; i < 51; i++)
      funds.record(
        {
          accountId: account.id,
          kind: 'MANUAL_IN',
          amountCents: 100,
          businessDate: '2026-10-02',
          reason: 'Aporte',
          operationKey: randomUUID(),
        },
        grant.user,
      );
    const app = new Application(db, auth);
    const call = (operation: string, input: unknown) =>
      operation === 'settings.get'
        ? { businessName: 'Perla' }
        : app.dispatch(operation, input, grant.sessionToken);
    await expect(
      exportExcel(db, { dataset: 'fundMovements', filters: { accountId: account.id } }, call),
    ).rejects.toThrow('desactivada');
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('MANUAL_TREASURY',1,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run();
    const result = await exportExcel(
      db,
      { dataset: 'fundMovements', filters: { accountId: account.id } },
      call,
    );
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(result.content as never);
    expect(workbook.getWorksheet('Movimientos de fondos')?.rowCount).toBe(53);
    const selectedId = funds.movements(account.id).items[0]!.id;
    const selected = await exportExcel(
      db,
      { dataset: 'fundMovements', filters: { accountId: account.id }, selectedIds: [selectedId] },
      call,
    );
    const selectedWorkbook = new ExcelJS.Workbook();
    await selectedWorkbook.xlsx.load(selected.content as never);
    expect(selectedWorkbook.getWorksheet('Movimientos de fondos')?.rowCount).toBe(2);
    await expect(
      exportExcel(
        db,
        {
          dataset: 'fundMovements',
          filters: { accountId: account.id },
          selectedIds: [randomUUID()],
        },
        call,
      ),
    ).rejects.toThrow('no están disponibles');
  } finally {
    db.close();
  }
});
