import { useCallback, useRef, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { webRequest, webValue } from '../../web-client';
import {
  reportFor,
  purchaseText,
  type ShoppingItem,
  reportRecipes,
  type RecipeReport,
  type ReportId,
} from '../../../shared/report-recipes';
import { metricFor, recipes, type Metric } from '../../../shared/assistant';
import type { MonthlyReport } from '../../../shared/reports';
import { formatMoney, normalizeSearch } from '../../../domain/values';
import '../assistant.css';
import { useAssistantStatus } from '../settings/AssistantSettingsPanel';

export function monthlyRows(metric: Metric | null, data: MonthlyReport, profit: boolean) {
  const result = data.operatingResult;
  const rows: [string, number][] =
    metric === 'profit' && profit && result
      ? [
          ['Resultado operativo estimado', result.estimatedCents],
          ['Margen conocido', data.profitability.grossMarginCents],
          ['Gastos', result.expensesCents],
          ['Ajustes de costo', result.supplierCostAdjustmentsCents ?? 0],
        ]
      : metric === 'profit' && profit
        ? [['Margen conocido', data.profitability.grossMarginCents]]
        : metric === 'compare'
          ? [
              ['Ventas netas', data.totals.netCents],
              ['Período anterior', data.comparison.previous.netCents],
              ['Diferencia', data.totals.netCents - data.comparison.previous.netCents],
            ]
          : metric === 'sales'
            ? [
                ['Ventas netas', data.totals.netCents],
                ['Ticket promedio', data.totals.averageCents],
              ]
            : [];
  return rows;
}

export function MetricAssistant({
  data,
  profit,
  currentMonth,
  selectMonth,
  onBuy,
}: {
  onBuy?: ((items: ShoppingItem[]) => void) | undefined;
  data: MonthlyReport;
  profit: boolean;
  currentMonth: string;
  selectMonth: (month: string) => void;
}) {
  const status = useAssistantStatus();
  const [opened, setOpened] = useState(false);
  const allowed = useQuery({
    queryKey: ['assistant-recipe-catalog'],
    queryFn: () => webValue<ReportId[]>('/assistant/recipes'),
    enabled: opened && !!status.data?.metrics,
    staleTime: 0,
  });
  const [answer, setAnswer] = useState<{
    id: ReportId;
    value: RecipeReport;
    percent: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const resetAnswer = useCallback(() => {
    active.current?.abort();
    setAnswer(null);
    setLoading(false);
  }, []);
  async function operational(
    id: ReportId,
    percent = false,
    locationId?: string,
    month = data.month,
    list?: string,
  ) {
    resetAnswer();
    setMetric(null);
    setError('');
    setLoading(true);
    const controller = new AbortController();
    active.current = controller;
    try {
      const result = await webRequest<RecipeReport>(
        '/assistant/recipes',
        'POST',
        {
          recipe: id,
          month,
          ...(list ? { list } : {}),
          ...(locationId ? { locationId } : {}),
          percent,
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (!result.ok) throw Error(result.error.message);
      setAnswer({ id, value: result.value, percent });
    } catch (e) {
      if (!controller.signal.aborted) setError((e as Error).message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }
  const [text, setText] = useState('');
  const [metric, setMetric] = useState<Metric | null>(null);
  const [error, setError] = useState('');
  const [chart, setChart] = useState(false);
  const [shownMonth, setShownMonth] = useState(data.month);
  if (shownMonth !== data.month) {
    setShownMonth(data.month);
    setAnswer(null);
    setLoading(false);
    setError('');
  }
  useEffect(() => () => active.current?.abort(), [data.month]);
  const clear = useCallback(() => {
    resetAnswer();
    setText('');
    setMetric(null);
    setError('');
    setChart(false);
  }, [resetAnswer]);
  useEffect(() => {
    const timer = setTimeout(clear, 900000);
    window.addEventListener('pagehide', clear);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', clear);
    };
  }, [text, metric, chart, answer, clear]);
  function ask(question: string) {
    const normalized = normalizeSearch(question);
    resetAnswer();
    const id = reportFor(question);
    if (id) {
      void operational(
        id,
        normalized.includes('porcentaje'),
        undefined,
        normalized.includes('este mes') ? currentMonth : data.month,
        purchaseText(question),
      );
      return;
    }
    const selected = metricFor(question);
    setError('');
    setMetric(null);
    if (!selected || /\b(hoy|dia|desde|hasta)\b|\d/.test(normalized)) {
      setError('Elegí una consulta mensual y usá el selector de mes para cambiar el período.');
      return;
    }
    if (selected === 'profit' && !profit) {
      setError('Rentabilidad no está disponible.');
      return;
    }
    if (normalized.includes('este mes')) selectMonth(currentMonth);
    else if (selected !== 'compare' && /mes (pasado|anterior)/.test(normalized)) {
      const date = new Date(currentMonth + '-01T12:00:00Z');
      date.setUTCMonth(date.getUTCMonth() - 1);
      selectMonth(date.toISOString().slice(0, 7));
    }
    setMetric(selected);
  }
  const result = data.operatingResult;
  const rows = monthlyRows(metric, data, profit);
  const max = Math.max(1, ...rows.map(([, value]) => Math.abs(value)));
  if (!status.data?.metrics) return null;
  return (
    <details
      className="perla-assistant"
      onToggle={(e) => {
        setOpened(e.currentTarget.open);
        if (!e.currentTarget.open) clear();
      }}
    >
      <summary>Consultar resultados del mes</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(text);
        }}
      >
        <label>
          Pregunta sobre ventas o resultados
          <input
            maxLength={180}
            value={text}
            placeholder="¿Cuánto gané este mes?"
            onChange={(e) => {
              resetAnswer();
              setText(e.target.value);
              setMetric(null);
              setError('');
            }}
          />
        </label>
        <button className="button primary">Consultar</button>{' '}
        <button type="button" className="button secondary" onClick={clear}>
          Limpiar
        </button>
      </form>
      <div>
        {recipes
          .filter((r) => profit || r.id !== 'profit')
          .map((r) => (
            <button
              className="button secondary small"
              type="button"
              key={r.id}
              onClick={() => {
                setText(r.label);
                ask(r.label);
              }}
            >
              {r.label}
            </button>
          ))}
      </div>
      <div>
        {reportRecipes
          .filter((r) => allowed.data?.includes(r.id))
          .map((r) => (
            <button
              type="button"
              className="button secondary small"
              key={r.id}
              onClick={() => {
                setText(r.label);
                ask(r.label);
              }}
            >
              {r.label}
            </button>
          ))}
      </div>
      {loading && <p role="status">Consultando…</p>}
      {answer && (
        <section aria-live="polite">
          <h3>{answer.value.source}</h3>
          <p>{answer.value.note}</p>
          {answer.value.locations && (
            <label>
              Ubicación para reponer
              <select
                value={answer.value.locationId}
                onChange={(e) => void operational('stock', false, e.target.value)}
              >
                {answer.value.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {answer.id === 'margin' && (
            <button
              type="button"
              className="button secondary"
              onClick={() => void operational('margin', !answer.percent)}
            >
              Ordenar por {answer.percent ? 'importe' : 'porcentaje'}
            </button>
          )}
          {answer.id === 'buy' && onBuy && (
            <button
              type="button"
              className="button primary"
              onClick={() => onBuy(answer.value.items ?? [])}
            >
              Comparar mi lista de compra
            </button>
          )}
          {answer.value.headers.length > 0 &&
            (answer.value.rows.length ? (
              <div className="register-grid">
                <table>
                  <thead>
                    <tr>
                      {answer.value.headers.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {answer.value.rows.map((row, i) => (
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
              <p>Sin coincidencias para esta consulta.</p>
            ))}
        </section>
      )}
      {error && <p role="alert">{error}</p>}
      {metric && (
        <section aria-live="polite">
          <small>
            Resultados · {data.period.from} al {data.period.to} · ARS ·{' '}
            {new Date(data.generatedAt).toLocaleString('es-AR')}
          </small>
          {!rows.length ? (
            <p>El informe no tiene este indicador.</p>
          ) : (
            <>
              <table>
                <tbody>
                  {rows.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>
                        {formatMoney(value)}
                        {chart && (
                          <span
                            aria-hidden="true"
                            className={value < 0 ? 'negative' : ''}
                            style={{ width: (100 * Math.abs(value)) / max + '%' }}
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {metric === 'profit' && (
                <p>
                  {!result &&
                    'El período no tiene gastos ni ajustes registrados. Se muestra el margen sobre las ventas con costo conocido. '}
                  Cobertura de costos {data.profitability.coverageBasisPoints / 100} %{' '}
                  {result?.partial ? '· Resultado parcial' : ''}
                </p>
              )}
              {metric === 'sales' && <p>{data.totals.saleCount} operaciones</p>}
              {metric === 'compare' && (
                <p>
                  Anterior del {data.period.previousFrom} al {data.period.previousTo} ·{' '}
                  {data.comparison.changeBasisPoints === null
                    ? 'Sin base porcentual'
                    : data.comparison.changeBasisPoints / 100 + ' %'}
                </p>
              )}
              <button
                type="button"
                className="button secondary small"
                onClick={() => setChart(!chart)}
              >
                {chart ? 'Ocultar barras' : 'Comparar magnitudes con barras'}
              </button>
            </>
          )}
        </section>
      )}
    </details>
  );
}
