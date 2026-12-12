import { MarginExplorer, delta } from './Management';
import { LocationSummary } from './LocationSummary';
import { PerlaLoading } from '../../components/PerlaLoading';
import { PageHeader } from '../../components/PageHeader';
import { ExportButton } from '../../components/ExportButton';
import { lazy, Suspense, useState } from 'react';
import { useRememberedState } from '../../components/useRememberedState';
import { DailySalesChart } from './DailySalesChart';
import { useQuery } from '@tanstack/react-query';
import { api, unwrap, errorMessage } from '../../api';
import { formatMoney } from '../../../domain/values';
import { PaymentBreakdown } from './PaymentBreakdown';
import { TopProducts } from './TopProducts';
import { TopCategories } from './TopCategories';
import { MonthlyReportPrint } from './MonthlyReportPrint';
import { Icon } from '../../components/Icon';
import { PeriodComparison } from './PeriodComparison';
import { AnimatedValue } from './AnimatedValue';
const ExpensesPanel = lazy(() =>
  import('../expenses/ExpensesPanel').then((m) => ({ default: m.ExpensesPanel })),
);
const dayFormat = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
function dayLabel(value: string) {
  return dayFormat.format(new Date(`${value}T12:00:00Z`));
}
import { MetricAssistant } from './MetricAssistant';
import { ExplorePanel } from './ExplorePanel';
export function DashboardPage({
  propose,onBuy,
  onOpenStock,
  onOpenDay,
  profitabilityEnabled = false,
  locationsEnabled = false,
  expensesEnabled = false,
}: {
  propose?:((ids:string[])=>void)|undefined;
  onBuy?:((items:import('../../../shared/report-recipes').ShoppingItem[])=>void)|undefined;
  onOpenStock?: () => void;
  onOpenDay?: (date: string) => void;
  profitabilityEnabled?: boolean;
  locationsEnabled?: boolean;
  expensesEnabled?: boolean;
}) {
  const [showExpenseHistory, setShowExpenseHistory] = useState(false);
  const [month, setMonth] = useRememberedState(
    'results',
    'month',
    new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Argentina/Buenos_Aires',
      year: 'numeric',
      month: '2-digit',
    }).format(new Date()),
  );
  const [printing, setPrinting] = useState(false);
  const [initialPeriod, setInitialPeriod] = useState<'TODAY' | 'WEEK' | 'MONTH' | 'CUSTOM'>(
    'CUSTOM',
  );
  const [exploring, setExploring] = useState(false);
  const currentMonth = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
  }).format(new Date());
  function selectMonth(value: string) {
    setMonth(value);
    setExploring(false);
  }
  function stepMonth(direction: number) {
    if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)) return;
    const next = new Date(`${month}-15T12:00:00Z`);
    next.setUTCMonth(next.getUTCMonth() + direction);
    const value = next.toISOString().slice(0, 7);
    if (value >= '1000-01' && value <= currentMonth) selectMonth(value);
  }
  const report = useQuery({
    queryKey: ['dashboard', month],
    queryFn: async () => unwrap(await api().dashboard.monthly(month)),
    enabled: /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month),
    retry: false,
  });
  const data = report.data;
  return (
    <>
      <PageHeader
        title="Resultados"
        context="Resumen mensual"
        className="dashboard-heading"
        actions={
          <div className="dashboard-heading-actions">
            <details className="dashboard-export-menu">
              <summary>Exportar</summary>
              <div>
                <ExportButton
                  dataset="dashboard"
                  filters={{ month }}
                  label="Resumen mensual · Excel"
                />
                <ExportButton
                  dataset="payments"
                  filters={{ month }}
                  label="Medios de pago · Excel"
                />
                <ExportButton
                  dataset="ranking"
                  filters={{ month, rank: 'revenue' }}
                  label="Productos · Excel"
                />
                {profitabilityEnabled && (
                  <ExportButton
                    dataset="profitability"
                    filters={{ month }}
                    label="Margen · Excel"
                  />
                )}
                {data && (
                  <button className="button secondary" onClick={() => setPrinting(true)}>
                    Reporte PDF
                  </button>
                )}
              </div>
            </details>
            <div className="dashboard-month-navigation" role="group" aria-label="Cambiar mes">
              <button
                className="button secondary"
                type="button"
                aria-label="Mes anterior"
                disabled={!month || month === '1000-01'}
                onClick={() => stepMonth(-1)}
              >
                <Icon name="arrow" size={18} style={{ transform: 'rotate(180deg)' }} />
              </button>
              <label className="field">
                Mes
                <input
                  aria-label="Mes"
                  type="month"
                  value={month}
                  min="1000-01"
                  max={currentMonth}
                  onChange={(event) => selectMonth(event.target.value)}
                />
              </label>
              <button
                className="button secondary"
                type="button"
                aria-label="Mes siguiente"
                disabled={!month || month >= currentMonth}
                onClick={() => stepMonth(1)}
              >
                <Icon name="arrow" size={18} />
              </button>
            </div>
            {month !== currentMonth && (
              <button
                className="button secondary"
                type="button"
                onClick={() => selectMonth(currentMonth)}
              >
                Mes actual
              </button>
            )}
          </div>
        }
      />
      {report.isError && (
        <div className="alert error" role="alert">
          {errorMessage(report.error)}{' '}
          <button className="button secondary small" onClick={() => void report.refetch()}>
            Reintentar
          </button>
        </div>
      )}
      {report.isPending && month && <PerlaLoading label="Consultando el mes…" />}
      {data && (
        <>
          <MetricAssistant onBuy={onBuy} data={data} profit={profitabilityEnabled} currentMonth={currentMonth} selectMonth={selectMonth} />
          <ExplorePanel propose={propose} key={month} period={{from:data.period.from,to:data.period.to}} />
          <div
            className={`dashboard-metrics results-metrics${profitabilityEnabled ? ' with-margin' : ''}`}
          >
            <article className="dashboard-net">
              <span>
                <Icon name="chart" size={18} /> Vendido neto
              </span>
              <strong data-testid="monthly-net">
                <AnimatedValue value={formatMoney(data.totals.netCents)} />
              </strong>
              <small>
                Del {dayLabel(data.period.from)} al {dayLabel(data.period.to)}
              </small>
              <small className="monthly-comparison">
                {data.comparison.changeBasisPoints === null
                  ? 'Sin base de comparación'
                  : `${data.comparison.changeBasisPoints >= 0 ? '+' : ''}${(data.comparison.changeBasisPoints / 100).toLocaleString('es-AR')}% frente al mes anterior`}
              </small>
              <small>
                Anterior: {dayLabel(data.period.previousFrom)} · {dayLabel(data.period.previousTo)}{' '}
                · {formatMoney(data.comparison.previous.netCents)}
              </small>
            </article>
            <div className="dashboard-metrics-secondary">
              <article>
                <span>Ventas</span>
                <strong>
                  <AnimatedValue value={data.totals.saleCount.toLocaleString('es-AR')} />
                </strong>
                <small>
                  {delta(data.totals.saleCount, data.comparison.previous.saleCount)} · anterior{' '}
                  {data.comparison.previous.saleCount}
                </small>
              </article>
              <article>
                <span>Ticket promedio</span>
                <strong>
                  <AnimatedValue value={formatMoney(data.totals.averageCents)} />
                </strong>
                <small>
                  {delta(data.totals.averageCents, data.comparison.previous.averageCents)} ·
                  anterior {formatMoney(data.comparison.previous.averageCents)}
                </small>
              </article>
              {profitabilityEnabled && (
                <article>
                  <span>Margen bruto conocido</span>
                  <strong>{formatMoney(data.profitability.grossMarginCents)}</strong>
                  <small>
                    {data.profitability.coverageBasisPoints < 10000
                      ? `${(data.profitability.coverageBasisPoints / 100).toLocaleString('es-AR')}% de ${data.profitability.coverageBasis === 'ABSOLUTE_MOVEMENT_NET' ? 'movimientos' : 'ventas'} con costo registrado · Parcial`
                      : 'Costos registrados completos'}
                  </small>
                  <small>No es ganancia neta</small>
                </article>
              )}
            </div>
          </div>
          <div className="manager-strip">
            <span>
              Promedio diario
              <strong>
                {formatMoney(
                  Math.round(
                    data.totals.netCents /
                      Math.max(1, data.daily.filter((d) => d.date <= data.period.to).length),
                  ),
                )}
              </strong>
            </span>
            <span>
              Descuentos<strong>{formatMoney(data.totals.discountCents)}</strong>
            </span>
            <span>
              Anulaciones · {data.totals.voidedCount}
              <strong>{formatMoney(data.totals.voidedCents)}</strong>
            </span>
            {profitabilityEnabled && (
              <span>
                Margen sobre venta con costo
                <strong>
                  {data.profitability.coveredNetCents > 0
                    ? (
                        (100 * data.profitability.grossMarginCents) /
                        data.profitability.coveredNetCents
                      ).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + '%'
                    : '—'}
                </strong>
              </span>
            )}
          </div>
          <button
            type="button"
            className="button primary"
            aria-expanded={exploring}
            onClick={() => {
              setInitialPeriod('CUSTOM');
              setExploring(!exploring);
            }}
          >
            Explorar períodos
          </button>
          {!exploring && (
            <span className="manager-hint">
              {(
                [
                  ['TODAY', 'Hoy'],
                  ['WEEK', 'Esta semana'],
                  ['MONTH', 'Este mes'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  className="button secondary"
                  onClick={() => {
                    setInitialPeriod(key);
                    setExploring(true);
                  }}
                >
                  {label}
                </button>
              ))}
            </span>
          )}
          {exploring && (
            <PeriodComparison initialPeriod={initialPeriod} key={`PeriodComparison-${month}`} monthlyReport={data} />
          )}
          {locationsEnabled && <LocationSummary key={`LocationSummary-${month}`} month={month} />}
          {expensesEnabled && (
            <Suspense fallback={<PerlaLoading label="Cargando gastos…" />}>
              <ExpensesPanel
                key={`ExpensesPanel-${month}`}
                month={month}
                onMonth={selectMonth}
                locationsEnabled={locationsEnabled}
              />
            </Suspense>
          )}
          {!expensesEnabled && data.operatingResult && (
            <details onToggle={(event) => setShowExpenseHistory(event.currentTarget.open)}>
              <summary>Consultar gastos anteriores</summary>
              {showExpenseHistory && (
                <Suspense fallback={<PerlaLoading label="Cargando gastos…" />}>
                  <ExpensesPanel key={`ExpensesPanel-${month}`} month={month} onMonth={selectMonth} historyOnly />
                </Suspense>
              )}
            </details>
          )}

          {profitabilityEnabled && data.operatingResult && (
            <section className="dashboard-panel" aria-label="Resultado operativo estimado">
              <h2>Resultado operativo estimado</h2>
              <strong>{formatMoney(data.operatingResult.estimatedCents)}</strong>
              <p>
                Margen conocido menos {formatMoney(data.operatingResult.expensesCents)} de gastos
                registrados y {formatMoney(data.operatingResult.supplierCostAdjustmentsCents ?? 0)}{' '}
                de ajustes de proveedores.
              </p>
              <small>
                {data.operatingResult.partial
                  ? 'Resultado parcial: hay costos sin registrar o ajustes de facturas pendientes. '
                  : ''}
                No es ganancia neta; depende de los gastos registrados.
              </small>
            </section>
          )}
          {profitabilityEnabled && Boolean(data.profitability.pendingSupplierCostAdjustments) && (
            <p role="status">
              Hay {data.profitability.pendingSupplierCostAdjustments} diferencias de facturas de
              proveedor sin aplicar al costo. El margen y el resultado son parciales.
            </p>
          )}

          <DailySalesChart key={`DailySalesChart-${month}`} report={data} {...(onOpenDay ? { onOpenDay } : {})} />
          {profitabilityEnabled && <MarginExplorer key={`MarginExplorer-${month}`} data={data.profitability} />}
          <div className="results-analysis-grid">
            <TopProducts report={data} />
            <TopCategories report={data} />
            <PaymentBreakdown report={data} />
          </div>

          {profitabilityEnabled && (
            <details className="profitability-panel dashboard-panel" aria-label="Rentabilidad">
              <summary>Detalle del margen conocido</summary>
              <div className="profitability-heading">
                <div>
                  <h2>Margen bruto</h2>
                </div>
                <span
                  className={
                    data.profitability.coverageBasisPoints < 10000 ? 'coverage partial' : 'coverage'
                  }
                >
                  {data.profitability.coverageBasisPoints / 100}% cubierto
                </span>
              </div>
              <div className="profitability-metrics">
                {data.profitability.coverageBasisPoints < 10000 && (
                  <article>
                    <span>Neto de movimientos con costo</span>
                    <strong>{formatMoney(data.profitability.coveredNetCents)}</strong>
                  </article>
                )}
                <article>
                  <span>Costo de mercadería</span>
                  <strong>{formatMoney(data.profitability.knownCostCents)}</strong>
                </article>
                <article className="profitability-primary">
                  <span>Margen bruto conocido</span>
                  <strong>
                    <AnimatedValue value={formatMoney(data.profitability.grossMarginCents)} />
                  </strong>
                </article>
              </div>
              {data.profitability.missingLineCount > 0 && (
                <p>
                  {data.profitability.missingLineCount}{' '}
                  {data.profitability.missingLineCount === 1
                    ? 'renglón sin costo'
                    : 'renglones sin costo'}
                  . El margen considera solamente los movimientos con costo conocido.
                </p>
              )}
              <small>No incluye gastos, impuestos ni comisiones.</small>
            </details>
          )}
          <details className="dashboard-panel results-breakdown">
            <summary>Desglose de ventas</summary>
            <div className="dashboard-secondary-facts">
              <span>
                Venta bruta <strong>{formatMoney(data.totals.grossCents)}</strong>
              </span>
              <span>
                Descuentos <strong>{formatMoney(data.totals.discountCents)}</strong>
              </span>
              <span>
                Anuladas{' '}
                <strong data-testid="monthly-voided">{formatMoney(data.totals.voidedCents)}</strong>{' '}
                · {data.totals.voidedCount} operaciones
              </span>
            </div>
            <p>
              El neto descuenta las devoluciones confirmadas. Los cobros de deuda no son ventas
              nuevas.
            </p>
          </details>
          {onOpenStock && (
            <aside className="dashboard-inventory-link">
              {propose&&data.lowStock.length>0&&<button className="button secondary" onClick={()=>propose(data.lowStock.slice(0,200).map(r=>r.productId))}>Revisar mínimos actuales de {Math.min(200,data.lowStock.length)} de {data.lowStock.length} productos para reponer</button>}
              <button className="button ghost" onClick={onOpenStock}>
                Ver inventario actual{locationsEnabled ? ' y ubicaciones' : ''}
              </button>
              <small>
                Existencias actuales al{' '}
                {new Date(data.generatedAt).toLocaleDateString('es-AR', {
                  timeZone: 'America/Argentina/Buenos_Aires',
                })}
                ; fuera del período histórico.
              </small>
              <details>
                <summary>Exportar reposición actual</summary>
                <ExportButton dataset="lowStock" filters={{ month }} />
                {locationsEnabled && (
                  <ExportButton
                    dataset="locations"
                    filters={{ month }}
                    label="Ubicaciones y movimientos · Excel"
                  />
                )}
              </details>
            </aside>
          )}
          <p className="dashboard-note">
            Último movimiento:{' '}
            {data.lastChangedAt
              ? new Date(data.lastChangedAt).toLocaleString('es-AR', {
                  timeZone: 'America/Argentina/Buenos_Aires',
                })
              : 'sin actividad'}
          </p>
        </>
      )}
      {data && printing && (
        <MonthlyReportPrint
          report={data}
          profitabilityEnabled={profitabilityEnabled}
          onClose={() => setPrinting(false)}
        />
      )}
    </>
  );
}
