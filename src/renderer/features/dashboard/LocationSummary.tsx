import { useState } from 'react';
import { ExportButton } from '../../components/ExportButton';
import { useQuery } from '@tanstack/react-query';
import { api, errorMessage, unwrap } from '../../api';
import { formatMoney as money } from '../../../domain/values';
const num = (v: number) => v.toLocaleString('es-AR');
export function LocationSummary({ month }: { month: string }) {
  const [open, setOpen] = useState(false),
    [stock, setStock] = useState(false),
    [ids, setIds] = useState<string[]>([]);
  const report = useQuery({
    queryKey: ['location-summary', month],
    queryFn: async () => unwrap(await api().locations.summary(month)),
    retry: false,
    enabled: open,
  });
  const data = report.data,
    all = data?.locations ?? [],
    rows = all
      .filter((r) => !ids.length || ids.includes(r.id))
      .sort((a, b) => (stock ? b.lowStockCount - a.lowStockCount : b.netCents - a.netCents));
  const sum = (
    k:
      'netCents' | 'marginCents' | 'expensesCents' | 'estimatedResultCents' | 'cashDifferenceCents',
  ) => money(!ids.length && data ? data.total[k] : rows.reduce((t, r) => t + r[k], 0));
  return (
    <section className="dashboard-panel place-book">
      <header className="book-head">
        <h2>Locales y depósitos</h2>
        <button className="button secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Cerrar comparación' : 'Comparar ubicaciones'}
        </button>
      </header>
      {open && (
        <>
          {report.isPending && <p role="status">Consultando ubicaciones…</p>}
          {report.isError && <p role="alert">{errorMessage(report.error)}</p>}
          {data && (
            <>
              <div className="place-tools">
                <div role="group" aria-label="Indicadores">
                  {['Ventas y resultado', 'Stock y traslados'].map((v, i) => (
                    <button
                      key={v}
                      className={'button ' + (stock === Boolean(i) ? 'primary' : 'secondary')}
                      aria-pressed={stock === Boolean(i)}
                      onClick={() => setStock(Boolean(i))}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <div>
                  <ExportButton dataset="locations" filters={{ month }} />
                  {!!ids.length && <small>Exporta todas las ubicaciones</small>}
                </div>
              </div>
              <div className="place-picks" role="group" aria-label="Ubicaciones">
                <button aria-pressed={!ids.length} onClick={() => setIds([])}>
                  Todas
                </button>
                {all.map((r) => (
                  <button
                    key={r.id}
                    aria-pressed={ids.includes(r.id)}
                    onClick={() =>
                      setIds(ids.includes(r.id) ? ids.filter((x) => x !== r.id) : [...ids, r.id])
                    }
                  >
                    {r.name}
                    {!r.active ? ' · Inactiva' : ''}
                  </button>
                ))}
              </div>
              {!stock && (
                <div className="manager-strip">
                  {(
                    [
                      ['Venta neta', 'netCents'],
                      ['Margen conocido', 'marginCents'],
                      ['Gastos', 'expensesCents'],
                      ['Resultado estimado', 'estimatedResultCents'],
                      ['Diferencia de caja', 'cashDifferenceCents'],
                    ] as const
                  ).map(([label, k]) => (
                    <span key={k}>
                      {label}
                      <strong>{sum(k)}</strong>
                    </span>
                  ))}
                </div>
              )}
              {!rows.length ? (
                <p>Sin ubicaciones.</p>
              ) : (
                <div className="manager-scroll" tabIndex={0} aria-label="Comparación por ubicación">
                  <table className="manager-table">
                    <thead>
                      <tr>
                        <th>Ubicación</th>
                        {(stock
                          ? [
                              'Unidades',
                              'Kg',
                              'Bajo mínimo',
                              'Por recibir',
                              'En envío',
                              'Merma del mes',
                            ]
                          : [
                              'Ventas',
                              'Ticket medio',
                              'Venta neta',
                              'Margen conocido',
                              'Gastos',
                              'Resultado est.',
                              'Dif. caja',
                            ]
                        ).map((x) => (
                          <th key={x}>{x}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id}>
                          <th scope="row">
                            {r.name}
                            <small>
                              {r.kind === 'WAREHOUSE' ? 'Depósito' : 'Local'}
                              {!stock && r.missingCostLines ? ' · Costos incompletos' : ''}
                            </small>
                          </th>
                          {stock ? (
                            <>
                              <td>{num(r.quantityUnits)}</td>
                              <td>{num(r.quantityGrams / 1000)}</td>
                              <td className={r.lowStockCount ? 'manager-loss' : ''}>
                                {r.lowStockCount}
                              </td>
                              <td>{r.incomingTransfers}</td>
                              <td>{r.outgoingTransfers}</td>
                              <td>
                                {num(r.wasteUnits)} u. · {num(r.wasteGrams / 1000)} kg
                              </td>
                            </>
                          ) : (
                            <>
                              <td>{r.saleCount}</td>
                              <td>{r.saleCount ? money(r.averageCents) : '—'}</td>
                              <td>{money(r.netCents)}</td>
                              <td>{money(r.marginCents)}</td>
                              <td>{money(r.expensesCents)}</td>
                              <td className={r.estimatedResultCents < 0 ? 'manager-loss' : ''}>
                                <strong>{money(r.estimatedResultCents)}</strong>
                              </td>
                              <td>{r.closedShiftCount ? money(r.cashDifferenceCents) : '—'}</td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {stock ? (
                <small>Stock y traslados actuales. Mermas del mes elegido.</small>
              ) : (
                <>
                  {!!data.generalExpensesCents && (
                    <small>
                      Gastos generales de {money(data.generalExpensesCents)} incluidos solo en
                      «Todas».
                    </small>
                  )}
                  {!!data.unattributedClosedShifts && (
                    <small>«Todas» incluye cierres sin ubicación.</small>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
