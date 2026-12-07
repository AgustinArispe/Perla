import { randomUUID } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { DraftRepository } from '../../src/worker/drafts';
import { SalesService } from '../../src/worker/sales/service';
import { ReturnService } from '../../src/worker/returns/service';
import { AuthService } from '../../src/worker/auth/service';
import { FiscalService } from '../../src/server/fiscal/service';
import type { FiscalRow, FiscalView } from '../../src/shared/fiscal';
import { PDFDocument } from 'pdf-lib';
it('recupera un CAE después de perder la respuesta y vincula la nota de crédito sin duplicar emisión', async () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      username: 'duena',
      name: 'Dueña',
      password: 'Prueba-Fiscal-2026!',
    }).user;
    const catalog = new CatalogRepository(db),
      stock = new StockService(db, catalog),
      sales = new SalesService(db, catalog, stock, new DraftRepository(db));
    const p = catalog.save({
      sku: 'F',vatRateId:5,
      name: 'Producto fiscal',
      barcode: null,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 12100,
      trackStock: false,
      active: true,
      minStockBase: 0,
    });
    const sale = sales.complete(
      {
        checkoutKey: randomUUID(),
        discount: { type: 'NONE' },
        payments: [{ method: 'TRANSFER', amountCents: 24200 }],
        lines: [
          {
            lineId: randomUUID(),
            productId: p.id,
            quantityBase: 2,
            expectedPriceCents: p.priceCents,
            expectedProductRevision: p.revision,
          },
        ],
      },
      actor,
    );
    const authorization = { cae: '76123456789012', expires: '20261215' };
    const gateway = {
      last: vi.fn(async () => 10),
      issue: vi.fn(async () => authorization),
      lookup: vi.fn(async () => authorization),
    };
    const service = new FiscalService(db, gateway),
      call = (action: string, input: unknown) => service.execute(actor, action, input);
    await call('configure', {
      name: 'Ejemplo',
      cuit: '20123456786',
      start: '2020-01-01',
      address: 'Centro 123',
      iibb: 'Exento',
      point: 3,
      tax: 'RI',
      environment: 'homologacion',
      enabled: true,
    });
    const receiver = {
      condition: 5,
      docType: 99,
      doc: '0',
      name: 'Consumidor final',
      address: 'NR',
    };
    db.prepare('UPDATE products SET vat_rate_id=4 WHERE id=?').run(p.id);
    expect(await call('lines',sale.id)).toMatchObject([{vatRateId:5}]);
    const row = (await call('draft', {
      sourceId: sale.id,
      receiver,
      rateIds: {},
    })) as FiscalRow;
    expect(row.payload.vat).toEqual([{ id: 5, base: 20000, tax: 4200 }]);
    gateway.issue.mockRejectedValueOnce(new Error('respuesta perdida'));
    await expect(call('issue', row.id)).rejects.toThrow();
    const ok = (await call('issue', row.id)) as FiscalRow;
    expect(ok).toMatchObject({ state: 'AUTORIZADA', number: 11, cae: authorization.cae });
    await call('issue', row.id);
    expect(gateway.issue).toHaveBeenCalledTimes(1);
    const pdf = (await call('pdf', row.id)) as { base64: string };
    expect((await PDFDocument.load(Buffer.from(pdf.base64, 'base64'))).getPageCount()).toBe(1);
    const ret = new ReturnService(db, stock, sales).confirm(
      {
        saleId: sale.id,
        reason: 'Devolución parcial',
        operationKey: randomUUID(),
        refundMethod: 'TRANSFER',
        items: [{ saleItemId: sale.items[0]!.id, quantityBase: 1, disposition: 'NONE' }],
      },
      actor,
    );
    const credit = (await call('draft', { sourceId: ret.id, receiver, rateIds: {} })) as FiscalRow;
    const invoices = await call('view', {documentKind:'INVOICE'}) as FiscalView;
    const credits = await call('view', {documentKind:'CREDIT'}) as FiscalView;
    expect(invoices.invoices.map(document => document.id)).toEqual([row.id]);
    expect(credits.invoices.map(document => document.id)).toEqual([credit.id]);
    expect(credit.payload).toMatchObject({
      type: 8,
      assoc: { type: 6, number: 11 },
      vat: [{ id: 5, base: 10000, tax: 2100 }],
    });
    db.prepare("UPDATE commercial_plan SET plan='NEGRA'").run();
    await expect(call('issue', credit.id)).rejects.toThrow(/Blanca/);
  } finally {
    db.close();
  }
});
