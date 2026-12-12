import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Proposal, ProposalInput, Source } from '../../../worker/purchases/proposal';
import { formatStock } from '../../../domain/inventory';
import { formatMoney, parseQuantity, quantityInput } from '../../../domain/values';
import { EntityPicker } from '../../components/EntityPicker';
import { activeCatalog } from '../../components/catalogPicker';
import { controlValue } from '../control/client';
import { errorMessage } from '../../api';

type Item = { productId: string; name: string; unit: 'KG' | 'UNIT'; value: string };
export type Seed =
  | { source: Source }
  | {
      items: Item[];
      pins: Record<string, string>;
      deadline: string;
      limit: number;
      split: boolean;
    };
type Named = { id: string; name: string; active?: number };
export function PurchaseProposal({
  seed,
  orders,
  locations,
  open,
  close,
}: {
  seed: Seed | null;
  orders: ProposalInput['orders'];
  locations: Named[];
  open: (id: string) => void;
  close: () => void;
}) {
  const initial = seed && 'items' in seed ? seed : null;
  const source = seed && 'source' in seed ? seed.source : null;
  const cache = useQueryClient();
  const [items, setItems] = useState<Item[]>(initial?.items ?? []);
  const [destination, setDestination] = useState('');
  const locationId = destination || locations.find((l) => l.active)?.id || '';
  const [pins, setPins] = useState<Record<string, string>>(initial?.pins ?? {});
  const [deadline, setDeadline] = useState(initial?.deadline ?? '');
  const [limit, setLimit] = useState(initial?.limit ?? 12);
  const [split, setSplit] = useState(initial?.split ?? false);
  const [preview, setPreview] = useState<{ input: ProposalInput; plan: Proposal } | null>(null);
  const [busy, setBusy] = useState(false),
    [notice, setNotice] = useState('');
  const [review, setReview] = useState<Record<string, boolean>>({}),
    [saved, setSaved] = useState<Record<string, string>>({});
  const plan = preview?.plan;
  const current =
    preview &&
    JSON.stringify(preview.input.orders) === JSON.stringify(orders) &&
    preview.input.locationId === locationId;
  useEffect(() => {
    if (!preview) return;
    const t = setTimeout(() => {
      setPreview(null);
      setNotice('La vista venció. Volvé a calcular.');
    }, 900000);
    return () => clearTimeout(t);
  }, [preview]);
  function reset() {
    setPreview(null);
    setNotice('');
    setReview({});
    setSaved({});
  }
  async function calculate(next = pins) {
    reset();
    setBusy(true);
    try {
      if (Object.values(next).some((id) => id && !orders.some((o) => o.id === id)))
        throw Error('Se quitó una oferta fijada. Volvé a seleccionarla o liberá las preferencias.');
      const input: ProposalInput = {
        locationId,
        orders,
        pins: Object.fromEntries(
          Object.entries(next).filter(([, id]) => orders.some((o) => o.id === id)),
        ),
        deadline,
        limit,
        split,
        source: source ?? {
          kind: 'list',
          lines: items.map((i) => ({
            productId: i.productId,
            quantity: parseQuantity(i.value, i.unit),
          })),
        },
      };
      if (
        input.source.kind === 'list' &&
        (!input.source.lines.length || input.source.lines.some((l) => !l.quantity))
      )
        throw Error('Agregá productos con cantidades positivas.');
      setPreview({
        input,
        plan: await controlValue<Proposal>('replenishment', 'purchaseProposal', input),
      });
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function approve(offerId: string) {
    if (!preview || !review[offerId] || busy) return;
    setBusy(true);
    setNotice('');
    try {
      const order = await controlValue<{ id: string }>('replenishment', 'approveSupplier', {
        input: preview.input,
        token: preview.plan.token,
        offerId,
      });
      setSaved((s) => ({ ...s, [offerId]: order.id }));
      void cache.invalidateQueries({ queryKey: ['control', 'replenishment'] });
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel offer-comparison purchase-proposal">
      <div className="offer-toolbar">
        <h2>Propuesta de compra</h2>
        <button className="button secondary" onClick={close}>
          Cerrar propuesta
        </button>
      </div>
      <p>
        {source?.kind === 'document'
          ? 'Se usa el saldo pendiente del documento.'
          : source?.kind === 'minimum'
            ? 'Se recalculan los mínimos actuales de los productos transferidos.'
            : 'Ingresá la demanda antes de descontar stock.'}{' '}
        Seleccioná las cotizaciones del listado inferior ({orders.length} elegidas). También podés
        calcular sin ofertas para pedir precios.
      </p>
      {initial && (
        <p>
          Se mantienen cantidades, proveedores fijados y restricciones. Se usan los fletes guardados
          en las ofertas.
        </p>
      )}
      <fieldset disabled={busy} className="offer-controls" onChange={reset}>
        <label>
          Destino de compra
          <select value={locationId} onChange={(e) => setDestination(e.target.value)}>
            {locations
              .filter((l) => l.active)
              .map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          Entrega hasta
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </label>
        <label>
          Hasta cuántos proveedores
          <select value={limit} onChange={(e) => setLimit(+e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i}>{i + 1}</option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} />
          Permitir repartir un producto
        </label>
        {!source && (
          <EntityPicker
            label="Sumar producto"
            local
            queryKey="supplier-quote-catalog"
            value={null}
            load={async () => (await activeCatalog()).filter((p) => p.trackStock)}
            onChange={(p) => {
              if (!p || items.some((i) => i.productId === p.id)) return;
              reset();
              setItems([
                ...items,
                {
                  productId: p.id,
                  name: p.name,
                  unit: p.saleUnit,
                  value: quantityInput(p.saleUnit === 'KG' ? 1000 : 1, p.saleUnit),
                },
              ]);
            }}
          />
        )}
        {items.map((i) => (
          <label key={i.productId}>
            {i.name} ({i.unit === 'KG' ? 'kg' : 'unidades'})
            <input
              value={i.value}
              inputMode="decimal"
              onChange={(e) =>
                setItems(items.map((x) => (x === i ? { ...x, value: e.target.value } : x)))
              }
            />
            <button
              className="button ghost"
              onClick={() => {
                reset();
                setItems(items.filter((x) => x !== i));
              }}
            >
              Quitar {i.name}
            </button>
          </label>
        ))}
        <button className="button primary" onClick={() => void calculate()}>
          Calcular compra
        </button>
      </fieldset>
      {Object.values(pins).some(Boolean) && (
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => {
            reset();
            setPins({});
          }}
        >
          Liberar proveedores fijados
        </button>
      )}
      {notice && <p role="alert">{notice}</p>}
      {preview && !current && <p>La selección cambió. Volvé a calcular.</p>}
      {current && plan && (
        <>
          <h3>{plan.label} · Stock del destino</h3>
          <p>
            El disponible excluye lotes bloqueados o vencidos y reservas ajenas. Incluye la reserva
            propia local. Las reservas propias en otro destino cubren demanda aparte. Revisá las
            entradas pendientes antes de comprar. Sin conteo se supone cero. El selector muestra el
            costo del renglón antes del flete.
          </p>
          <div className="register-grid">
            <table>
              <thead>
                <tr>
                  {[
                    'Producto',
                    'Demanda',
                    'Existencia',
                    'Bloqueado',
                    'Reserva ajena',
                    'Propia local / otra',
                    'Disponible',
                    'En camino',
                    'Comprar',
                    'Proveedor',
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {plan.rows.map((r) => {
                  const q = (n: number) => formatStock(n, r.unit);
                  return (
                    <tr key={r.productId}>
                      <th>{r.name}</th>
                      <td>{q(r.requested)}</td>
                      <td>{r.stock === null ? 'Sin conteo' : q(r.stock)}</td>
                      <td>{q(r.blocked)}</td>
                      <td>{q(r.reserved)}</td>
                      <td>
                        {q(r.own)} / {q(r.elsewhere)}
                      </td>
                      <td>{q(r.usable)}</td>
                      <td>{q(r.incoming)}</td>
                      <td>{q(r.quantity)}</td>
                      <td>
                        {!!r.quantity && (
                          <select
                            aria-label={'Proveedor para ' + r.name}
                            disabled={busy}
                            value={preview.input.pins[r.productId] ?? ''}
                            onChange={(e) => {
                              const next = { ...pins, [r.productId]: e.target.value };
                              setPins(next);
                              void calculate(next);
                            }}
                          >
                            <option value="">Automático</option>
                            {plan.options.map((o) => {
                              const cell = plan.alternatives
                                .find((a) => a.productId === r.productId)
                                ?.cells.find((c) => c.id === o.id);
                              return (
                                <option key={o.id} value={o.id}>
                                  {o.name} ·{' '}
                                  {cell?.cost != null ? formatMoney(cell.cost) : cell?.reason}
                                </option>
                              );
                            })}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!plan.rows.some((r) => r.quantity > 0) && (
            <p>La demanda está cubierta. No hace falta comprar.</p>
          )}
          {plan.excluded
            .filter((x) => x.reason)
            .map((x) => (
              <p key={x.id}>
                {plan.options.find((o) => o.id === x.id)?.name} · {x.reason}
              </p>
            ))}
          {plan.missing.length > 0 && (
            <>
              <h3>Sin asignar · Revisá precios, mínimos y restricciones</h3>
              <label>
                Solicitud de precios para copiar
                <textarea
                  readOnly
                  rows={5}
                  onFocus={(e) => e.target.select()}
                  value={[
                    'Hola, ¿podrían cotizar estos productos?',
                    ...plan.missing.map((r) => r.name + ' · ' + formatStock(r.quantity, r.unit)),
                    'Indiquen disponibilidad, entrega, IVA, flete y vigencia. Gracias.',
                  ].join('\n')}
                />
              </label>
            </>
          )}
          {plan.groups.length > 0 && (
            <>
              <h3>
                {plan.missing.length ? 'Compra parcial' : 'Compra propuesta'} ·{' '}
                {formatMoney(plan.groups.reduce((s, g) => s + g.total, 0))}
                {plan.approximate ? ' · aproximada' : ''}
                {plan.warnings.length ? ' · provisional' : ''}
              </h3>
              {plan.single !== null && (
                <p>
                  Con un proveedor para los mismos productos asignados · {formatMoney(plan.single)}
                </p>
              )}
              {plan.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
              <p>
                Revisá cada proveedor. El pedido conserva el precio unitario de la escala. Los
                descuentos, impuestos, cargos y flete se incluyen en esta estimación según los datos
                disponibles. Verificalos al recibir. Evitá confirmar también el pedido original si
                las cantidades cambian.
              </p>
              {plan.groups.map((g) => (
                <section className="panel" key={g.id}>
                  <h3>
                    {g.supplier} · {g.reference} · {formatMoney(g.total)}
                  </h3>
                  <p>
                    Entrega {g.delivery ?? 'a confirmar'} · Flete{' '}
                    {g.freight === null ? 'pendiente' : formatMoney(g.freight)}
                  </p>
                  <ul>
                    {g.parts.map((p) => (
                      <li key={p.productId}>
                        {p.name} · {formatStock(p.bought, p.unit)} a {formatMoney(p.unitPrice)} ·{' '}
                        {formatMoney(p.cost)}{' '}
                        {p.bought > p.quantity &&
                          ' · excedente ' + formatStock(p.bought - p.quantity, p.unit)}
                      </li>
                    ))}
                  </ul>
                  {g.revenue !== null && (
                    <p>
                      Margen interno estimado sobre lo que falta comprar · Venta{' '}
                      {formatMoney(g.revenue)} menos compra con excedentes y flete conocido ={' '}
                      {formatMoney(g.revenue - g.total)}{' '}
                      {g.revenue > 0 &&
                        '(' + (((g.revenue - g.total) * 100) / g.revenue).toFixed(1) + ' %)'}
                      . Excluye stock propio y gastos generales.
                    </p>
                  )}
                  {saved[g.id] ? (
                    <button className="button secondary" onClick={() => open(saved[g.id]!)}>
                      Abrir borrador de {g.supplier}
                    </button>
                  ) : (
                    <div className="offer-controls">
                      <label>
                        <input
                          type="checkbox"
                          checked={!!review[g.id]}
                          onChange={(e) => setReview({ ...review, [g.id]: e.target.checked })}
                        />
                        Revisé cantidades y condiciones de {g.supplier}
                      </label>
                      <button
                        className="button primary"
                        disabled={busy || !review[g.id]}
                        onClick={() => void approve(g.id)}
                      >
                        {g.reuse ? 'Usar borrador existente de ' : 'Preparar borrador de '}
                        {g.supplier}
                      </button>
                    </div>
                  )}
                </section>
              ))}
            </>
          )}
        </>
      )}
    </section>
  );
}
