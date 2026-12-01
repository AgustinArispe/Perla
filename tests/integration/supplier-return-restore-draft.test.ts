import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import Database from 'better-sqlite3';
import { expect, test, vi } from 'vitest';

test('migración 51 y respaldo cifrado conservan devolución y sus referencias', async () => {
  vi.resetModules();
  vi.doMock('../../src/worker/db/migrations', async (importOriginal) => {
    const original = await importOriginal<typeof import('../../src/worker/db/migrations')>();
    const migrations = original.MIGRATIONS.filter((migration) => migration.version <= 51);
    return {
      ...original,
      MIGRATIONS: migrations,
      SCHEMA_VERSION: 51,
      migrate: (database: Parameters<typeof original.migrate>[0], selected = migrations) =>
        original.migrate(database, selected),
    };
  });
  const { openDatabase } = await import('../../src/worker/db/connection');
  const { MIGRATIONS, migrate } = await import('../../src/worker/db/migrations');
  const { AuthService } = await import('../../src/worker/auth/service');
  const { BackupService, recoverDatabaseFromBackup } =
    await import('../../src/server/backups/service');
  const directory = mkdtempSync(join(tmpdir(), 'perla-return-v51-'));
  const path = join(directory, 'active.sqlite');
  const db = openDatabase(path);
  try {
    const actor = new AuthService(db).bootstrap({
      username: 'jefe',
      name: 'Jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    migrate(db, MIGRATIONS);
    const supplier = randomUUID(),
      returnId = randomUUID(),
      now = new Date().toISOString();
    db.prepare(
      'INSERT INTO parties(id,name,search_name,is_supplier,created_at_utc,updated_at_utc) VALUES(?,?,?,1,?,?)',
    ).run(supplier, 'Proveedor', 'proveedor', now, now);
    db.prepare(
      "INSERT INTO supplier_returns(id,supplier_id,status,reason,operation_key,payload_hash,actor_user_id,created_at_utc) VALUES(?,?,'SENT','Roto',?,'hash',?,?)",
    ).run(returnId, supplier, randomUUID(), actor.id, now);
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
        version: 51,
      });
      expect(
        restored
          .prepare('SELECT supplier_id,status FROM supplier_returns WHERE id=?')
          .get(returnId),
      ).toEqual({ supplier_id: supplier, status: 'SENT' });
      expect(restored.pragma('integrity_check', { simple: true })).toBe('ok');
      expect(restored.pragma('foreign_key_check')).toEqual([]);
    } finally {
      restored.close();
    }
  } finally {
    db.close();
    if (directory.startsWith(join(tmpdir(), 'perla-return-v51-')))
      rmSync(directory, { recursive: true, force: true });
    vi.doUnmock('../../src/worker/db/migrations');
    vi.resetModules();
  }
});
