import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { matchSupplierInvoiceLines } from '../../src/worker/supplier-invoices/matching';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { CostService } from '../../src/worker/costs/service';
import { randomUUID } from 'node:crypto';
import { MonthlyReports } from '../../src/worker/reports/queries';
import { ExpenseService } from '../../src/worker/expenses/service';
import { FeatureService } from '../../src/worker/features/service';
import { PeriodLockService } from '../../src/worker/accounts/period-locks';

test('valora atómicamente dos diferencias pendientes del mismo producto', () => {
  const db = openDatabase(':memory:');
  try {

    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const stock = new StockService(db, catalog);
    const purchases = new PurchaseService(db, catalog, stock, () => true);
    const supplier = purchases.saveSupplier({ name: 'Proveedor' });
    const product = catalog.save({
      sku: 'GROUP',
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
    const receipt = purchases.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: opening.productRevision,
            quantityBase: 10,
            unitCostCents: 100,
          },
        ],
      },
      actor,
    );
    const receiptLine = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(receipt.id) as { id: string };
    const service = new SupplierInvoiceService(db);
    const lines: { invoiceLineId: string; expectedDifferenceCents: number }[] = [];
    for (const number of ['1-20', '1-21']) {
      const invoice = service.create(
        {
          operationKey: randomUUID(),
          supplierId: supplier.id,
          businessDate: '2026-10-02',
          externalType: 'B',
          externalNumber: number,
          amountCents: 600,
          lines: [{ productId: product.id, quantityBase: 5, amountCents: 600 }],
        },
        actor,
      );
      const line = service.detail(invoice.id).lines[0]!;
      if (number === '1-20') {
        expect(() =>
          service.match(
            {
              operationKey: randomUUID(),
              allocations: [
                {
                  invoiceLineId: line.id,
                  receiptLineId: receiptLine.id,
                  quantityBase: 5,
                  amountCents: 600,
                },
              ],
            },
            actor,
          ),
        ).toThrow(/recepci[oó]n separada/i);
        db.prepare('UPDATE purchases SET receipt_only=1 WHERE id=?').run(receipt.id);
      }
      service.match(
        {
          operationKey: randomUUID(),
          allocations: [
            {
              invoiceLineId: line.id,
              receiptLineId: receiptLine.id,
              quantityBase: 5,
              amountCents: 600,
            },
          ],
        },
        actor,
      );
      service.recordCostReview(
        {
          operationKey: randomUUID(),
          invoiceLineId: line.id,
          expectedDifferenceCents: 100,
          inventoryCents: 50,
          periodCents: 50,
          reason: 'Revisión documentada',
        },
        actor,
      );
      lines.push({ invoiceLineId: line.id, expectedDifferenceCents: 100 });
    }
    const balance = stock.get(product.id);
    const input = {
      operationKey: randomUUID(),
      productId: product.id,
      lines,
      expectedStockRevision: balance.revision,
      expectedCostRevision: 0,
      confirmedInventoryValueCents: 1100,
      reason: 'Revisión de existencias',
    };
    expect(() =>
      service.settleInventoryGroup({ ...input, lines: lines.slice(0, 1) }, actor),
    ).toThrow(/pendientes cambiaron/i);
    expect(() =>
      service.settleInventoryGroup(
        { ...input, lines: [lines[0]!, { ...lines[1]!, expectedDifferenceCents: 101 }] },
        actor,
      ),
    ).toThrow(/cambió/i);
    expect(
      db.prepare('SELECT COUNT(*) n FROM supplier_invoice_inventory_valuations').get(),
    ).toEqual({ n: 0 });
    expect(new CostService(db).get(product.id)).toBeNull();
    const locks = new PeriodLockService(db);
    locks.close({ through: '9999-12-31', expectedRevision: 0 }, actor);
    expect(() => service.settleInventoryGroup(input, actor)).toThrow(/cerrado/i);
    locks.reopen({ expectedRevision: 1, reason: 'Corrección necesaria' }, actor);
    expect(service.settleInventoryGroup(input, actor)).toEqual({
      productId: product.id,
      valued: 2,
    });
    expect(service.settleInventoryGroup(input, actor)).toEqual({
      productId: product.id,
      valued: 2,
    });
    expect(new CostService(db).get(product.id)?.unitCostCents).toBe(110);
    expect(
      db.prepare('SELECT COUNT(*) n FROM supplier_invoice_inventory_valuations').get(),
    ).toEqual({ n: 2 });
    const adjustment = {
      operationKey: randomUUID(),
      invoiceLineId: lines[0]!.invoiceLineId,
      businessDate: '2026-10-03',
      reason: 'Ajuste revisado',
    };
    expect(() =>
      service.recognizePeriodAdjustment({ ...adjustment, businessDate: '2026-09-30' }, actor),
    ).toThrow(/anterior/i);
    expect(() =>
      service.recognizePeriodAdjustment(adjustment, { ...actor, role: 'SELLER' }),
    ).toThrow(/permiso/i);
    expect(service.recognizePeriodAdjustment(adjustment, actor)).toMatchObject({ amountCents: 50 });
    expect(service.recognizePeriodAdjustment(adjustment, actor)).toMatchObject({ amountCents: 50 });
    expect(() =>
      service.recognizePeriodAdjustment({ ...adjustment, operationKey: randomUUID() }, actor),
    ).toThrow(/ya fue imputado/i);
    const report = new MonthlyReports(db).month('2026-10');
    expect(report.operatingResult).toMatchObject({
      supplierCostAdjustmentsCents: 50,
      estimatedCents: -50,
      partial: true,
    });
    expect(report.profitability.pendingSupplierCostAdjustments).toBe(1);
  } finally {
    db.close();
  }
});

test('conciliaciones parciales se validan atómicamente sin afectar stock', () => {
  const db = openDatabase(':memory:');
  try {

    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const purchases = new PurchaseService(db, catalog, new StockService(db, catalog), () => false);
    const supplier = purchases.saveSupplier({ name: 'Proveedor prueba' });
    const product = catalog.save({
      sku: 'SKU1',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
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
      actor,
      'RECEIPT_ONLY',
    );
    const item = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(purchase.id) as { id: string };
    db.prepare(
      "INSERT INTO supplier_invoices(id,number,supplier_id,business_date,total_cents,balance_cents,status,operation_key,payload_hash,actor_user_id,created_at_utc) VALUES ('i',1,?,'2026-10-01',1000,1000,'POSTED','op','hash',?,'2026-10-01')",
    ).run(supplier.id, actor.id);
    db.prepare(
      "INSERT INTO supplier_invoice_lines(id,invoice_id,position,product_id,quantity_base,amount_cents) VALUES ('l','i',0,?,10,1000)",
    ).run(product.id);
    expect(() =>
      matchSupplierInvoiceLines(db, [
        { invoiceLineId: 'l', receiptLineId: item.id, quantityBase: 1, amountCents: 100 },
      ]),
    ).toThrow('requiere una transacción');
    const service = new SupplierInvoiceService(db);
    const operationKey = randomUUID();
    const command = {
      operationKey,
      allocations: [
        { invoiceLineId: 'l', receiptLineId: item.id, quantityBase: 6, amountCents: 600 },
      ],
    };
    expect(service.match(command, actor)).toEqual({ matched: 1 });
    expect(service.match(command, actor)).toEqual({ matched: 1 });
    expect(service.detail('i').lines[0]).toMatchObject({
      differenceCents: 0,
      costAdjustment: 'NOT_REQUIRED',
    });
    expect(() =>
      service.match(
        { ...command, allocations: [{ ...command.allocations[0]!, quantityBase: 5 }] },
        actor,
      ),
    ).toThrow(/operación/i);
    expect(() =>
      service.match(
        {
          operationKey: randomUUID(),
          allocations: [
            { invoiceLineId: 'l', receiptLineId: item.id, quantityBase: 5, amountCents: 400 },
          ],
        },
        actor,
      ),
    ).toThrow('supera');
    expect(() =>
      db
        .transaction(() =>
          matchSupplierInvoiceLines(db, [
            { invoiceLineId: 'l', receiptLineId: item.id, quantityBase: 4, amountCents: 399 },
          ]),
        )
        .immediate(),
    ).toThrow('importe conciliado');
    expect(
      (
        db.prepare('SELECT SUM(quantity_base) n FROM invoice_receipt_allocations').get() as {
          n: number;
        }
      ).n,
    ).toBe(6);
    db.transaction(() =>
      matchSupplierInvoiceLines(db, [
        { invoiceLineId: 'l', receiptLineId: item.id, quantityBase: 4, amountCents: 400 },
      ]),
    ).immediate();
    expect(
      (
        db.prepare('SELECT SUM(quantity_base) n FROM invoice_receipt_allocations').get() as {
          n: number;
        }
      ).n,
    ).toBe(10);
    expect(
      (
        db.prepare('SELECT quantity_base FROM purchase_items WHERE id=?').get(item.id) as {
          quantity_base: number;
        }
      ).quantity_base,
    ).toBe(10);
  } finally {
    db.close();
  }
});

test('factura previa a recepción se concilia después sin duplicar deuda ni stock', () => {
  const db = openDatabase(':memory:');
  try {

    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const stock = new StockService(db, catalog);
    const purchases = new PurchaseService(db, catalog, stock, () => true);
    const supplier = purchases.saveSupplier({ name: 'Proveedor prueba' });
    const product = catalog.save({
      sku: 'SKU2',
      barcode: null,
      name: 'Producto',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const opened = stock.opening({
      productId: product.id,
      countedBase: 0,
      reason: 'Inicio',
      operationKey: randomUUID(),
      expectedRevision: 0,
      expectedProductRevision: product.revision,
    });
    const service = new SupplierInvoiceService(db);
    const invoice = service.create(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        externalType: 'B',
        externalNumber: '1-2',
        amountCents: 1200,
        lines: [{ productId: product.id, quantityBase: 10, amountCents: 1200 }],
      },
      actor,
    );
    expect(db.prepare('SELECT COUNT(*) n FROM purchases').get()).toEqual({ n: 0 });
    const receipt = purchases.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-02',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: opened.productRevision,
            quantityBase: 10,
            unitCostCents: 100,
          },
        ],
      },
      actor,
      'RECEIPT_ONLY',
    );
    const receiptLine = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(receipt.id) as { id: string };
    const invoiceLine = service.detail(invoice.id).lines[0]!;
    const command = {
      operationKey: randomUUID(),
      allocations: [
        {
          invoiceLineId: invoiceLine.id,
          receiptLineId: receiptLine.id,
          quantityBase: 10,
          amountCents: 1200,
        },
      ],
    };
    const costs = new CostService(db);
    expect(costs.get(product.id)?.unitCostCents).toBe(100);
    expect(service.match(command, actor)).toEqual({ matched: 1 });
    expect(costs.get(product.id)).toBeNull();
    expect(stock.get(product.id).quantityBase).toBe(10);
    expect(service.match(command, actor)).toEqual({ matched: 1 });
    expect(
      db
        .prepare(
          "SELECT COUNT(*) n FROM product_cost_events WHERE product_id=? AND kind='INVALIDATED'",
        )
        .get(product.id),
    ).toEqual({ n: 1 });
    expect(db.prepare('SELECT COUNT(*) n FROM supplier_invoices').get()).toEqual({ n: 1 });
    expect(service.detail(invoice.id)).toMatchObject({
      balanceCents: 1200,
      lines: [
        {
          matchedBase: 10,
          matchedCents: 1200,
          provisionalCents: 1000,
          differenceCents: 200,
          costAdjustment: 'PENDING',
        },
      ],
    });
    const resolution = {
      operationKey: randomUUID(),
      invoiceLineId: invoiceLine.id,
      expectedDifferenceCents: 200,
      inventoryCents: 80,
      periodCents: 120,
      reason: 'Reparto revisado con documentación',
    };
    expect(() => service.recordCostReview({ ...resolution, inventoryCents: 79 }, actor)).toThrow();
    const reviewed = service.recordCostReview(resolution, actor);
    expect(service.recordCostReview(resolution, actor)).toEqual(reviewed);
    expect(() => service.recordCostReview({ ...resolution, periodCents: 100 }, actor)).toThrow();
    expect(service.detail(invoice.id).lines[0]).toMatchObject({
      costAdjustment: 'REVIEWED_UNAPPLIED',
      costReview: { inventoryCents: 80, periodCents: 120, reason: resolution.reason },
    });
    const corrected = {
      ...resolution,
      operationKey: randomUUID(),
      inventoryCents: 50,
      periodCents: 150,
      reason: 'Corrección documentada',
    };
    service.recordCostReview(corrected, actor);
    expect(service.detail(invoice.id).lines[0]).toMatchObject({
      costAdjustment: 'REVIEWED_UNAPPLIED',
      costReview: { inventoryCents: 50, periodCents: 150, reason: corrected.reason },
    });
    new ExpenseService(db).post(
      {
        operationKey: randomUUID(),
        businessDate: '2026-10-01',
        category: 'Servicios',
        description: 'Luz',
        amountCents: 100,
      },
      actor,
    );
    const report = new MonthlyReports(db).month('2026-10');
    expect(report.profitability).toMatchObject({ pendingSupplierCostAdjustments: 1 });
    expect(report.operatingResult?.partial).toBe(true);
    const features = new FeatureService(db);
    features.change(
      {
        expectedRevision: features.status().revision,
        enabled: { SUPPLIERS_PURCHASES: true, SUPPLIER_ACCOUNTS: true, PURCHASE_INVOICING: true },
      },
      actor,
    );
    db.prepare('UPDATE supplier_invoices SET balance_cents=0 WHERE id=?').run(invoice.id);
    expect(() =>
      features.change(
        { expectedRevision: features.status().revision, enabled: { PURCHASE_INVOICING: false } },
        actor,
      ),
    ).toThrow(/ajustes de costo/i);
    const balance = db
      .prepare('SELECT revision FROM inventory_balances WHERE product_id=?')
      .get(product.id) as { revision: number };
    const settlement = {
      operationKey: randomUUID(),
      invoiceLineId: invoiceLine.id,
      expectedDifferenceCents: 200,
      expectedStockRevision: balance.revision,
      expectedCostRevision: 0,
      confirmedInventoryValueCents: 1080,
      reason: 'Valuación verificada físicamente',
    };
    expect(() =>
      service.settleInventoryValue(
        { ...settlement, expectedStockRevision: balance.revision + 1 },
        actor,
      ),
    ).toThrow(/stock cambió/i);
    expect(() =>
      service.settleInventoryValue({ ...settlement, expectedCostRevision: 9 }, actor),
    ).toThrow(/costo cambió/i);
    expect(() => service.settleInventoryValue(settlement, { ...actor, role: 'SELLER' })).toThrow(
      /permiso/i,
    );
    const settled = service.settleInventoryValue(settlement, actor);
    expect(service.settleInventoryValue(settlement, actor)).toEqual(settled);
    expect(() =>
      service.settleInventoryValue({ ...settlement, confirmedInventoryValueCents: 1090 }, actor),
    ).toThrow();
    expect(() =>
      service.settleInventoryValue({ ...settlement, operationKey: randomUUID() }, actor),
    ).toThrow(/ya fue confirmada/i);
    expect(() =>
      service.recordCostReview({ ...resolution, operationKey: randomUUID() }, actor),
    ).toThrow(/ya fue confirmada/i);
    expect(service.detail(invoice.id).lines[0]?.costAdjustment).toBe(
      'INVENTORY_VALUED_PERIOD_PENDING',
    );
    expect(costs.get(product.id)).toMatchObject({ unitCostCents: 108, coveredQuantityBase: 10 });
    expect(stock.get(product.id).quantityBase).toBe(10);
    expect(new MonthlyReports(db).month('2026-10').operatingResult?.partial).toBe(true);
    expect(costs.get(product.id)?.unitCostCents).toBe(108);
    expect(
      db
        .prepare(
          "SELECT COUNT(*) n FROM audit_events WHERE operation='supplierInvoices.costReview'",
        )
        .get(),
    ).toEqual({ n: 2 });
    expect(db.prepare('SELECT COUNT(*) n FROM invoice_receipt_allocations').get()).toEqual({
      n: 1,
    });
  } finally {
    db.close();
  }
});
