import { StockOrigin, plannedSource, sourceKey, sourceLabel } from './StockOrigin';
import type { StockPlan } from '../../../shared/order-sources';
import { QuickFilters } from '../documents/QuickFilters';
import { Icon } from '../../components/Icon';
import './commercial-editor.css';
import { AllocateDocument } from './AllocateDocument';
import { activeCustomers } from '../../components/catalogPicker';
import { activeCatalog } from '../../components/catalogPicker';
import { DocumentLines } from '../documents/DocumentLines';
import { formatStock } from '../../../domain/inventory';
import { NoteDetail } from '../delivery-notes/DeliveryNotesPage';
import { DocumentHeader } from '../documents/DocumentHeader';
import '../order-workflow.css';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { EntityPicker } from '../../components/EntityPicker';
import { errorMessage } from '../../api';
import { webValue } from '../../web-client';
import { formatMoney, moneyInput, parseArs, parseQuantity } from '../../../domain/values';
import type { Product } from '../../../shared/catalog';
import type { Customer } from '../../../shared/customers';
import { DispatchOrder } from './DispatchOrder';
import { OrderLineActions } from './OrderLineActions';
import { CustomerAccountDialog } from '../customers/CustomerPage';

type Kind = 'QUOTE' | 'ORDER';
type Document = {
  id: string;
  effectiveStatus?: string;
  status: string;
  revision: number;
  conditions?: string | null;
  isOrc?: number;
  sourceQuoteId?: string | null;
  associatedOrderId?: string | null;
  customerReference?: string | null;
  customerName: string | null;
  customerId: string | null;
  createdAt: string;
  validUntil: string | null;
};
type Page = { items: (Document & { totalCents: number })[]; nextCursor: string | null };
type Line = { product: Product; quantity: string; price: string; presentation?: string };
type Detail = {
  plan: StockPlan | null;
  document: Document;
  related: { id: string; code: 'COT' | 'PED' | 'ORC'; reference: string | null }[];
  deliveries?: {
    id: string;
    number: number;
    noteId: string | null;
    noteNumber: number | null;
    date: string;
    status: string;
    totalCents: number;
    balanceCents: number;
  }[];
  lines: {
    id: string;
    productId: string;
    productName: string;
    sku?: string;
    unit: string;
    quantityBase: number;
    unitPriceCents: number;
    deliveredBase: number;
    reservedBase: number;
    allocatedBase: number;
    presentation?: string | null;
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

export function CommercialOrdersPanel({
  quotationsEnabled,
  ordersEnabled,
  reservationsEnabled,
  deliveriesEnabled,
  lotsEnabled,
  canOpenCustomerAccount = false,
  customerOrder = false,

  onInvoice,
  onOpenOrc,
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
  customerOrder?: boolean;

  onOpenOrc?: () => void;
  onInvoice?: (id: string, number: number) => void;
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
  const [reference, setReference] = useState('');
  const [conditions, setConditions] = useState('');
  const [allocating, setAllocating] = useState(false);
  const [referenceCustomer, setReferenceCustomer] = useState<Customer | null>(null);
  const [referenceLines, setReferenceLines] = useState<Line[]>([]);
  const customer = customerOrder ? referenceCustomer : customers[kind];
  const lines = customerOrder ? referenceLines : draftLines[kind];
  const totals = lines.map((line) => {
    try {
      const quantity = parseQuantity(line.quantity, line.product.saleUnit);
      const cents = BigInt(quantity) * BigInt(parseArs(line.price));
      return Number(line.product.saleUnit === 'KG' ? (cents + 500n) / 1000n : cents);
    } catch {
      return null;
    }
  });
  function setLines(update: Line[] | ((current: Line[]) => Line[])) {
    if (customerOrder) return setReferenceLines(update);
    setDraftLines((drafts) => ({
      ...drafts,
      [kind]: typeof update === 'function' ? update(drafts[kind]) : update,
    }));
  }
  const code = customerOrder ? 'ORC' : kind === 'QUOTE' ? 'COT' : 'PED';
  const title = customerOrder
    ? 'Órdenes de compra del cliente'
    : kind === 'QUOTE'
      ? 'Cotizaciones'
      : 'Pedidos de clientes';
  const newLabel = customerOrder
    ? 'Nueva orden'
    : kind === 'QUOTE'
      ? 'Nueva cotización'
      : 'Nuevo pedido';
  const [dispatchId, setDispatchId] = useState<string | null>(null);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [editor, setEditor] = useState('');
  const editing = editor === code;
  const [cursor, setCursor] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [selection, setSelection] = useState<{
    kind: Kind;
    id: string;
    referenced: boolean;
  } | null>(null);
  const selected =
    selection?.kind === kind && (!customerOrder || selection.referenced) ? selection.id : null;
  function setSelected(id: string | null, targetKind: Kind = kind) {
    setSelection(id ? { kind: targetKind, id, referenced: customerOrder } : null);
  }
  function openRelated(id: string, code: 'ORC' | 'PED' | 'COT') {
    const next = code === 'COT' ? 'QUOTE' : 'ORDER';
    if (code === 'ORC') onOpenOrc?.();
    else onKindChange?.(next);
    setKind(next);
    setSelection({ kind: next, id, referenced: code === 'ORC' });
    setEditor('');
    setConvertedOrder(null);
  }
  const [previousCode, setPreviousCode] = useState(code);
  if (previousCode !== code) {
    setPreviousCode(code);
    setStatus('');
    setCursor(null);
    setSearch('');
    setEditor('');
  }
  const detailRef = useRef<HTMLElement>(null);
  const openedDocumentId = selected;
  useEffect(() => {
    if (openedDocumentId) {
      detailRef.current?.focus();
      detailRef.current?.scrollIntoView({ block: 'nearest' });
    }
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
    queryKey: ['commercial-documents', kind, customerOrder, search, status, cursor],
    queryFn: () =>
      webValue<Page>(
        `${path}?${new URLSearchParams({ search, ...(status ? { status } : {}), ...(cursor ? { cursor } : {}), ...(customerOrder ? { referenced: '1' } : {}) })}`,
      ),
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
      if (customerOrder && (!customer || !reference.trim()))
        throw new Error('Indicá el cliente y el número de su orden.');
      if (!lines.length) throw new Error('Agregá al menos un producto.');
      if (kind === 'QUOTE' && !validUntil) throw new Error('Indicá la vigencia del presupuesto.');
      const items = lines.map(({ product, quantity, price, presentation }) => ({
        presentation: presentation?.trim() ?? '',
        productId: product.id,
        quantityBase: parseQuantity(quantity, product.saleUnit),
        unitPriceCents: parseArs(price),
      }));
      setBusy(true);
      setError('');
      const created = await webValue<{ id: string }>(path, 'POST', {
        ...(customerOrder ? { customerReference: reference.trim() } : {}),
        operationKey: key.current[kind],
        customerId: customer?.id ?? null,
        lines: items,
        ...(kind === 'QUOTE' ? { validUntil, conditions } : {}),
      });
      key.current[kind] = crypto.randomUUID();
      setSearch('');
      setEditor('');
      setSelected(created.id);
      if (customerOrder) setReference('');
      if (kind === 'QUOTE') setConditions('');
      setConvertedOrder(null);
      setLines([]);
      setCursor(null);
      await client.invalidateQueries({ queryKey: ['commercial-documents'] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  const plan = detail.data?.plan;
  const mixedOrigins =
    plan && new Set(detail.data!.lines.map((l) => sourceKey(plannedSource(plan, l.id)))).size > 1;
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
          ? {
              id: current.id,
              operationKey: conversionKey,
            }
          : {
              id: current.id,
              expectedRevision: current.revision,
              ...(action === 'confirm' && detail.data.plan && !detail.data.plan.sources.length
                ? { sources: detail.data.lines.map((l) => plannedSource(detail.data!.plan!, l.id)) }
                : {}),
            },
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
    <section className="doc-register order-workflow-commercial" aria-label="Presupuestos y pedidos">
      <DocumentHeader code={code} title={title} area="Ventas a clientes">
        {selected ? (
          <button
            className="button secondary"
            onClick={() => {
              setSelected(null);
              setConvertedOrder(null);
              setError('');
            }}
          >
            Volver al listado
          </button>
        ) : (
          <button
            type="button"
            className={editing ? 'button secondary' : 'button primary'}
            onClick={() => {
              setEditor(editing ? '' : code);
              setSelected(null);
            }}
          >
            {editing ? 'Volver al listado' : newLabel}
          </button>
        )}
      </DocumentHeader>
      {noteId && <NoteDetail id={noteId} onClose={() => setNoteId(null)} />}
      {error && <p role="alert">{error}</p>}
      {convertedOrder && kind === 'QUOTE' && (
        <p role="status">
          Pedido creado.{' '}
          <button
            className="button secondary small"
            type="button"
            onClick={() => {
              if (onKindChange) onKindChange('ORDER');
              else setKind('ORDER');
              setCursor(null);
              setSelected(convertedOrder, 'ORDER');
              setConvertedOrder(null);
            }}
          >
            Ver pedido de cliente
          </button>
        </p>
      )}
      {editing && (
        <section
          className="commercial-editor"
          aria-label={kind === 'QUOTE' ? 'Nuevo presupuesto' : 'Nuevo pedido'}
        >
          <header className="commercial-heading">
            <h3>
              {customerOrder
                ? 'Registrar orden recibida'
                : kind === 'QUOTE'
                  ? 'Nuevo presupuesto'
                  : 'Nuevo pedido'}
            </h3>
            <span>Borrador</span>
          </header>
          <div className="commercial-fields">
            {customerOrder && (
              <label>
                Número de OC del cliente
                <input
                  required
                  maxLength={100}
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </label>
            )}
            <EntityPicker<Customer>
              key={customerOrder ? 'reference' : kind}
              label={customerOrder ? 'Cliente' : 'Cliente (opcional)'}
              value={customer}
              onChange={(value) =>
                customerOrder
                  ? setReferenceCustomer(value)
                  : setCustomers((current) => ({ ...current, [kind]: value }))
              }
              queryKey="commercial-customer"
              local
              load={activeCustomers}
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
            {kind === 'QUOTE' && (
              <label className="field">
                Condiciones comerciales
                <input
                  placeholder="Ej. Pago a 30 días"
                  value={conditions}
                  maxLength={2000}
                  onChange={(e) => setConditions(e.target.value)}
                />
              </label>
            )}
          </div>
          <section className="commercial-items">
            <header>
              <h3>Productos</h3>{' '}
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
                local
                load={async () => await activeCatalog()}
              />
            </header>
            {lines.length === 0 ? (
              <p className="commercial-empty">
                Buscá el primer producto para agregarlo al documento.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Presentación</th>
                    <th>Cantidad</th>
                    <th>Precio unitario</th>
                    <th>Importe</th>
                    <th aria-label="Acciones" />
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, index) => {
                    const update = (field: 'presentation' | 'quantity' | 'price', value: string) =>
                      setLines((rows) =>
                        rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
                      );
                    const unit = line.product.saleUnit === 'KG' ? 'kg' : 'u.';
                    return (
                      <tr key={line.product.id + '-' + index}>
                        <td>
                          <strong>{line.product.name}</strong>
                          <small>
                            {line.product.sku} · {unit}
                          </small>
                        </td>
                        <td data-label="Presentación">
                          <input
                            aria-label="Presentación"
                            maxLength={160}
                            value={line.presentation ?? ''}
                            placeholder={unit === 'kg' ? 'Por kilo' : 'Por unidad'}
                            onChange={(e) => update('presentation', e.target.value)}
                          />
                        </td>
                        <td data-label="Cantidad">
                          <input
                            aria-label="Cantidad"
                            inputMode="decimal"
                            value={line.quantity}
                            onChange={(e) => update('quantity', e.target.value)}
                          />
                        </td>
                        <td data-label="Precio unitario">
                          <input
                            aria-label="Precio"
                            inputMode="decimal"
                            value={line.price}
                            onChange={(e) => update('price', e.target.value)}
                          />
                        </td>
                        <td data-label="Importe" className="commercial-amount">
                          {totals[index] == null
                            ? 'Revisá el importe'
                            : formatMoney(totals[index]!)}
                        </td>
                        <td>
                          <button
                            className="commercial-remove"
                            type="button"
                            aria-label={'Quitar ' + line.product.name}
                            title={'Quitar ' + line.product.name}
                            onClick={() => setLines((rows) => rows.filter((_, i) => i !== index))}
                          >
                            <Icon name="close" size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
          <footer>
            <div className="commercial-total">
              <small>Total del documento</small>
              <strong>
                {totals.includes(null)
                  ? '—'
                  : formatMoney(totals.reduce<number>((sum, n) => sum + (n ?? 0), 0))}
              </strong>
            </div>
            <button
              type="button"
              className="button primary"
              disabled={busy}
              onClick={() => void create()}
            >
              {customerOrder
                ? 'Guardar orden'
                : kind === 'QUOTE'
                  ? 'Guardar presupuesto'
                  : 'Guardar pedido'}
            </button>
          </footer>
        </section>
      )}
      {!editing && !selected && (
        <>
          <label className="field">
            {customerOrder ? 'Buscar cliente o número de OC' : 'Buscar cliente o referencia'}
            <input
              type="search"
              maxLength={120}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCursor(null);
              }}
            />
          </label>
          <QuickFilters
            value={status}
            options={
              customerOrder
                ? {
                    '': 'Todas',
                    UNALLOCATED: 'Pendientes de pedido',
                    ALLOCATED: 'Con pedido completo',
                    TO_DISPATCH: 'Por entregar',
                    DISPATCHED: 'Entregadas',
                  }
                : kind === 'QUOTE'
                  ? {
                      '': 'Todas',
                      DRAFT: 'Borradores',
                      SENT: 'Por responder',
                      UNALLOCATED: 'Por adjudicar',
                      ACCEPTED: 'Aceptadas',
                      EXPIRED: 'Vencidas',
                      REJECTED: 'Rechazadas',
                      CANCELLED: 'Anuladas',
                    }
                  : {
                      '': 'Todos',
                      DRAFT: 'Borradores',
                      TO_DISPATCH: 'Por entregar',
                      PARTIAL: 'Entrega parcial',
                      FULFILLED: 'Entregados',
                      CANCELLED: 'Cancelados',
                    }
            }
            onChange={(v) => {
              setStatus(v);
              setCursor(null);
            }}
          />
          {list.error && <p role="alert">{errorMessage(list.error)}</p>}
          {list.isLoading && <p>Cargando…</p>}
          <div className="register-grid">
            <table>
              <thead>
                <tr>
                  <th>Documento</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th className="register-amount">Total</th>
                  <th>Estado</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {list.data?.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>
                        {code}{' '}
                        {customerOrder ? item.customerReference : item.id.slice(0, 8).toUpperCase()}
                      </strong>
                    </td>
                    <td>{new Date(item.createdAt).toLocaleDateString('es-AR')}</td>
                    <td>{item.customerName ?? 'Sin cliente'}</td>
                    <td className="register-amount">{formatMoney(item.totalCents)}</td>
                    <td>
                      <span
                        className="order-workflow-status"
                        data-state={item.effectiveStatus ?? item.status}
                      >
                        {statuses[item.effectiveStatus ?? item.status] ?? item.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="button secondary small"
                        onClick={() => {
                          setSelected(item.id);
                          if (kind === 'QUOTE') setConditions('');
                          setConvertedOrder(null);
                        }}
                      >
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.data?.items.length === 0 && (
              <p className="register-empty">
                {search || status ? 'Sin coincidencias.' : 'Todavía no hay documentos registrados.'}
              </p>
            )}
          </div>
        </>
      )}
      {selected && (
        <section
          ref={detailRef}
          tabIndex={-1}
          className="order-workflow-detail"
          aria-label="Detalle del documento"
        >
          <div className="document-meta">
            <div>
              <small>Documento</small>
              <h3>
                {code}{' '}
                {customerOrder
                  ? detail.data?.document.customerReference
                  : selected.slice(0, 8).toUpperCase()}{' '}
                {!customerOrder &&
                  detail.data?.document.customerReference &&
                  '· OC ' + detail.data.document.customerReference}
              </h3>
            </div>
            {detail.data && (
              <>
                <div>
                  <small>Cliente</small>
                  <strong>{detail.data.document.customerName ?? 'Sin cliente'}</strong>
                </div>
                <div>
                  <small>Fecha</small>
                  <strong>
                    {new Date(detail.data.document.createdAt).toLocaleDateString('es-AR')}
                  </strong>
                </div>
                {kind === 'QUOTE' && detail.data.document.validUntil && (
                  <div>
                    <small>Válida hasta</small>
                    <strong>
                      {detail.data.document.validUntil.split('-').reverse().join('/')}
                    </strong>
                  </div>
                )}
                <span className="order-workflow-status" data-state={detail.data.document.status}>
                  {statuses[detail.data.document.status] ?? detail.data.document.status}
                </span>
                {kind === 'ORDER' &&
                  deliveriesEnabled &&
                  ['CONFIRMED', 'PARTIAL'].includes(detail.data.document.status) &&
                  detail.data.lines.some((line) => line.quantityBase > line.deliveredBase) && (
                    <>
                      <button
                        className="button primary dispatch-start"
                        onClick={() => setDispatchId(selected)}
                      >
                        Crear remito
                      </button>
                      {dispatchId === selected && (
                        <DispatchOrder
                          plan={detail.data.plan!}
                          orderId={selected}
                          revision={detail.data.document.revision}
                          lines={detail.data.lines}
                          customerName={detail.data.document.customerName}
                          customerId={detail.data.document.customerId}

                          onClose={() => setDispatchId(null)}
                          onIssued={(id) => {
                            setDispatchId(null);
                            setNoteId(id);
                            void client.invalidateQueries({
                              queryKey: ['commercial-detail', kind, selected],
                            });
                            void client.invalidateQueries({ queryKey: ['commercial-documents'] });
                            void client.invalidateQueries({ queryKey: ['commercial-advances'] });
                          }}
                        />
                      )}
                    </>
                  )}
              </>
            )}
          </div>
          <div className="document-tools">
            {detail.data?.document.sourceQuoteId && quotationsEnabled && (
              <button
                className="button secondary"
                onClick={() => {
                  onKindChange?.('QUOTE');
                  setKind('QUOTE');
                  setSelected(detail.data!.document.sourceQuoteId!, 'QUOTE');
                }}
              >
                Ver cotización asociada
              </button>
            )}
            {detail.data?.document.associatedOrderId && ordersEnabled && !convertedOrder && (
              <button
                className="button secondary"
                onClick={() => {
                  onKindChange?.('ORDER');
                  setKind('ORDER');
                  setSelected(detail.data!.document.associatedOrderId!, 'ORDER');
                }}
              >
                Ver pedido asociado
              </button>
            )}
            {detail.data?.related.map((doc) => (
              <button
                className="button secondary"
                key={doc.id}
                onClick={() => openRelated(doc.id, doc.code)}
              >
                {doc.code} {doc.reference || doc.id.slice(0, 8).toUpperCase()}
              </button>
            ))}
            {detail.data?.document.conditions && (
              <p>Condiciones comerciales · {detail.data.document.conditions}</p>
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
          </div>
          {accountCustomerId && (
            <CustomerAccountDialog
              customerId={accountCustomerId}
              onClose={() => setAccountCustomerId(null)}
            />
          )}
          {detail.data?.plan &&
            ['DRAFT', 'CONFIRMED', 'PARTIAL'].includes(detail.data.document.status) && (
              <StockOrigin
                key={selected}
                plan={detail.data.plan}
                lines={detail.data.lines}
                id={selected}
                revision={detail.data.document.revision}
                refresh={() => detail.refetch()}
              />
            )}
          {detail.data && (
            <DocumentLines
              items={detail.data.lines.map((line) => {
                const qty = (value: number) =>
                  formatStock(value, line.unit === 'KG' ? 'KG' : 'UNIT');
                const pending =
                  detail.data.document.status === 'CANCELLED'
                    ? 0
                    : Math.max(0, line.quantityBase - line.deliveredBase);
                return {
                  id: line.id,
                  name: line.productName,
                  sku: line.sku,
                  ...(pending && mixedOrigins && plan
                    ? { origin: sourceLabel(plan, plannedSource(plan, line.id)) }
                    : {}),
                  unit: line.unit,
                  quantity: line.quantityBase,
                  price: line.unitPriceCents,
                  attributes: {
                    ...(line.presentation ? { Presentación: line.presentation } : {}),
                    ...(kind === 'ORDER'
                      ? {
                          Reservado: qty(line.reservedBase),
                          Entregado: qty(line.deliveredBase),
                          Pendiente: qty(pending),
                        }
                      : {}),
                    ...(customerOrder
                      ? { 'Por asignar': qty(line.quantityBase - line.allocatedBase) }
                      : {}),
                    ...(kind === 'QUOTE' && line.allocatedBase
                      ? { Adjudicado: qty(line.allocatedBase) }
                      : {}),
                  },
                  actions: kind === 'ORDER' &&
                    pending > 0 &&
                    reservationsEnabled &&
                    ['CONFIRMED', 'PARTIAL'].includes(detail.data.document.status) && (
                      <OrderLineActions
                        source={detail.data.plan?.sources.find((s) => s.lineId === line.id)}
                        pending={pending}
                        revision={detail.data.document.revision}
                        line={line}
                        lotsEnabled={lotsEnabled}
                        reservationsEnabled={reservationsEnabled}
                        onChanged={async () => {
                          await client.invalidateQueries({
                            queryKey: ['commercial-detail', kind, selected],
                          });
                          await client.invalidateQueries({ queryKey: ['commercial-documents'] });
                        }}
                      />
                    ),
                };
              })}
            />
          )}
          {Boolean(detail.data?.deliveries?.length) && (
            <section className="document-deliveries" aria-label="Entregas y saldo del pedido">
              <h4>Entregas y saldo del pedido</h4>
              {detail.data?.deliveries?.map((delivery) => (
                <details key={delivery.id}>
                  <summary>
                    Venta N.º {delivery.number}
                    {delivery.noteNumber ? ` · Remito N.º ${delivery.noteNumber}` : ''}
                  </summary>
                  {onInvoice && delivery.status !== 'VOIDED' && (
                    <button
                      className="button secondary"
                      onClick={() => onInvoice(delivery.id, delivery.number)}
                    >
                      Facturar entrega
                    </button>
                  )}
                  {delivery.noteId && (
                    <button className="button secondary" onClick={() => setNoteId(delivery.noteId)}>
                      Abrir remito
                    </button>
                  )}
                  <p>
                    {delivery.date} · {formatMoney(delivery.totalCents)} ·{' '}
                    {delivery.status === 'VOIDED'
                      ? 'Anulada'
                      : `Por cobrar ${formatMoney(delivery.balanceCents)}`}
                  </p>
                </details>
              ))}
            </section>
          )}
          {allocating && detail.data && (
            <AllocateDocument
              key={selected}
              quote={kind === 'QUOTE'}
              id={selected}
              revision={detail.data.document.revision}
              lines={detail.data.lines}
              onClose={() => setAllocating(false)}
              onCreated={(id) => {
                setAllocating(false);
                void client.invalidateQueries({ queryKey: ['commercial-documents'] });
                void client.invalidateQueries({ queryKey: ['commercial-detail'] });
                openRelated(id, customerOrder ? 'PED' : 'ORC');
              }}
            />
          )}
          <div className="document-options">
            {ordersEnabled &&
              detail.data &&
              detail.data.document.status === 'ACCEPTED' &&
              !detail.data.document.associatedOrderId &&
              detail.data.lines.some((l) => l.allocatedBase < l.quantityBase) &&
              (customerOrder || (kind === 'QUOTE' && detail.data.document.customerId)) && (
                <button className="button primary" onClick={() => setAllocating(true)}>
                  {customerOrder ? 'Preparar pedido' : 'Adjudicar cotización'}
                </button>
              )}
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
              <button
                className="button secondary"
                type="button"
                disabled={busy}
                onClick={() => void closeDocument('SENT')}
              >
                Marcar enviado
              </button>
            )}
            {detail.data &&
              kind === 'QUOTE' &&
              ['DRAFT', 'SENT'].includes(detail.data.document.status) && (
                <button
                  className="button secondary"
                  type="button"
                  disabled={busy}
                  onClick={() => void closeDocument('REJECTED')}
                >
                  Registrar rechazo
                </button>
              )}
            {detail.data &&
              kind === 'QUOTE' &&
              detail.data.document.status === 'ACCEPTED' &&
              !detail.data.document.associatedOrderId &&
              !detail.data.related.length &&
              !convertedOrder &&
              ordersEnabled && (
                <>
                  <button
                    className="button primary"
                    type="button"
                    disabled={busy}
                    onClick={() => void transition('convert')}
                  >
                    Convertir en pedido
                  </button>
                </>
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
                <details>
                  <summary>Cancelar saldo pendiente</summary>
                  <div className="document-options">
                    <div className="reason-inline">
                      <label className="field">
                        Motivo de cancelación{' '}
                        <input
                          value={cancellationReason}
                          onChange={(event) => setCancellationReason(event.target.value)}
                        />
                      </label>
                      <button
                        type="button"
                        className="button danger"
                        disabled={busy || cancellationReason.trim().length < 3}
                        onClick={() => void closeDocument('CANCELLED')}
                      >
                        Cancelar pendiente
                      </button>
                    </div>
                  </div>
                </details>
              )}
          </div>
        </section>
      )}
      {!editing && !selected && cursor && (
        <button type="button" onClick={() => setCursor(null)}>
          Primera página
        </button>
      )}
      {!editing && !selected && list.data?.nextCursor && (
        <button type="button" onClick={() => setCursor(list.data!.nextCursor)}>
          Siguiente
        </button>
      )}
    </section>
  );
}
