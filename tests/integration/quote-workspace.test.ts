import { expect, test } from 'vitest';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from '../../src/worker/db/connection';
import { PrivateQuotes } from '../../src/worker/commercial-orders/private-quotes';
import { CatalogRepository } from '../../src/worker/products/repository';
import { CustomerService } from '../../src/worker/customers/service';
import { CashService } from '../../src/worker/operations/cash';
import { AuthService } from '../../src/worker/auth/service';
import { FeatureService } from '../../src/worker/features/service';
import { SECONDARY_UNIT_ID } from '../../src/shared/business-units';

test('un borrador privado sobrevive al respaldo, controla revisiones y se confirma una sola vez', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-quote-'));
  let db = openDatabase(join(dir, 'original.sqlite'));
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
      name: 'Jefe',
    });
    const owner = grant.user;
    const catalog = new CatalogRepository(db);
    const product = catalog.save({
      sku: 'P01',
      barcode: null,
      name: 'Tomate',
      saleUnit: 'KG',
      priceCents: 500,
      category: null,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const make = () =>
      new PrivateQuotes(
        db,
        new CatalogRepository(db),
        new CustomerService(db, new CashService(db)),
      );
    let service = make();
    const id = randomUUID(),
      body = {
        source: null,
        validUntil: '2026-12-28',
        conditions: '',
        customerId: null,
        lines: [
          {
            productId: product.id,
            catalogPrice: 500,
            unit: 'KG',
            quantity: '1,5',
            price: '4,50',
            presentation: '',
          },
        ],
      };
    const save = { action: 'save', id, title: 'Costa', revision: 0, body };
    expect(service.run(save, owner)).toMatchObject({ revision: 1 });
    expect(service.run({ ...save, revision: 1 }, owner)).toMatchObject({ revision: 2 });
    expect(() => service.run({ ...save, revision: 1 }, owner)).toThrow(/otra pestaña/);
    const other = { ...owner, id: randomUUID() };
    expect(service.run({ action: 'list' }, other)).toEqual([]);
    expect(() => service.run({ action: 'load', id }, other)).toThrow(/disponible/);
    const flags = new FeatureService(db);
    flags.change(
      { expectedRevision: flags.status().revision, enabled: { BUSINESS_UNITS: true } },
      owner,
    );
    db.prepare('UPDATE users SET business_unit_id=? WHERE id=?').run(SECONDARY_UNIT_ID, owner.id);
    expect(service.run({ action: 'list' }, owner)).toEqual([]);
    expect(() => service.run({ action: 'load', id }, owner)).toThrow(/disponible/);
    db.prepare('UPDATE users SET business_unit_id=NULL WHERE id=?').run(owner.id);
    auth.logout(grant.sessionToken);
    expect(db.prepare('SELECT count(*) n FROM commercial_documents').get()).toEqual({ n: 0 });
    await db.backup(join(dir, 'restored.sqlite'));
    db.close();
    db = openDatabase(join(dir, 'restored.sqlite'));
    const restored = new AuthService(db).login({
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    service = make();
    expect(service.run({ action: 'load', id }, restored)).toMatchObject({
      revision: 2,
      draft: { lines: [{ quantity: '1,5', price: '4,50' }] },
    });
    const confirm = { action: 'confirm', id, revision: 2, operationKey: id, body };
    db.prepare('UPDATE products SET price_cents=600 WHERE id=?').run(product.id);
    expect(() => service.run(confirm, restored)).toThrow(/catálogo/);
    expect(service.run({ action: 'load', id }, restored)).toMatchObject({
      draft: { warnings: [expect.stringMatching(/cambió de precio/)] },
    });
    body.lines[0]!.catalogPrice = 600;
    const result = service.run(confirm, restored) as { id: string };
    expect(service.run(confirm, restored)).toEqual(result);
    expect(service.run({ action: 'list' }, restored)).toEqual([]);
    expect(
      service.run({ action: 'fromDocument', id: result.id, version: true }, restored),
    ).toMatchObject({
      source: { id: result.id, revision: 1 },
      lines: [{ quantity: '1,500', price: '4,50' }],
    });
    expect(
      service.run({ action: 'fromDocument', id: result.id, version: false }, restored),
    ).toMatchObject({ source: null });
    expect(db.prepare('SELECT count(*) n FROM commercial_documents').get()).toEqual({ n: 1 });
    const versionId = randomUUID();
    const version = {
      ...confirm,
      id: versionId,
      operationKey: versionId,
      revision: 0,
      body: { ...body, source: { id: result.id, revision: 1 } },
    };
    const issued = service.run(version, restored);
    expect(service.run(version, restored)).toEqual(issued);
    expect(
      db
        .prepare('SELECT count(*) n FROM commercial_documents WHERE source_version_id=?')
        .get(result.id),
    ).toEqual({ n: 1 });
    expect(() => service.run({ ...save, revision: 0 }, restored)).toThrow(/procesado/);
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    if (db.open) db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
