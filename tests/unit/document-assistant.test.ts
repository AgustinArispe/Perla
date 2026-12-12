import { expect, test } from 'vitest';
import {
  emptyEdit,
  localDocument,
  selectedQuantities,
  validateDocument,
  type DocumentFlow,
} from '../../src/shared/document-assistant';

const lines = [
  { id: 'a', name: 'Tomate', unit: 'KG' as const, remaining: 2500 },
  { id: 'b', name: 'Caja', unit: 'UNIT' as const, remaining: 3 },
];
test.each([
  ['ORC', 'Cliente: Sur; OC: 17; 2 kg de tomate', { customer: 'Sur', reference: '17' }],
  ['COT_ORC', 'Todo el saldo; OC: 17', { all: true, reference: '17' }],
  [
    'PED',
    'Prepará 3 unidades de caja',
    { changes: [{ action: 'add', quantity: '3', unit: 'UNIT', product: 'caja' }] },
  ],
  [
    'ORC_PED',
    'Adjudicá 1,25 kg de línea 1',
    { changes: [{ action: 'add', quantity: '1,25', unit: 'KG', product: 'línea 1' }] },
  ],
  [
    'CAJA',
    'Cliente: Ana; nota: retirar a la tarde',
    { customer: 'Ana', note: 'retirar a la tarde' },
  ],
  ['PED_RESERVA', 'Todo el saldo; depósito: Principal', { all: true, location: 'Principal' }],
  ['PED_REM', '2 unidades de línea 2; recibe: Marta', { recipient: 'Marta' }],
  ['SALE', 'Recibe: Juan; dirección: Mitre 10', { recipient: 'Juan', address: 'Mitre 10' }],
  [
    'PURCHASE',
    'Proveedor: Lácteos Sur; referencia: R-023',
    { recipient: 'Lácteos Sur', reference: 'R-023' },
  ],
  [
    'TRANSFER',
    'Recibe: Logística; observaciones: Controlado',
    { recipient: 'Logística', note: 'Controlado' },
  ],
] as const)('%s interpreta una propuesta local', (flow, text, expected) => {
  const edit = localDocument(flow, text)!;
  validateDocument(flow, edit);
  expect(edit).toMatchObject(expected);
});
test.each([
  ['SALE', '2 unidades de caja'],
  ['PURCHASE', 'Todo el saldo'],
  ['TRANSFER', 'Cliente: Ana'],
  ['PED', 'OC: 2'],
  ['CAJA', 'Dirección: Mitre'],
  ['ORC_PED', 'Cliente: Sur'],
  ['PED_REM', 'OC: 1'],
  ['COT_ORC', 'depósito: Central'],
] as [DocumentFlow, string][])('%s rechaza cambios fuera del circuito', (flow, text) => {
  expect(() => validateDocument(flow, localDocument(flow, text)!)).toThrow();
});
test('selección total, parcial y campos sin reemplazar cantidades', () => {
  const parse = (text: string) => selectedQuantities(lines, localDocument('ORC_PED', text)!);
  expect(parse('Todo el saldo')).toEqual({ a: '2,500', b: '3' });
  expect(parse('1,25 kg de línea 1')).toEqual({ a: '1,250' });
  expect(
    selectedQuantities(lines, {
      ...emptyEdit(),
      changes: [{ action: 'set', product: '1', unit: 'KG', quantity: '2' }],
    }),
  ).toEqual({ a: '2,000' });
  expect(selectedQuantities(lines, { ...emptyEdit(), reference: '302' })).toBeNull();
  for (const text of [
    '3 kg de tomate',
    '1,5 unidades de caja',
    '2 kg de caja',
    '1 unidad de línea 3',
    '1 kg de tomate y 1 kg de línea 1',
    '0 kg de tomate',
  ])
    expect(() => parse(text)).toThrow();
  expect(() =>
    selectedQuantities(
      [...lines, { ...lines[0]!, id: 'c' }],
      localDocument('COT_ORC', '1 kg de tomate')!,
    ),
  ).toThrow(/Precisá/);
});
