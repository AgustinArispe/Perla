import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import { expect, test, vi } from 'vitest';
import Database from 'better-sqlite3';

test('respaldo cifrado y restore validan esquema 45 y sus importes en entorno aislado', async () => {
  vi.resetModules();
  vi.doMock('../../src/worker/db/migrations', async (importOriginal) => {
    const original = await importOriginal<typeof import('../../src/worker/db/migrations')>();
    const migrations = original.MIGRATIONS.filter((migration) => migration.version <= 45);
    return {
      ...original,
      MIGRATIONS: migrations,
      SCHEMA_VERSION: 45,
      migrate: (database: Parameters<typeof original.migrate>[0], selected = migrations) =>
        original.migrate(database, selected),
    };
  });
  const { openDatabase } = await import('../../src/worker/db/connection');
  const { MIGRATIONS, migrate } = await import('../../src/worker/db/migrations');
  const { AuthService } = await import('../../src/worker/auth/service');
  const { BackupService, recoverDatabaseFromBackup } =
    await import('../../src/server/backups/service');
  const directory = mkdtempSync(join(tmpdir(), 'perla-invoice-v45-'));
  const path = join(directory, 'active.sqlite');
  const db = openDatabase(path);
  try {
    const user = new AuthService(db).bootstrap({
      username: 'jefe',
      name: 'Jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    migrate(db, MIGRATIONS);
    const supplier = randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO parties(id,name,search_name,active,revision,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,?,?,1,1,0,1,?,?)',
    ).run(supplier, 'Proveedor', 'proveedor', now, now);
    db.prepare(
      "INSERT INTO supplier_invoices(id,number,supplier_id,business_date,total_cents,balance_cents,status,operation_key,payload_hash,actor_user_id,created_at_utc) VALUES (?,1,?,'2026-10-01',1000,600,'POSTED',?,'hash',?,?)",
    ).run(randomUUID(), supplier, randomUUID(), user.id, now);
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
    const restored = new Database(restoredPath, { readonly: true, fileMustExist: true });
    try {
      expect(restored.prepare('SELECT MAX(version) version FROM schema_migrations').get()).toEqual({
        version: 45,
      });
      expect(
        restored.prepare('SELECT total_cents,balance_cents FROM supplier_invoices').get(),
      ).toEqual({ total_cents: 1000, balance_cents: 600 });
      expect(restored.pragma('integrity_check', { simple: true })).toBe('ok');
      expect(restored.pragma('foreign_key_check')).toEqual([]);
    } finally {
      restored.close();
    }
  } finally {
    db.close();
    if (directory.startsWith(join(tmpdir(), 'perla-invoice-v45-')))
      rmSync(directory, { recursive: true, force: true });
    vi.doUnmock('../../src/worker/db/migrations');
    vi.resetModules();
  }
});
