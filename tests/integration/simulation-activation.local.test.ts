import Database from 'better-sqlite3';
import { mkdtempSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { test, expect } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { FeatureService } from '../../src/worker/features/service';
import { CommercialPlanService } from '../../src/worker/plans/service';
import type { User } from '../../src/shared/auth';

test.runIf(process.env.PERLA_RUN_LOCAL_SIMULATION === '1')('activa módulos sobre copia aislada de simulación y conserva datos', async () => {
  const original = new Database(resolve(process.env.PERLA_SIMULATION_DB ?? '.data/five-month-local/pos.sqlite'), { readonly: true, fileMustExist: true });
  const dir = mkdtempSync(resolve('.data/activation-trial-'));
  const candidate = join(dir, 'candidate.sqlite');
  try { await original.backup(candidate); } finally { original.close(); }
  const db = openDatabase(candidate);
  try {
    const snapshot = () => ({
      products: db.prepare('SELECT COUNT(*) n FROM products').get(),
      stock: db.prepare('SELECT product_id,location_id,quantity_base FROM location_inventory_balances ORDER BY product_id,location_id').all(),
      customer: db.prepare('SELECT * FROM customer_receivables ORDER BY customer_id,sale_id').all(),
      supplier: db.prepare('SELECT * FROM supplier_payables ORDER BY supplier_id').all(),
    });
    const before = snapshot();
    const row = db.prepare("SELECT id,username,name,role,active,revision,created_at_utc createdAt,updated_at_utc updatedAt FROM users WHERE role='OWNER' AND active=1 LIMIT 1").get() as User;
    expect(row).toBeTruthy();
    const actor = { ...row, active: true };
    const plans = new CommercialPlanService(db);
    plans.changeTrusted({ plan: 'DORADA', expectedRevision: plans.status().revision });
    const features = new FeatureService(db);
    const status = features.status();
    const enabled = Object.fromEntries(status.features.map(f => [f.key, true]));
    const result = features.change({ expectedRevision: status.revision, enabled }, actor);
    expect(result.features.every(f => f.enabled)).toBe(true);
    expect(snapshot()).toEqual(before);
    expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
    expect(db.pragma('foreign_key_check')).toEqual([]);
    console.log('Simulación activada en copia aislada:', candidate);
  } finally { db.close(); }
}, 120000);
