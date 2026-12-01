import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { SCHEMA_VERSION } from '../../src/worker/db/migrations';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SupplierAccountService } from '../../src/worker/supplier-accounts/service-v45-draft';
import { CashService } from '../../src/worker/operations/cash';
import { BackupService, recoverDatabaseFromBackup } from '../../src/server/backups/service';

test('respaldo de cadena registrada conserva cuenta y permite seguir pagando tras restaurar', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-chain-backup-'));
  const path = join(directory, 'active.sqlite');
  const db = openDatabase(path);
  try {
    expect(SCHEMA_VERSION).toBe(54);
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Cuentas-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const accounts = new SupplierAccountService(db, new CashService(db));
    const purchases = new PurchaseService(
      db,
      catalog,
      new StockService(db, catalog),
      () => false,
      undefined,
      () => false,
      accounts,
      () => true,
    );
    const supplier = purchases.saveSupplier({ name: 'Proveedor respaldo productivo' });
    const product = catalog.save({
      sku: 'BACKUP-CHAIN',
      name: 'Producto',
      barcode: null,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 200,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const purchase = purchases.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: product.revision,
            quantityBase: 10,
            unitCostCents: 100,
          },
        ],
      },
      owner,
    );
    accounts.pay(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-02',
        method: 'TRANSFER',
        amountCents: 400,
      },
      owner,
    );
    const key = randomBytes(32);
    const backups = new BackupService({
      databasePath: path,
      backupDirectory: join(directory, 'backups'),
      key,
      appVersion: 'test',
      getDatabase: () => db,
      closeDatabase: () => db.close(),
      reopenDatabase: () => {
        throw new Error('unused');
      },
    });
    const backup = await backups.create();
    const restoredPath = join(directory, 'restored.sqlite');
    recoverDatabaseFromBackup({
      databasePath: restoredPath,
      backupDirectory: join(directory, 'recovery'),
      key,
      appVersion: 'test',
      buffer: backups.download(backup.id),
    });
    const restored = openDatabase(restoredPath);
    try {
      const migrated = new SupplierAccountService(restored, new CashService(restored));
      expect(migrated.detail(supplier.id).balanceCents).toBe(600);
      expect(
        restored.prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?').get(purchase.id),
      ).toEqual({ balance_cents: 600 });
      migrated.pay(
        {
          operationKey: randomUUID(),
          supplierId: supplier.id,
          businessDate: '2026-10-03',
          method: 'TRANSFER',
          amountCents: 250,
        },
        owner,
      );
      expect(migrated.detail(supplier.id).balanceCents).toBe(350);
      expect(accounts.detail(supplier.id).balanceCents).toBe(600);
      expect(restored.pragma('foreign_key_check')).toEqual([]);
    } finally {
      restored.close();
    }
  } finally {
    db.close();
    if (directory.startsWith(join(tmpdir(), 'perla-chain-backup-')))
      rmSync(directory, { recursive: true, force: true });
  }
});
