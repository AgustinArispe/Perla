import { useState } from 'react';
import { PerlaLoading } from '../../components/PerlaLoading';
import { ExportButton } from '../../components/ExportButton';
import { useQuery } from '@tanstack/react-query';
import { api, errorMessage, unwrap } from '../../api';
import { formatMoney } from '../../../domain/values';
import { Icon } from '../../components/Icon';
export function LocationSummary({ month }: { month: string }) {
  const [selection, setSelection] = useState<string[]>([]);
  const report = useQuery({
    queryKey: ['location-summary', month],
    queryFn: async () => unwrap(await api().locations.summary(month)),
    retry: false,
  });
  const rows = report.data?.locations ?? [];
  const visible = selection.length ? rows.filter((row) => selection.includes(row.id)) : rows;
  return (
    <section className="dashboard-panel location-summary-panel">
      <div className="dashboard-panel-heading">
        <h2>Resultados por ubicación</h2>
        <ExportButton dataset="locations" filters={{ month }} />
      </div>
      {report.isPending && <PerlaLoading size="compact" label="Consultando ubicaciones…" />}
      {report.isError && <p role="alert">{errorMessage(report.error)}</p>}
      {report.data && (
        <div className="export-filter-bar">
          <details>
            <summary>{selection.length ? `Comparando ${visible.length} ubicaciones` : 'Todas las ubicaciones'}</summary>
            <div className="plain-fields">
              {rows.map((location) => (
                <label className="checkbox-label" key={location.id}>
                  <input type="checkbox" checked={selection.includes(location.id)} onChange={(event) =>
                    setSelection((current) => event.target.checked ? [...current, location.id] : current.filter((id) => id !== location.id))
                  } />
                  {location.name}
                </label>
              ))}
              {selection.length > 0 && <button type="button" className="button secondary small" onClick={() => setSelection([])}>Ver todas</button>}
            </div>
          </details>
          <dl className="location-summary-facts">
            <div><dt>Ventas netas</dt><dd>{formatMoney(visible.reduce((sum, row) => sum + row.netCents, 0))}</dd></div>
            <div><dt>Margen con costo conocido</dt><dd>{formatMoney(visible.reduce((sum, row) => sum + row.marginCents, 0))}</dd></div>
            <div><dt>Resultado estimado</dt><dd>{formatMoney(selection.length ? visible.reduce((sum, row) => sum + row.estimatedResultCents, 0) : report.data.total.estimatedResultCents)}</dd></div>
            <div><dt>Diferencias de caja</dt><dd>{formatMoney(selection.length ? visible.reduce((sum, row) => sum + row.cashDifferenceCents, 0) : report.data.total.cashDifferenceCents)}</dd></div>
          </dl>
          {!selection.length && report.data.generalExpensesCents > 0 && <p className="muted">El total incluye {formatMoney(report.data.generalExpensesCents)} de gastos generales.</p>}
          {!selection.length && report.data.unattributedClosedShifts > 0 && <p className="muted">El total incluye cierres históricos sin ubicación comprobada.</p>}
        </div>
      )}
      <div className="location-summary-grid">
        {visible.map((location) => (
          <article key={location.id}>
            <header>
              <Icon name="stock" size={20} />
              <strong>{location.name}</strong>
              <small>{location.kind === 'WAREHOUSE' ? 'Depósito' : 'Local de venta'}</small>
            </header>
            <div className="location-summary-facts">
              <span>
                <b>{location.quantityUnits.toLocaleString('es-AR')}</b> unidades
              </span>
              <span>
                <b>
                  {(location.quantityGrams / 1000).toLocaleString('es-AR', {
                    maximumFractionDigits: 2,
                  })}
                </b>{' '}
                kg
              </span>
            </div>
            <div className="location-summary-transit">
              <span>{location.incomingTransfers} por recibir</span>
              <span>{location.outgoingTransfers} en envío</span>
            </div>
            {location.lowStockCount > 0 && (
              <small className="stock-warning">
                {location.lowStockCount} artículos bajo mínimo
              </small>
            )}
            {(location.wasteUnits > 0 || location.wasteGrams > 0) && (
              <p>Mermas: {location.wasteUnits.toLocaleString('es-AR')} unidades · {(location.wasteGrams / 1000).toLocaleString('es-AR')} kg</p>
            )}
            {location.closedShiftCount > 0 && (
              <p>Diferencia de caja: {formatMoney(location.cashDifferenceCents)}</p>
            )}
            {(location.hasTerminal || location.saleCount > 0) && (
              <div className="location-summary-sales">
                <span>{location.saleCount} ventas</span>
                <strong>{formatMoney(location.netCents)}</strong>
                <span>Ticket promedio {formatMoney(location.averageCents)}</span>
                <span>Margen con costo conocido {formatMoney(location.marginCents)}</span>
                <span>Resultado estimado {formatMoney(location.estimatedResultCents)}</span>
                {location.missingCostLines > 0 && <small>{location.missingCostLines} renglones sin costo</small>}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
