import '../order-workflow.css';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { EntityPicker } from '../../components/EntityPicker';
import { api, errorMessage, unwrap } from '../../api';
import { webValue } from '../../web-client';
import { formatMoney, moneyInput, parseArs, parseQuantity } from '../../../domain/values';
import type { Product } from '../../../shared/catalog';
import type { Customer } from '../../../shared/customers';
import { OrderLineActions } from './OrderLineActions';
import { CustomerAccountDialog } from '../customers/CustomerPage';

type Kind = 'QUOTE' | 'ORDER';
type Document = {
  id: string;
  status: string;
  revision: number;
  customerName: string | null;
  customerId: string | null;
  createdAt: string;
  validUntil: string | null;
};
type Page = { items: Document[]; nextCursor: string | null };
type Line = { product: Product; quantity: string; price: string };
type Detail = {
  document: Document;
  deliveries?: { id: string; number: number; noteId: string | null; noteNumber: number | null;
    date: string; status: string; totalCents: number; balanceCents: number }[];
  lines: {
    id: string;
    productId: string;
    productName: string;
    unit: string;
    quantityBase: number;
    unitPriceCents: number;
    deliveredBase: number;
    reservedBase: number;
  }[];
};
const statuses: Record<string, string> = {
  DRAFT: 'Borrador',
  SENT: 'Enviado',
  ACCEPTED: 'Aceptado',
  REJECTED: 'Rechazado',
  EXPIRED: 'Vencido',
  CANCELLED: 'Cancelado',
  CONFIRMED: 'Confirmado',
  PARTIAL: 'Entrega parcial',
  FULFILLED: 'Entregado',
};

/** Disabled until the commercial modules and their migrations are ready. */
export function CommercialOrdersPanel({
  quotationsEnabled,
  ordersEnabled,
  reservationsEnabled,
  deliveriesEnabled,
  lotsEnabled,
  advancesEnabled,
  canOpenCustomerAccount = false,
  initialKind,
  onKindChange,
}: {
  quotationsEnabled: boolean;
  ordersEnabled: boolean;
  reservationsEnabled: boolean;
  deliveriesEnabled: boolean;
  lotsEnabled: boolean;
  advancesEnabled: boolean;
  canOpenCustomerAccount?: boolean;
  initialKind?: Kind;
  onKindChange?: (kind: Kind) => void;
}) {
  const client = useQueryClient();
  const [kind, setKind] = useState<Kind>(initialKind ?? (quotationsEnabled ? 'QUOTE' : 'ORDER'));
  const [previousInitialKind, setPreviousInitialKind] = useState(initialKind);
  if (previousInitialKind !== initialKind) {
    setPreviousInitialKind(initialKind);
    if (initialKind) setKind(initialKind);
  }
  const [customers, setCustomers] = useState<Record<Kind, Customer | null>>({
    QUOTE: null,
    ORDER: null,
  });
  const [validUntil, setValidUntil] = useState('');
  const [draftLines, setDraftLines] = useState<Record<Kind, Line[]>>({ QUOTE: [], ORDER: [] });
  const customer = customers[kind];
  const lines = draftLines[kind];
  function setLines(update: Line[] | ((current: Line[]) => Line[])) {
    setDraftLines((drafts) => ({
      ...drafts,
      [kind]: typeof update === 'function' ? update(drafts[kind]) : update,
    }));
  }
  const [cursor, setCursor] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const detailRef = useRef<HTMLElement>(null);
  const openedDocumentId = selected;
  useEffect(() => {
    if (openedDocumentId) detailRef.current?.focus();
  }, [openedDocumentId]);
  const [accountCustomerId, setAccountCustomerId] = useState<string | null>(null);
  const [convertedOrder, setConvertedOrder] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [cancellationReason, setCancellationReason] = useState('');
  const [busy, setBusy] = useState(false);
  const key = useRef<Record<Kind, string>>({
    QUOTE: crypto.randomUUID(),
    ORDER: crypto.randomUUID(),
  });
  const conversionKeys = useRef(new Map<string, string>());
  const path = kind === 'QUOTE' ? '/commercial-quotes' : '/commercial-orders';
  const enabled = kind === 'QUOTE' ? quotationsEnabled : ordersEnabled;
  const list = useQuery({
    queryKey: ['commercial-documents', kind, cursor],
    queryFn: () => webValue<Page>(`${path}?${new URLSearchParams(cursor ? { cursor } : {})}`),
    enabled,
    retry: false,
  });
  const detail = useQuery({
    queryKey: ['commercial-detail', kind, selected],
    queryFn: () => webValue<Detail>(`${path}/${selected}`),
    enabled: enabled && selected !== null,
    retry: false,
  });
  async function create() {
    try {
      if (!lines.length) throw new Error('Agregá al menos un producto.');
      if (kind === 'QUOTE' && !validUntil) throw new Error('Indicá la vigencia del presupuesto.');
      const items = lines.map(({ product, quantity, price }) => ({
        productId: product.id,
        quantityBase: parseQuantity(quantity, product.saleUnit),
        unitPriceCents: parseArs(price),
      }));
      setBusy(true);
      setError('');
      await webValue(path, 'POST', {
        operationKey: key.current[kind],
        customerId: customer?.id ?? null,
        lines: items,
        ...(kind === 'QUOTE' ? { validUntil } : {}),
      });
      key.current[kind] = crypto.randomUUID();
      setLines([]);
      setCursor(null);
      await client.invalidateQueries({ queryKey: ['commercial-documents', kind] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  async function transition(action: 'accept' | 'confirm' | 'convert') {
    if (!detail.data) return;
    try {
      setBusy(true);
      setError('');
      const current = detail.data.document;
      const conversionKey = conversionKeys.current.get(current.id) ?? crypto.randomUUID();
      if (action === 'convert') conversionKeys.current.set(current.id, conversionKey);
      const target =
        action === 'accept'
          ? '/commercial-quotes/accept'
          : action === 'confirm'
            ? '/commercial-orders/confirm'
            : '/commercial-orders/convert';
      const result = await webValue<{ id: string }>(
        target,
        'POST',
        action === 'convert'
          ? { id: current.id, operationKey: conversionKey }
          : { id: current.id, expectedRevision: current.revision },
      );
      if (action === 'convert') setConvertedOrder(result.id);
      await client.invalidateQueries({ queryKey: ['commercial-documents'] });
      await client.invalidateQueries({ queryKey: ['commercial-detail', kind, selected] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  async function closeDocument(target: 'SENT' | 'REJECTED' | 'CANCELLED') {
    if (!detail.data) return;
    try {
      setBusy(true);
      setError('');
      const document = detail.data.document;
      if (kind === 'ORDER') {
        await webValue('/commercial-orders/cancel', 'POST', {
          id: document.id,
          expectedRevision: document.revision,
          reason: cancellationReason,
        });
      } else {
        await webValue('/commercial-quotes/transition', 'POST', {
          id: document.id,
          expectedRevision: document.revision,
          target,
        });
      }
      setCancellationReason('');
      await client.invalidateQueries({ queryKey: ['commercial-documents'] });
      await client.invalidateQueries({ queryKey: ['commercial-detail', kind, selected] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  if (!quotationsEnabled && !ordersEnabled) return null;
  return (
    <section
      className="dashboard-panel order-workflow-commercial"
      aria-label="Presupuestos y pedidos"
    >
      <h2>{kind === 'QUOTE' ? 'Presupuestos' : 'Pedidos de clientes'}</h2>
      <div className="order-workflow-switch" role="group" aria-label="Tipo de documento">
        {quotationsEnabled && (
          <button
            type="button"
            aria-pressed={kind === 'QUOTE'}
            onClick={() => {
              if (onKindChange) onKindChange('QUOTE');
              else setKind('QUOTE');
              setConvertedOrder(null);
              setCursor(null);
              setSelected(null);
            }}
          >
            Presupuestos
          </button>
        )}
        {ordersEnabled && (
          <button
            type="button"
            aria-pressed={kind === 'ORDER'}
            onClick={() => {
              if (onKindChange) onKindChange('ORDER');
              else setKind('ORDER');
              setConvertedOrder(null);
              setCursor(null);
              setSelected(null);
            }}
          >
            Pedidos de clientes
          </button>
        )}
      </div>
      <p>
        {kind === 'QUOTE'
          ? 'Prepará una propuesta para tu cliente. El presupuesto no reserva mercadería.'
          : 'Registrá lo que pidió el cliente y seguí las entregas pendientes.'}
      </p>
      {error && <p role="alert">{error}</p>}
      {convertedOrder && kind === 'QUOTE' && (
        <p role="status">
          Pedido creado.{' '}
          <button
            type="button"
            onClick={() => {
              if (onKindChange) onKindChange('ORDER');
              else setKind('ORDER');
              setCursor(null);
              setSelected(convertedOrder);
              setConvertedOrder(null);
            }}
          >
            Ver pedido de cliente
          </button>
        </p>
      )}
      <section
        className="order-workflow-editor"
        aria-label={kind === 'QUOTE' ? 'Nuevo presupuesto' : 'Nuevo pedido'}
      >
        <h3>{kind === 'QUOTE' ? 'Nuevo presupuesto' : 'Nuevo pedido'}</h3>
        <div className="order-workflow-fields">
          <EntityPicker<Customer>
            label="Cliente (opcional)"
            value={customer}
            onChange={(value) => setCustomers((current) => ({ ...current, [kind]: value }))}
            queryKey="commercial-customer"
            load={async (query) =>
              unwrap(await api().customers.search({ query, activeOnly: true, limit: 30 })).items
            }
          />
          {kind === 'QUOTE' && (
            <label>
              Válido hasta{' '}
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </label>
          )}
          <EntityPicker<Product>
            label="Agregar producto"
            value={null}
            onChange={(product) => {
              if (product)
                setLines((current) => [
                  ...current,
                  { product, quantity: '1', price: moneyInput(product.priceCents) },
                ]);
            }}
            queryKey="commercial-product"
            load={async (query) =>
              unwrap(
                await api().products.search({
                  query,
                  status: 'ACTIVE',
                  activeOnly: true,
                  limit: 30,
                }),
              ).items
            }
          />
        </div>
        {lines.map((line, index) => (
          <div className="order-workflow-line" key={`${line.product.id}-${index}`}>
            <strong>{line.product.name}</strong>
            <label>
              Cantidad{' '}
              <input
                value={line.quantity}
                onChange={(e) =>
                  setLines((current) =>
                    current.map((item, i) =>
                      i === index ? { ...item, quantity: e.target.value } : item,
                    ),
                  )
                }
              />
            </label>
            <label>
              Precio{' '}
              <input
                value={line.price}
                onChange={(e) =>
                  setLines((current) =>
                    current.map((item, i) =>
                      i === index ? { ...item, price: e.target.value } : item,
                    ),
                  )
                }
              />
            </label>
            <button
              type="button"
              onClick={() => setLines((current) => current.filter((_, i) => i !== index))}
            >
              Quitar
            </button>
          </div>
        ))}
        <button
          type="button"
          className="button primary"
          disabled={busy}
          onClick={() => void create()}
        >
          {kind === 'QUOTE' ? 'Guardar presupuesto' : 'Guardar pedido'}
        </button>
      </section>
      <h3>{kind === 'QUOTE' ? 'Presupuestos' : 'Pedidos de clientes'} registrados</h3>
      {list.error && <p role="alert">{errorMessage(list.error)}</p>}
      {list.isLoading && <p>Cargando…</p>}
      {list.data?.items.map((item) => (
        <div className="order-workflow-record" key={item.id}>
          <div>
            <strong>{item.customerName ?? 'Sin cliente'}</strong>
            <small>
              {new Date(item.createdAt).toLocaleDateString('es-AR')}
              {item.validUntil ? ` · Válido hasta ${item.validUntil}` : ''}
            </small>
          </div>
          <span className="order-workflow-status" data-state={item.status}>
            {statuses[item.status] ?? item.status}
          </span>
          <button className="button secondary" type="button" onClick={() => setSelected(item.id)}>
            Ver detalle
          </button>
        </div>
      ))}
      {selected && (
        <section
          ref={detailRef}
          tabIndex={-1}
          className="order-workflow-detail"
          aria-label="Detalle del documento"
        >
          <h3>Detalle</h3>
          {detail.data && (
            <div className="order-workflow-context">
              <strong>{detail.data.document.customerName ?? 'Sin cliente'}</strong>
              <span className="order-workflow-status" data-state={detail.data.document.status}>
                {statuses[detail.data.document.status] ?? detail.data.document.status}
              </span>
            </div>
          )}
          {detail.error && <p role="alert">{errorMessage(detail.error)}</p>}
          {detail.isLoading && <p>Cargando detalle…</p>}
          {canOpenCustomerAccount && detail.data?.document.customerId && (
            <button
              type="button"
              className="button secondary small"
              onClick={() => setAccountCustomerId(detail.data!.document.customerId)}
            >
              Ver cuenta del cliente
            </button>
          )}
          {accountCustomerId && (
            <CustomerAccountDialog
              customerId={accountCustomerId}
              onClose={() => setAccountCustomerId(null)}
            />
          )}
          {Boolean(detail.data?.deliveries?.length) && (
            <section aria-label="Entregas y saldo del pedido">
              <h4>Entregas y saldo del pedido</h4>
              {detail.data?.deliveries?.map((delivery) => (
                <details key={delivery.id}>
                  <summary>Venta N.º {delivery.number}{delivery.noteNumber ? ` · Remito N.º ${delivery.noteNumber}` : ''}</summary>
                  <p>{delivery.date} · {formatMoney(delivery.totalCents)} · {delivery.status === 'VOIDED'
                    ? 'Anulada' : `Por cobrar ${formatMoney(delivery.balanceCents)}`}</p>
                </details>
              ))}
            </section>
          )}
          {detail.data?.lines.map((line) => (
            <div key={line.id}>
              {line.productName} ·{' '}
              {line.unit === 'KG' ? `${line.quantityBase / 1000} kg` : `${line.quantityBase} u.`} ·{' '}
              {formatMoney(line.unitPriceCents)}
              {kind === 'ORDER' &&
                ` · Entregado: ${line.unit === 'KG' ? `${line.deliveredBase / 1000} kg` : `${line.deliveredBase} u.`} · Pendiente: ${line.unit === 'KG' ? `${Math.max(0, line.quantityBase - line.deliveredBase) / 1000} kg` : `${Math.max(0, line.quantityBase - line.deliveredBase)} u.`} · Reservado: ${line.unit === 'KG' ? `${line.reservedBase / 1000} kg` : `${line.reservedBase} u.`}`}
              {kind === 'ORDER' &&
                (reservationsEnabled || deliveriesEnabled) &&
                detail.data &&
                ['CONFIRMED', 'PARTIAL'].includes(detail.data.document.status) && (
                  <OrderLineActions
                    orderId={detail.data.document.id}
                    revision={detail.data.document.revision}
                    line={line}
                    lotsEnabled={lotsEnabled}
                    reservationsEnabled={reservationsEnabled}
                    deliveriesEnabled={deliveriesEnabled}
                    customerId={detail.data.document.customerId}
                    advancesEnabled={advancesEnabled}
                    onChanged={async () => {
                      await client.invalidateQueries({
                        queryKey: ['commercial-detail', kind, selected],
                      });
                      await client.invalidateQueries({ queryKey: ['commercial-documents'] });
                    }}
                  />
                )}
            </div>
          ))}
          {detail.data &&
            kind === 'QUOTE' &&
            ['DRAFT', 'SENT'].includes(detail.data.document.status) && (
              <button
                className="button primary"
                type="button"
                disabled={busy}
                onClick={() => void transition('accept')}
              >
                Registrar aceptación
              </button>
            )}
          {detail.data && kind === 'QUOTE' && detail.data.document.status === 'DRAFT' && (
            <button type="button" disabled={busy} onClick={() => void closeDocument('SENT')}>
              Marcar enviado
            </button>
          )}
          {detail.data &&
            kind === 'QUOTE' &&
            ['DRAFT', 'SENT'].includes(detail.data.document.status) && (
              <button type="button" disabled={busy} onClick={() => void closeDocument('REJECTED')}>
                Registrar rechazo
              </button>
            )}
          {detail.data &&
            kind === 'QUOTE' &&
            detail.data.document.status === 'ACCEPTED' &&
            ordersEnabled && (
              <button
                className="button primary"
                type="button"
                disabled={busy}
                onClick={() => void transition('convert')}
              >
                Convertir en pedido
              </button>
            )}
          {detail.data && kind === 'ORDER' && detail.data.document.status === 'DRAFT' && (
            <button
              className="button primary"
              type="button"
              disabled={busy}
              onClick={() => void transition('confirm')}
            >
              Confirmar pedido
            </button>
          )}
          {detail.data &&
            kind === 'ORDER' &&
            ['DRAFT', 'CONFIRMED', 'PARTIAL'].includes(detail.data.document.status) && (
              <div>
                <label>
                  Motivo de cancelación{' '}
                  <input
                    value={cancellationReason}
                    onChange={(event) => setCancellationReason(event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  disabled={busy || cancellationReason.trim().length < 3}
                  onClick={() => void closeDocument('CANCELLED')}
                >
                  Cancelar pendiente
                </button>
              </div>
            )}
          <button type="button" onClick={() => setSelected(null)}>
            Cerrar detalle
          </button>
        </section>
      )}
      {list.data?.items.length === 0 && <p>Todavía no hay documentos.</p>}
      {cursor && (
        <button type="button" onClick={() => setCursor(null)}>
          Primera página
        </button>
      )}
      {list.data?.nextCursor && (
        <button type="button" onClick={() => setCursor(list.data!.nextCursor)}>
          Siguiente
        </button>
      )}
    </section>
  );
}
