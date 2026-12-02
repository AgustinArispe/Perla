import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, errorMessage, unwrap } from '../../api';
import { formatStock } from '../../../domain/inventory';
import type { StockBalance } from '../../../shared/stock';
import { formatMoney } from '../../../domain/values';
import type { LotTraceEntry } from '../../../shared/lots';
import { downloadExcel } from '../../web-client';

export function LotTracePanel({ lotId, unit }: { lotId: string; unit: StockBalance['unit'] }) {
  const [document, setDocument] = useState<LotTraceEntry>();
  const [cursor, setCursor] = useState<string | undefined>();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [locationId, setLocationId] = useState('');
  const [exportError, setExportError] = useState('');
  const locations = useQuery({ queryKey: ['locations'], queryFn: async () => unwrap(await api().locations.list()), retry: false });
  const trace = useQuery({
    queryKey: ['lot-trace', lotId, cursor, fromDate, toDate, locationId],
    queryFn: async () =>
      unwrap(
        await api().lots.trace({
          lotId,
          limit: 50,
          ...(cursor ? { before: cursor } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(locationId ? { locationId } : {}),
        }),
      ),
    enabled: !fromDate || !toDate || fromDate <= toDate,
  });
  const labels: Record<string, string> = {
    RECEIPT: 'Ingreso',
    SALE: 'Venta',
    RETURN: 'Devolución',
    VOID: 'Anulación',
    WASTE: 'Merma',
    ADJUSTMENT: 'Ajuste',
    TRANSFER_DISPATCHED: 'Traslado enviado',
    TRANSFER_RECEIVED: 'Traslado recibido',
    TRANSFER_CANCELLED: 'Traslado cancelado',
  };
  return (
    <section aria-label="Movimientos del lote">
      <label>
        Desde{' '}
        <input
          type="date"
          value={fromDate}
          onChange={(event) => {
            setFromDate(event.target.value);
            setCursor(undefined);
          }}
        />
      </label>
      <label>
        Hasta{' '}
        <input
          type="date"
          value={toDate}
          onChange={(event) => {
            setToDate(event.target.value);
            setCursor(undefined);
          }}
        />
      </label>
      {locations.data && <label>Ubicación <select value={locationId} onChange={event => { setLocationId(event.target.value); setCursor(undefined); }}><option value="">Todas, incluyendo desconocidas</option>{locations.data.map(location => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>}
      <small>Los movimientos históricos sin ubicación comprobable figuran como desconocidos y no aparecen al filtrar una ubicación.</small>
      <button type="button" disabled={Boolean(fromDate && toDate && fromDate > toDate)} onClick={() => { setExportError(''); void downloadExcel({ dataset: 'lotTrace', filters: { lotId, ...(fromDate ? { fromDate } : {}), ...(toDate ? { toDate } : {}), ...(locationId ? { locationId } : {}) } }).catch(error => setExportError(errorMessage(error))); }}>Exportar Excel</button>
      {exportError && <p role="alert">{exportError}</p>}
      {fromDate && toDate && fromDate > toDate ? (
        <p role="alert">El rango de fechas no es válido.</p>
      ) : trace.isPending ? (
        <p>Cargando movimientos…</p>
      ) : trace.isError ? (
        <p role="alert">{errorMessage(trace.error)}</p>
      ) : trace.data.items.length === 0 ? (
        <p>Este lote no tiene movimientos en el período.</p>
      ) : (
        <ul>
          {trace.data.items.map((event) => (
            <li key={event.id}>
              <strong>{labels[event.kind] ?? event.kind}</strong> ·{' '}
              {formatStock(event.quantityBase, unit)} ·{' '}
              {new Date(event.createdAt).toLocaleString('es-AR')} · {event.actorName}
              {' · '}{event.locationName ?? 'Ubicación desconocida'}
              {event.documentId && event.documentKind && (
                <button type="button" className="button quiet small" aria-expanded={document?.id === event.id}
                  onClick={() => setDocument(document?.id === event.id ? undefined : event)}>
                  {event.documentKind === 'PURCHASE' ? 'Recepción' : event.documentKind === 'TRANSFER' ? 'Traslado' : event.documentKind === 'RETURN' ? 'Devolución' : 'Venta'} N.º {event.documentNumber}
                </button>
              )}
              {document?.id === event.id && <TraceDocument entry={document} />}
            </li>
          ))}
        </ul>
      )}
      {cursor && (
        <button type="button" onClick={() => setCursor(undefined)}>
          Volver al inicio
        </button>
      )}
      {trace.data?.nextCursor && (
        <button type="button" onClick={() => setCursor(trace.data!.nextCursor!)}>
          Ver anteriores
        </button>
      )}
    </section>
  );
}

function TraceDocument({ entry }: { entry: LotTraceEntry }) {
  const document = useQuery({
    queryKey: ['lot-document', entry.documentKind, entry.documentId, entry.documentNumber],
    queryFn: async () => {
      const id = entry.documentId!;
      if (entry.documentKind === 'PURCHASE') {
        const purchase = unwrap(await api().purchases.detail(id));
        return { title: purchase.supplierName, detail: `${purchase.businessDate} · ${formatMoney(purchase.totalCents)}` };
      }
      if (entry.documentKind === 'TRANSFER') {
        const transfer = unwrap(await api().transfers.detail(id));
        return {
          title: `${transfer.fromLocationName} → ${transfer.toLocationName}`,
          detail: { IN_TRANSIT: 'En tránsito', RECEIVED: 'Recibido', CANCELLED: 'Cancelado' }[transfer.status],
        };
      }
      if (entry.documentKind === 'RETURN') {
        const returned = unwrap(await api().sales.returns(id)).find((item) => item.number === entry.documentNumber);
        if (!returned) throw new Error('No se encontró la devolución asociada.');
        return { title: `Devolución N.º ${returned.number}`, detail: formatMoney(returned.totalCents) };
      }
      const sale = unwrap(await api().sales.detail(id));
      return { title: `Venta N.º ${sale.number}`, detail: `${sale.businessDate} · ${formatMoney(sale.totalCents)}` };
    },
    retry: false,
  });
  if (document.isPending) return <p role="status">Cargando comprobante…</p>;
  if (document.isError) return <p role="alert">{errorMessage(document.error)}</p>;
  return <p><strong>{document.data.title}</strong> · {document.data.detail}</p>;
}
