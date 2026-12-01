import { mkdtempSync, readFileSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { randomBytes, randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SupplierAccountService } from '../../src/worker/supplier-accounts/service';
import { CashService } from '../../src/worker/operations/cash';
import { SupplierAccountService as MigratedSupplierAccountService } from '../../src/worker/supplier-accounts/service-v45-draft';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { ExpenseService } from '../../src/worker/expenses/service';
import { MIGRATIONS, migrate } from '../../src/worker/db/migrations';
import { BackupService, recoverDatabaseFromBackup } from '../../src/server/backups/service';

function openV44(path: string): Database.Database {
  const database = new Database(path);
  database.pragma('foreign_keys = ON');
  migrate(database, MIGRATIONS.filter((migration) => migration.version <= 44));
  return database;
}

test('respaldo anterior a facturas restaura deuda y pagos en otra base', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-invoice-restore-'));
  const path = join(directory, 'active.sqlite');
  const db = openV44(path);
  try {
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
    const supplier = purchases.saveSupplier({ name: 'Proveedor respaldo' });
    const product = catalog.save({
      sku: 'BACKUP-045',
      name: 'Artículo respaldo',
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
    const service = new BackupService({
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
    const allocations = db.prepare('SELECT * FROM supplier_payment_allocations ORDER BY payment_id,purchase_id').all();
    const backup = await service.create();
    const restoredPath = join(directory, 'restored.sqlite');
    recoverDatabaseFromBackup({
      databasePath: restoredPath,
      backupDirectory: join(directory, 'recovery'),
      key,
      appVersion: 'test',
      buffer: service.download(backup.id),
    });
    const restored = openDatabase(restoredPath);
    try {
      expect(
        new MigratedSupplierAccountService(restored, new CashService(restored)).detail(supplier.id)
          .balanceCents,
      ).toBe(600);
      expect(
        restored
          .prepare('SELECT balance_cents FROM supplier_payables WHERE purchase_id=?')
          .get(purchase.id),
      ).toEqual({ balance_cents: 600 });
      // Recovery migrates the restored copy with the registered chain.
      expect(
        restored
          .prepare('SELECT * FROM supplier_payment_allocations ORDER BY payment_id,purchase_id')
          .all(),
      ).toEqual(allocations);
      expect(
        new MigratedSupplierAccountService(restored, new CashService(restored)).detail(supplier.id)
          .balanceCents,
      ).toBe(600);
      expect(
        restored.prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?').get(purchase.id),
      ).toEqual({ balance_cents: 600 });
      // Verify the migrated service can continue allocating a payment against the old debt.
      const afterUpgrade = new MigratedSupplierAccountService(restored, new CashService(restored));
      afterUpgrade.pay(
        {
          operationKey: randomUUID(),
          supplierId: supplier.id,
          businessDate: '2026-10-03',
          method: 'TRANSFER',
          amountCents: 250,
        },
        owner,
      );
      expect(afterUpgrade.detail(supplier.id).balanceCents).toBe(350);
      expect(
        restored.prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?').get(purchase.id),
      ).toEqual({ balance_cents: 350 });
      expect(
        restored.prepare('SELECT SUM(amount_cents) AS total FROM account_payment_allocations WHERE invoice_id=?').get(purchase.id),
      ).toEqual({ total: 650 });
      // Upgrading the restored copy must never change the original live fixture.
      expect(accounts.detail(supplier.id).balanceCents).toBe(600);
      expect(restored.pragma('integrity_check', { simple: true })).toBe('ok');
      expect(restored.pragma('foreign_key_check')).toEqual([]);
    } finally {
      restored.close();
    }
  } finally {
    db.close();
    // The fixture creates this private directory itself; remove only its checked path.
    if (directory.startsWith(join(tmpdir(), 'perla-invoice-restore-')))
      rmSync(directory, { recursive: true, force: true });
  }
});

test('migración de facturas interrumpida revierte esquema y vuelve a aplicarse sin pérdida', () => {
  const db = openV44(':memory:');
  const directory = mkdtempSync(join(tmpdir(), 'perla-invoice-migration-'));
  const backupPath = join(directory, 'before.sqlite');
  try {
    const sql = readFileSync('src/worker/db/migrations/045_supplier_invoices.sql', 'utf8');
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Cuentas-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const purchaseService = new PurchaseService(
      db,
      catalog,
      new StockService(db, catalog),
      () => false,
      undefined,
      () => false,
      new SupplierAccountService(db, new CashService(db)),
      () => true,
    );
    const supplier = purchaseService.saveSupplier({ name: 'Proveedor previo' });
    const product = catalog.save({
      sku: 'PRE-045',
      name: 'Artículo previo',
      barcode: null,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 200,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const purchase = purchaseService.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: product.revision,
            quantityBase: 2,
            unitCostCents: 100,
          },
        ],
      },
      owner,
    );
    db.prepare('VACUUM INTO ?').run(backupPath);
    expect(() =>
      migrate(db, [
        ...MIGRATIONS.filter((migration) => migration.version <= 44),
        { version: 45, sql: `${sql}\nSELECT * FROM tabla_inexistente;`, rebuild: true },
      ]),
    ).toThrow();
    expect(
      db.prepare("SELECT 1 FROM sqlite_master WHERE name='supplier_invoices'").get(),
    ).toBeUndefined();
    expect(
      db
        .prepare('SELECT balance_cents FROM supplier_payables WHERE purchase_id=?')
        .get(purchase.id),
    ).toEqual({ balance_cents: 200 });
    expect(db.pragma('foreign_keys', { simple: true })).toBe(1);
    migrate(db, [...MIGRATIONS.filter((migration) => migration.version <= 44), { version: 45, sql, rebuild: true }]);
    expect(
      db.prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?').get(purchase.id),
    ).toEqual({ balance_cents: 200 });
    expect(db.pragma('foreign_key_check')).toEqual([]);
    expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
    // Read the independent pre-migration snapshot after the live fixture was migrated.
    const restored = new Database(backupPath, { readonly: true, fileMustExist: true });
    try {
      expect(
        restored
          .prepare('SELECT balance_cents FROM supplier_payables WHERE purchase_id=?')
          .get(purchase.id),
      ).toEqual({ balance_cents: 200 });
      expect(
        restored.prepare("SELECT 1 FROM sqlite_master WHERE name='supplier_invoices'").get(),
      ).toBeUndefined();
      expect(restored.pragma('integrity_check', { simple: true })).toBe('ok');
      expect(restored.pragma('foreign_key_check')).toEqual([]);
    } finally {
      restored.close();
    }
  } finally {
    db.close();
    rmSync(backupPath, { force: true });
    rmdirSync(directory);
  }
});

test('borrador de migración preserva importe y saldo de compra parcialmente pagada', () => {
  const db = openV44(':memory:');
  try {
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
    const supplier = purchases.saveSupplier({ name: 'Proveedor' });
    const product = catalog.save({
      sku: 'P1',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 1000,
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
    const beforeUpgrade = accounts.detail(supplier.id);
    db.exec(readFileSync('src/worker/db/migrations/045_supplier_invoices.sql', 'utf8'));
    expect(
      db
        .prepare(
          'SELECT legacy_purchase_id,total_cents,balance_cents FROM supplier_invoices WHERE id=?',
        )
        .get(purchase.id),
    ).toEqual({ legacy_purchase_id: purchase.id, total_cents: 1000, balance_cents: 600 });
    expect(
      db.prepare('SELECT invoice_id,amount_cents FROM account_payment_allocations').get(),
    ).toEqual({ invoice_id: purchase.id, amount_cents: 400 });
    expect(() =>
      db.prepare('DELETE FROM account_payment_allocations WHERE invoice_id=?').run(purchase.id),
    ).toThrow(/inmutable/i);
    expect(db.pragma('foreign_key_check')).toEqual([]);
    expect(
      db
        .prepare(
          'SELECT il.quantity_base,il.amount_cents,a.quantity_base matched_base,a.amount_cents matched_cents FROM supplier_invoice_lines il JOIN invoice_receipt_allocations a ON a.invoice_line_id=il.id WHERE il.invoice_id=?',
        )
        .get(purchase.id),
    ).toEqual({ quantity_base: 10, amount_cents: 1000, matched_base: 10, matched_cents: 1000 });
    const migrated = new MigratedSupplierAccountService(db, new CashService(db));
    expect(migrated.detail(supplier.id)).toMatchObject(beforeUpgrade);
    new SupplierInvoiceService(db).create(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-05',
        externalType: 'B',
        externalNumber: '1-2',
        amountCents: 200,
      },
      owner,
    );
    expect(migrated.detail(supplier.id).balanceCents).toBe(800);
    migrated.pay(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-03',
        method: 'TRANSFER',
        amountCents: 100,
      },
      owner,
    );
    expect(migrated.detail(supplier.id).balanceCents).toBe(700);
    const newPurchases = new PurchaseService(
      db,
      catalog,
      new StockService(db, catalog),
      () => false,
      undefined,
      () => false,
      migrated,
      () => true,
      (id) => new SupplierInvoiceService(db).assertReceiptCancelable(id),
    );
    const physicalKey = randomUUID();
    const physicalInput = {
      receiptKey: physicalKey,
      supplierId: supplier.id,
      businessDate: '2026-10-05',
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          expectedProductRevision: product.revision,
          quantityBase: 3,
          unitCostCents: 100,
        },
      ],
    };
    const physical = newPurchases.receive(physicalInput, owner, 'RECEIPT_ONLY');
    expect(newPurchases.receive(physicalInput, owner, 'RECEIPT_ONLY').id).toBe(physical.id);
    expect(() => newPurchases.receive(physicalInput, owner)).toThrow(/identificador/i);
    expect(
      db.prepare('SELECT id FROM supplier_invoices WHERE legacy_purchase_id=?').get(physical.id),
    ).toBeUndefined();
    const physicalLine = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(physical.id) as { id: string };
    const invoices = new SupplierInvoiceService(db);
    expect(() =>
      invoices.create(
        {
          operationKey: randomUUID(),
          supplierId: supplier.id,
          businessDate: '2026-10-05',
          externalType: 'B',
          externalNumber: '1-101',
          amountCents: 400,
          lines: [
            {
              productId: product.id,
              quantityBase: 4,
              amountCents: 400,
              receipts: [{ receiptLineId: physicalLine.id, quantityBase: 4, amountCents: 400 }],
            },
          ],
        },
        owner,
      ),
    ).toThrow();
    expect(
      db.prepare("SELECT id FROM supplier_invoices WHERE external_number='1-101'").get(),
    ).toBeUndefined();
    const invoice = invoices.create(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-05',
        externalType: 'B',
        externalNumber: '1-100',
        amountCents: 300,
        lines: [
          {
            productId: product.id,
            quantityBase: 3,
            amountCents: 300,
            receipts: [{ receiptLineId: physicalLine.id, quantityBase: 3, amountCents: 300 }],
          },
        ],
      },
      owner,
    );
    expect(
      db
        .prepare(
          'SELECT a.quantity_base,a.amount_cents FROM invoice_receipt_allocations a JOIN supplier_invoice_lines l ON l.id=a.invoice_line_id WHERE l.invoice_id=?',
        )
        .get(invoice.id),
    ).toEqual({ quantity_base: 3, amount_cents: 300 });
    expect(invoices.detail(invoice.id).lines[0]).toMatchObject({
      quantityBase: 3,
      matchedBase: 3,
      amountCents: 300,
      matchedCents: 300,
    });
    expect(() =>
      newPurchases.void(
        { purchaseId: physical.id, operationKey: randomUUID(), reason: 'Anulación' },
        owner,
      ),
    ).toThrow(/factura/i);
    expect(newPurchases.previewVoid(physical.id)).toMatchObject({
      reversible: false,
      conflicts: [{ reason: expect.stringMatching(/factura/i) }],
    });
    const second = newPurchases.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-04',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: product.revision,
            quantityBase: 1,
            unitCostCents: 100,
          },
        ],
      },
      owner,
    );
    expect(migrated.detail(supplier.id).balanceCents).toBe(1100);
    expect(
      db
        .prepare(
          'SELECT COUNT(*) n FROM supplier_invoice_lines l JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id WHERE l.invoice_id=?',
        )
        .get(second.id),
    ).toEqual({ n: 1 });
    newPurchases.void(
      { purchaseId: purchase.id, operationKey: randomUUID(), reason: 'Compra anulada' },
      owner,
    );
    expect(migrated.detail(supplier.id).balanceCents).toBe(600);
    expect(
      (
        db
          .prepare('SELECT amount_cents FROM account_credits WHERE purchase_id=?')
          .get(purchase.id) as { amount_cents: number }
      ).amount_cents,
    ).toBe(500);
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});

test('migración borrador conserva aplicaciones y reintegros de gastos', () => {
  const db = openV44(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'owner',
      password: 'Prueba-Perla-2026!',
    }).user;
    const expenses = new ExpenseService(db);
    const expense = expenses.post(
      {
        operationKey: randomUUID(),
        businessDate: '2026-10-01',
        category: 'Servicios',
        description: 'Luz',
        amountCents: 1000,
      },
      actor,
    );
    const key = randomUUID();
    expenses.pay(
      {
        expenseId: expense.id,
        operationKey: key,
        expectedRevision: 1,
        businessDate: '2026-10-02',
        method: 'TRANSFER',
        amountCents: 400,
      },
      actor,
    );
    const payment = db
      .prepare('SELECT id FROM account_payments WHERE operation_key=?')
      .get(key) as { id: string };
    expenses.refundPayment(
      {
        paymentId: payment.id,
        operationKey: randomUUID(),
        expectedRevision: 2,
        businessDate: '2026-10-03',
        reason: 'Reintegro recibido',
      },
      actor,
    );
    db.exec(readFileSync('src/worker/db/migrations/045_supplier_invoices.sql', 'utf8'));
    expect(
      db
        .prepare(
          'SELECT expense_id,amount_cents FROM account_payment_allocations WHERE payment_id=?',
        )
        .get(payment.id),
    ).toEqual({ expense_id: expense.id, amount_cents: 400 });
    expect(
      (
        db.prepare('SELECT refund_reason FROM account_payments WHERE id=?').get(payment.id) as {
          refund_reason: string;
        }
      ).refund_reason,
    ).toBe('Reintegro recibido');
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});
