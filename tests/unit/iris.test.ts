import { it, expect } from 'vitest';
import {
  documentCommand,
  reportText,
  saveCommand,
  salesPlan,
} from '../../src/renderer/features/iris/intent';
import { localDocument } from '../../src/shared/document-assistant';
import { orcCircuit } from '../../src/renderer/features/iris/circuit';

it('conserva la lista de una ORC con PED y remito pedidos en oraciones separadas', () => {
  const result = orcCircuit(
    'haceme una orc para materiales tandil, ponele oc correspondiente el que puedas. Cargale los productos 1500 ladrillos huecos, 1000 bolsas de cento, 1 bolson de arena. Luego hace el ped correspondiente y hace el remito',
  );
  expect(result).toMatchObject({
    ped: true,
    remit: true,
    reference: expect.stringMatching(/^IRIS-/),
  });
  expect(localDocument('ORC', result!.draft!.instruction)).toMatchObject({
    customer: 'materiales tandil',
    changes: [
      { product: 'ladrillos huecos', quantity: '1500' },
      { product: 'cento bolsa', quantity: '1000' },
      { product: 'arena bolsón', quantity: '1' },
    ],
  });
});

it('solo reconoce guardado explícito y sin condiciones', () => {
  for (const text of ['Iris, guardala', 'Guardá la ORC', 'guardalo por favor'])
    expect(saveCommand(text)).toBeTruthy();
  for (const text of [
    'No la guardes',
    '¿La guardaste?',
    'Guardala si hay stock',
    'Guardá y emití',
    'Guardá el pedido después',
  ])
    expect(saveCommand(text)).toBeNull();
});
it('normaliza pedidos directos sin perder origen ni número de orden', () => {
  const cmd = documentCommand(
    'Haceme una ORC para Cliente Cobranzas con OC A-452 y 2 kg de tomate',
  );
  expect(cmd?.code).toBe('ORC');
  expect(localDocument('ORC', cmd!.instruction)).toMatchObject({
    customer: 'Cliente Cobranzas',
    reference: 'A-452',
    changes: [{ product: 'tomate', quantity: '2' }],
  });
  expect(documentCommand('Prepará un pedido desde la ORC A-452; todo el saldo')).toMatchObject({
    code: 'PED',
    source: { kind: 'ORC', query: 'A-452' },
    instruction: 'todo el saldo',
  });
});
it('separa el formato de la consulta y permite repreguntar por otro período', () => {
  const date = '2026-01-04';
  const req = reportText('Iris, haceme un gráfico de ventas por rubro de este mes');
  const plan = salesPlan(req.question, date);
  expect(req.chart).toBe(true);
  expect(plan).toMatchObject({ group: 'category', period: { from: '2026-01-01', to: date } });
  expect(salesPlan('y el mes pasado', date, plan!)).toMatchObject({
    group: 'category',
    period: { from: '2025-12-01', to: '2025-12-31' },
  });
  expect(salesPlan('por producto', date, plan!)).toMatchObject({ group: 'product' });
  expect(salesPlan('ventas por producto de otro local', date)).toBeNull();
});
