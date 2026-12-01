import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MIGRATIONS, migrate } from '../../src/worker/db/migrations';
import { AuthService } from '../../src/worker/auth/service';
import { FeatureService } from '../../src/worker/features/service';
import Database from 'better-sqlite3';

describe('actualización de las migraciones pendientes', () => {
  it('aplica la cadena a una base existente, verifica integridad y admite repetirla', () => {
    const db = new Database(':memory:');
    db.pragma('foreign_keys = ON');
    migrate(db, MIGRATIONS.filter((migration) => migration.version <= 44));
    const files = [
      [45, '045_supplier_invoices.sql', true],
      [47, '047_opening_balances.sql', false],
      [48, '048_consultant_role.sql', true],
      [49, '049_commercial_documents_draft.sql', false],
      [50, '050_advances_draft.sql', false],
      [51, '051_supplier_returns_draft.sql', false],
      [52, '052_wholesale_draft.sql', false],
      [53, '053_funds_draft.sql', false],
      [54, '054_commercial_plans_draft.sql', false],
    ] as const;
    const candidate = [
      ...MIGRATIONS.filter((migration) => migration.version <= 44),
      ...files.map(([version, file, rebuild]) => ({
        version,
        sql: readFileSync(`src/worker/db/migrations/${file}`, 'utf8'),
        rebuild,
      })),
    ];
    try {
      const owner = new AuthService(db).bootstrap({
        name: 'Dueña', username: 'jefe', password: 'Prueba-Perla-2026!',
      }).user;
      const previousFeatures = new FeatureService(db).status();
      migrate(db, candidate);
      expect(db.prepare('SELECT username, role FROM users WHERE id = ?').get(owner.id)).toEqual({
        username: 'jefe', role: 'OWNER',
      });
      expect(db.prepare('SELECT plan FROM commercial_plan WHERE id = 1').get()).toEqual({
        plan: 'LEGACY',
      });
      expect(new FeatureService(db).status().enabled).toEqual(previousFeatures.enabled);
      expect(db.pragma('foreign_key_check')).toEqual([]);
      expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
      expect(() => migrate(db, candidate)).not.toThrow();
    } finally {
      db.close();
    }
  });
});
