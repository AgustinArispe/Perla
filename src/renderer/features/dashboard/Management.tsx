import { useState } from 'react';
import type { MonthlyReport, ReportTotals } from '../../../shared/reports';
import { formatMoney as money } from '../../../domain/values';
const pct = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 }) + '%';
export function delta(a: number, b: number) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return '—';
  return b > 0
    ? (a > b ? '+' : '') + pct((100 * (a - b)) / b)
    : a === b
      ? 'Sin cambios'
      : 'Sin variación calculable';
}
export function ComparisonRows({ a, b }: { a: ReportTotals; b: ReportTotals }) {
  return (
    <div className="manager-scroll">
      <table className="manager-table">
        <thead>
          <tr>
            <th>Indicador</th>
            <th>Período</th>
            <th>Anterior</th>
            <th>Variación</th>
          </tr>
        </thead>
        <tbody>
          {(
            [
              ['Ventas netas', 'netCents'],
              ['Operaciones', 'saleCount'],
              ['Ticket promedio', 'averageCents'],
              ['Descuentos', 'discountCents'],
              ['Monto anulado', 'voidedCents'],
              ['Anulaciones', 'voidedCount'],
            ] as const
          ).map(([name, k]) => {
            const fmt = (v: number) =>
              !Number.isFinite(v)
                ? '—'
                : k.endsWith('Count')
                  ? v.toLocaleString('es-AR')
                  : money(v);
            return (
              <tr key={k}>
                <th scope="row">{name}</th>
                <td>{fmt(a[k])}</td>
                <td>{fmt(b[k])}</td>
                <td>{delta(a[k], b[k])}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
export function MarginExplorer({ data }: { data: MonthlyReport['profitability'] }) {
  const [group, G] = useState<'products' | 'categories'>('products'),
    [filter, F] = useState(''),
    [sort, S] = useState('sales'),
    [query, Q] = useState(''),
    [limit, L] = useState(10);
  const rows = data[group]
    .filter(
      (r) =>
        normalize(r.name).includes(normalize(query)) &&
        (!filter ||
          (filter === 'loss'
            ? r.grossMarginCents < 0
            : filter === 'partial'
              ? r.coverageBasisPoints < 10000
              : r.coverageBasisPoints === 10000)),
    )
    .sort((a, b) =>
      sort === 'sales'
        ? b.netCents - a.netCents
        : sort === 'low'
          ? a.grossMarginCents - b.grossMarginCents
          : b.grossMarginCents - a.grossMarginCents,
    );
  return (
    <section className="dashboard-panel manager-profit">
      <h2>Rentabilidad por {group === 'products' ? 'producto' : 'categoría'}</h2>
      <div className="manager-controls" onChange={() => L(10)}>
        <label className="field">
          Agrupar
          <select
            value={group}
            onChange={(e) => {
              G(e.target.value as typeof group);
              Q('');
            }}
          >
            <option value="products">Productos</option>
            <option value="categories">Categorías</option>
          </select>
        </label>
        <label className="field">
          Buscar
          <input
            type="search"
            placeholder="Nombre"
            value={query}
            onChange={(e) => Q(e.target.value)}
          />
        </label>
        <label className="field">
          Mostrar
          <select value={filter} onChange={(e) => F(e.target.value)}>
            <option value="">Todos</option>
            <option value="loss">Margen negativo</option>
            <option value="partial">Cobertura incompleta</option>
            <option value="full">Costo cubierto</option>
          </select>
        </label>
        <label className="field">
          Ordenar por
          <select value={sort} onChange={(e) => S(e.target.value)}>
            <option value="sales">Mayor venta</option>
            <option value="high">Mayor margen en $</option>
            <option value="low">Menor margen en $</option>
          </select>
        </label>
      </div>
      <div className="manager-scroll">
        <table className="manager-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Venta neta</th>
              <th>Cobertura</th>
              <th>Margen conocido</th>
              <th>Margen %</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.name}</th>
                <td>{money(r.netCents)}</td>
                <td>
                  {pct(r.coverageBasisPoints / 100)}
                  <meter
                    min="0"
                    max="10000"
                    value={r.coverageBasisPoints}
                    aria-label="Cobertura de costos"
                  />
                </td>
                <td className={r.grossMarginCents < 0 ? 'manager-loss' : ''}>
                  {r.coverageBasisPoints || r.knownCostCents ? money(r.grossMarginCents) : '—'}
                </td>
                <td>
                  {r.coveredNetCents > 0
                    ? pct((100 * r.grossMarginCents) / r.coveredNetCents)
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length ? (
        <p>Sin resultados para estos filtros.</p>
      ) : (
        <small>
          {Math.min(limit, rows.length)} de {rows.length} · Margen sobre ventas con costo
          registrado.
        </small>
      )}
      {rows.length > limit && (
        <button className="button secondary" onClick={() => L(limit + 20)}>
          Ver más
        </button>
      )}
    </section>
  );
}
