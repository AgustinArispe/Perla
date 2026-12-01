import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SupplierReturnsService } from '../../src/worker/supplier-returns/service';
import { LotService } from '../../src/worker/lots/service';
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { SupplierAccountService } from '../../src/worker/supplier-accounts/service-v45-draft';
import { CashService } from '../../src/worker/operations/cash';
import { PeriodLockService } from '../../src/worker/accounts/period-locks';
import { Application } from '../../src/worker/application';
import { InstallmentService } from '../../src/worker/accounts/installments';
import { exportExcel } from '../../src/server/excel';
import ExcelJS from 'exceljs';

test('borrador de devolución valida origen y reintentos sin modificar stock', async () => {
  const db = openDatabase(':memory:');
  try {





    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    });
    const actor = grant.user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'DEV-01',
      barcode: null,
      name: 'Producto prueba',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const stock = new StockService(db, catalog);
    stock.opening({
      productId: product.id,
      countedBase: 0,
      reason: 'Stock inicial',
      operationKey: randomUUID(),
      expectedRevision: 0,
      expectedProductRevision: product.revision,
    });
    const purchaseService = new PurchaseService(db, catalog, stock, () => true);
    const supplier = purchaseService.saveSupplier({ name: 'Proveedor prueba' });
    const other = purchaseService.saveSupplier({ name: 'Otro proveedor' });
    const purchase = purchaseService.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: catalog.get(product.id).revision,
            quantityBase: 10,
            unitCostCents: 100,
          },
        ],
      },
      actor,
    );
    const item = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(purchase.id) as { id: string };
    const service = new SupplierReturnsService(db);
    const input = {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      reason: 'Mercadería dañada',
      lines: [{ purchaseItemId: item.id, quantityBase: 3 }],
    };
    const first = service.createDraft(input, actor);
    expect(service.createDraft(input, actor)).toEqual(first);
    expect(
      db
        .prepare(
          "SELECT COUNT(*) n FROM audit_events WHERE operation='supplierReturns.createDraft' AND entity_id=?",
        )
        .get(first.id),
    ).toEqual({ n: 1 });
    expect(() =>
      service.createDraft(
        { ...input, operationKey: randomUUID(), lines: [input.lines[0], input.lines[0]] },
        actor,
      ),
    ).toThrow();
    expect(() => service.createDraft({ ...input, reason: 'Otro motivo' }, actor)).toThrow();
    expect(() =>
      service.createDraft({ ...input, operationKey: randomUUID(), supplierId: other.id }, actor),
    ).toThrow();
    expect(() =>
      service.createDraft(
        {
          ...input,
          operationKey: randomUUID(),
          lines: [{ purchaseItemId: item.id, quantityBase: 11 }],
        },
        actor,
      ),
    ).toThrow();
    expect(
      db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id),
    ).toEqual({ quantity_base: 10 });
    const cancel = {
      returnId: first.id,
      expectedRevision: 1,
      operationKey: randomUUID(),
      reason: 'Carga equivocada',
    };
    expect(service.cancelDraft(cancel, actor)).toEqual({
      id: first.id,
      status: 'CANCELLED',
      revision: 2,
    });
    expect(service.cancelDraft(cancel, actor)).toEqual({
      id: first.id,
      status: 'CANCELLED',
      revision: 2,
    });
    expect(() => service.cancelDraft({ ...cancel, operationKey: randomUUID() }, actor)).toThrow();
    const sentDraft = service.createDraft({ ...input, operationKey: randomUUID() }, actor);
    const location = db.prepare('SELECT id FROM locations WHERE is_default=1').get() as {
      id: string;
    };
    const send = {
      returnId: sentDraft.id,
      locationId: location.id,
      expectedRevision: 1,
      operationKey: randomUUID(),
    };
    const lock = new PeriodLockService(db);
    lock.close({ through: '9999-12-31', expectedRevision: 0 }, actor);
    expect(() => service.send(send, actor)).toThrow('período está cerrado');
    expect(db.prepare('SELECT status FROM supplier_returns WHERE id=?').get(sentDraft.id)).toEqual({
      status: 'DRAFT',
    });
    lock.reopen({ expectedRevision: 1, reason: 'Prueba de devolución' }, actor);
    expect(service.send(send, actor)).toEqual({ id: sentDraft.id, status: 'SENT', revision: 2 });
    const exportResult = await exportExcel(
      db,
      { dataset: 'supplierReturnPending', filters: { supplierId: supplier.id } },
      (operation, payload) => {
        if (operation === 'settings.get') return { businessName: 'Perla' };
        if (operation === 'supplierReturns.list')
          return service.list(payload as Parameters<typeof service.list>[0], actor);
        throw new Error(`Operación inesperada: ${operation}`);
      },
    );
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(exportResult.content as never);
    expect(book.getWorksheet('Recuperos pendientes')?.getCell('G2').value).toBe(3);
    expect(service.detail(sentDraft.id, actor)).toMatchObject({
      id: sentDraft.id,
      supplierId: supplier.id,
      status: 'SENT',
      lines: [
        expect.objectContaining({ purchaseItemId: item.id, quantityBase: 3, remainingBase: 3 }),
      ],
    });
    expect(
      service.list({ supplierId: supplier.id, status: 'SENT', limit: 1 }, actor).items[0]?.id,
    ).toBe(sentDraft.id);
    expect(() => service.detail(sentDraft.id, { ...actor, role: 'SELLER' })).toThrow('permiso');
    expect(() => service.list({ supplierId: supplier.id, cursor: 'no-valido' }, actor)).toThrow(
      'Cursor',
    );
    const page = service.list({ supplierId: supplier.id, limit: 1 }, actor);
    expect(page.nextCursor).not.toBeNull();
    expect(
      service.list({ supplierId: supplier.id, limit: 1, cursor: page.nextCursor! }, actor).items[0]
        ?.id,
    ).not.toBe(page.items[0]?.id);
    expect(service.send(send, actor)).toEqual({ id: sentDraft.id, status: 'SENT', revision: 2 });
    expect(
      db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id),
    ).toEqual({ quantity_base: 7 });
    const excess = service.createDraft(
      {
        ...input,
        operationKey: randomUUID(),
        lines: [{ purchaseItemId: item.id, quantityBase: 8 }],
      },
      actor,
    );
    expect(() =>
      service.send({ ...send, returnId: excess.id, operationKey: randomUUID() }, actor),
    ).toThrow();
    expect(db.prepare('SELECT status FROM supplier_returns WHERE id=?').get(excess.id)).toEqual({
      status: 'DRAFT',
    });
    const sentLine = db
      .prepare('SELECT id FROM supplier_return_lines WHERE return_id=?')
      .get(sentDraft.id) as { id: string };
    const invoice = new SupplierInvoiceService(db).create(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        externalType: 'B',
        externalNumber: '1-12345',
        amountCents: 1000,
      },
      actor,
    );
    const credit = {
      returnLineId: sentLine.id,
      invoiceId: invoice.id,
      operationKey: randomUUID(),
      quantityBase: 1,
      amountCents: 100,
      reason: 'Nota crédito proveedor',
    };
    new InstallmentService(db).schedule(
      { kind: 'INVOICE', obligationId: invoice.id, dueDates: ['2026-11-10', '2026-12-10'] },
      actor,
    );
    expect(service.resolveCredit(credit, actor)).toMatchObject({
      remainingBase: 2,
      invoiceBalanceCents: 900,
    });
    // A confirmed credit remains replayable after closing, but a new credit must
    // not change the invoice or its installments until the period is reopened.
    lock.close({ through: '9999-12-31', expectedRevision: 2 }, actor);
    expect(service.resolveCredit(credit, actor)).toMatchObject({
      remainingBase: 2,
      invoiceBalanceCents: 900,
    });
    expect(() => service.resolveCredit({ ...credit, operationKey: randomUUID() }, actor)).toThrow(
      'período está cerrado',
    );
    expect(
      db.prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?').get(invoice.id),
    ).toEqual({ balance_cents: 900 });
    lock.reopen({ expectedRevision: 3, reason: 'Continuar prueba de devolución' }, actor);
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual([{ balance: 400 }, { balance: 500 }]);
    expect(
      new SupplierAccountService(db, new CashService(db)).detail(supplier.id).returnCredits,
    ).toEqual([expect.objectContaining({ invoiceId: invoice.id, amountCents: 100 })]);
    const replacement = purchaseService.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-02',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: catalog.get(product.id).revision,
            quantityBase: 1,
            unitCostCents: 100,
          },
        ],
      },
      actor,
      'RECEIPT_ONLY',
    );
    const replacementLine = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(replacement.id) as { id: string };
    const replacementInput = {
      returnLineId: sentLine.id,
      replacementItemId: replacementLine.id,
      operationKey: randomUUID(),
      quantityBase: 1,
      reason: 'Reposición recibida',
    };
    expect(service.resolveReplacement(replacementInput, actor)).toMatchObject({ remainingBase: 1 });
    db.exec('SAVEPOINT test_replacement_invoice');
    const invoiceService = new SupplierInvoiceService(db);
    const replacementInvoice = invoiceService.create(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-02',
        externalType: 'B',
        externalNumber: '1-12346',
        amountCents: 100,
        lines: [{ productId: product.id, quantityBase: 1, amountCents: 100 }],
      },
      actor,
    );
    const replacementInvoiceLine = invoiceService.detail(replacementInvoice.id).lines[0]!;
    expect(() =>
      invoiceService.match(
        {
          operationKey: randomUUID(),
          allocations: [
            {
              invoiceLineId: replacementInvoiceLine.id,
              receiptLineId: replacementLine.id,
              quantityBase: 1,
              amountCents: 100,
            },
          ],
        },
        actor,
      ),
    ).toThrow('reposición');
    db.exec('ROLLBACK TO test_replacement_invoice; RELEASE test_replacement_invoice');
    expect(service.detail(sentDraft.id, actor).settlements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'CREDIT', invoiceId: invoice.id, amountCents: 100 }),
        expect.objectContaining({ kind: 'REPLACEMENT', replacementItemId: replacementLine.id }),
      ]),
    );
    expect(service.resolveReplacement(replacementInput, actor)).toMatchObject({ remainingBase: 1 });
    expect(
      db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id),
    ).toEqual({ quantity_base: 8 });
    expect(() =>
      db.prepare('DELETE FROM supplier_return_settlements WHERE invoice_id=?').run(invoice.id),
    ).toThrow();
    expect(service.resolveCredit(credit, actor)).toMatchObject({
      remainingBase: 2,
      invoiceBalanceCents: 900,
    });
    const rejection = {
      returnLineId: sentLine.id,
      operationKey: randomUUID(),
      kind: 'REJECTED' as const,
      quantityBase: 1,
      reason: 'Proveedor rechazó',
    };
    expect(service.resolveNonfinancial(rejection, actor)).toMatchObject({ remainingBase: 1 });
    expect(service.resolveNonfinancial(rejection, actor)).toMatchObject({ remainingBase: 1 });
    expect(() =>
      service.resolveNonfinancial(
        { ...rejection, operationKey: randomUUID(), kind: 'LOSS', reason: 'Pérdida aceptada' },
        { ...actor, role: 'ADMIN' },
      ),
    ).toThrow('dueño');
    const afterRejection = await exportExcel(
      db,
      { dataset: 'supplierReturnPending', filters: { supplierId: supplier.id } },
      (operation, payload) => {
        if (operation === 'settings.get') return { businessName: 'Perla' };
        if (operation === 'supplierReturns.list')
          return service.list(payload as Parameters<typeof service.list>[0], actor);
        throw new Error(`Operación inesperada: ${operation}`);
      },
    );
    const afterBook = new ExcelJS.Workbook();
    await afterBook.xlsx.load(afterRejection.content as never);
    expect(afterBook.getWorksheet('Recuperos pendientes')?.getCell('G2').value).toBe(1);
    expect(() =>
      service.resolveNonfinancial(
        { ...rejection, operationKey: randomUUID(), kind: 'LOSS', quantityBase: 4 },
        actor,
      ),
    ).toThrow();
    expect(
      service.resolveNonfinancial(
        {
          ...rejection,
          operationKey: randomUUID(),
          kind: 'LOSS',
          quantityBase: 1,
          reason: 'Pérdida aceptada',
        },
        actor,
      ),
    ).toMatchObject({ remainingBase: 0 });
    expect(db.prepare('SELECT status FROM supplier_returns WHERE id=?').get(sentDraft.id)).toEqual({
      status: 'CLOSED',
    });
    const closedExport = await exportExcel(
      db,
      { dataset: 'supplierReturnPending', filters: { supplierId: supplier.id } },
      (operation, payload) => {
        if (operation === 'settings.get') return { businessName: 'Perla' };
        if (operation === 'supplierReturns.list')
          return service.list(payload as Parameters<typeof service.list>[0], actor);
        throw new Error(`Operación inesperada: ${operation}`);
      },
    );
    const closedBook = new ExcelJS.Workbook();
    await closedBook.xlsx.load(closedExport.content as never);
    expect(closedBook.getWorksheet('Recuperos pendientes')?.rowCount).toBe(1);
    await expect(
      exportExcel(
        db,
        { dataset: 'supplierReturnPending', filters: { supplierId: supplier.id } },
        () => {
          throw new Error('Sin permiso');
        },
      ),
    ).rejects.toThrow('Sin permiso');
    const nextReturn = service.createDraft(
      {
        ...input,
        operationKey: randomUUID(),
        lines: [{ purchaseItemId: item.id, quantityBase: 1 }],
      },
      actor,
    );
    service.send({ ...send, returnId: nextReturn.id, operationKey: randomUUID() }, actor);
    const nextLine = db
      .prepare('SELECT id FROM supplier_return_lines WHERE return_id=?')
      .get(nextReturn.id) as { id: string };
    const favor = {
      returnLineId: nextLine.id,
      operationKey: randomUUID(),
      quantityBase: 1,
      amountCents: 100,
      reason: 'Crédito reconocido',
    };
    const result = service.resolveCreditBalance(favor, actor);
    expect(service.resolveCreditBalance(favor, actor)).toEqual(result);
    expect(result).toMatchObject({ amountCents: 100, remainingBase: 0 });
    expect(new SupplierAccountService(db, new CashService(db)).detail(supplier.id)).toMatchObject({
      returnCreditBalances: [expect.objectContaining({ id: result.id, balanceCents: 100 })],
    });
    const apply = {
      creditId: result.id,
      invoiceId: invoice.id,
      amountCents: 75,
      operationKey: randomUUID(),
    };
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('SUPPLIER_RETURNS',1,?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run(new Date().toISOString());
    const app = new Application(db, auth);
    expect(
      app.dispatch('supplierReturns.applyCreditBalance', apply, grant.sessionToken),
    ).toMatchObject({
      creditBalanceCents: 25,
      invoiceBalanceCents: 825,
    });
    expect(service.applyCreditBalance(apply, actor)).toMatchObject({
      creditBalanceCents: 25,
      invoiceBalanceCents: 825,
    });
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual([{ balance: 325 }, { balance: 500 }]);
    expect(new SupplierAccountService(db, new CashService(db)).detail(supplier.id)).toMatchObject({
      balanceCents: 825,
      returnCreditBalances: [expect.objectContaining({ id: result.id, balanceCents: 25 })],
    });
    expect(() =>
      service.applyCreditBalance({ ...apply, operationKey: randomUUID(), amountCents: 26 }, actor),
    ).toThrow();
    const reverse = {
      applicationId: service.applyCreditBalance(apply, actor).id,
      operationKey: randomUUID(),
      reason: 'Imputación equivocada',
    };
    expect(() => service.reverseCreditApplication(reverse, { ...actor, role: 'SELLER' })).toThrow();
    expect(
      db
        .prepare(
          'SELECT COUNT(*) n FROM supplier_return_credit_applications WHERE reversed_at_utc IS NOT NULL',
        )
        .get(),
    ).toEqual({
      n: 0,
    });
    expect(service.reverseCreditApplication(reverse, actor)).toMatchObject({
      creditBalanceCents: 100,
      invoiceBalanceCents: 900,
    });
    expect(() =>
      db
        .prepare('UPDATE supplier_return_credit_applications SET amount_cents=1 WHERE id=?')
        .run(reverse.applicationId),
    ).toThrow();
    expect(() =>
      db
        .prepare('UPDATE supplier_return_credit_applications SET reversal_reason=? WHERE id=?')
        .run('Otro motivo', reverse.applicationId),
    ).toThrow();
    expect(() =>
      db
        .prepare('DELETE FROM supplier_return_credit_applications WHERE id=?')
        .run(reverse.applicationId),
    ).toThrow();
    expect(
      db
        .prepare(
          'SELECT balance_cents AS balance FROM obligation_installments WHERE invoice_id=? ORDER BY position',
        )
        .all(invoice.id),
    ).toEqual([{ balance: 400 }, { balance: 500 }]);
    expect(service.creditHistory({ creditId: result.id }, actor)).toMatchObject({
      items: [expect.objectContaining({ id: reverse.applicationId, reversed: true })],
    });
    expect(
      app.dispatch('supplierReturns.creditHistory', { creditId: result.id }, grant.sessionToken),
    ).toMatchObject({
      items: [expect.objectContaining({ id: reverse.applicationId, reversed: true })],
      nextCursor: null,
    });
    expect(() => service.creditHistory({ creditId: result.id, cursor: 'invalid' }, actor)).toThrow(
      'Cursor',
    );
    expect(service.reverseCreditApplication(reverse, actor)).toMatchObject({
      creditBalanceCents: 100,
      invoiceBalanceCents: 900,
    });
    expect(() =>
      service.reverseCreditApplication({ ...reverse, operationKey: randomUUID() }, actor),
    ).toThrow();
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});

test('operaciones de devolución exigen función y rol aun con esquema disponible', () => {
  const db = openDatabase(':memory:');
  try {


    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    });
    const app = new Application(db, auth);
    expect(() => app.dispatch('supplierReturns.locations', {}, grant.sessionToken)).toThrow(
      'desactivada',
    );
    const supplier = new PurchaseService(
      db,
      new CatalogRepository(db),
      new StockService(db, new CatalogRepository(db)),
      () => true,
    ).saveSupplier({ name: 'Proveedor prueba' });
    expect(() =>
      app.dispatch('supplierReturns.list', { supplierId: supplier.id }, grant.sessionToken),
    ).toThrow('todavía no está disponible');
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('SUPPLIER_RETURNS',0,?)",
    ).run(new Date().toISOString());
    expect(
      app.dispatch('supplierReturns.list', { supplierId: supplier.id }, grant.sessionToken),
    ).toEqual({ items: [], nextCursor: null });
    expect(() =>
      app.dispatch(
        'supplierReturns.creditBalance',
        {
          returnLineId: randomUUID(),
          operationKey: randomUUID(),
          quantityBase: 1,
          amountCents: 100,
          reason: 'Saldo a favor',
        },
        grant.sessionToken,
      ),
    ).toThrow('desactivada');
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('SUPPLIER_RETURNS',1,?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
    ).run(new Date().toISOString());
    db.prepare(
      "UPDATE business_features SET enabled=0 WHERE feature_key='LOCATIONS_TRANSFERS'",
    ).run();
    expect(
      (app.dispatch('supplierReturns.locations', {}, grant.sessionToken) as unknown[]).length,
    ).toBeGreaterThan(0);
    expect(
      app.dispatch('supplierReturns.list', { supplierId: supplier.id }, grant.sessionToken),
    ).toEqual({ items: [], nextCursor: null });
  } finally {
    db.close();
  }
});

test('un lote bloqueado recibido puede devolverse sin perder trazabilidad', () => {
  const db = openDatabase(':memory:');
  try {


    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'LOT-DEV',
      barcode: null,
      name: 'Producto lote',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const stock = new StockService(db, catalog);
    stock.opening({
      productId: product.id,
      countedBase: 0,
      reason: 'Stock inicial',
      operationKey: randomUUID(),
      expectedRevision: 0,
      expectedProductRevision: product.revision,
    });
    const lots = new LotService(db);
    lots.enable(product.id, actor);
    const purchases = new PurchaseService(
      db,
      catalog,
      stock,
      () => true,
      lots,
      () => true,
    );
    const supplier = purchases.saveSupplier({ name: 'Proveedor lote' });
    const purchase = purchases.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: catalog.get(product.id).revision,
            quantityBase: 10,
            unitCostCents: 100,
            lots: [
              { code: 'L1', expiresOn: null, quantityBase: 7 },
              { code: 'L2', expiresOn: null, quantityBase: 3 },
            ],
          },
        ],
      },
      actor,
    );
    const lot = lots.list(product.id).find((entry) => entry.code === 'L1')!;
    lots.setBlocked(lot.id, true, actor);
    const item = db
      .prepare('SELECT id FROM purchase_items WHERE purchase_id=?')
      .get(purchase.id) as { id: string };
    const returns = new SupplierReturnsService(db);
    const draft = returns.createDraft(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        reason: 'Lote defectuoso',
        lines: [{ purchaseItemId: item.id, lotId: lot.id, quantityBase: 3 }],
      },
      actor,
    );
    const location = db.prepare('SELECT id FROM locations WHERE is_default=1').get() as {
      id: string;
    };
    returns.send(
      {
        returnId: draft.id,
        locationId: location.id,
        expectedRevision: 1,
        operationKey: randomUUID(),
      },
      actor,
    );
    expect(stock.get(product.id).quantityBase).toBe(7);
    expect(lots.get(lot.id).quantityBase).toBe(4);
    expect(
      db
        .prepare(
          "SELECT delta_base,location_id FROM lot_movements WHERE lot_id=? AND kind='ADJUSTMENT'",
        )
        .get(lot.id),
    ).toEqual({ delta_base: -3, location_id: location.id });
    purchases.receive(
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-01',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            expectedProductRevision: catalog.get(product.id).revision,
            quantityBase: 1,
            unitCostCents: 100,
            lots: [{ code: 'L2', expiresOn: null, quantityBase: 1 }],
          },
        ],
      },
      actor,
    );
    const secondLot = lots.list(product.id).find((entry) => entry.code === 'L2')!;
    const excess = returns.createDraft(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        reason: 'Revisión de lotes',
        lines: [
          { purchaseItemId: item.id, lotId: lot.id, quantityBase: 4 },
          { purchaseItemId: item.id, lotId: secondLot.id, quantityBase: 4 },
        ],
      },
      actor,
    );
    expect(() =>
      returns.send(
        {
          returnId: excess.id,
          locationId: location.id,
          expectedRevision: 1,
          operationKey: randomUUID(),
        },
        actor,
      ),
    ).toThrow('supera');
    expect(stock.get(product.id).quantityBase).toBe(8);
    expect(lots.get(lot.id).quantityBase).toBe(4);
    expect(lots.get(secondLot.id).quantityBase).toBe(4);
    const sentLine = returns.detail(draft.id, actor).lines[0]!;
    const returned = {
      returnLineId: sentLine.id,
      quantityBase: 2,
      reason: 'El proveedor devolvió la mercadería',
      operationKey: randomUUID(),
    };
    const physicalLock = new PeriodLockService(db);
    physicalLock.close({ through: '9999-12-31', expectedRevision: 0 }, actor);
    expect(() => returns.returnPhysical(returned, actor)).toThrow('período está cerrado');
    expect(stock.get(product.id).quantityBase).toBe(8);
    expect(lots.get(lot.id).quantityBase).toBe(4);
    physicalLock.reopen({ expectedRevision: 1, reason: 'Prueba de retorno físico' }, actor);
    const returnedResult = returns.returnPhysical(returned, actor);
    expect(returns.returnPhysical(returned, actor)).toEqual(returnedResult);
    expect(stock.get(product.id).quantityBase).toBe(10);
    expect(lots.get(lot.id).quantityBase).toBe(6);
    physicalLock.close({ through: '9999-12-31', expectedRevision: 2 }, actor);
    expect(returns.returnPhysical(returned, actor)).toEqual(returnedResult);
    expect(() =>
      returns.returnPhysical({ ...returned, operationKey: randomUUID(), quantityBase: 1 }, actor),
    ).toThrow('período está cerrado');
    physicalLock.reopen({ expectedRevision: 3, reason: 'Continuar retorno físico' }, actor);
    expect(returns.detail(draft.id, actor).lines[0]!.remainingBase).toBe(1);
    expect(() =>
      returns.returnPhysical({ ...returned, operationKey: randomUUID(), quantityBase: 2 }, actor),
    ).toThrow();
    expect(() => returns.returnPhysical({ ...returned, quantityBase: 1 }, actor)).toThrow('clave');
    const resent = returns.createDraft(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        reason: 'Nuevo envío',
        lines: [{ purchaseItemId: item.id, lotId: lot.id, quantityBase: 2 }],
      },
      actor,
    );
    expect(
      returns.send(
        {
          returnId: resent.id,
          locationId: location.id,
          expectedRevision: 1,
          operationKey: randomUUID(),
        },
        actor,
      ).status,
    ).toBe('SENT');
    expect(stock.get(product.id).quantityBase).toBe(8);
    returns.returnPhysical({ ...returned, quantityBase: 1, operationKey: randomUUID() }, actor);
    expect(returns.detail(draft.id, actor).status).toBe('CLOSED');
    expect(stock.get(product.id).quantityBase).toBe(9);
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});
