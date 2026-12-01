import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { FeatureService } from '../../src/worker/features/service';

test('no oculta recuperos de proveedor pendientes al desactivar', () => {
  const db = openDatabase(':memory:');
  try {


    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      'INSERT INTO parties(id,name,search_name,is_supplier,created_at_utc,updated_at_utc) VALUES(?,?,?,1,?,?)',
    ).run(partyId, 'Proveedor', 'proveedor', new Date().toISOString(), new Date().toISOString());
    db.prepare(
      "INSERT INTO supplier_returns(id,supplier_id,status,reason,operation_key,payload_hash,actor_user_id,created_at_utc) VALUES(?,?,'SENT','Roto',?,'hash',?,?)",
    ).run(randomUUID(), partyId, randomUUID(), actor.id, new Date().toISOString());
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES('SUPPLIER_RETURNS',1,'ACTIVE',?)",
    ).run(new Date().toISOString());
    db.prepare(
      "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key IN ('SUPPLIERS_PURCHASES','SUPPLIER_ACCOUNTS')",
    ).run();
    const features = new FeatureService(db);
    const input = {
      expectedRevision: features.status().revision,
      enabled: { SUPPLIER_RETURNS: false },
    };
    expect(features.preview(input, actor).pending).toEqual(
      expect.arrayContaining([expect.objectContaining({ feature: 'SUPPLIER_RETURNS', count: 1 })]),
    );
    expect(() => features.change(input, actor)).toThrow('pendientes');
    expect(features.status().enabled.SUPPLIER_RETURNS).toBe(true);
    const closing = features.change(
      {
        expectedRevision: input.expectedRevision,
        enabled: {},
        modes: { SUPPLIER_RETURNS: 'CLOSING' },
      },
      actor,
    );
    expect(closing.features.find((f) => f.key === 'SUPPLIER_RETURNS')?.mode).toBe('CLOSING');
    expect(() => features.assertOperation('supplierReturns.create', actor.role)).toThrow(
      'desactivada',
    );
    expect(() =>
      features.assertOperation('supplierReturns.creditBalance', actor.role),
    ).not.toThrow();
    expect(() =>
      features.change(
        { expectedRevision: closing.revision, enabled: {}, modes: { SUPPLIER_RETURNS: 'OFF' } },
        actor,
      ),
    ).toThrow('pendientes');
  } finally {
    db.close();
  }
});
