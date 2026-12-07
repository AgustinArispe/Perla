export const rates: Record<number, number> = { 3: 0, 4: 10.5, 5: 21, 6: 27, 8: 5, 9: 2.5 };
export const vatOptions = Object.entries(rates).sort((a, b) => a[1] - b[1]);
export const vatLabel = (id: number) => rates[id]!.toLocaleString('es-AR') + ' %';

function ratio(cents: number, id: number, included: boolean) {
  if (!Number.isSafeInteger(cents) || !Object.hasOwn(rates, id))
    throw new Error('Importe o alícuota inválidos.');
  const factor = 1000 + rates[id]! * 10;
  const [num, den] = included ? ([1000, factor] as const) : ([factor, 1000] as const);
  return (
    Math.sign(cents) *
    Number((BigInt(Math.abs(cents)) * BigInt(num) + BigInt(den) / 2n) / BigInt(den))
  );
}
export const withVat = (net: number, id: number) => ratio(net, id, false);
export function splitVat(total: number, id: number) {
  const base = ratio(total, id, true);
  return { id, base, tax: total - base };
}

// WSFE groups the discounted gross amounts before rounding each taxable base.
export function groupedVat(lines: readonly { rate: number; total: number }[]) {
  const groups = new Map<number, number>();
  for (const l of lines) groups.set(l.rate, (groups.get(l.rate) ?? 0) + l.total);
  return Array.from(groups, ([id, total]) => splitVat(total, id));
}
