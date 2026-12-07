import { useState } from 'react';
import { Dialog } from '../../components/Dialog';
import { webValue } from '../../web-client';
import { errorMessage } from '../../api';
import { formatStock } from '../../../domain/inventory';
import type { Source, StockPlan } from '../../../shared/order-sources';
import './stock-origin.css';

type Line = {
  id: string;
  productName: string;
  unit: string;
  quantityBase: number;
  deliveredBase: number;
  sku?: string;
  presentation?: string | null;
};
export function plannedSource(plan: StockPlan, lineId: string): Source {
  return (
    plan.sources.find((s) => s.lineId === lineId) ?? {
      lineId,
      unitId: plan.seller.id,
      route: 'REM',
      locationId:
        plan.stock.find((s) => s.lineId === lineId && s.reserved > 0)?.locationId ??
        plan.locations[0]?.id ??
        '',
    }
  );
}
export function sourceKey(s: Source) {
  return [s.unitId, s.locationId, s.route].join('/');
}
export function sourceLabel(p: StockPlan, s: Source) {
  return [
    p.units.find((u) => u.id === s.unitId)?.name ?? 'Empresa inactiva',
    p.locations.find((l) => l.id === s.locationId)?.name ?? 'Depósito no disponible',
    ...(s.unitId !== p.seller.id ? [s.route === 'RDT' ? 'Pase con RDT' : 'Pase directo'] : []),
  ].join(' · ');
}
export function StockOrigin({
  plan,
  lines,
  id,
  revision,
  refresh,
}: {
  plan: StockPlan;
  lines: Line[];
  id: string;
  revision: number;
  refresh: () => Promise<unknown>;
}) {
  const pending = lines.filter((l) => l.quantityBase > l.deliveredBase);
  const current = pending.map((l) => plannedSource(plan, l.id));
  const [draft, setDraft] = useState<{ revision: number; sources: Source[] } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!pending.length) return null;
  const names = [...new Set(current.map((s) => sourceLabel(plan, s)))];
  function change(source: Source, all = false) {
    if (!draft) return;
    setDraft({
      ...draft,
      sources: draft.sources.map((s) =>
        all || s.lineId === source.lineId ? { ...source, lineId: s.lineId } : s,
      ),
    });
  }
  async function save() {
    if (!draft || busy) return;
    setBusy(true);
    try {
      await webValue('/commercial-orders/sources', 'POST', {
        id,
        expectedRevision: draft.revision,
        sources: draft.sources,
      });
      await refresh();
      setDraft(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="stock-origin">
        <div>
          <small>Vende</small>
          <strong>{plan.seller.name}</strong>
        </div>
        <div>
          <small>Origen del stock</small>
          <strong>{names.length === 1 ? names[0] : names.length + ' orígenes'}</strong>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            setError('');
            setDraft({ revision, sources: current });
          }}
        >
          Elegir origen
        </button>
      </div>
      {draft && (
        <Dialog title="Origen del stock" wide busy={busy} onClose={() => setDraft(null)}>
          <fieldset disabled={busy} className="dialog-body origin-editor">
            <strong>Vende · {plan.seller.name}</strong>
            {draft.sources.map((s, index) => {
              const line = lines.find((l) => l.id === s.lineId);
              if (!line) return null;
              const external = s.unitId !== plan.seller.id;
              const qty = (n: number) => formatStock(n, line.unit === 'KG' ? 'KG' : 'UNIT');
              return (
                <section key={s.lineId}>
                  <header>
                    <strong>{line.productName}</strong>
                    <span>
                      {[
                        line.sku,
                        line.presentation,
                        'Pendiente ' + qty(line.quantityBase - line.deliveredBase),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </header>
                  <div className="origin-fields">
                    <label>
                      Aporta stock
                      <select
                        value={s.unitId}
                        onChange={(e) => change({ ...s, unitId: e.target.value, route: 'REM' })}
                      >
                        {plan.units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Depósito · disponible
                      <select
                        value={s.locationId}
                        onChange={(e) => change({ ...s, locationId: e.target.value })}
                      >
                        {plan.locations.map((l) => {
                          const available =
                            plan.stock.find((v) => v.lineId === s.lineId && v.locationId === l.id)
                              ?.available ?? 0;
                          return (
                            <option key={l.id} value={l.id}>
                              {l.name}
                              {plan.tracked.includes(s.lineId) ? ' · ' + qty(available) : ''}
                            </option>
                          );
                        })}
                      </select>
                    </label>
                    {external && (
                      <label>
                        Entrega
                        <select
                          value={s.route}
                          onChange={(e) =>
                            change({ ...s, route: e.target.value as Source['route'] })
                          }
                        >
                          <option value="REM">REM directo</option>
                          <option value="RDT">RDT + constancia REM</option>
                        </select>
                      </label>
                    )}
                  </div>
                  {external && (
                    <small>
                      REM interno → REE → {s.route === 'RDT' ? 'RDT → ' : ''}REM al cliente
                    </small>
                  )}
                  {!index && pending.length > 1 && (
                    <button
                      type="button"
                      className="button secondary small"
                      onClick={() => change(s, true)}
                    >
                      Usar este origen en todos
                    </button>
                  )}
                </section>
              );
            })}
            {error && <p role="alert">{error}</p>}
          </fieldset>
          <div className="dialog-footer">
            <button className="button secondary" disabled={busy} onClick={() => setDraft(null)}>
              Volver
            </button>
            <button
              className="button primary"
              disabled={busy || !plan.locations.length}
              onClick={() => void save()}
            >
              Guardar origen
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
