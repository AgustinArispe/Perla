import { PurchaseProposal, type Seed } from './PurchaseProposal';
import { QuickFilters } from '../documents/QuickFilters';
import { EntityPicker } from '../../components/EntityPicker';
import { activeCatalog } from '../../components/catalogPicker';
import { DocumentHeader } from '../documents/DocumentHeader';
import { useCallback, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { formatMoney, parseArs, parseQuantity } from '../../../domain/values';
import type { ReplenishmentOrder, Suggestion } from '../../../shared/replenishment';
import { controlValue } from '../control/client';
import { errorMessage } from '../../api';
import { OfferComparison } from './OfferComparison';
import { LineTerms, OfferTerms, type OfferBatch } from '../../../shared/supplier-offers';
import {
  defaultHeader,
  HeaderFields,
  LineFields,
  termsOf,
  type Conditions,
} from './OfferConditions';

import { OfferPaste } from './OfferPaste';
type Named = { id: string; name: string };
export type Line = {
  product: Pick<Suggestion, 'productId' | 'name' | 'unit' | 'productRevision'>;
  quantity: string;
  price: string;
  conditions?: Conditions;
};
const statusLabels = {
  DRAFT: 'Pendiente',
  ORDERED: 'Pedida',
  PARTIAL: 'Recepción parcial',
  RECEIVED: 'Recibida',
  CANCELLED: 'Cancelada',
};

function lineValues({ product, quantity, price }: Line) {
  const quantityBase = parseQuantity(quantity, product.unit);
  const estimatedCostCents = parseArs(price);
  if (!quantityBase || !estimatedCostCents)
    throw Error('Ingresá una cantidad y un precio mayores que cero.');
  return {
    productId: product.productId,
    quantityBase,
    estimatedCostCents,
    expectedProductRevision: product.productRevision,
  };
}

function sampleBatch(): OfferBatch {
  const now = new Date();
  const date = (days: number) =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
      new Date(now.getTime() + days * 86400000),
    );
  return {
    today: date(0),
    offers: ['Norte', 'Sur'].map((supplier, i) => ({
      id: supplier,
      supplierId: supplier,
      supplier,
      reference: 'Ejemplo',
      date: now.toISOString(),
      revision: 1,
      destination: 'Ejemplo de compra',
      delivery: date(i + 1),
      blocked: '',
      terms: OfferTerms.parse({
        validUntil: date(7),
        freight: 15000,
        taxBps: 0,
        payment: 'Contado',
      }),
      lines: ['Tomate', 'Cebolla'].map((name, index) => ({
        ...LineTerms.parse({ available: 20000 }),
        name,
        productId: name,
        unit: 'KG' as const,
        quoted: index ? 5000 : 10000,
        price: i ? (index ? 12000 : 11000) : index ? 14000 : 10000,
        blocked: '',
      })),
    })),
  };
}

export function SupplierQuotations({
  onOpenOrder,
  initial,
  startEditing = false,
  canCompare,
}: {
  onOpenOrder: (id: string) => void;
  canCompare: boolean;
  initial?: Seed | null;
  startEditing?: boolean;
}) {
  const [seed, setSeed] = useState<Seed | null | undefined>(initial ?? undefined);
  const [selected, setSelected] = useState<{ id: string; revision: number }[]>([]);
  const [batch, setBatch] = useState<OfferBatch | null>(null);
  const [example, setExample] = useState(false);
  const closeComparison = useCallback(() => {
    setBatch(null);
    setExample(false);
  }, []);
  const [header, setHeader] = useState(defaultHeader);
  async function compare() {
    setBusy(true);
    setNotice('');
    try {
      setBatch(
        await controlValue<OfferBatch>('replenishment', 'compareOffers', { orders: selected }),
      );
    } catch (e) {
      setNotice(errorMessage(e));
      await history.refetch();
    } finally {
      setBusy(false);
    }
  }
  const [editing, setEditing] = useState(startEditing);
  const cache = useQueryClient();
  const [supplierId, setSupplier] = useState('');
  const [location, setLocation] = useState('');
  const [reference, setReference] = useState('');

  const [lines, setLines] = useState<Line[]>([]);
  const [status, setStatus] = useState('ALL');
  const [offset, setOffset] = useState(0);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const attempt = useRef({ payload: '', key: '' });
  const locations = useQuery({
    queryKey: ['control', 'replenishment', 'locations'],
    queryFn: () => controlValue<Named[]>('replenishment', 'locations'),
  });
  const suppliers = useQuery({
    queryKey: ['control', 'replenishment', 'suppliers'],
    queryFn: () => controlValue<Named[]>('replenishment', 'suppliers'),
  });
  const locationId = location || locations.data?.[0]?.id || '';
  const history = useQuery({
    queryKey: ['control', 'replenishment', 'quotes', status, offset],
    queryFn: () =>
      controlValue<{ items: ReplenishmentOrder[]; nextOffset: number | null }>(
        'replenishment',
        'list',
        { quotationsOnly: true, status, limit: 20, offset },
      ),
  });
  function updateLine(id: string, field: 'quantity' | 'price', value: string) {
    setLines((rows) =>
      rows.map((row) => (row.product.productId === id ? { ...row, [field]: value } : row)),
    );
  }
  async function save() {
    if (busy) return;
    setBusy(true);
    setNotice('');
    try {
      if (!supplierId) throw Error('Elegí un proveedor.');
      const input = {
        supplierId,
        locationId,
        quoteReference: reference.trim(),
        ...(canCompare
          ? { offerTerms: termsOf(header, lines), expectedDate: header.delivery || null }
          : {}),
        lines: lines.map(lineValues),
      };
      const payload = JSON.stringify(input);
      if (attempt.current.payload !== payload)
        attempt.current = { payload, key: crypto.randomUUID() };
      await controlValue('replenishment', 'create', {
        ...input,
        operationKey: attempt.current.key,
      });
      setNotice('Cotización guardada. Abrí el pedido para revisarlo y confirmarlo.');
      setEditing(false);
      setReference('');
      setHeader(defaultHeader);
      setSupplier('');
      setLines([]);

      setOffset(0);
      attempt.current = { payload: '', key: '' };
      await cache.invalidateQueries({ queryKey: ['control', 'replenishment'] });
    } catch (error) {
      setNotice(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  let total: number | null = 0;
  try {
    for (const line of lines) {
      const { quantityBase, estimatedCostCents } = lineValues(line);
      total += Math.round(
        (quantityBase * estimatedCostCents) / (line.product.unit === 'KG' ? 1000 : 1),
      );
    }
  } catch {
    total = null;
  }
  return (
    <section className="control-workspace doc-register">
      <DocumentHeader code="COT" area="Compras a proveedores" title="Cotizaciones de proveedores">
        {canCompare && !editing && !batch && (
          <>
            {seed === undefined && (
              <button className="button secondary" onClick={() => setSeed(null)}>
                Proponer compra
              </button>
            )}
            {selected.length > 0 && (
              <button className="button secondary" onClick={() => setSelected([])}>
                Limpiar selección
              </button>
            )}
            <button
              className="button secondary"
              disabled={busy || !selected.length}
              onClick={() => void compare()}
            >
              Comparar ofertas{selected.length ? ' (' + selected.length + ')' : ''}
            </button>
          </>
        )}
        {!batch && (
          <button
            className="button primary"
            disabled={busy}
            onClick={() => {
              setNotice('');
              setEditing(!editing);
            }}
          >
            {editing ? 'Volver al listado' : 'Nueva cotización'}
          </button>
        )}
      </DocumentHeader>
      {batch && canCompare && (
        <OfferComparison
          prepare={(s) => {
            closeComparison();
            setSeed(s);
          }}
          batch={batch}
          open={example ? null : onOpenOrder}
          close={closeComparison}
        />
      )}
      {canCompare && !batch && !editing && seed !== undefined && (
        <PurchaseProposal
          seed={seed}
          orders={selected}
          locations={locations.data ?? []}
          open={onOpenOrder}
          close={() => setSeed(undefined)}
        />
      )}
      {canCompare && !batch && !editing && (
        <small>Elegí hasta 12 cotizaciones del mismo destino, una por proveedor.</small>
      )}
      {editing && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <fieldset disabled={busy} style={{ border: 0, padding: 0 }}>
            <legend>Nueva cotización recibida</legend>
            {canCompare &&
              !lines.length &&
              !reference &&
              !supplierId &&
              Object.values(header).every((v) => !v) &&
              suppliers.data && (
                <OfferPaste
                  suppliers={suppliers.data}
                  apply={(supplier, ref, terms, rows) => {
                    setSupplier(supplier.id);
                    setReference(ref);
                    setHeader(terms);
                    setLines(rows);
                    setNotice('Revisá los precios y las condiciones antes de guardar.');
                  }}
                />
              )}

            <div className="filters">
              <EntityPicker
                label="Proveedor"
                local
                disabled={!suppliers.data}
                queryKey="quote-suppliers"
                load={async () => suppliers.data ?? []}
                value={suppliers.data?.find((x) => x.id === supplierId) ?? null}
                onChange={(x) => setSupplier(x?.id ?? '')}
              />
              <label className="field">
                Número de cotización
                <input
                  required
                  maxLength={80}
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </label>
              <EntityPicker
                label="Destino"
                local
                disabled={!locations.data}
                queryKey="quote-locations"
                load={async () => locations.data ?? []}
                value={locations.data?.find((x) => x.id === locationId) ?? null}
                onChange={(x) => setLocation(x?.id ?? '')}
              />
            </div>
            {canCompare && <HeaderFields value={header} onChange={setHeader} />}
            <EntityPicker
              label="Agregar producto"
              local
              queryKey="supplier-quote-catalog"
              value={null}
              load={async () => (await activeCatalog()).filter((p) => p.trackStock)}
              onChange={(p) => {
                if (!p) return;
                if (lines.some((l) => l.product.productId === p.id)) {
                  setNotice('Ese producto ya está agregado. Ajustá la cantidad en su fila.');
                  return;
                }
                setNotice('');
                setLines([
                  ...lines,
                  {
                    product: {
                      productId: p.id,
                      name: p.name,
                      unit: p.saleUnit,
                      productRevision: p.revision,
                    },
                    quantity: '1',
                    price: '',
                  },
                ]);
              }}
            />
            {lines.map(({ product, quantity, price, conditions }) => (
              <div key={product.productId}>
                <div className="offer-fields">
                  <strong>{product.name}</strong>
                  <label className="field">
                    Cantidad ({product.unit === 'KG' ? 'kg' : 'un.'})
                    <input
                      required
                      inputMode="decimal"
                      value={quantity}
                      onChange={(e) => updateLine(product.productId, 'quantity', e.target.value)}
                    />
                  </label>
                  <label className="field">
                    Precio por {product.unit === 'KG' ? 'kg' : 'unidad'} (ARS)
                    <input
                      required
                      inputMode="decimal"
                      value={price}
                      onChange={(e) => updateLine(product.productId, 'price', e.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() =>
                      setLines(lines.filter((l) => l.product.productId !== product.productId))
                    }
                  >
                    Quitar {product.name}
                  </button>
                </div>
                {canCompare && (
                  <LineFields
                    name={product.name}
                    value={conditions}
                    onChange={(updated) =>
                      setLines((current) =>
                        current.map((l) =>
                          l.product.productId === product.productId
                            ? { ...l, conditions: updated }
                            : l,
                        ),
                      )
                    }
                  />
                )}
              </div>
            ))}
            <div className="header-actions">
              <strong>Subtotal de precios base {total === null ? '—' : formatMoney(total)}</strong>
              <button className="button primary" disabled={!lines.length || busy}>
                Guardar cotización
              </button>
            </div>
          </fieldset>
        </form>
      )}
      {notice && <p role="status">{notice}</p>}
      {[locations.error, suppliers.error, history.error].filter(Boolean).map((e, i) => (
        <p key={i} role="alert">
          {errorMessage(e)}
        </p>
      ))}
      {!editing && !batch && (
        <>
          <QuickFilters
            value={status}
            options={{ ALL: 'Todas', ...statusLabels }}
            onChange={(v) => {
              setStatus(v);
              setOffset(0);
            }}
          />
          {history.data?.items.length === 0 && (
            <p>
              {status === 'ALL' ? 'Todavía no hay cotizaciones guardadas.' : 'Sin coincidencias.'}
            </p>
          )}
          {canCompare && status === 'ALL' && offset === 0 && history.data?.items.length === 0 && (
            <div>
              <button
                className="button secondary"
                onClick={() => {
                  setNotice('');
                  setExample(true);
                  setBatch(sampleBatch());
                }}
              >
                Probar con Norte y Sur
              </button>
              <p>Simulá una compra de tomate y cebolla. El ejemplo se descarta al cerrar.</p>
            </div>
          )}
          {Boolean(history.data?.items.length) && (
            <div className="register-grid">
              <table>
                <thead>
                  <tr>
                    {canCompare && <th>Comparar</th>}
                    <th>Cotización</th>
                    <th>Fecha</th>
                    <th>Proveedor</th>
                    <th>Destino</th>
                    <th>Estado</th>
                    <th>Pedido</th>
                  </tr>
                </thead>
                <tbody>
                  {history.data?.items.map((o) => (
                    <tr key={o.id}>
                      {canCompare && (
                        <td>
                          <input
                            type="checkbox"
                            aria-label={'Comparar ' + o.supplierName + ' ' + o.quoteReference}
                            checked={selected.some((s) => s.id === o.id)}
                            disabled={
                              busy ||
                              (selected.length >= 12 && !selected.some((s) => s.id === o.id))
                            }
                            onChange={(e) =>
                              setSelected(
                                e.target.checked
                                  ? [...selected, { id: o.id, revision: o.revision }]
                                  : selected.filter((s) => s.id !== o.id),
                              )
                            }
                          />
                        </td>
                      )}
                      <td>{o.quoteReference}</td>
                      <td>{new Date(o.createdAt).toLocaleDateString('es-AR')}</td>
                      <td>{o.supplierName}</td>
                      <td>{o.locationName}</td>
                      <td>{statusLabels[o.status]}</td>
                      <td>
                        <button className="button secondary" onClick={() => onOpenOrder(o.id)}>
                          Abrir pedido {o.number}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {(offset > 0 || history.data?.nextOffset != null) && (
            <div className="header-actions">
              <button disabled={!offset} onClick={() => setOffset(offset - 20)}>
                Anterior
              </button>
              <button
                disabled={history.data?.nextOffset == null}
                onClick={() => setOffset(offset + 20)}
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
