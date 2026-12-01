import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { CommercialPlanService } from '../../src/worker/plans/service';
import { FeatureKeySchema } from '../../src/shared/features';
import { FeatureService } from '../../src/worker/features/service';
import { AuthService } from '../../src/worker/auth/service';
import { DeliveryNoteService } from '../../src/worker/delivery-notes/service';
import { ReplenishmentService } from '../../src/worker/control/replenishment';
import { linkSalePayment } from '../../src/worker/funds/link-sale-payment';

test('instalaciones existentes conservan acceso y un descenso no apaga funciones', () => {
  const db = openDatabase(':memory:');
  try {
    const plans = new CommercialPlanService(db);
    expect(plans.status().plan).toBe('LEGACY');
    expect(plans.isAllowed('PARTIAL_DELIVERIES')).toBe(true);
    expect(plans.isAllowed('LOCATIONS_TRANSFERS')).toBe(true);
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES ('LOCATIONS_TRANSFERS',1,'ACTIVE','2026-01-01') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
    ).run();
    expect(() => plans.changeTrusted({ plan: 'NEGRA', expectedRevision: 1 })).toThrow('funciones');
    expect(plans.status()).toMatchObject({ plan: 'LEGACY', revision: 1 });
    const disable = db.prepare(
      "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES (?,0,'OFF','2026-01-01') ON CONFLICT(feature_key) DO UPDATE SET enabled=0,mode='OFF'",
    );
    for (const key of FeatureKeySchema.options) disable.run(key);
    expect(plans.changeTrusted({ plan: 'NEGRA', expectedRevision: 1 }).plan).toBe('NEGRA');
    expect(plans.isAllowed('STOCK_CONTROL')).toBe(true);
    expect(plans.isAllowed('REPLENISHMENT')).toBe(false);
    expect(() => plans.assertAllowed('DELIVERY_NOTES_INTERNAL')).toThrow();
    expect(() => plans.changeTrusted({ plan: 'NACAR', expectedRevision: 1 })).toThrow();
    expect(plans.changeTrusted({ plan: 'NACAR', expectedRevision: 2 }).plan).toBe('NACAR');
    expect(plans.isAllowed('REPLENISHMENT')).toBe(true);
    expect(plans.isAllowed('DELIVERY_NOTES_INTERNAL')).toBe(true);
    expect(plans.isAllowed('QUOTATIONS')).toBe(false);
    expect(plans.changeTrusted({ plan: 'DORADA', expectedRevision: 3 }).plan).toBe('DORADA');
    expect(plans.isAllowed('QUOTATIONS')).toBe(true);
    db.prepare(
      "UPDATE business_features SET enabled=0, mode='CLOSING' WHERE feature_key='SUPPLIER_RETURNS'",
    ).run();
    expect(() => plans.changeTrusted({ plan: 'NACAR', expectedRevision: 4 })).toThrow('cierre');
    expect(plans.status()).toMatchObject({ plan: 'DORADA', revision: 4 });
    expect(
      db.prepare("SELECT mode FROM business_features WHERE feature_key='SUPPLIER_RETURNS'").get(),
    ).toEqual({ mode: 'CLOSING' });
  } finally {
    db.close();
  }
});

test('el plan valida la activación y rechaza operaciones aunque se modifique el flag directamente', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const disable = db.prepare(
      "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES (?,0,'OFF','2026-01-01') ON CONFLICT(feature_key) DO UPDATE SET enabled=0,mode='OFF'",
    );
    for (const key of FeatureKeySchema.options) disable.run(key);
    new CommercialPlanService(db).changeTrusted({ plan: 'NEGRA', expectedRevision: 1 });
    const features = new FeatureService(db);
    const request = {
      expectedRevision: features.status().revision,
      enabled: { DELIVERY_NOTES_INTERNAL: true },
    };
    expect(() => features.preview(request, actor)).toThrow('plan');
    expect(() => features.change(request, actor)).toThrow('plan');
    db.prepare(
      "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key='PROMOTIONS'",
    ).run();
    expect(() => features.assertOperation('promotions.save', 'OWNER')).toThrow('plan');
    db.prepare(
      "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key IN ('DELIVERY_NOTES_INTERNAL','LOCATIONS_TRANSFERS','REPLENISHMENT','STOCK_CONTROL')",
    ).run();
    expect(() => new DeliveryNoteService(db).sources({ kind: 'TRANSFER' }, actor)).toThrow(
      'desactivado',
    );
    expect(() => new ReplenishmentService(db).execute('create', {}, actor)).toThrow('desactivada');
    db.prepare(
      "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key='MANUAL_TREASURY'",
    ).run();
    expect(() =>
      linkSalePayment(
        db,
        { method: 'TRANSFER', fundAccountId: 'fund', amountCents: 100 },
        'payment',
        'operation',
        '2026-10-01',
        actor,
      ),
    ).toThrow('desactivado');
  } finally {
    db.close();
  }
});

test('un administrador inactivo no puede revisar ni cambiar funciones', () => {
  const db = openDatabase(':memory:');
  try {
    const user = new AuthService(db).bootstrap({
      username: 'owner',
      name: 'Dueña',
      password: 'Prueba-Perla-2026!',
    }).user;
    const features = new FeatureService(db);
    const input = { expectedRevision: features.status().revision, enabled: { PROMOTIONS: false } };
    const inactive = { ...user, active: false };
    expect(() => features.preview(input, inactive)).toThrow(/permiso|jefe|administrador/i);
    expect(() => features.change(input, inactive)).toThrow(/permiso|jefe|administrador/i);
  } finally {
    db.close();
  }
});

test.each([
  ['NEGRA', false, false],
  ['NACAR', true, false],
  ['DORADA', true, true],
] as const)('el contrato de %s comunica los derechos sin activar funciones', (plan, locations, quotes) => {
  const db = openDatabase(':memory:');
  try {
    const disable = db.prepare(
      "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES (?,0,'OFF','2026-01-01') ON CONFLICT(feature_key) DO UPDATE SET enabled=0,mode='OFF'",
    );
    for (const key of FeatureKeySchema.options) disable.run(key);
    new CommercialPlanService(db).changeTrusted({ plan, expectedRevision: 1 });
    const status = new FeatureService(db).status();
    expect(status.plan?.code).toBe(plan);
    expect(status.enabled.LOCATIONS_TRANSFERS).toBe(false);
    expect(status.enabled.QUOTATIONS).toBe(false);
    expect(status.features.find((f) => f.key === 'LOCATIONS_TRANSFERS')?.entitled).toBe(locations);
    expect(status.features.find((f) => f.key === 'QUOTATIONS')?.entitled).toBe(quotes);
    expect(status.features.find((f) => f.key === 'QUOTATIONS')?.available).toBe(true);
  } finally {
    db.close();
  }
});

test('un vendedor no puede activar ni revisar cambios de agregados', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({ username: 'owner', name: 'Dueña', password: 'Prueba-Perla-2026!' }).user;
    const seller = { ...owner, role: 'SELLER' as const };
    const features = new FeatureService(db);
    const input = { expectedRevision: features.status().revision, enabled: { STOCK_CONTROL: false } };
    expect(() => features.preview(input, seller)).toThrow(/jefe|administrador/i);
    expect(() => features.change(input, seller)).toThrow(/jefe|administrador/i);
  } finally {
    db.close();
  }
});
