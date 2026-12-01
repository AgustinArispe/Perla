import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { expect, test } from 'vitest';
import { PresentationService } from '../../src/worker/products/presentations';
import type { User } from '../../src/shared/auth';

const owner = { id: 'owner', name: 'Dueña', role: 'OWNER', active: true } as User;

test('presentación mantiene revisión y no permite colisiones de códigos', () => {
  const db = new Database(':memory:');
  try {
    db.pragma('foreign_keys = ON');
    db.exec(`CREATE TABLE parties(id TEXT PRIMARY KEY) STRICT; CREATE TABLE products(id TEXT PRIMARY KEY,barcode TEXT,internal_barcode TEXT) STRICT;
      CREATE TABLE sales(id TEXT PRIMARY KEY) STRICT; CREATE TABLE sale_items(id TEXT PRIMARY KEY) STRICT; CREATE TABLE purchase_items(id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE supplier_invoices(id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE expenses(id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE audit_events(id TEXT PRIMARY KEY,operation TEXT,entity_id TEXT,actor_user_id TEXT,actor_name TEXT,created_at_utc TEXT) STRICT;
      INSERT INTO products VALUES('123e4567-e89b-42d3-a456-426614174000','0001',NULL);`);
    db.exec(readFileSync('src/worker/db/migrations/052_wholesale_draft.sql', 'utf8'));
    const service = new PresentationService(db);
    const saved = service.save(
      {
        productId: '123e4567-e89b-42d3-a456-426614174000',
        name: 'Caja 12',
        barcode: '0002',
        factorBase: 12,
        priceCents: 1200,
        active: true,
      },
      owner,
    );
    const updated = service.save(
      {
        id: saved.id,
        expectedRevision: 1,
        productId: saved.productId,
        name: 'Caja 24',
        barcode: '0002',
        factorBase: 24,
        priceCents: 2400,
        active: true,
      },
      owner,
    );
    expect(updated.revision).toBe(2);
    expect(() =>
      service.save(
        {
          id: saved.id,
          expectedRevision: 1,
          productId: saved.productId,
          name: 'Caja',
          barcode: '0001',
          factorBase: 12,
          priceCents: null,
          active: true,
        },
        owner,
      ),
    ).toThrow();
    expect(service.list(saved.productId).items[0]?.factorBase).toBe(24);
    expect(
      db
        .prepare("SELECT COUNT(*) AS n FROM audit_events WHERE operation='presentations.save'")
        .get(),
    ).toEqual({ n: 2 });
    expect(() =>
      service.save(
        {
          productId: saved.productId,
          name: 'No autorizada',
          barcode: null,
          factorBase: 2,
          priceCents: null,
          active: true,
        },
        { ...owner, role: 'SELLER' },
      ),
    ).toThrow('responsable');
  } finally {
    db.close();
  }
});
