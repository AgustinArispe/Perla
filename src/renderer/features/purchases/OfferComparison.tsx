import { useEffect, useState } from 'react';
import type { OfferBatch, Offer } from '../../../shared/supplier-offers';
import type {
  Comparison,
  Scenario,
  Demand,
  PurchasePart,
} from '../../../worker/purchases/compare-offers';
import {
  formatMoney,
  moneyInput,
  parseArs,
  parseQuantity,
  quantityInput,
} from '../../../domain/values';
import { formatStock } from '../../../domain/inventory';
import { errorMessage } from '../../api';
import './offer-comparison.css';

function products(offers: Offer[]) {
  const items = new Map<string, Demand>();
  for (const offer of offers)
    for (const line of offer.lines) {
      if (!items.has(line.productId))
        items.set(line.productId, {
          productId: line.productId,
          name: line.name,
          unit: line.unit,
          quantity: line.quoted,
          pin: '',
        });
    }
  return [...items.values()];
}
export function OfferComparison({
  batch,
  prepare,
  open,
  close,
}: {
  batch: OfferBatch;
  prepare: (seed: import('./PurchaseProposal').Seed) => void;
  open: ((id: string) => void) | null;
  close: () => void;
}) {
  const { offers } = batch;
  const [items] = useState(() =>
    products([...offers].sort((a, b) => Number(!!a.blocked) - Number(!!b.blocked))),
  );
  const [quantities, setQuantities] = useState(() =>
    Object.fromEntries(items.map((d) => [d.productId, quantityInput(d.quantity, d.unit)])),
  );
  const [freight, setFreight] = useState(() =>
    Object.fromEntries(
      offers.map((o) => [o.id, o.terms.freight === null ? '' : moneyInput(o.terms.freight)]),
    ),
  );
  const [pins, setPins] = useState<Record<string, string>>({});
  const [limit, setLimit] = useState(offers.length);
  const [deadline, setDeadline] = useState('');
  const [split, setSplit] = useState(false);
  const [response, setResponse] = useState<{ result?: Comparison; error?: string }>({});
  useEffect(() => {
    const timer = setTimeout(close, 900000);
    return () => clearTimeout(timer);
  }, [quantities, freight, pins, limit, deadline, split, close]);
  useEffect(() => {
    let worker: Worker | undefined;
    const timer = setTimeout(() => {
      try {
        const demand = items
          .map((d) => ({
            ...d,
            quantity: parseQuantity(quantities[d.productId]!, d.unit),
            pin: pins[d.productId] ?? '',
          }))
          .filter((d) => d.quantity > 0);
        const selected = offers.map((o) => ({
          ...o,
          terms: { ...o.terms, freight: freight[o.id]?.trim() ? parseArs(freight[o.id]!) : null },
        }));
        worker = new Worker(new URL('./offer-worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = (e) => setResponse(e.data);
        worker.onerror = () => setResponse({ error: 'No se pudo calcular la comparación.' });
        worker.postMessage({ offers: selected, demand, limit, deadline, split });
      } catch (error) {
        setResponse({ error: errorMessage(error) });
      }
    }, 120);
    return () => {
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [items, quantities, offers, pins, freight, limit, deadline, split]);
  const result = response.result;
  const winner = result?.best[0];
  const single = result?.single[0];
  const provisional = !!result?.warnings.length;
  const supplier = (id: string) => offers.find((o) => o.id === id)!.supplier;
  const names = (s: Scenario) => s.suppliers.map(supplier).join(' + ');
  function scenario(title: string, plans: Scenario[]) {
    const first = plans[0];
    const ties = plans.filter((p) => p.total === first?.total);
    return (
      <section>
        <h3>{title}</h3>
        {first ? (
          <>
            <strong>{formatMoney(first.total)}</strong>
            <span>
              {ties.length > 1 ? 'Empate · ' : ''}
              {[...new Set(ties.map(names))].join(' o ')}
            </span>
            <small>
              Productos {formatMoney(first.merchandise)} ·{' '}
              {first.suppliers.some((id) => !freight[id]?.trim())
                ? 'Flete pendiente'
                : 'Flete ' + formatMoney(first.shipping)}
            </small>
          </>
        ) : (
          <span>Sin alternativa completa viable</span>
        )}
      </section>
    );
  }
  function detail(part: PurchasePart, d: Demand) {
    return (
      <span key={part.id}>
        {supplier(part.id)} · {formatStock(part.bought, d.unit)}
        {part.bought > part.quantity &&
          ' · excedente ' + formatStock(part.bought - part.quantity, d.unit)}
      </span>
    );
  }
  return (
    <div className="offer-comparison" onChange={() => setResponse({})}>
      <div className="offer-toolbar">
        <h2>Comparar ofertas · {offers[0]!.destination}</h2>
        {open && result && (
          <button
            className="button primary"
            onClick={() =>
              prepare({
                items: result.rows.map(({ d }) => ({
                  ...d,
                  value: quantityInput(d.quantity, d.unit),
                })),
                pins,
                deadline,
                limit,
                split,
              })
            }
          >
            Descontar stock y proponer compra
          </button>
        )}
        <button type="button" className="button secondary" onClick={close}>
          Cerrar comparación
        </button>
      </div>
      <div className="offer-controls">
        <label>
          Recibir hasta
          <input
            type="date"
            value={deadline}
            min={batch.today}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </label>
        <label>
          Máximo de proveedores
          <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
            {offers.map((o, i) => (
              <option key={o.id} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} />{' '}
          Dividir un producto entre proveedores
        </label>
      </div>
      <p>
        Las cantidades iniciales vienen de la primera oferta disponible de cada producto. Usá 0 para
        quitarlo. Los cambios son temporales.
      </p>
      <div className="offer-controls">
        {offers.map((o) => (
          <div key={o.id}>
            {open ? (
              <button className="offer-link" onClick={() => open(o.id)}>
                {o.supplier} · {o.reference}
              </button>
            ) : (
              <strong>{o.supplier} · Ejemplo</strong>
            )}
            <small>
              {new Date(o.date).toLocaleDateString('es-AR')} · {o.terms.currency} ·{' '}
              {o.terms.validUntil ? 'Vence ' + o.terms.validUntil : 'Vigencia pendiente'}
            </small>
            <small>
              Entrega {o.delivery ?? 'a confirmar'} · {o.terms.payment || 'Pago a confirmar'}
            </small>
            <small>
              {o.terms.taxBps === null
                ? 'Impuestos pendientes'
                : o.terms.taxBps
                  ? 'IVA +' + o.terms.taxBps / 100 + '%'
                  : 'Precio final'}{' '}
              · Mínimo {formatMoney(o.terms.minimumOrder)}
            </small>
            <label>
              Flete de {o.supplier} ($)
              <input
                inputMode="decimal"
                placeholder="Sin informar"
                value={freight[o.id]}
                onChange={(e) => setFreight({ ...freight, [o.id]: e.target.value })}
              />
            </label>
            <strong>{result?.excluded.find((e) => e.id === o.id)?.reason}</strong>
          </div>
        ))}
      </div>
      {response.error && <p role="alert">{response.error}</p>}
      {!result && !response.error && <p role="status">Calculando…</p>}
      {result && (
        <div aria-live="polite">
          {provisional && (
            <div className="offer-warning">
              <strong>Estimación provisional con los importes informados</strong>
              {result.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          )}
          {result.missing.length > 0 && (
            <p role="alert">Cobertura incompleta. Faltan {result.missing.join(', ')}.</p>
          )}
          {result.approximate && <p>Resultado aproximado. Se alcanzó el límite de búsqueda.</p>}
          <div className="offer-scenarios">
            {scenario('Mejor combinación encontrada', result.best)}
            {scenario('Un solo proveedor', result.single)}
            {scenario('Por producto', result.byProduct ? [result.byProduct] : [])}
          </div>
          {winner && (
            <p>
              <strong>
                {result.approximate
                  ? 'Mejor opción evaluada'
                  : provisional
                    ? 'Menor importe informado'
                    : 'Menor costo comprobado'}{' '}
                · {names(winner)}
              </strong>
              {result.best.length > 1 && ' · Hay alternativas empatadas.'}
              {result.byProduct &&
                result.byProduct.total > winner.total &&
                ' Ahorro ' +
                  (provisional ? 'estimado ' : '') +
                  formatMoney(result.byProduct.total - winner.total) +
                  ' frente a elegir por producto.'}
              {single &&
                single.total > winner.total &&
                ' Ahorro ' +
                  (provisional ? 'estimado ' : '') +
                  formatMoney(single.total - winner.total) +
                  ' frente a ' +
                  names(single) +
                  '.'}
            </p>
          )}
          {!winner && !result.missing.length && (
            <p>
              Revisá los mínimos por pedido, los proveedores fijados y el límite de proveedores.
            </p>
          )}
          {result.best.length > 1 && (
            <details>
              <summary>Ver distribuciones empatadas</summary>
              {result.best.map((s, i) => (
                <p key={i}>
                  {s.parts
                    .map((part) => {
                      const d = items.find((x) => x.productId === part.productId)!;
                      return (
                        d.name + ' · ' + supplier(part.id) + ' ' + formatStock(part.bought, d.unit)
                      );
                    })
                    .join(' / ')}
                </p>
              ))}
            </details>
          )}
        </div>
      )}
      <div className="register-grid" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Producto y cantidad</th>
              {offers.map((o) => (
                <th key={o.id}>{o.supplier}</th>
              ))}
              <th>Mejor por producto</th>
              <th>Compra completa</th>
            </tr>
          </thead>
          <tbody>
            {items.map((d) => {
              const row = result?.rows.find((r) => r.d.productId === d.productId);
              return (
                <tr key={d.productId}>
                  <td>
                    <strong>{d.name}</strong>
                    <label>
                      {d.unit === 'KG' ? 'kg' : 'un.'}
                      <input
                        aria-label={'Cantidad de ' + d.name}
                        inputMode="decimal"
                        value={quantities[d.productId]}
                        onChange={(e) =>
                          setQuantities({ ...quantities, [d.productId]: e.target.value })
                        }
                      />
                    </label>
                    <select
                      aria-label={'Fijar proveedor de ' + d.name}
                      value={pins[d.productId] ?? ''}
                      onChange={(e) => setPins({ ...pins, [d.productId]: e.target.value })}
                    >
                      <option value="">Sin fijar</option>
                      {offers
                        .filter((o) => o.lines.some((l) => l.productId === d.productId))
                        .map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.supplier}
                          </option>
                        ))}
                    </select>
                  </td>
                  {offers.map((o) => {
                    const c = row?.cells.find((cell) => cell.id === o.id);
                    const line = o.lines.find((l) => l.productId === d.productId);
                    return (
                      <td
                        key={o.id}
                        className={
                          c?.part &&
                          c.part.cost === row?.bestCost &&
                          (!row.d.pin || row.d.pin === o.id)
                            ? 'offer-low'
                            : ''
                        }
                      >
                        {c?.part ? (
                          <>
                            <strong>{formatMoney(c.part.cost)}</strong>
                            <small>
                              {formatStock(c.part.bought, d.unit)} × {formatMoney(c.part.unitPrice)}
                            </small>
                          </>
                        ) : (
                          (c?.reason ?? '—')
                        )}
                        {line && (
                          <details>
                            <summary>Condiciones</summary>
                            <small>
                              Precio base{' '}
                              {line.price === null ? 'pendiente' : formatMoney(line.price)} · Bulto{' '}
                              {formatStock(line.pack, line.unit)} · Mínimo{' '}
                              {formatStock(line.minimum, line.unit)}
                            </small>
                            <small>
                              Disponible{' '}
                              {line.available === null
                                ? 'a confirmar'
                                : formatStock(line.available, line.unit)}{' '}
                              · Descuento {line.discountBps / 100}% · Cargo{' '}
                              {formatMoney(line.charge)}
                            </small>
                            {line.tiers.map((t) => (
                              <small key={t.from}>
                                Desde {formatStock(t.from, line.unit)} · {formatMoney(t.price)}
                              </small>
                            ))}
                            {line.evidence && <small>{line.evidence}</small>}
                          </details>
                        )}
                      </td>
                    );
                  })}
                  <td>
                    {row?.winners.map((parts, i) => (
                      <div key={i}>
                        {i > 0 && ' o '}
                        {parts.map((part) => detail(part, d))}
                      </div>
                    ))}
                    {row?.bestCost != null && <strong>{formatMoney(row.bestCost)}</strong>}
                  </td>
                  <td>
                    {winner?.parts
                      .filter((p) => p.productId === d.productId)
                      .map((part) => detail(part, d)) ?? '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <small>
        Importes en ARS. El costo por producto incluye bultos, descuentos, impuestos y cargos
        informados. El flete se suma una vez por proveedor al total.
      </small>
    </div>
  );
}
