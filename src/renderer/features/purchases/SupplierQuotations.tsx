import { QuickFilters } from '../documents/QuickFilters';
import { EntityPicker } from '../../components/EntityPicker';
import { activeCatalog } from '../../components/catalogPicker';
import { DocumentHeader } from '../documents/DocumentHeader';
import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { formatMoney, parseArs, parseQuantity } from '../../../domain/values';
import type { ReplenishmentOrder, Suggestion } from '../../../shared/replenishment';
import { controlValue } from '../control/client';
import { errorMessage } from '../../api';

type Named = { id: string; name: string };
type Line = {
  product: Pick<Suggestion, 'productId' | 'name' | 'unit' | 'productRevision'>;
  quantity: string;
  price: string;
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

export function SupplierQuotations({ onOpenOrder }: { onOpenOrder: (id: string) => void }) {
  const [editing, setEditing] = useState(false);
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
        <button className="button primary" onClick={() => setEditing(!editing)}>
          {editing ? 'Volver al listado' : 'Nueva cotización'}
        </button>
      </DocumentHeader>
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
            {lines.map(({ product, quantity, price }) => (
              <div className="filters" key={product.productId}>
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
            ))}
            <div className="header-actions">
              <strong>Total {total === null ? '—' : formatMoney(total)}</strong>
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
      {!editing && (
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
          {Boolean(history.data?.items.length) && (
            <div className="register-grid">
              <table>
                <thead>
                  <tr>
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
