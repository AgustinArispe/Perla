import { expect, test } from 'vitest';
import { compareOffers, costFor, type Demand } from '../../src/worker/purchases/compare-offers';
import { LineTerms, OfferTerms, type Offer } from '../../src/shared/supplier-offers';

function offer(id: string, prices: number[], freight = 15000): Offer {
  return {
    id,
    supplier: id,
    supplierId: id,
    reference: id,
    date: '2026-01-01',
    destination: 'Centro',
    delivery: '2026-12-11',
    revision: 1,
    blocked: '',
    terms: OfferTerms.parse({ validUntil: '2027-01-01', taxBps: 0, freight }),
    lines: prices.map((price, i) => ({
      ...LineTerms.parse({ available: 50000 }),
      unit: 'KG',
      productId: String(i),
      name: 'Producto ' + i,
      blocked: '',
      quoted: 10000,
      price,
    })),
  };
}
const demand: Demand[] = [10000, 5000].map((quantity, i) => ({
  quantity,
  name: 'Producto ' + i,
  productId: String(i),
  pin: '',
  unit: 'KG',
}));
const input = () => ({
  offers: [offer('Norte', [10000, 14000]), offer('Sur', [11000, 12000])],
  demand,
  deadline: '',
  limit: 2,
  split: false,
});
test('10 y 5 kg: el flete cambia la recomendación, el empate se conserva y la entrega filtra', () => {
  const data = input();
  const result = compareOffers(data);
  expect(result.byProduct).toMatchObject({
    merchandise: 160000,
    shipping: 30000,
    total: 190000,
    suppliers: ['Norte', 'Sur'],
  });
  expect(result.best.map((b) => b.total)).toEqual([185000, 185000]);
  expect(result.single.map((b) => b.total)).toEqual([185000, 185000]);
  expect(result.approximate).toBe(false);
  data.offers[1]!.delivery = '2026-12-19';
  expect(compareOffers({ ...data, deadline: '2026-12-12' }).best.map((b) => b.suppliers)).toEqual([
    ['Norte'],
  ]);
  data.offers.forEach((o) => (o.terms.freight = 0));
  expect(compareOffers(data).best[0]!.total).toBe(160000);
  expect(compareOffers({ ...data, limit: 1 }).best[0]!.total).toBe(170000);
  expect(
    compareOffers({ ...data, demand: demand.map((d) => ({ ...d, pin: 'Sur' })) }).best[0]!
      .suppliers,
  ).toEqual(['Sur']);
});
test('bultos, mínimos, escala, descuento, IVA y cargo de línea con redondeo exacto', () => {
  const o = offer('A', [2000]);
  const l = {
    ...o.lines[0]!,
    pack: 500,
    minimum: 1200,
    tiers: [{ from: 1500, price: 1000 }],
    discountBps: 1000,
    charge: 15,
  };
  o.terms.taxBps = 2100;
  expect(costFor(o, l, 900)).toMatchObject({ bought: 1500, unitPrice: 1000, cost: 1649 });
  expect(costFor(o, { ...l, available: 1499 }, 900)).toBeNull();
  expect(costFor(o, { ...l, available: 0 }, 1000)).toBeNull();
  expect(costFor(o, { ...l, price: null }, 1000)).toBeNull();
  expect(() =>
    costFor(o, { ...l, unit: 'UNIT', price: 9999999999, tiers: [], available: null }, 1000000000),
  ).toThrow(/límite/);
});
test('ofertas incompletas, históricas y mínimos de pedido no dan falsas ganadoras', () => {
  const data = input();
  data.offers[1]!.blocked = 'Histórica';
  data.offers[0]!.lines[0]!.available = 0;
  data.offers[0]!.terms.freight = null;
  const result = compareOffers(data);
  expect(result.best).toEqual([]);
  expect(result.missing).toEqual(['Producto 0']);
  expect(result.warnings[0]).toContain('flete');
  data.offers[0]!.lines[0]!.available = 10000;
  data.offers[0]!.terms.minimumOrder = 180000;
  expect(compareOffers(data).best).toEqual([]);
});
test('divide cuando el stock de un solo proveedor es insuficiente y avisa si corta la búsqueda', () => {
  const data = input();
  data.offers.forEach((o) => (o.lines[0]!.available = 6000));
  expect(compareOffers(data).best).toEqual([]);
  const split = compareOffers({ ...data, split: true });
  expect(
    split.best[0]?.parts.filter((p) => p.productId === '0').reduce((s, p) => s + p.quantity, 0),
  ).toBe(10000);
  expect(split.approximate).toBe(true);
  expect(compareOffers(input(), { milliseconds: 100, combinations: 1 }).approximate).toBe(true);
});
test('el mínimo concuerda con la enumeración exhaustiva independiente de 50 canastas', () => {
  for (let i = 1; i <= 50; i++) {
    const offers = [0, 1, 2].map((s) =>
      offer(
        String(s),
        [100 + ((i * 11 + s * 17) % 25), 105 + ((i * 7 + s * 41) % 39)],
        (i * 61 + s * 31) % 200,
      ),
    );
    const values = offers.flatMap((a) =>
      offers.map(
        (b) =>
          10 * a.lines[0]!.price! +
          5 * b.lines[1]!.price! +
          a.terms.freight! +
          (a === b ? 0 : b.terms.freight!),
      ),
    );
    const r = compareOffers({ ...input(), offers });
    expect(r.approximate).toBe(false);
    expect(r.best[0]?.total).toBe(Math.min(...values));
  }
});
