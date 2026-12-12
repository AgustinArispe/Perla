import { formatMoney } from '../../../domain/values';
import {
  dimensions,
  measures,
  planSchema,
  type Plan,
  type Page,
} from '../../../shared/exploration';
import { type RecipeReport } from '../../../shared/report-recipes';
import { type Metric } from '../../../shared/assistant';
import { monthlyRows } from '../dashboard/MetricAssistant';
import { Results } from '../dashboard/ExplorePanel';
import { api, unwrap } from '../../api';
import { webValue } from '../../web-client';

type Sales = { kind: 'sales'; plan: Plan; page: Page; restricted: boolean };
export type Report = Sales | { kind: 'rows'; data: RecipeReport; points?: Point[] };
type Point = { label: string; value: number; display: string; previous?: number };
export const endpoint = '/assistant/explore';

export async function sales(plan: Plan, previous?: Sales): Promise<Sales> {
  const parsed = planSchema.safeParse(plan);
  if (!parsed.success)
    throw Error('Revisá el período, la comparación y el límite de 1 a 100 filas.');
  const access = await webValue<{ scope: string; restricted: boolean }>(endpoint, 'POST', {
    action: 'access',
  });
  const page = await webValue<Page>(endpoint, 'POST', {
    action: 'run',
    plan,
    cursor: previous?.page.cursor ?? null,
  });
  if (access.scope !== page.scope || (previous && previous.page.scope !== page.scope))
    throw Error('Cambió el acceso. Volvé a consultar.');
  if (previous) page.rows = [...previous.page.rows, ...page.rows];
  return { kind: 'sales', plan, page, restricted: access.restricted };
}

export async function monthly(metric: Metric, month: string, profit: boolean): Promise<Report> {
  if (metric === 'profit' && !profit) throw Error('Rentabilidad no está disponible.');
  const data = unwrap(await api().dashboard.monthly(month));
  const points = monthlyRows(metric, data, profit).map(([label, value]) => ({
    label,
    value,
    display: formatMoney(value),
  }));
  const note =
    data.period.from +
    ' al ' +
    data.period.to +
    ' · ' +
    (metric === 'profit'
      ? 'Cobertura de costos ' +
        data.profitability.coverageBasisPoints / 100 +
        ' %' +
        (data.operatingResult?.partial ? ' · Resultado parcial' : '')
      : metric === 'compare'
        ? 'Anterior del ' + data.period.previousFrom + ' al ' + data.period.previousTo
        : data.totals.saleCount + ' operaciones');
  return {
    kind: 'rows',
    points,
    data: {
      source:
        metric === 'profit'
          ? 'Rentabilidad'
          : metric === 'compare'
            ? 'Comparación mensual'
            : 'Ventas del mes',
      note,
      headers: ['Indicador', 'Importe'],
      rows: points.map((p) => [p.label, p.display]),
    },
  };
}

function series(report: Report): Point[] {
  if (report.kind === 'rows') return report.points ?? [];
  return report.page.rows.map((r) => ({
    label: r.label,
    value: r.current.value,
    display:
      report.plan.measure === 'count' ? String(r.current.value) : formatMoney(r.current.value),
    ...(r.previous ? { previous: r.previous.value } : {}),
  }));
}

export function summarize(report: Report) {
  if (report.kind === 'rows') {
    const first = report.data.rows[0];
    if (!first) return 'No encontré filas para esta consulta.';
    return report.data.headers[0] === 'Indicador'
      ? first.join(' · ')
      : 'Encontré ' + report.data.rows.length + ' filas. Te las dejé en la pizarra.';
  }
  const { plan, page } = report;
  if (!page.groups) return 'No hay grupos para esos filtros.';
  return (
    measures[plan.measure] +
    ' · ' +
    (plan.measure === 'count' ? page.total.current.value : formatMoney(page.total.current.value)) +
    ' en todo el período.'
  );
}

function Chart({ report, points }: { report: Report; points: Point[] }) {
  const max = Math.max(1, ...points.flatMap((p) => [Math.abs(p.value), Math.abs(p.previous ?? 0)]));
  const sales = report.kind === 'sales' ? report : null;
  return (
    <figure className="iris-chart">
      <figcaption>
        <h2>
          {sales
            ? measures[sales.plan.measure] +
              (sales.plan.group === 'total'
                ? ''
                : ' por ' + dimensions[sales.plan.group].toLowerCase())
            : report.kind === 'rows'
              ? report.data.source
              : ''}
        </h2>
        <p>
          {report.kind === 'rows'
            ? report.data.note
            : report.plan.period.from +
              ' al ' +
              report.plan.period.to +
              (report.restricted ? ' · Ámbito asignado' : '') +
              ' · ' +
              points.length +
              ' de ' +
              report.page.groups +
              ' grupos'}
        </p>
        {sales?.plan.previous && (
          <p>
            En dorado · {sales.plan.previous.from} al {sales.plan.previous.to}
          </p>
        )}
      </figcaption>
      {points.map((p, i) => (
        <div key={i} className="iris-point">
          <div>
            <span>{p.label}</span>
            <strong>{p.display}</strong>
          </div>
          <div className="iris-track">
            <i
              className={p.value < 0 ? 'negative' : ''}
              style={{
                width: (Math.abs(p.value) / max) * 100 + '%',
                animationDelay: Math.min(i, 15) * 35 + 'ms',
              }}
            />
          </div>
          {p.previous !== undefined && (
            <>
              <div className="iris-track">
                <i
                  className="previous"
                  style={{ width: (Math.abs(p.previous) / max) * 100 + '%' }}
                />
              </div>
              <small>
                Anterior · {sales?.plan.measure === 'count' ? p.previous : formatMoney(p.previous)}
              </small>
            </>
          )}
          {sales?.plan.measure === 'margin' && (
            <small>Cobertura · {sales.page.rows[i]?.current.coverage ?? '—'} %</small>
          )}
        </div>
      ))}
    </figure>
  );
}

export function ReportBoard({
  report,
  chart,
  toggle,
  more,
  location,
  propose,
}: {
  report: Report;
  chart: boolean;
  toggle: () => void;
  more: () => void;
  location: (id: string) => void;
  propose: ((ids: string[]) => void) | undefined;
}) {
  const points = series(report);
  const drawing = chart && !!points.length;
  return (
    <section className="iris-paper">
      {!!points.length && (
        <button className="button secondary small iris-switch" onClick={toggle}>
          {drawing ? 'Ver tabla' : 'Ver gráfico'}
        </button>
      )}
      {drawing ? (
        <>
          <Chart report={report} points={points} />
          {report.kind === 'sales' && report.page.cursor && (
            <button className="button secondary" onClick={more}>
              Mostrar más
            </button>
          )}
        </>
      ) : report.kind === 'sales' ? (
        <div className="perla-assistant exploration">
          <Results
            page={report.page}
            plan={report.plan}
            restricted={report.restricted}
            bars={false}
            more={more}
            busy={false}
            propose={propose}
          />
        </div>
      ) : (
        <>
          <h2>{report.data.source}</h2>
          <p>{report.data.note}</p>
          {report.data.locations && (
            <label>
              Ubicación{' '}
              <select value={report.data.locationId} onChange={(e) => location(e.target.value)}>
                {report.data.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {report.data.rows.length ? (
            <div className="iris-table">
              <table>
                <thead>
                  <tr>
                    {report.data.headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.data.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((v, j) => (
                        <td key={j}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>Sin resultados para esta consulta.</p>
          )}
        </>
      )}
    </section>
  );
}
