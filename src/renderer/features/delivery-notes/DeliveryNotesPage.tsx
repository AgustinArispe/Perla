import { QuickFilters } from '../documents/QuickFilters';
import { ReasonDialog } from '../../components/ReasonDialog';
import { EntityPicker } from '../../components/EntityPicker';
import { DocumentLines } from '../documents/DocumentLines';
import { useState } from 'react';
import {SourceAssistant} from '../commercial-orders/DocumentAssistant';
import { createPortal } from 'react-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { FeatureFlags } from '../../../shared/features';
import {
  deliveryNoteFeatures,
  deliveryNoteLabels,
  type DeliveryNoteKind,
  type DeliveryNote,
} from '../../../shared/delivery-notes';
import { formatStock } from '../../../domain/inventory';
import { api, unwrap, errorMessage } from '../../api';
import { PerlaLoading } from '../../components/PerlaLoading';
import { DocumentHeader } from '../documents/DocumentHeader';
import { Dialog } from '../../components/Dialog';
import './delivery-notes.css';

const kinds = ['SALE', 'PURCHASE', 'TRANSFER'] as const;
const statuses = { ISSUED: 'Emitido', DELIVERED: 'Entrega confirmada', CANCELLED: 'Anulado' };
const sourceStatuses: Record<string, string> = {
  COMPLETED: 'Venta vigente',
  VOIDED: 'Origen anulado',
  IN_TRANSIT: 'En tránsito',
  RECEIVED: 'Recepción registrada',
  CANCELLED: 'Origen cancelado',
};
const date = (value: string) =>
  new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date(value));

export function DeliveryNotesPage({
  enabled,
  onOrders,
  scope,
}: {
  enabled: FeatureFlags;
  onOrders?: (() => void) | undefined;
  scope?: DeliveryNoteKind | undefined;
}) {
  const client = useQueryClient();
  const [kind, setKind] = useState<DeliveryNoteKind | ''>(scope ?? '');
  const [status, setStatus] = useState<
    DeliveryNote['status'] | 'TO_CONFIRM' | 'TO_INVOICE' | 'INVOICED' | 'INTERNAL' | ''
  >('');
  const [offset, setOffset] = useState(0);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState('');
  const available = kinds.filter(
    (k) => (!scope || k === scope) && enabled[deliveryNoteFeatures[k]],
  );
  const [search, setSearch] = useState('');
  const filterKind = scope ?? kind;
  const [previousKind, setPreviousKind] = useState(filterKind);
  if (previousKind !== filterKind) {
    setPreviousKind(filterKind);
    setStatus('');
    setOffset(0);
  }
  const internalKind = filterKind === 'PURCHASE' ? 'REE' : 'REM';
  const code = scope === 'PURCHASE' ? 'REE' : 'REM';
  const list = useQuery({
    queryKey: ['delivery-notes', filterKind, search, status, offset],
    queryFn: () =>
      api()
        .deliveryNotes.list({
          ...(filterKind ? { kind: filterKind } : {}),
          ...(status ? { status } : {}),
          search,
          limit: 30,
          offset,
        })
        .then(unwrap),
  });
  async function refresh() {
    await Promise.all([
      list.refetch(),
      client.invalidateQueries({ queryKey: ['delivery-note-history-exists'] }),
    ]);
  }
  return (
    <div className="documents-workspace delivery-notes-workspace">
      <DocumentHeader
        code={code}
        area={
          scope === 'PURCHASE'
            ? 'Compras a proveedores'
            : scope === 'SALE'
              ? 'Ventas a clientes'
              : 'Logística'
        }
        title={
          scope === 'PURCHASE'
            ? 'Remitos de entrada'
            : scope === 'SALE'
              ? 'Remitos de salida'
              : 'Remitos'
        }
      >
        <button
          className="button primary"
          disabled={!available.length}
          onClick={() => {
            setError('');
            setCreating(true);
          }}
        >
          Nuevo remito
        </button>
      </DocumentHeader>
      {!available.length && (
        <p className="alert">
          La emisión está desactivada. El historial sigue disponible para el jefe.
        </p>
      )}
      <section className="doc-register">
        <div className="delivery-note-filters">
          <label className="field">
            Número, referencia o {scope === 'PURCHASE' ? 'proveedor' : 'destinatario'}
            <input
              type="search"
              value={search}
              maxLength={120}
              onChange={(event) => {
                setSearch(event.target.value);
                setOffset(0);
              }}
            />
          </label>
          {!scope && (
            <label>
              Tipo
              <select
                disabled={Boolean(scope)}
                value={kind}
                onChange={(e) => {
                  setKind(e.target.value as typeof kind);
                  setOffset(0);
                }}
              >
                <option value="">Todos</option>
                {kinds.map((k) => (
                  <option key={k} value={k}>
                    {deliveryNoteLabels[k]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button className="button secondary" onClick={() => void refresh()}>
            Actualizar
          </button>
          {((!scope && kind) || status || search) && (
            <button
              className="button quiet"
              onClick={() => {
                setSearch('');
                setKind('');
                setStatus('');
                setOffset(0);
              }}
            >
              Limpiar filtros
            </button>
          )}
        </div>
        <QuickFilters
          value={status}
          options={
            filterKind === 'SALE'
              ? {
                  '': 'Todos',
                  TO_CONFIRM: 'Por confirmar',
                  DELIVERED: 'Entrega confirmada',
                  TO_INVOICE: 'Por facturar',
                  INVOICED: 'Facturados',
                  INTERNAL: 'Entre empresas',
                  CANCELLED: 'Anulados',
                }
              : filterKind
                ? {
                    '': 'Todos',
                    ISSUED: 'Emitidos',
                    CANCELLED: 'Anulados',
                    ...(filterKind === 'PURCHASE' ? { INTERNAL: 'Entre empresas' } : {}),
                  }
                : {
                    '': 'Todos',
                    ISSUED: 'Emitidos',
                    DELIVERED: 'Entrega confirmada',
                    CANCELLED: 'Anulados',
                  }
          }
          onChange={(v) => {
            setStatus(v as typeof status);
            setOffset(0);
          }}
        />
        {(list.isError || error) && (
          <p className="alert error" role="alert">
            {error || errorMessage(list.error)}
          </p>
        )}
        {list.isPending ? (
          <PerlaLoading size="panel" label="Cargando remitos…" />
        ) : !list.data?.items.length && !list.isError ? (
          <p className="register-empty">
            {' '}
            {status || search ? 'Sin coincidencias.' : 'Todavía no hay remitos registrados.'}
          </p>
        ) : null}
        {!!list.data?.items.length && (
          <div className="register-grid">
            <table>
              <thead>
                <tr>
                  <th>Documento</th>
                  <th>Fecha</th>
                  <th>{scope === 'PURCHASE' ? 'Proveedor' : 'Destinatario'}</th>
                  <th>Estado</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {list.data.items.map((note) => (
                  <tr key={note.id}>
                    <td>
                      <strong>
                        {status === 'INTERNAL'
                          ? internalKind +
                            ' interno ' +
                            note.internal?.find((i) => i.kind === internalKind)?.number
                          : (note.kind === 'PURCHASE' ? 'REE' : 'REM') + ' ' + note.number}
                      </strong>
                      {!scope && <small>{deliveryNoteLabels[note.kind]}</small>}
                    </td>
                    <td>{date(note.createdAt)}</td>
                    <td>
                      {status === 'INTERNAL'
                        ? note.internal?.[0]?.source + ' → ' + note.internal?.[0]?.seller
                        : note.snapshot.recipient}
                    </td>
                    <td>
                      <span
                        className={`document-status document-status-${note.status.toLowerCase()}`}
                      >
                        {status === 'INTERNAL'
                          ? note.sourceStatus === 'VOIDED'
                            ? 'Revertido'
                            : 'Emitido'
                          : statuses[note.status]}
                      </span>
                    </td>
                    <td>
                      <button
                        className="button secondary small"
                        onClick={() => setSelected(note.id)}
                      >
                        Ver e imprimir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {Boolean(list.data?.total) && (
          <div className="delivery-note-filters">
            <button
              className="button secondary"
              disabled={!offset}
              onClick={() => setOffset(Math.max(0, offset - 30))}
            >
              Anterior
            </button>
            <span>
              {offset + 1}–{Math.min(offset + 30, list.data!.total)} de {list.data!.total}
            </span>
            <button
              className="button secondary"
              disabled={offset + 30 >= list.data!.total}
              onClick={() => setOffset(offset + 30)}
            >
              Siguiente
            </button>
          </div>
        )}
      </section>
      {creating && (
        <CreateNote
          onOrders={onOrders}
          available={available}
          onClose={() => setCreating(false)}
          onCreated={(note) => {
            setCreating(false);
            setSelected(note.id);
            void refresh();
          }}
        />
      )}
      {selected && (
        <NoteDetail
          initial={status === 'INTERNAL' ? internalKind : ''}
          id={selected}
          onClose={() => {
            setSelected(null);
            void refresh();
          }}
        />
      )}
    </div>
  );
}

export function CreateNote({
  inline = false,
  onOrders,
  available,
  onClose,
  onCreated,
}: {
  onOrders?: (() => void) | undefined;
  available: DeliveryNoteKind[];
  inline?: boolean;
  onClose: () => void;
  onCreated: (note: DeliveryNote) => void;
}) {
  const [kind, setKind] = useState<DeliveryNoteKind>(available[0]!);
  const [origin, setOrigin] = useState<{
    id: string;
    number: number;
    name: string;
    recipient: string;
  } | null>(null);
  const sourceId = origin?.id ?? '';
  const [recipient, setRecipient] = useState('');
  const [address, setAddress] = useState('');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [operationKey] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const preview = useQuery({
    queryKey: ['remito-preview', kind, sourceId],
    enabled: !!origin && !busy && !uncertain,
    retry: false,
    refetchOnWindowFocus: false,
    gcTime: 0,
    queryFn: async () => {
      const rows = unwrap(await api().deliveryNotes.sources({ kind, number: origin!.number }));
      const goods = rows.find((r) => r.id === sourceId)?.preview;
      if (!goods)
        throw new Error('La operación ya no está disponible. Revisá el historial o elegí otra.');
      return goods;
    },
  });
  const ready =
    uncertain ||
    (preview.isSuccess && !preview.isFetching && recipient.trim().length >= 2 && !!sourceId);
  function resetDelivery() {
    setAddress('');
    setNote('');
    setReference('');
    setError('');
  }
  async function create(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !ready) return;
    setBusy(true);
    setError('');
    try {
      const result = await api().deliveryNotes.create({
        kind,
        sourceId,
        operationKey,
        recipient,
        address,
        reference,
        note,
      });
      if (!result.ok) {
        setError(result.error.message);
        setUncertain(result.error.retryable);
        return;
      }
      onCreated(result.value);
    } catch (failure) {
      setError(errorMessage(failure));
      setUncertain(true);
    } finally {
      setBusy(false);
    }
  }
  const form = (
      <form onSubmit={(e) => void create(e)}>
        <div className="dialog-body">
          {error && (
            <p className="alert error" role="alert">
              {error}
            </p>
          )}
          {uncertain && (
            <p className="alert">
              Podés reintentar con estos mismos datos. Si cerrás, revisá el historial antes de
              emitir otro.
            </p>
          )}
          <fieldset disabled={busy || uncertain} className="delivery-note-form">
            {available.length > 1 && (
              <label>
                Tipo
                <select
                  value={kind}
                  onChange={(e) => {
                    setKind(e.target.value as DeliveryNoteKind);
                    resetDelivery();
                    setOrigin(null);
                    setRecipient('');
                  }}
                >
                  {available.map((k) => (
                    <option key={k} value={k}>
                      {deliveryNoteLabels[k]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <EntityPicker
              key={kind}
              label={
                kind === 'SALE'
                  ? 'Venta a remitir'
                  : kind === 'PURCHASE'
                    ? 'Compra recibida'
                    : 'Traslado a documentar'
              }
              value={origin}
              queryKey={'note-origin-' + kind}
              local
              documents
              load={async () => {
                const rows: import('../../../shared/delivery-notes').DeliveryNoteSource[] = [];
                for (;;) {
                  const batch = unwrap(
                    await api().deliveryNotes.sources({ kind, offset: rows.length }),
                  );
                  rows.push(...batch);
                  if (batch.length < 30)
                    return rows.map((r) => ({
                      ...r,
                      section: date(r.date).split(' ')[0],
                      name: r.number + ' · ' + r.recipient + ' · ' + date(r.date),
                    }));
                }
              }}
              onChange={(r) => {
                if (r?.id !== origin?.id) resetDelivery();
                setOrigin(r);
                setRecipient(r?.recipient ?? '');
              }}
            />

            {!origin && (
              <p className="remito-hint">
                Elegí una operación sin remito para revisar sus artículos. Se incluyen todas las
                cantidades, sin modificar el stock.
              </p>
            )}
            {!origin && kind === 'SALE' && onOrders && (
              <div className="remito-route">
                <span>¿Vas a entregar parte de un pedido?</span>
                <button type="button" className="button secondary" onClick={onOrders}>
                  Ir a pedidos de clientes
                </button>
              </div>
            )}
            {origin && preview.isPending && <p role="status">Cargando mercadería…</p>}
            {origin && preview.isError && (
              <div role="alert">
                {errorMessage(preview.error)}{' '}
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => void preview.refetch()}
                >
                  Reintentar
                </button>
              </div>
            )}
            {origin && preview.data && (
              <>
                <section className="remito-goods" aria-label="Mercadería">
                  <p>
                    {kind === 'PURCHASE' ? 'Recibido en' : 'Sale de'}{' '}
                    <strong>
                      {kind === 'PURCHASE' ? preview.data.destination : preview.data.origin}
                    </strong>
                    {kind === 'TRANSFER' && <> → {preview.data.destination}</>}
                  </p>
                  <div tabIndex={0}>
                    <table>
                      <thead>
                        <tr>
                          <th>Artículo</th>
                          <th>Cantidad</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.data.items.map((item) => (
                          <tr key={item.sourceItemId}>
                            <td>
                              <strong>{item.name}</strong>
                              <small>{item.sku}</small>
                            </td>
                            <td>{formatStock(item.quantityBase, item.unit)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p>Se incluyen todos los artículos sin modificar el stock.</p>
                </section>
                <SourceAssistant key={sourceId} flow={kind} context={[sourceId,preview.data,recipient,address,reference,note]} apply={edit=>{
                  if(edit.recipient)setRecipient(edit.recipient);
                  if(edit.address)setAddress(edit.address);
                  if(edit.reference)setReference(edit.reference);
                  if(edit.note)setNote(edit.note);
                }}/>
                <div className="remito-destination">
                  <label>
                    {kind === 'PURCHASE' ? 'Proveedor' : 'Destinatario'}
                    <input
                      required
                      minLength={2}
                      maxLength={160}
                      placeholder="Nombre o razón social"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                    />
                  </label>
                  <label>
                    {kind === 'PURCHASE' ? 'Dirección de recepción' : 'Dirección de entrega'}{' '}
                    (opcional)
                    <input
                      maxLength={300}
                      placeholder="Calle, número y localidad"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </label>
                </div>
                <details className="document-extra-options">
                  <summary>
                    {kind === 'PURCHASE'
                      ? 'Remito del proveedor y observaciones'
                      : 'Referencia y observaciones'}
                  </summary>
                  <div className="document-extra-fields">
                    <label>
                      {kind === 'PURCHASE'
                        ? 'Número de remito del proveedor'
                        : 'Referencia externa'}
                      <input
                        maxLength={80}
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                      />
                    </label>
                    <label>
                      Observaciones
                      <textarea
                        maxLength={1000}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </label>
                  </div>
                </details>
              </>
            )}
          </fieldset>
        </div>
        <div className="dialog-footer">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>
            Cerrar
          </button>
          <button className="button primary" disabled={busy || !ready}>
            {busy ? 'Emitiendo…' : uncertain ? 'Reintentar emisión' : 'Emitir remito'}
          </button>
        </div>
      </form>
  );
  if (inline) return <section className="delivery-notes-workspace"><h2>Nuevo remito</h2>{form}</section>;
  return <Dialog title="Nuevo remito" className="document-editor-dialog" onClose={onClose} busy={busy} wide>{form}</Dialog>;
}

export function NoteDetail({
  id,
  onClose,
  initial = '',
}: {
  id: string;
  onClose: () => void;
  initial?: string;
}) {
  const [documentKind, setDocumentKind] = useState(initial);
  const query = useQuery({
    queryKey: ['delivery-note', id],
    queryFn: () => api().deliveryNotes.detail(id).then(unwrap),
    refetchOnWindowFocus: true,
  });
  const [action, setAction] = useState<'deliver' | 'cancel' | null>(null);
  const [reason, setReason] = useState('');
  const [operationKey, setOperationKey] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [retryInput, setRetryInput] = useState<
    Parameters<ReturnType<typeof api>['deliveryNotes']['deliver']>[0] | null
  >(null);
  const note = query.data;
  const internal = note?.internal?.find((i) => i.kind === documentKind);
  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (!note || !action || busy) return;
    setBusy(true);
    setError('');
    const input = retryInput ?? {
      noteId: id,
      expectedRevision: note.revision,
      operationKey,
      reason,
    };
    try {
      const result = await api().deliveryNotes[action](input);
      if (!result.ok) {
        setError(result.error.message);
        setRetryInput(result.error.retryable ? input : null);
        return;
      }
      setAction(null);
      setRetryInput(null);
      setReason('');
      setOperationKey(crypto.randomUUID());
      await query.refetch();
    } catch (failure) {
      setError(errorMessage(failure));
      setRetryInput(input);
    } finally {
      setBusy(false);
    }
  }
  return createPortal(
    <Dialog
      title="Detalle del remito"
      onClose={onClose}
      busy={busy}
      wide
      className="receipt-dialog delivery-note-dialog"
    >
      {query.isPending && <PerlaLoading size="panel" label="Cargando remito…" />}
      {(query.isError || (error && !action)) && (
        <p className="alert error no-print" role="alert">
          {error || errorMessage(query.error)}
        </p>
      )}
      {note && (
        <>
          {Boolean(note.invoices?.length) && (
            <section className="related-documents no-print">
              <h3>Facturación de la entrega</h3>
              {note.invoices?.map((f) => (
                <p key={f.id}>
                  FAV{' '}
                  {f.number
                    ? String(f.point).padStart(5, '0') + '-' + String(f.number).padStart(8, '0')
                    : f.id.slice(0, 8).toUpperCase()}{' '}
                  · {f.state} · {f.environment}
                </p>
              ))}
            </section>
          )}
          {!!note.relatedDocuments?.length && (
            <section className="related-documents no-print">
              <h3>Documentos asociados</h3>
              {note.relatedDocuments.map((doc) => (
                <details key={doc.kind + doc.id}>
                  <summary>
                    {doc.kind === 'PED'
                      ? 'Pedido'
                      : doc.kind === 'ORC'
                        ? 'Orden del cliente'
                        : 'Cotización'}{' '}
                    · {doc.kind} {doc.reference}
                  </summary>
                  <p>
                    {date(doc.createdAt)}
                    {doc.orderReference && ' · OC del cliente ' + doc.orderReference}
                  </p>
                  <DocumentLines
                    purchase={note.kind === 'PURCHASE'}
                    items={doc.lines.map((line, index) => ({ ...line, id: String(index) }))}
                  />
                </details>
              ))}
            </section>
          )}
          {note.internal && (
            <div className="dialog-body no-print">
              <QuickFilters
                label="Documentos del pase"
                value={documentKind}
                options={{
                  '': 'REM al cliente ' + note.number,
                  ...Object.fromEntries(
                    note.internal.map((i) => [
                      i.kind,
                      i.kind + (i.kind === 'RDT' ? ' ' : ' interno ') + i.number,
                    ]),
                  ),
                }}
                onChange={setDocumentKind}
              />
            </div>
          )}
          <article className="receipt-preview receipt-a4 delivery-note-print">
            {internal ? (
              <>
                <header>
                  <strong>{internal.kind === 'REM' ? internal.source : internal.seller}</strong>
                  <span>
                    {internal.kind} interno N.º {internal.number}
                  </span>
                  <span>
                    {internal.kind === 'RDT'
                      ? internal.seller + ' → ' + internal.recipient
                      : internal.source + ' → ' + internal.seller}
                  </span>
                </header>
                <p>
                  {date(internal.issued)} · {internal.operator} · {internal.location}
                </p>
                <p>
                  PED {internal.orderId.slice(0, 8).toUpperCase()} · REM al cliente{' '}
                  {internal.customerNote}
                </p>
                {note.sourceStatus === 'VOIDED' && <strong>Operación revertida</strong>}
              </>
            ) : (
              <>
                <header>
                  <strong>{note.snapshot.businessName}</strong>
                  <span>
                    REMITO N.º {note.number} · {deliveryNoteLabels[note.kind]}
                  </span>
                  <span>DOCUMENTO INTERNO — NO VÁLIDO COMO FACTURA</span>
                </header>
                <p>
                  {date(note.createdAt)} · Emitido por {note.actorName}
                </p>
                <p>
                  <strong>{statuses[note.status]}</strong> ·{' '}
                  {sourceStatuses[note.sourceStatus] ?? note.sourceStatus}
                </p>
                <p>
                  Origen: {note.snapshot.origin}
                  {note.snapshot.destination !== note.snapshot.recipient &&
                    note.snapshot.destination !== note.snapshot.address && (
                      <>
                        <br />
                        Destino: {note.snapshot.destination}
                      </>
                    )}
                  <br />
                  {note.kind === 'PURCHASE' ? 'Proveedor' : 'Destinatario'}:{' '}
                  {note.snapshot.recipient}
                  {note.snapshot.address && (
                    <>
                      <br />
                      Dirección: {note.snapshot.address}
                    </>
                  )}
                </p>
                <p>
                  Documento de origen N.º {note.snapshot.sourceNumber} ·{' '}
                  {date(note.snapshot.sourceDate)}
                  {note.snapshot.reference && (
                    <>
                      <br />
                      Referencia: {note.snapshot.reference}
                    </>
                  )}
                </p>
              </>
            )}
            {!internal && note.supersedesNumber && (
              <p>Reemplaza al remito anulado N.º {note.supersedesNumber}.</p>
            )}
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Artículo</th>
                  <th>Cantidad</th>
                </tr>
              </thead>
              <tbody>
                {note.snapshot.items.map((item) => (
                  <tr key={item.sourceItemId}>
                    <td>{item.sku}</td>
                    <td>
                      <strong>{item.name}</strong>
                      {item.lots?.map((l) => (
                        <div key={l.code}>
                          Lote {l.code} · {formatStock(l.quantity, item.unit)}
                        </div>
                      ))}
                    </td>
                    <td>{formatStock(item.quantityBase, item.unit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!internal && note.snapshot.note && <p>Observaciones: {note.snapshot.note}</p>}
            {!internal && note.deliveredAt && (
              <p>
                Entrega confirmada el {date(note.deliveredAt)} por {note.deliveredBy}.{' '}
                {note.deliveryReason}
              </p>
            )}
            {!internal && note.cancelledAt && (
              <p>
                ANULADO el {date(note.cancelledAt)} por {note.cancelledBy}. Motivo:{' '}
                {note.cancelReason}
              </p>
            )}
            <footer>
              <p>Recibí conforme: _____________________</p>
              <p>Aclaración / documento: _____________________</p>
              <small>Gestionado con Perla</small>
            </footer>
          </article>
          {action && (
            <ReasonDialog
              title={action === 'cancel' ? 'Anular remito' : 'Confirmar entrega'}
              subject={'Remito N.º ' + note.number + ' · ' + note.snapshot.recipient}
              description={
                action === 'cancel'
                  ? 'Se anula solo el remito. Para revertir el movimiento de stock, usá la operación de origen.'
                  : 'Registrá quién recibió la mercadería y las observaciones de la entrega.'
              }
              label={action === 'cancel' ? 'Motivo de anulación' : 'Recibido por / constancia'}
              confirmLabel={action === 'cancel' ? 'Anular remito' : 'Registrar entrega'}
              destructive={action === 'cancel'}
              reason={reason}
              setReason={setReason}
              error={error}
              busy={busy}
              retry={Boolean(retryInput)}
              onConfirm={confirm}
              onClose={() => {
                if (retryInput) {
                  onClose();
                  return;
                }
                setAction(null);
                setReason('');
                setError('');
              }}
            />
          )}
          <div className="dialog-footer no-print">
            <button className="button secondary" disabled={busy} onClick={onClose}>
              Cerrar
            </button>
            <button
              className="button secondary"
              disabled={busy || query.isFetching}
              onClick={() => window.print()}
            >
              Imprimir / guardar PDF
            </button>
            {!internal && note.status !== 'CANCELLED' && (
              <>
                <button
                  className="button destructive-trigger"
                  onClick={() => {
                    setError('');
                    setAction('cancel');
                  }}
                >
                  Anular documento
                </button>
                {note.kind === 'SALE' &&
                  note.status === 'ISSUED' &&
                  note.sourceStatus === 'COMPLETED' && (
                    <button
                      className="button primary"
                      onClick={() => {
                        setError('');
                        setAction('deliver');
                      }}
                    >
                      Confirmar entrega
                    </button>
                  )}
              </>
            )}
          </div>
        </>
      )}
    </Dialog>,
    document.body,
  );
}
