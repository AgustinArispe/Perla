import { useCallback, useEffect, useRef, useState } from 'react';
import {
  dimensions,
  initialPlan,
  localPlan,
  measures,
  orders,
  planSchema,
  type Plan,
  type Page,
  type Summary,
} from '../../../shared/exploration';
import { formatMoney } from '../../../domain/values';
import { webRequest } from '../../web-client';
import { unwrap } from '../../api';
import { useAssistantStatus } from '../settings/AssistantSettingsPanel';

type Access = { scope: string; byLocation: boolean; margin: boolean; restricted: boolean };
const endpoint = '/assistant/explore';
type Transfer = { propose?: ((ids: string[]) => void) | undefined };
export function ExplorePanel({ period, propose }: Transfer & { period: Plan['period'] }) {
  const { data } = useAssistantStatus();
  const [open, setOpen] = useState(false);
  if (!data?.metrics || !data.exploration) return null;
  return (
    <details
      className="perla-assistant exploration"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>Consultas personalizadas de ventas</summary>
      {open && (
        <Explorer propose={propose} period={period} external={data.external && data.configured} />
      )}
    </details>
  );
}
function Explorer({
  period,
  external,
  propose,
}: Transfer & { period: Plan['period']; external: boolean }) {
  const [access, setAccess] = useState<Access | null>(null);
  const [plan, setPlan] = useState(() => initialPlan(period));
  const [text, setText] = useState(''),
    [notice, setNotice] = useState('');
  const [page, setPage] = useState<Page | null>(null),
    [bars, setBars] = useState(false),
    [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const scope = useRef('');
  const { from, to } = period;
  const reset = useCallback((next: Plan) => {
    pending.current?.abort();
    setBusy(false);
    setPage(null);
    setNotice('');
    setPlan(next);
  }, []);
  const clear = useCallback(() => {
    reset(initialPlan({ from, to }));
    setText('');
    setBars(false);
  }, [from, to, reset]);
  function touch() {
    clearTimeout(timer.current);
    timer.current = setTimeout(clear, 900000);
  }
  useEffect(() => {
    let live = true,
      checking = false;
    async function verify() {
      if (checking) return;
      checking = true;
      try {
        const result = unwrap(await webRequest<Access>(endpoint, 'POST', { action: 'access' }));
        if (!live) return;
        if (scope.current && scope.current !== result.scope) {
          clear();
          setNotice('Cambió el acceso. Prepará otra consulta.');
        }
        scope.current = result.scope;
        setAccess(result);
      } catch {
        if (live) {
          clear();
          setAccess(null);
          setNotice('Se perdió el acceso a las consultas.');
        }
      } finally {
        checking = false;
      }
    }
    void verify();
    const interval = setInterval(() => void verify(), 30000);
    const focus = () => void verify();
    window.addEventListener('focus', focus);
    window.addEventListener('pagehide', clear);
    return () => {
      live = false;
      clearInterval(interval);
      clearTimeout(timer.current);
      pending.current?.abort();
      window.removeEventListener('focus', focus);
      window.removeEventListener('pagehide', clear);
    };
  }, [clear]);
  async function request(action: 'local' | 'prepare' | 'run', more = false) {
    if (!access) return;
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date());
    const local = action === 'run' ? null : localPlan(text, plan, today);
    if (local) {
      const parsed = planSchema.safeParse(local);
      if (
        !parsed.success ||
        (!access.margin && local.measure === 'margin') ||
        (!access.byLocation && (local.group === 'location' || local.location))
      ) {
        setNotice('Revisá los permisos, la agrupación y el límite de filas.');
        return;
      }
      reset(local);
      setText('');
      setNotice('Filtros preparados localmente. Revisalos y pulsá Consultar datos.');
      return;
    }
    if (action === 'local') {
      setNotice(
        'Precisá la métrica y el período en los filtros.' +
          (external ? ' También podés pedirle a Luna que interprete la pregunta.' : ''),
      );
      return;
    }
    const parsed = planSchema.safeParse(plan);
    if (!parsed.success) {
      setNotice(parsed.error.issues[0]?.message ?? 'Revisá los filtros.');
      return;
    }
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setNotice('');
    if (!more) setPage(null);
    try {
      if (action === 'prepare') {
        const next = unwrap(
          await webRequest<Plan>(
            endpoint,
            'POST',
            { action, text, plan: parsed.data },
            controller.signal,
          ),
        );
        if (controller.signal.aborted) return;
        setPlan(next);
        setText('');
        setNotice('Luna preparó los filtros. Revisalos antes de consultar.');
      } else {
        const result = unwrap(
          await webRequest<Page>(
            endpoint,
            'POST',
            { action, plan: parsed.data, cursor: more ? page?.cursor : null },
            controller.signal,
          ),
        );
        if (controller.signal.aborted) return;
        if (result.scope !== access.scope)
          throw Error('Cambió el acceso. Volvé a abrir la consulta.');
        setPage({ ...result, rows: more ? [...(page?.rows ?? []), ...result.rows] : result.rows });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setPage(null);
        setNotice(error instanceof Error ? error.message : 'No se pudo consultar.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setBusy(false);
        touch();
      }
    }
  }
  if (!access) return <p role="status">{notice || 'Verificando acceso…'}</p>;
  const change = (patch: Partial<Plan>) => reset({ ...plan, ...patch });
  return (
    <div onInput={touch} onClick={touch} onKeyDown={touch}>
      <label>
        ¿Qué querés consultar?
        <input
          maxLength={600}
          value={text}
          placeholder="Ventas por rubro, operaciones por día o cuánto vendí hoy"
          onChange={(e) => {
            reset(plan);
            setText(e.target.value);
          }}
        />
      </label>
      <button
        className="button secondary"
        disabled={busy || !text.trim()}
        onClick={() => void request('local')}
      >
        Preparar filtros
      </button>{' '}
      {external && (
        <button
          className="button secondary"
          disabled={busy || !text.trim()}
          onClick={() => void request('prepare')}
        >
          Interpretar con Luna
        </button>
      )}
      {external && (
        <p>
          <small>
            Si las reglas locales no alcanzan, Luna recibe la pregunta y los filtros visibles.
          </small>
        </p>
      )}
      <div className="explore-fields">
        <label>
          Métrica
          <select
            value={plan.measure}
            onChange={(e) => change({ measure: e.target.value as Plan['measure'] })}
          >
            {Object.entries(measures)
              .filter(([k]) => k !== 'margin' || access.margin)
              .map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
          </select>
        </label>
        <label>
          Agrupar por
          <select
            value={plan.group}
            onChange={(e) => {
              const group = e.target.value as Plan['group'];
              change({ group, order: ['day', 'week'].includes(group) ? 'date' : 'high' });
            }}
          >
            {Object.entries(dimensions)
              .filter(([k]) => k !== 'location' || access.byLocation)
              .map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
          </select>
        </label>
        <Dates range={plan.period} update={(period) => change({ period })} />
        <label>
          Producto contiene
          <input
            maxLength={120}
            value={plan.product}
            onChange={(e) => change({ product: e.target.value })}
          />
        </label>
        <label>
          Rubro exacto
          <input
            maxLength={120}
            value={plan.category}
            onChange={(e) => change({ category: e.target.value })}
          />
        </label>
        {access.byLocation && (
          <label>
            Local exacto
            <input
              maxLength={120}
              value={plan.location}
              onChange={(e) => change({ location: e.target.value })}
            />
          </label>
        )}
        <label>
          Orden
          <select
            value={plan.order}
            onChange={(e) => change({ order: e.target.value as Plan['order'] })}
          >
            {Object.entries(orders).map(([k, v]) => (
              <option
                key={k}
                value={k}
                disabled={
                  (['up', 'down'].includes(k) && !plan.previous) ||
                  (k === 'date' && !['day', 'week'].includes(plan.group))
                }
              >
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mínimo de ventas por grupo y período
          <input
            type="number"
            min={0}
            max={100000}
            value={plan.minimum}
            onChange={(e) => change({ minimum: Number(e.target.value) })}
          />
        </label>
        <label>
          Máximo de filas
          <input
            type="number"
            min={1}
            max={100}
            value={plan.limit || ''}
            onChange={(e) => change({ limit: Number(e.target.value) })}
          />
        </label>
      </div>
      <label className="explore-compare">
        <input
          type="checkbox"
          checked={!!plan.previous}
          onChange={(e) =>
            change({
              previous: e.target.checked
                ? (localPlan('comparar con el período anterior', plan, '')?.previous ?? period)
                : null,
              order: 'high',
            })
          }
        />{' '}
        Comparar con otro período
      </label>
      {plan.previous && (
        <div className="explore-fields">
          <Dates comparison range={plan.previous} update={(previous) => change({ previous })} />
        </div>
      )}
      <button
        className="button primary"
        disabled={busy || !!text.trim()}
        onClick={() => void request('run')}
      >
        {busy ? 'Procesando…' : 'Consultar datos'}
      </button>{' '}
      <button className="button secondary" onClick={clear}>
        Limpiar consulta
      </button>
      {notice && <p role="status">{notice}</p>}
      {page && (
        <Results
          propose={propose}
          page={page}
          plan={plan}
          restricted={access.restricted}
          bars={bars}
          toggle={() => setBars(!bars)}
          busy={busy}
          more={() => void request('run', true)}
        />
      )}
    </div>
  );
}

function Dates({
  range,
  comparison,
  update,
}: {
  range: Plan['period'];
  comparison?: boolean;
  update: (range: Plan['period']) => void;
}) {
  return (['from', 'to'] as const).map((field) => (
    <label key={field}>
      {comparison ? 'Comparación · ' : ''}
      {field === 'from' ? 'Desde' : 'Hasta'}
      <input
        type="date"
        value={range[field]}
        onChange={(e) => update({ ...range, [field]: e.target.value })}
      />
    </label>
  ));
}
export function Results({
  propose,
  page,
  plan,
  restricted,
  bars,
  toggle,
  busy,
  more,
}: {
  propose?: Transfer['propose'];
  page: Page;
  plan: Plan;
  restricted: boolean;
  bars: boolean;
  toggle?: () => void;
  busy: boolean;
  more: () => void;
}) {
  const format = (value: number) =>
    plan.measure === 'count' ? value.toLocaleString('es-AR') : formatMoney(value);
  const max = Math.max(1, ...page.rows.map((r) => Math.abs(r.current.value)));
  function cell(s: Summary) {
    return (
      <>
        {format(s.value)}
        <small>
          {s.count} ventas · {s.returns} devoluciones
          {plan.measure === 'margin' &&
            ' · Cobertura ' +
              (s.coverage === null ? 'sin base' : s.coverage + ' %') +
              ' · ' +
              s.missing +
              ' líneas sin costo'}
        </small>
      </>
    );
  }
  const [checked, setChecked] = useState<string[]>([]);
  const ids = page.rows.flatMap((r) =>
    r.productId && checked.includes(r.productId) ? [r.productId] : [],
  );
  const { current, previous } = page.total;
  return (
    <section aria-live="polite">
      {propose && plan.group === 'product' && (
        <p>
          Solo se transfieren los productos marcados para revisar sus mínimos y stock actuales. Las
          ventas históricas no se toman como cantidades a comprar.{' '}
          <button
            className="button secondary"
            disabled={!ids.length || ids.length > 200 || busy}
            onClick={() => propose(ids)}
          >
            Revisar compra de seleccionados ({ids.length})
          </button>
        </p>
      )}
      <h3>
        {measures[plan.measure]} · {dimensions[plan.group]}
      </h3>
      <small>
        Ventas confirmadas y devoluciones por fecha de movimiento ·{' '}
        {restricted ? 'Ámbito asignado' : 'Todo el negocio'} ·{' '}
        {new Date(page.generated).toLocaleString('es-AR')} · Importes en ARS
      </small>
      <div>
        <strong>Total antes del mínimo y del recorte</strong> {cell(current)}
        {previous && <div>Comparación {cell(previous)}</div>}
      </div>
      {!page.groups ? (
        <p>Sin grupos que cumplan los filtros.</p>
      ) : (
        <>
          <div>
            {page.rows.length} de {page.groups} grupos · {plan.period.from} al {plan.period.to}
            {plan.previous && ' frente al ' + plan.previous.from + ' al ' + plan.previous.to}
          </div>
          {toggle && <button className="button secondary" onClick={toggle}>
            {bars ? 'Ocultar barras' : 'Ver barras'}
          </button>}
          <div className="explore-table">
            <table>
              <thead>
                <tr>
                  <th>Grupo</th>
                  <th>Actual</th>
                  {plan.previous && (
                    <>
                      <th>Comparación</th>
                      <th>Diferencia</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {page.rows.map((r, i) => (
                  <tr key={i}>
                    <th>
                      {propose && r.productId && (
                        <input
                          type="checkbox"
                          aria-label={'Seleccionar ' + r.label}
                          checked={checked.includes(r.productId)}
                          onChange={(e) =>
                            setChecked(
                              e.target.checked
                                ? [...checked, r.productId!]
                                : checked.filter((id) => id !== r.productId),
                            )
                          }
                        />
                      )}
                      {r.label}
                    </th>
                    <td>
                      {cell(r.current)}
                      {bars && (
                        <span
                          aria-hidden="true"
                          className={r.current.value < 0 ? 'negative' : ''}
                          style={{ width: (100 * Math.abs(r.current.value)) / max + '%' }}
                        />
                      )}
                    </td>
                    {r.previous && (
                      <>
                        <td>{cell(r.previous)}</td>
                        <td>
                          {format(r.current.value - r.previous.value)}
                          <small>
                            {r.previous.value
                              ? (
                                  ((r.current.value - r.previous.value) * 100) /
                                  r.previous.value
                                ).toLocaleString('es-AR', { maximumFractionDigits: 2 }) + ' %'
                              : 'Sin base porcentual'}
                          </small>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {page.cursor && (
            <button className="button secondary" disabled={busy} onClick={more}>
              Mostrar más
            </button>
          )}
          {!page.cursor && page.groups > page.rows.length && (
            <small>Se alcanzó el límite elegido. Acotá los filtros para ver otros grupos.</small>
          )}
        </>
      )}
    </section>
  );
}
