import { FeatureKeySchema, type FeatureFlags } from '../../src/shared/features';
import { expect, test } from 'vitest';
import { resolveNavigation } from '../../src/renderer/navigation-policy';

test('solo muestra destinos autorizados y retira grupos sin áreas visibles', () => {
  const result = resolveNavigation(new Set(['Compras', 'Controles']), {
    consultant: true,
    desktop: true,
    seller: false,
  });
  expect(result.find((entry) => entry.title === 'Compras')?.areas).toEqual([
    ['Compras', 'Historial'],
  ]);
  expect(result.find((entry) => entry.title === 'Turnos')).toBeUndefined();
  expect(result.some((entry) => entry.title === 'Caja')).toBe(false);
});

test('plan y agregados requiere el mismo acceso a configuración', () => {
  const options = { consultant: false, desktop: false, seller: false };
  expect(
    resolveNavigation(new Set(), options).some((entry) => entry.title === 'Plan y agregados'),
  ).toBe(false);
  expect(
    resolveNavigation(new Set(['Configuración']), options).find(
      (entry) => entry.title === 'Plan y agregados',
    )?.areas,
  ).toEqual([['Configuración', 'Plan y agregados']]);
});

test('agrupa reposición en Stock y remitos en Ventas sin perder destinos autorizados', () => {
  const options = { consultant: false, desktop: false, seller: false };
  const result = resolveNavigation(new Set(['Stock', 'Reposición', 'Histórico', 'Remitos']), options);
  expect(result.find((entry) => entry.title === 'Stock')?.areas).toContainEqual(['Reposición', 'Sugerencias']);
  expect(result.find((entry) => entry.title === 'Ventas')?.areas).toContainEqual(['Remitos', 'Remitos']);
  expect(result.map((entry) => String(entry.title))).not.toContain('Reposición');
  expect(result.map((entry) => String(entry.title))).not.toContain('Remitos');
  const closing = resolveNavigation(new Set(['Reposición']), options);
  expect(closing.find((entry) => entry.title === 'Stock')?.areas).toContainEqual(['Reposición', 'Pedidos a proveedores']);
});


test('los documentos comerciales tienen accesos propios solo con agregado y permiso', () => {
  const options = { consultant: false, desktop: false, seller: false };
  const disabled = resolveNavigation(new Set(['Histórico']), options);
  const features = Object.fromEntries(FeatureKeySchema.options.map(key => [key, key === 'QUOTATIONS' || key === 'CUSTOMER_ORDERS'])) as FeatureFlags;
  const enabled = resolveNavigation(new Set(['Histórico']), { ...options, features });
  expect(enabled.find(entry => entry.title === 'Ventas')?.areas).toContainEqual(['Histórico', 'Presupuestos']);
  expect(enabled.find(entry => entry.title === 'Ventas')?.areas).toContainEqual(['Histórico', 'Pedidos de clientes']);
  expect(resolveNavigation(new Set(['Histórico']), { ...options, features, seller: true }).find(entry => entry.title === 'Ventas')?.areas).not.toContainEqual(['Histórico', 'Presupuestos']);
  expect(disabled.find(entry => entry.title === 'Ventas')?.areas).not.toContainEqual(['Histórico', 'Presupuestos']);
});
