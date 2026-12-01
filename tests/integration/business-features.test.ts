import { expect, test } from 'vitest';
import { randomUUID } from 'node:crypto';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { FeatureService } from '../../src/worker/features/service';
import { Application } from '../../src/worker/application';
import { PeriodLockService } from '../../src/worker/accounts/period-locks';
import { CostService } from '../../src/worker/costs/service';
import { OperationsService } from '../../src/worker/operations/service';
import { LotService } from '../../src/worker/lots/service';

const password = 'Prueba-Perla-2026!';

test('la vista previa informa pendientes al finalizar el cierre de facturas', () => {
  const f = fixture();
  try {
    f.db
      .prepare(
        `INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc)
      VALUES ('PURCHASE_INVOICING',0,'CLOSING','2026-11-02T00:00:00Z')
      ON CONFLICT(feature_key) DO UPDATE SET enabled=0,mode='CLOSING'`,
      )
      .run();
    Object.assign(f.features, {
      pendingSeparateReceipts: () => 2,
      pendingSupplierInvoices: () => 1,
    });
    const before = f.features.status();
    const preview = f.features.preview(
      { expectedRevision: before.revision, enabled: {}, modes: { PURCHASE_INVOICING: 'OFF' } },
      f.owner,
    );
    expect(preview.pending).toContainEqual({
      feature: 'PURCHASE_INVOICING',
      count: 2,
      description: 'Recepciones pendientes de facturar',
    });
    expect(preview.pending).toContainEqual({
      feature: 'PURCHASE_INVOICING',
      count: 1,
      description: 'Facturas pendientes de pago o conciliación',
    });
  } finally {
    f.db.close();
  }
});

test('una función de anticipos ya activa no impide cambiar otras funciones', () => {
  const f = fixture();
  try {
    f.db
      .prepare(
        "UPDATE business_features SET enabled=1 WHERE feature_key IN ('CUSTOMERS','CUSTOMER_CREDIT')",
      )
      .run();
    f.db
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES ('CUSTOMER_ADVANCES',1,'ACTIVE','2026-11-02T00:00:00Z') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
      )
      .run();
    const before = f.features.status();
    const after = f.features.change(
      { expectedRevision: before.revision, enabled: { RECEIPTS: !before.enabled.RECEIPTS } },
      f.owner,
    );
    expect(after.enabled.CUSTOMER_ADVANCES).toBe(true);
    expect(after.enabled.RECEIPTS).toBe(!before.enabled.RECEIPTS);
  } finally {
    f.db.close();
  }
});

test('reservas y entregas no pueden utilizarse ni activarse por separado sin sus dependencias', () => {
  const f = fixture();
  try {
    const status = f.features.status();
    expect(status.enabled.STOCK_RESERVATIONS).toBe(false);
    expect(status.enabled.PARTIAL_DELIVERIES).toBe(false);
    const preview = f.features.preview(
      {
        expectedRevision: status.revision,
        enabled: { STOCK_RESERVATIONS: true, PARTIAL_DELIVERIES: true },
      },
      f.owner,
    );
    expect(preview.dependencies).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ feature: 'STOCK_RESERVATIONS', requires: 'CUSTOMER_ORDERS' }),
        expect.objectContaining({ feature: 'PARTIAL_DELIVERIES', requires: 'CUSTOMER_ORDERS' }),
      ]),
    );
    expect(() => f.features.assertOperation('commercialOrders.reserve', f.owner.role)).toThrow();
    f.db
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('STOCK_RESERVATIONS',1,?,'ACTIVE')",
      )
      .run(new Date().toISOString());
    expect(() => f.features.assertOperation('commercialOrders.reserve', f.owner.role)).toThrow(
      /pedidos/i,
    );
  } finally {
    f.db.close();
  }
});

test('reservas y entregas se autorizan independientemente en el servidor', () => {
  const f = fixture();
  try {
    const now = new Date().toISOString();
    const activate = f.db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES (?,1,?,'ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
    );
    activate.run('CUSTOMER_ORDERS', now);
    activate.run('STOCK_RESERVATIONS', now);
    expect(() =>
      f.features.assertOperation('commercialOrders.reserve', f.owner.role),
    ).not.toThrow();
    expect(() =>
      f.features.assertOperation('commercialOrders.release', f.owner.role),
    ).not.toThrow();
    expect(() => f.features.assertOperation('commercialOrders.deliver', f.owner.role)).toThrow(
      /desactivada/i,
    );
    f.db
      .prepare(
        "UPDATE business_features SET enabled=0,mode='OFF' WHERE feature_key='STOCK_RESERVATIONS'",
      )
      .run();
    activate.run('PARTIAL_DELIVERIES', now);
    expect(() => f.features.assertOperation('commercialOrders.reserve', f.owner.role)).toThrow(
      /desactivada/i,
    );
    expect(() =>
      f.features.assertOperation('commercialOrders.deliver', f.owner.role),
    ).not.toThrow();
  } finally {
    f.db.close();
  }
});

test('activa todos los bloques registrados desde configuración', () => {
  const f = fixture();
  try {
    const keys = [
      'PRODUCT_PRESENTATIONS',
      'CUSTOMER_PRICE_LISTS',
      'PAYMENT_TERMS',
      'MANUAL_TREASURY',
      'PERIOD_LOCKS',
      'SUPPLIER_RETURNS',
      'OPENING_IMPORTS',
      'CUSTOMER_ADVANCES',
      'SUPPLIER_ADVANCES',
      'QUOTATIONS',
      'CUSTOMER_ORDERS',
      'STOCK_RESERVATIONS',
      'PARTIAL_DELIVERIES',
    ] as const;
    const before = f.features.status();
    for (const key of keys)
      expect(before.features.find((feature) => feature.key === key)?.available).toBe(true);
    const after = f.features.change(
      {
        expectedRevision: before.revision,
        enabled: {
          STOCK_CONTROL: true,
          CUSTOMERS: true,
          CUSTOMER_CREDIT: true,
          SUPPLIERS_PURCHASES: true,
          SUPPLIER_ACCOUNTS: true,
          DELIVERY_NOTES_SALES: true,
          ...Object.fromEntries(keys.map((key) => [key, true])),
        },
      },
      f.owner,
    );
    for (const key of keys) expect(after.enabled[key]).toBe(true);
  } finally {
    f.db.close();
  }
});

test('no habilita presupuestos ni pedidos sin el esquema comercial registrado', () => {
  const f = fixture();
  try {
    f.db.prepare('DELETE FROM schema_migrations WHERE version=49').run();
    const revision = f.features.status().revision;
    expect(() =>
      f.features.change({ expectedRevision: revision, enabled: { QUOTATIONS: true } }, f.owner),
    ).toThrow(/disponible/i);
    expect(() =>
      f.features.change(
        { expectedRevision: revision, enabled: { CUSTOMER_ORDERS: true } },
        f.owner,
      ),
    ).toThrow(/disponible/i);
  } finally {
    f.db.close();
  }
});

test('API de presupuesto no se puede usar mientras la función está apagada', () => {
  const f = fixture();
  try {
    expect(() => f.app.dispatch('commercialQuotes.list', { kind: 'QUOTE' }, f.token)).toThrow(
      /desactivada/i,
    );
  } finally {
    f.db.close();
  }
});

test('vista previa rechaza una selección contradictoria de modo y activación', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    const request = {
      expectedRevision: before.revision,
      enabled: { REPLENISHMENT: true },
      modes: { REPLENISHMENT: 'OFF' as const },
    };
    expect(() => f.features.preview(request, f.owner)).toThrow('no coinciden');
    expect(() => f.features.change(request, f.owner)).toThrow('no coinciden');
    expect(f.features.status()).toEqual(before);
  } finally {
    f.db.close();
  }
});

test('guardar rechaza modo contradictorio de devoluciones sin modificar configuración', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    const request = {
      expectedRevision: before.revision,
      enabled: { SUPPLIER_RETURNS: true },
      modes: { SUPPLIER_RETURNS: 'OFF' as const },
    };
    expect(() => f.features.preview(request, f.owner)).toThrow('no coinciden');
    expect(() => f.features.change(request, f.owner)).toThrow('no coinciden');
    expect(f.features.status()).toEqual(before);
  } finally {
    f.db.close();
  }
});

test('la vista previa detecta dependencias al pedir activar anticipos mediante modo', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    const preview = f.features.preview(
      {
        expectedRevision: before.revision,
        enabled: { CUSTOMERS: false, CUSTOMER_CREDIT: false },
        modes: { CUSTOMER_ADVANCES: 'ACTIVE' },
      },
      f.owner,
    );
    expect(preview.dependencies).toEqual(
      expect.arrayContaining([
        { feature: 'CUSTOMER_ADVANCES', requires: 'CUSTOMERS' },
        { feature: 'CUSTOMER_ADVANCES', requires: 'CUSTOMER_CREDIT' },
      ]),
    );
  } finally {
    f.db.close();
  }
});

test('la vista previa conserva el cierre de anticipos al repetir enabled false', () => {
  const f = fixture();
  try {
    f.db
      .prepare(
        `INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc)
      VALUES ('CUSTOMER_ADVANCES',0,'CLOSING','2026-11-02T00:00:00Z')
      ON CONFLICT(feature_key) DO UPDATE SET enabled=0,mode='CLOSING'`,
      )
      .run();
    // Simulate outstanding advances independently of the still-unregistered migration 050.
    Object.assign(f.features, { pendingAdvances: () => 1 });
    const before = f.features.status();
    const preview = f.features.preview(
      { expectedRevision: before.revision, enabled: { CUSTOMER_ADVANCES: false } },
      f.owner,
    );
    expect(preview.pending.some((item) => item.feature === 'CUSTOMER_ADVANCES')).toBe(false);
  } finally {
    f.db.close();
  }
});

test('la vista previa conserva el cierre de devoluciones al repetir enabled false', () => {
  const f = fixture();
  try {
    f.db
      .prepare(
        `INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc)
      VALUES ('SUPPLIER_RETURNS',0,'CLOSING','2026-11-02T00:00:00Z')
      ON CONFLICT(feature_key) DO UPDATE SET enabled=0,mode='CLOSING'`,
      )
      .run();
    Object.assign(f.features, { pendingSupplierReturns: () => 1 });
    const before = f.features.status();
    const preview = f.features.preview(
      { expectedRevision: before.revision, enabled: { SUPPLIER_RETURNS: false } },
      f.owner,
    );
    expect(preview.pending.some((item) => item.feature === 'SUPPLIER_RETURNS')).toBe(false);
  } finally {
    f.db.close();
  }
});

test('la vista previa conserva el cierre de reposición al repetir enabled false', () => {
  const f = fixture();
  try {
    f.db
      .prepare(
        `INSERT INTO parties(id,name,search_name,active,revision,is_customer,is_supplier,created_at_utc,updated_at_utc)
      VALUES ('supplier-preview','Proveedor','proveedor',1,1,0,1,'2026-01-01','2026-01-01')`,
      )
      .run();
    const location = f.db.prepare('SELECT id FROM locations LIMIT 1').get() as { id: string };
    f.db
      .prepare(
        `INSERT INTO replenishment_orders(id,number,supplier_id,location_id,status,revision,actor_user_id,created_at_utc)
      VALUES ('order-preview',1,'supplier-preview',?,'ORDERED',1,?,'2026-01-01')`,
      )
      .run(location.id, f.owner.id);
    f.db
      .prepare(
        `UPDATE business_features SET enabled=0,mode='CLOSING' WHERE feature_key='REPLENISHMENT'`,
      )
      .run();
    const before = f.features.status();
    const preview = f.features.preview(
      { expectedRevision: before.revision, enabled: { REPLENISHMENT: false } },
      f.owner,
    );
    expect(preview.pending.some((item) => item.feature === 'REPLENISHMENT')).toBe(false);
  } finally {
    f.db.close();
  }
});

test('no se puede apagar Lotes mientras un producto tiene control habilitado', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    const active = f.features.change(
      { expectedRevision: before.revision, enabled: { LOTS: true } },
      f.owner,
    );
    const product = f.app.dispatch(
      'products.save',
      {
        sku: 'LOT-SAFETY',
        barcode: null,
        name: 'Producto con lote',
        category: null,
        saleUnit: 'UNIT',
        priceCents: 100,
        active: true,
        trackStock: true,
        minStockBase: 0,
      },
      f.token,
    ) as { id: string; revision: number };
    f.app.dispatch(
      'stock.opening',
      {
        productId: product.id,
        countedBase: 0,
        expectedRevision: 0,
        expectedProductRevision: product.revision,
        reason: 'Conteo inicial',
        operationKey: randomUUID(),
      },
      f.token,
    );
    new LotService(f.db).enable(product.id, f.owner);
    const request = { expectedRevision: active.revision, enabled: { LOTS: false } };
    expect(f.features.preview(request, f.owner).pending).toContainEqual({
      feature: 'LOTS',
      count: 1,
      description: 'Productos con control de lotes activo',
    });
    expect(() => f.features.change(request, f.owner)).toThrow('lotes');
    expect(f.features.status().enabled.LOTS).toBe(true);
    const stockRequest = { expectedRevision: active.revision, enabled: { STOCK_CONTROL: false } };
    expect(f.features.preview(stockRequest, f.owner).pending).toContainEqual({
      feature: 'STOCK_CONTROL',
      count: 1,
      description: 'Productos con control de lotes activo',
    });
    expect(() => f.features.change(stockRequest, f.owner)).toThrow('lotes');
  } finally {
    f.db.close();
  }
});

test('la vista previa advierte dependencias de una función en cierre', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    const active = f.features.change(
      {
        expectedRevision: before.revision,
        enabled: {
          REPLENISHMENT: true,
          STOCK_CONTROL: true,
          SUPPLIERS_PURCHASES: true,
        },
      },
      f.owner,
    );
    const closing = f.features.change(
      {
        expectedRevision: active.revision,
        enabled: {},
        modes: {
          REPLENISHMENT: 'CLOSING',
        },
      },
      f.owner,
    );
    const preview = f.features.preview(
      {
        expectedRevision: closing.revision,
        enabled: {
          STOCK_CONTROL: false,
        },
      },
      f.owner,
    );
    expect(preview.dependencies).toContainEqual({
      feature: 'REPLENISHMENT',
      requires: 'STOCK_CONTROL',
    });
  } finally {
    f.db.close();
  }
});

test('reposicion en cierre bloquea nuevas sugerencias y permite consultar pendientes', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    const enabled = f.features.change(
      {
        expectedRevision: before.revision,
        enabled: { REPLENISHMENT: true, STOCK_CONTROL: true, SUPPLIERS_PURCHASES: true },
      },
      f.owner,
    );
    const closing = f.features.change(
      { expectedRevision: enabled.revision, enabled: {}, modes: { REPLENISHMENT: 'CLOSING' } },
      f.owner,
    );
    expect(closing.features.find((x) => x.key === 'REPLENISHMENT')?.mode).toBe('CLOSING');
    expect(closing.enabled.REPLENISHMENT).toBe(false);
    expect(() =>
      f.app.dispatch(
        'control.execute',
        { area: 'replenishment', action: 'suggest', input: {} },
        f.token,
      ),
    ).toThrow('desactivada');
    const off = f.features.change(
      { expectedRevision: closing.revision, enabled: {}, modes: { REPLENISHMENT: 'OFF' } },
      f.owner,
    );
    expect(off.features.find((x) => x.key === 'REPLENISHMENT')?.mode).toBe('OFF');
  } finally {
    f.db.close();
  }
});

test('vista previa informa dependencias sin modificar la configuración', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    const preview = f.features.preview(
      {
        expectedRevision: before.revision,
        enabled: { SUPPLIERS_PURCHASES: false, SUPPLIER_ACCOUNTS: true },
      },
      f.owner,
    );
    expect(preview.dependencies).toContainEqual({
      feature: 'SUPPLIER_ACCOUNTS',
      requires: 'SUPPLIERS_PURCHASES',
    });
    expect(
      new OperationsService(f.db).execute(
        'settings.features.preview',
        {
          expectedRevision: before.revision,
          enabled: { SUPPLIERS_PURCHASES: false, SUPPLIER_ACCOUNTS: true },
        },
        f.owner,
      ),
    ).toEqual(preview);
    expect(f.features.status()).toEqual(before);
    expect(() =>
      f.features.preview({ expectedRevision: before.revision - 1, enabled: {} }, f.owner),
    ).toThrow('cambió');
  } finally {
    f.db.close();
  }
});

test('guardar una función sin fila persistida crea su configuración', () => {
  const f = fixture();
  try {
    f.db.prepare("DELETE FROM business_features WHERE feature_key='PREPARED_ORDERS'").run();
    const before = f.features.status();
    expect(before.enabled.PREPARED_ORDERS).toBe(false);
    const after = f.features.change(
      { expectedRevision: before.revision, enabled: { PREPARED_ORDERS: true } },
      f.owner,
    );
    expect(after.enabled.PREPARED_ORDERS).toBe(true);
    expect(f.features.status().enabled.PREPARED_ORDERS).toBe(true);
  } finally {
    f.db.close();
  }
});

function fixture() {
  const db = openDatabase(':memory:');
  const auth = new AuthService(db);
  const grant = auth.bootstrap({ name: 'Dueña', username: 'jefe', password });
  return {
    db,
    auth,
    app: new Application(db, auth),
    features: new FeatureService(db),
    owner: grant.user,
    token: grant.sessionToken,
  };
}

test('editar unidad conserva el costo ante conflicto y respeta cierre', () => {
  const f = fixture();
  try {
    const input = {
      sku: 'UNIT-TEST',
      barcode: null,
      name: 'Servicio',
      category: null,
      saleUnit: 'UNIT' as const,
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    };
    const product = f.app.dispatch('products.save', input, f.token) as {
      id: string;
      revision: number;
    };
    const costs = new CostService(f.db);
    costs.setReference({ productId: product.id, expectedRevision: 0, unitCostCents: 50 }, f.owner);
    const edit = {
      ...input,
      id: product.id,
      expectedRevision: product.revision + 1,
      saleUnit: 'KG' as const,
    };
    expect(() => f.app.dispatch('products.save', edit, f.token)).toThrow();
    expect(costs.get(product.id)?.unitCostCents).toBe(50);
    const locks = new PeriodLockService(f.db);
    locks.close({ through: '9999-12-31', expectedRevision: 0 }, f.owner);
    expect(() =>
      f.app.dispatch('products.save', { ...edit, expectedRevision: product.revision }, f.token),
    ).toThrow(/cerrado/);
    expect(costs.get(product.id)?.unitCostCents).toBe(50);
  } finally {
    f.db.close();
  }
});

test('devoluciones a proveedor no se pueden activar sin migración registrada', () => {
  const f = fixture();
  try {
    f.db.prepare('DELETE FROM schema_migrations WHERE version=51').run();
    const status = f.features.status();
    expect(status.enabled.SUPPLIER_RETURNS).toBe(false);
    expect(() =>
      f.features.change(
        {
          expectedRevision: status.revision,
          enabled: { SUPPLIER_RETURNS: true, SUPPLIERS_PURCHASES: true, SUPPLIER_ACCOUNTS: true },
        },
        f.owner,
      ),
    ).toThrow(/disponible/i);
    expect(() =>
      f.app.dispatch('supplierReturns.list', { supplierId: randomUUID() }, f.token),
    ).toThrow('todavía no está disponible');
  } finally {
    f.db.close();
  }
});

test('la importación ampliada permanece apagada sin migración registrada', () => {
  const f = fixture();
  try {
    f.db.prepare('DELETE FROM schema_migrations WHERE version=47').run();
    const status = f.features.status();
    expect(status.enabled.OPENING_IMPORTS).toBe(false);
    expect(() =>
      f.features.change(
        { expectedRevision: status.revision, enabled: { OPENING_IMPORTS: true } },
        f.owner,
      ),
    ).toThrow('todavía');
    expect(f.features.status().enabled.OPENING_IMPORTS).toBe(false);
  } finally {
    f.db.close();
  }
});

test('no permite apagar importación con saldos de apertura pendientes', () => {
  const f = fixture();
  try {
    f.db
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES ('OPENING_IMPORTS',1,'ACTIVE','2026-01-01')",
      )
      .run();
    const party = randomUUID();
    const batch = randomUUID();
    f.db
      .prepare(
        "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,1,0,'2026','2026')",
      )
      .run(party);
    f.db
      .prepare(
        "INSERT INTO import_batches(id,source_name,source_hash,preview_token,operation_key,status,rows_applied,created_at_utc) VALUES (?,'a','hash','token','key','APPLIED',1,'2026')",
      )
      .run(batch);
    f.db
      .prepare(
        "INSERT INTO opening_balances(id,batch_id,row_number,party_id,direction,amount_cents,balance_cents,business_date) VALUES (?,?,2,?,'CUSTOMER_CREDIT',100,100,'2026-01-01')",
      )
      .run(randomUUID(), batch, party);
    const change = {
      expectedRevision: f.features.status().revision,
      enabled: { OPENING_IMPORTS: false },
    };
    expect(f.features.preview(change, f.owner).pending).toContainEqual({
      feature: 'OPENING_IMPORTS',
      count: 1,
      description: 'Saldos iniciales pendientes',
    });
    expect(() => f.features.change(change, f.owner)).toThrow('pendientes');
  } finally {
    f.db.close();
  }
});

test('el jefe cambia tablero y comprobantes juntos con la revisión vigente', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    const after = f.features.change(
      {
        expectedRevision: before.revision,
        enabled: {
          STOCK_CONTROL: true,
          MONTHLY_DASHBOARD: false,
          RECEIPTS: false,
          PRODUCT_LABELS: true,
        },
      },
      f.owner,
    );
    expect(after.enabled.MONTHLY_DASHBOARD).toBe(false);
    expect(after.enabled.RECEIPTS).toBe(false);
    expect(after.revision).toBe(before.revision + 1);
  } finally {
    f.db.close();
  }
});

test('el tablero apagado rechaza el acceso directo y Caja puede seguir cerrando ventas', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    f.features.change(
      { expectedRevision: before.revision, enabled: { MONTHLY_DASHBOARD: false } },
      f.owner,
    );
    expect(() => f.app.dispatch('dashboard.monthly', { month: '2026-10' }, f.token)).toThrow(
      'desactivada',
    );
    const product = f.app.dispatch(
      'products.save',
      {
        sku: 'FILET-01',
        barcode: '7791234567890',
        name: 'Filet de merluza',
        category: null,
        saleUnit: 'UNIT',
        priceCents: 1800,
        active: true,
        trackStock: false,
        minStockBase: 0,
      },
      f.token,
    ) as { id: string; revision: number; priceCents: number };
    expect(
      f.app.dispatch(
        'sales.complete',
        {
          checkoutKey: randomUUID(),
          lines: [
            {
              lineId: randomUUID(),
              productId: product.id,
              quantityBase: 1,
              expectedProductRevision: product.revision,
              expectedPriceCents: product.priceCents,
            },
          ],
          discount: { type: 'NONE' },
          payments: [{ method: 'CASH', amountCents: product.priceCents }],
        },
        f.token,
      ),
    ).toMatchObject({ status: 'COMPLETED' });
  } finally {
    f.db.close();
  }
});

test('un cambio con revisión vencida no altera ninguna función', () => {
  const f = fixture();
  try {
    const before = f.features.status();
    expect(() =>
      f.features.change(
        { expectedRevision: before.revision - 1, enabled: before.enabled },
        f.owner,
      ),
    ).toThrow('La configuración cambió');
    expect(f.features.status()).toEqual(before);
  } finally {
    f.db.close();
  }
});

test('Costos apagado oculta mantenimiento y al activarlo conserva la referencia', () => {
  const f = fixture();
  try {
    const product = f.app.dispatch(
      'products.save',
      {
        sku: 'COST-01',
        barcode: null,
        name: 'Producto estimado',
        category: null,
        saleUnit: 'UNIT',
        priceCents: 5000,
        active: true,
        trackStock: false,
        minStockBase: 0,
      },
      f.token,
    ) as { id: string };
    expect(() => f.app.dispatch('costs.get', { productId: product.id }, f.token)).toThrow(
      'desactivada',
    );
    const status = f.features.status();
    f.features.change(
      { expectedRevision: status.revision, enabled: { COSTS_MARGIN: true } },
      f.owner,
    );
    expect(
      f.app.dispatch(
        'costs.setReference',
        { productId: product.id, unitCostCents: 2200, expectedRevision: 0 },
        f.token,
      ),
    ).toMatchObject({ unitCostCents: 2200, method: 'REFERENCE' });
    expect(f.app.dispatch('costs.get', { productId: product.id }, f.token)).toMatchObject({
      unitCostCents: 2200,
    });
  } finally {
    f.db.close();
  }
});

test('Compras apagado bloquea nuevas recepciones y conserva el histórico para el jefe', () => {
  const f = fixture();
  try {
    let status = f.features.status();
    f.features.change(
      {
        expectedRevision: status.revision,
        enabled: { SUPPLIERS_PURCHASES: true, STOCK_CONTROL: false },
      },
      f.owner,
    );
    const supplier = f.app.dispatch('suppliers.save', { name: 'Proveedor histórico' }, f.token) as {
      id: string;
    };
    const product = f.app.dispatch(
      'products.save',
      {
        sku: 'HIST-01',
        barcode: null,
        name: 'Producto histórico',
        category: null,
        saleUnit: 'UNIT',
        priceCents: 1000,
        active: true,
        trackStock: false,
        minStockBase: 0,
      },
      f.token,
    ) as { id: string; revision: number };
    f.app.dispatch(
      'purchases.receive',
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-02',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            quantityBase: 1,
            unitCostCents: 500,
            expectedProductRevision: product.revision,
          },
        ],
      },
      f.token,
    );
    status = f.features.status();
    f.features.change(
      { expectedRevision: status.revision, enabled: { SUPPLIERS_PURCHASES: false } },
      f.owner,
    );
    expect(f.app.dispatch('purchases.list', { status: 'ALL', limit: 20 }, f.token)).toMatchObject({
      total: 1,
    });
    expect(() => f.app.dispatch('suppliers.save', { name: 'No permitido' }, f.token)).toThrow(
      'desactivada',
    );
    f.auth.saveUser(f.token, {
      name: 'Supervisora',
      username: 'supervisora',
      password: 'Supervisora-2026!',
      role: 'SUPERVISOR',
      active: true,
    });
    const supervisor = f.auth.login({ username: 'supervisora', password: 'Supervisora-2026!' });
    expect(() =>
      f.app.dispatch('purchases.list', { status: 'ALL', limit: 20 }, supervisor.sessionToken),
    ).toThrow('Solo el jefe');
  } finally {
    f.db.close();
  }
});

test('Cuenta de proveedores requiere Compras y no oculta saldos pendientes', () => {
  const f = fixture();
  try {
    let status = f.features.status();
    expect(status.enabled.SUPPLIER_ACCOUNTS).toBe(false);
    expect(() =>
      f.features.change(
        { expectedRevision: status.revision, enabled: { SUPPLIER_ACCOUNTS: true } },
        f.owner,
      ),
    ).toThrow('necesita Proveedores');
    status = f.features.status();
    f.features.change(
      {
        expectedRevision: status.revision,
        enabled: {
          SUPPLIERS_PURCHASES: true,
          SUPPLIER_ACCOUNTS: true,
          STOCK_CONTROL: false,
        },
      },
      f.owner,
    );
    const supplier = f.app.dispatch('suppliers.save', { name: 'Cuenta protegida' }, f.token) as {
      id: string;
    };
    const product = f.app.dispatch(
      'products.save',
      {
        sku: 'CTA-01',
        barcode: null,
        name: 'Producto con deuda',
        category: null,
        saleUnit: 'UNIT',
        priceCents: 2000,
        active: true,
        trackStock: false,
        minStockBase: 0,
      },
      f.token,
    ) as { id: string; revision: number };
    f.app.dispatch(
      'purchases.receive',
      {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-05',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            quantityBase: 2,
            unitCostCents: 1000,
            expectedProductRevision: product.revision,
          },
        ],
      },
      f.token,
    );
    expect(
      f.app.dispatch('supplierAccounts.detail', { supplierId: supplier.id }, f.token),
    ).toMatchObject({ balanceCents: 2000 });
    status = f.features.status();
    expect(() =>
      f.features.change(
        { expectedRevision: status.revision, enabled: { SUPPLIER_ACCOUNTS: false } },
        f.owner,
      ),
    ).toThrow('compra pendiente');
  } finally {
    f.db.close();
  }
});

test('Ubicaciones requiere Stock y no se apaga con mercadería en tránsito', () => {
  const f = fixture();
  try {
    let status = f.features.status();
    expect(() =>
      f.features.change(
        {
          expectedRevision: status.revision,
          enabled: { STOCK_CONTROL: false, LOCATIONS_TRANSFERS: true },
        },
        f.owner,
      ),
    ).toThrow('necesita Control de stock');
    status = f.features.status();
    f.features.change(
      {
        expectedRevision: status.revision,
        enabled: { STOCK_CONTROL: true, LOCATIONS_TRANSFERS: true },
      },
      f.owner,
    );
    const product = f.app.dispatch(
      'products.save',
      {
        sku: 'MOD-LOC',
        barcode: null,
        name: 'Producto traslado',
        category: null,
        saleUnit: 'UNIT',
        priceCents: 1000,
        active: true,
        trackStock: true,
        minStockBase: 0,
      },
      f.token,
    ) as { id: string; revision: number };
    f.app.dispatch(
      'stock.opening',
      {
        productId: product.id,
        countedBase: 2,
        expectedRevision: 0,
        expectedProductRevision: product.revision,
        reason: 'Conteo inicial',
        operationKey: randomUUID(),
      },
      f.token,
    );
    const locations = f.app.dispatch('locations.list', {}, f.token) as { id: string }[];
    const destination = f.app.dispatch(
      'locations.save',
      { name: 'Segundo local', code: 'SEGUNDO', active: true },
      f.token,
    ) as { id: string };
    const transfer = f.app.dispatch(
      'transfers.dispatch',
      {
        operationKey: randomUUID(),
        fromLocationId: locations[0]!.id,
        toLocationId: destination.id,
        items: [{ productId: product.id, quantityBase: 1 }],
      },
      f.token,
    ) as { id: string; revision: number };
    status = f.features.status();
    expect(() =>
      f.features.change(
        { expectedRevision: status.revision, enabled: { LOCATIONS_TRANSFERS: false } },
        f.owner,
      ),
    ).toThrow('traslado en tránsito');
    const closing = f.features.change(
      { expectedRevision: status.revision, enabled: {}, modes: { LOCATIONS_TRANSFERS: 'CLOSING' } },
      f.owner,
    );
    expect(closing.features.find((x) => x.key === 'LOCATIONS_TRANSFERS')?.mode).toBe('CLOSING');
    expect(() => f.app.dispatch('transfers.dispatch', {}, f.token)).toThrow();
    expect(() =>
      f.features.change(
        { expectedRevision: closing.revision, enabled: {}, modes: { LOCATIONS_TRANSFERS: 'OFF' } },
        f.owner,
      ),
    ).toThrow('tránsito');
    f.app.dispatch(
      'transfers.cancel',
      { transferId: transfer.id, reason: 'Cierre de traslados', operationKey: randomUUID() },
      f.token,
    );
    expect(
      f.features.change(
        { expectedRevision: closing.revision, enabled: {}, modes: { LOCATIONS_TRANSFERS: 'OFF' } },
        f.owner,
      ).enabled.LOCATIONS_TRANSFERS,
    ).toBe(false);
  } finally {
    f.db.close();
  }
});
