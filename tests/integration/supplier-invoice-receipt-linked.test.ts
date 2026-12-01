import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { FeatureService } from '../../src/worker/features/service';
import { receiveForSupplierInvoices } from '../../src/worker/supplier-invoices/linked-receipt';

test('recepción vinculada confirma stock y conciliación juntos y permite reintento idéntico', () => {
  const db = openDatabase(':memory:');
  try {
    if (
      !db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoices'")
        .get()
    )
      db.exec(readFileSync('src/worker/db/migrations/045_supplier_invoices.sql', 'utf8'));
    const actor = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'owner',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const stock = new StockService(db, catalog);
    const purchases = new PurchaseService(db, catalog, stock, () => true);
    const supplier = purchases.saveSupplier({ name: 'Proveedor' });
    const product = catalog.save({
      sku: 'LINK',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 200,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const opening = stock.opening({
      productId: product.id,
      countedBase: 0,
      reason: 'Inicio',
      operationKey: randomUUID(),
      expectedRevision: 0,
      expectedProductRevision: product.revision,
    });
    const invoices = new SupplierInvoiceService(db);
    const invoice = invoices.create(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        externalType: 'B',
        externalNumber: '1-10',
        amountCents: 1000,
        lines: [{ productId: product.id, quantityBase: 10, amountCents: 1000 }],
      },
      actor,
    );
    const invoiceLineId = invoices.detail(invoice.id).lines[0]!.id;
    const lineId = randomUUID();
    const input = {
      receiptKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-02',
      lines: [
        {
          lineId,
          productId: product.id,
          expectedProductRevision: opening.productRevision,
          quantityBase: 10,
          unitCostCents: 100,
        },
      ],
      allocations: [{ lineId, invoiceLineId, quantityBase: 10, amountCents: 1000 }],
    };
    const flags = new FeatureService(db);
    for (const key of ['SUPPLIERS_PURCHASES', 'SUPPLIER_ACCOUNTS', 'PURCHASE_INVOICING'])
      db.prepare(
        "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES (?,1,'ACTIVE',?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1, mode='ACTIVE'",
      ).run(key, new Date().toISOString());
    flags.change(
      {
        expectedRevision: flags.status().revision,
        enabled: {},
        modes: { PURCHASE_INVOICING: 'CLOSING' },
      },
      actor,
    );
    expect(
      flags.status().features.find((feature) => feature.key === 'PURCHASE_INVOICING')?.mode,
    ).toBe('CLOSING');
    expect(() =>
      invoices.create(
        {
          operationKey: randomUUID(),
          supplierId: supplier.id,
          businessDate: '2026-10-02',
          externalType: 'B',
          externalNumber: '1-11',
          amountCents: 100,
          lines: [{ productId: product.id, quantityBase: 1, amountCents: 100 }],
        },
        actor,
      ),
    ).toThrow(/vincularse/);
    expect(() =>
      flags.change(
        {
          expectedRevision: flags.status().revision,
          enabled: {},
          modes: { PURCHASE_INVOICING: 'OFF' },
        },
        actor,
      ),
    ).toThrow(/pendiente/i);
    const received = receiveForSupplierInvoices(db, purchases, invoices, input, actor);
    expect(receiveForSupplierInvoices(db, purchases, invoices, input, actor).id).toBe(received.id);
    expect(stock.get(product.id).quantityBase).toBe(10);
    expect(db.prepare('SELECT COUNT(*) n FROM invoice_receipt_allocations').get()).toEqual({
      n: 1,
    });
    expect(() =>
      receiveForSupplierInvoices(
        db,
        purchases,
        invoices,
        { ...input, allocations: [{ ...input.allocations[0]!, amountCents: 999 }] },
        actor,
      ),
    ).toThrow();
    const invalid = {
      ...input,
      receiptKey: randomUUID(),
      allocations: [{ ...input.allocations[0]!, quantityBase: 9 }],
    };
    expect(() => receiveForSupplierInvoices(db, purchases, invoices, invalid, actor)).toThrow();
    expect(stock.get(product.id).quantityBase).toBe(10);
    const wrongInvoice = {
      ...input,
      receiptKey: randomUUID(),
      allocations: [{ ...input.allocations[0]!, invoiceLineId: randomUUID() }],
    };
    expect(() =>
      receiveForSupplierInvoices(db, purchases, invoices, wrongInvoice, actor),
    ).toThrow();
    expect(stock.get(product.id).quantityBase).toBe(10);
    expect(purchases.findByReceiptKey(wrongInvoice.receiptKey)).toBeNull();
  } finally {
    db.close();
  }
});
