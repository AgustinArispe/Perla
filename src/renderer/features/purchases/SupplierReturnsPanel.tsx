import { QuickFilters } from '../documents/QuickFilters';
import { activeSuppliers } from '../../components/catalogPicker';
import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { EntityPicker } from '../../components/EntityPicker';
import { api, errorMessage, unwrap } from '../../api';
import { downloadExcel, webValue } from '../../web-client';
import { parseArs, quantityInput } from '../../../domain/values';
import type { PurchaseDetail, Supplier } from '../../../shared/purchases';
import { replacementLine, returnQuantity } from './supplier-return-selection';

type ReturnRow = {
  id: string;
  status: string;
  reason: string;
  createdAt: string;
  revision: number;
};
type ReturnDetail = ReturnRow & {
  lines: {
    id: string;
    purchaseItemId: string;
    productId: string;
    name: string;
    unit: 'UNIT' | 'KG';
    lotId: string | null;
    quantityBase: number;
    remainingBase: number;
  }[];
  settlements: {
    id: string;
    kind: string;
    quantityBase: number;
    amountCents: number;
    reason: string | null;
  }[];
  settlementsTruncated: boolean;
};

/** La función sólo se muestra cuando el servidor la habilita. */
export function SupplierReturnsPanel({
  lotsEnabled,
  closing = false,
}: {
  lotsEnabled: boolean;
  closing?: boolean;
}) {
  const client = useQueryClient();
  const key = useRef(crypto.randomUUID());
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [purchaseId, setPurchaseId] = useState('');
  const [itemId, setItemId] = useState('');
  const [lotId, setLotId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [locationId, setLocationId] = useState('');
  const [selected, setSelected] = useState('');
  const [lineId, setLineId] = useState('');
  const [recoveryQuantity, setRecoveryQuantity] = useState('');
  const [recoveryAmount, setRecoveryAmount] = useState('');
  const [recoveryReason, setRecoveryReason] = useState('');
  const [replacementPurchaseId, setReplacementPurchaseId] = useState('');
  const [replacementItemId, setReplacementItemId] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [purchaseCursor, setPurchaseCursor] = useState<string | undefined>();
  const [status,setStatus]=useState("");
  const [returnCursor, setReturnCursor] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const purchases = useQuery({
    queryKey: ['return-purchases', supplier?.id, purchaseCursor],
    enabled: Boolean(supplier),
    queryFn: async () =>
      unwrap(
        await api().purchases.list({
          supplierId: supplier!.id,
          status: 'RECEIVED',
          limit: 50,
          ...(purchaseCursor ? { cursor: purchaseCursor } : {}),
        }),
      ),
  });
  const purchase = useQuery({
    queryKey: ['return-purchase', purchaseId],
    enabled: Boolean(purchaseId),
    queryFn: async () => unwrap(await api().purchases.detail(purchaseId)) as PurchaseDetail,
  });
  const replacementPurchase = useQuery({
    queryKey: ['return-replacement-purchase', replacementPurchaseId],
    enabled: Boolean(replacementPurchaseId),
    queryFn: async () =>
      unwrap(await api().purchases.detail(replacementPurchaseId)) as PurchaseDetail,
  });
  const item = purchase.data?.items.find((entry) => entry.id === itemId);
  const lots = useQuery({
    queryKey: ['return-lots', item?.productId],
    enabled: lotsEnabled && Boolean(item),
    queryFn: async () => unwrap(await api().lots.status(item!.productId)),
    retry: false,
  });
  const locations = useQuery({
    queryKey: ['supplier-return-locations'],
    queryFn: () =>
      webValue<{ id: string; name: string; active: boolean }[]>('/supplier-returns/locations'),
    retry: false,
  });
  const list = useQuery({
    queryKey: ['supplier-returns', supplier?.id, status, returnCursor],
    enabled: Boolean(supplier),
    queryFn: () =>
      webValue<{ items: ReturnRow[]; nextCursor: string | null }>(
        `/supplier-returns?${new URLSearchParams({ supplierId: supplier!.id, ...(status?{status}:{}), limit: '50', ...(returnCursor ? { cursor: returnCursor } : {}) })}`,
      ),
  });
  const detail = useQuery({
    queryKey: ['supplier-return', selected],
    enabled: Boolean(selected),
    queryFn: () =>
      webValue<ReturnDetail>(
        `/supplier-returns/detail?${new URLSearchParams({ returnId: selected })}`,
      ),
  });
  async function run(path: string, body: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await webValue(path, 'POST', { ...body, operationKey: key.current });
      key.current = crypto.randomUUID();
      await Promise.all(
        ['supplier-returns', 'supplier-return', 'stock', 'supplier-account'].map((name) =>
          client.invalidateQueries({ queryKey: [name] }),
        ),
      );
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  function create() {
    try {
      if (!supplier || !item) throw new Error('Elegí un proveedor, una recepción y un producto.');
      if (lotsEnabled && lots.data?.enabled && !lotId)
        throw new Error('Elegí el lote de la recepción.');
      const quantityBase = returnQuantity(quantity, item.unit, item.quantityBase);
      void run('/supplier-returns', {
        supplierId: supplier.id,
        reason,
        lines: [{ purchaseItemId: item.id, quantityBase, ...(lotId ? { lotId } : {}) }],
      });
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }
  const line = detail.data?.lines.find((entry) => entry.id === lineId);
  function recover(kind: 'LOSS' | 'REJECTED' | 'CREDIT' | 'RETURNED') {
    try {
      if (!line) throw new Error('Seleccioná primero el producto devuelto.');
      const quantityBase = returnQuantity(recoveryQuantity, line.unit, line.remainingBase);
      if (kind === 'CREDIT')
        void run('/supplier-returns/credit-balance', {
          returnLineId: line.id,
          quantityBase,
          amountCents: parseArs(recoveryAmount),
          reason: recoveryReason,
        });
      else if (kind === 'RETURNED')
        void run('/supplier-returns/return-physical', {
          returnLineId: line.id,
          quantityBase,
          reason: recoveryReason,
        });
      else
        void run('/supplier-returns/nonfinancial', {
          returnLineId: line.id,
          quantityBase,
          kind,
          reason: recoveryReason,
        });
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }
  function replace() {
    try {
      const replacement = replacementPurchase.data?.items.find(
        (entry) => entry.id === replacementItemId,
      );
      if (!line || !replacement)
        throw new Error('Elegí el producto de la recepción de reposición.');
      const selection = replacementLine(
        recoveryQuantity,
        line.unit,
        line.remainingBase,
        line.productId,
        replacement.productId,
        replacement.id,
      );
      void run('/supplier-returns/replacement', {
        returnLineId: line.id,
        ...selection,
        reason: recoveryReason,
      });
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }
  return (
    <section className="dashboard-panel">
      <h2>Devoluciones a proveedores</h2>
      {supplier && (
        <button
          type="button"
          onClick={() => {
            setError('');
            void downloadExcel({
              dataset: 'supplierReturnPending',
              filters: { supplierId: supplier.id },
            }).catch((failure) => setError(errorMessage(failure)));
          }}
        >
          Exportar recuperos pendientes
        </button>
      )}
      <p>Registrá la devolución y seguí el recupero de cada producto.</p>
      {error && <p role="alert">{error}</p>}
      <EntityPicker<Supplier>
        label="Proveedor"
        queryKey="return-supplier"
        value={supplier}
        onChange={(value) => {
          setSupplier(value);
          setPurchaseId('');
          setSelected('');
          setPurchaseCursor(undefined);
          setReturnCursor(undefined);
        }}
        local
        load={activeSuppliers}
      />
      {supplier && (
        <>
          <h3>Nueva devolución</h3>
          <label>
            Recepción{' '}
            <select
              value={purchaseId}
              onChange={(e) => {
                setPurchaseId(e.target.value);
                setItemId('');
                setLotId('');
              }}
            >
              <option value="">Elegí una recepción</option>
              {purchases.data?.items.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  N.º {entry.number} · {entry.businessDate}
                </option>
              ))}
            </select>
          </label>
          {purchaseCursor && (
            <button type="button" onClick={() => setPurchaseCursor(undefined)}>
              Primeras recepciones
            </button>
          )}
          {purchases.data?.nextCursor && (
            <button type="button" onClick={() => setPurchaseCursor(purchases.data!.nextCursor!)}>
              Más recepciones
            </button>
          )}
          <label>
            Producto{' '}
            <select
              value={itemId}
              onChange={(e) => {
                setItemId(e.target.value);
                setLotId('');
              }}
            >
              <option value="">Elegí un producto</option>
              {purchase.data?.items.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} · recibido {quantityInput(entry.quantityBase, entry.unit)}
                </option>
              ))}
            </select>
          </label>
          {lots.data?.enabled && (
            <label>
              Lote{' '}
              <select value={lotId} onChange={(e) => setLotId(e.target.value)}>
                <option value="">Elegí un lote</option>
                {lots.data.lots.map((lot) => (
                  <option key={lot.id} value={lot.id}>
                    {lot.code} {lot.status === 'BLOCKED' ? '· bloqueado' : ''}
                  </option>
                ))}
              </select>
            </label>
          )}
          {lots.isError && (
            <p role="alert">No se pudieron consultar los lotes; verificá el control de stock.</p>
          )}
          <label>
            Cantidad{' '}
            <input
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              inputMode="decimal"
            />
          </label>
          <label>
            Motivo{' '}
            <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={240} />
          </label>
          <button
            type="button"
            disabled={closing || busy || lots.isError || lots.isLoading}
            onClick={create}
          >
            Guardar borrador
          </button>
          <h3>Historial</h3>
          <QuickFilters
            value={status}
            options={{
              '': 'Todas',
              DRAFT: 'Borradores',
              SENT: 'Enviadas',
              CLOSED: 'Cerradas',
              CANCELLED: 'Anuladas',
            }}
            onChange={(v) => {
              setStatus(v);
              setReturnCursor(undefined);
            }}
          />
          {list.data?.items.length===0 && <p>Sin coincidencias.</p>}
          {list.isError && <p role="alert">{errorMessage(list.error)}</p>}
          {list.data?.items.map((entry) => (
            <button
              type="button"
              key={entry.id}
              onClick={() => {
                setSelected(entry.id);
                setLineId('');
              }}
            >
              {entry.status} · {entry.reason} ·{' '}
              {new Date(entry.createdAt).toLocaleDateString('es-AR')}
            </button>
          ))}
          {returnCursor && (
            <button type="button" onClick={() => setReturnCursor(undefined)}>
              Primeras devoluciones
            </button>
          )}
          {list.data?.nextCursor && (
            <button type="button" onClick={() => setReturnCursor(list.data!.nextCursor!)}>
              Más devoluciones
            </button>
          )}
        </>
      )}
      {detail.data && (
        <div>
          <h3>Devolución · {detail.data.status}</h3>
          <p>{detail.data.reason}</p>
          {detail.data.status === 'DRAFT' && (
            <>
              <label>
                Ubicación de salida{' '}
                <select value={locationId} onChange={(e) => setLocationId(e.target.value)}>
                  <option value="">Elegí ubicación</option>
                  {locations.data
                    ?.filter((entry) => entry.active)
                    .map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.name}
                      </option>
                    ))}
                </select>
              </label>
              {locations.isError && <p role="alert">No se pudieron consultar las ubicaciones.</p>}
              <button
                type="button"
                disabled={busy || !locationId}
                onClick={() =>
                  void run('/supplier-returns/send', {
                    returnId: detail.data!.id,
                    expectedRevision: detail.data!.revision,
                    locationId,
                  })
                }
              >
                Enviar al proveedor
              </button>
              <div className="reason-inline">
                <label>
                  Motivo de cancelación{' '}
                  <input
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    maxLength={240}
                  />
                </label>
                <button
                  type="button"
                  className="button danger"
                  disabled={busy || cancelReason.trim().length < 3}
                  onClick={() =>
                    void run('/supplier-returns/cancel', {
                      returnId: detail.data!.id,
                      expectedRevision: detail.data!.revision,
                      reason: cancelReason,
                    })
                  }
                >
                  Cancelar borrador
                </button>
              </div>
            </>
          )}
          <label>
            Producto devuelto{' '}
            <select value={lineId} onChange={(e) => setLineId(e.target.value)}>
              <option value="">Elegí una línea</option>
              {detail.data.lines.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} · pendiente {quantityInput(entry.remainingBase, entry.unit)}{' '}
                  {entry.unit === 'KG' ? 'kg' : 'u.'}
                  {entry.lotId ? ' · con lote' : ''}
                </option>
              ))}
            </select>
          </label>
          {detail.data.status === 'SENT' && line && (
            <>
              <p>Las cantidades por peso se ingresan en kilogramos.</p>
              <label>
                Cantidad a resolver{' '}
                <input
                  value={recoveryQuantity}
                  onChange={(e) => setRecoveryQuantity(e.target.value)}
                  inputMode="decimal"
                />
              </label>
              <label>
                Motivo{' '}
                <input
                  value={recoveryReason}
                  onChange={(e) => setRecoveryReason(e.target.value)}
                  maxLength={240}
                />
              </label>
              <label>
                Importe del crédito{' '}
                <input
                  value={recoveryAmount}
                  onChange={(e) => setRecoveryAmount(e.target.value)}
                  inputMode="decimal"
                />
              </label>
              <button type="button" disabled={busy} onClick={() => recover('CREDIT')}>
                Registrar saldo a favor
              </button>
              <button type="button" disabled={busy} onClick={() => recover('REJECTED')}>
                Registrar rechazo
              </button>
              <button type="button" disabled={busy} onClick={() => recover('RETURNED')}>
                Registrar mercadería devuelta al local
              </button>
              <button type="button" disabled={busy} onClick={() => recover('LOSS')}>
                Aceptar pérdida
              </button>
              <h4>Registrar reposición recibida</h4>
              <p>Primero recibí la mercadería de reemplazo sin factura; después vinculala aquí.</p>
              <label>
                Recepción de reposición{' '}
                <select
                  value={replacementPurchaseId}
                  onChange={(e) => {
                    setReplacementPurchaseId(e.target.value);
                    setReplacementItemId('');
                  }}
                >
                  <option value="">Elegí una recepción</option>
                  {purchases.data?.items.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      N.º {entry.number} · {entry.businessDate}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Producto recibido{' '}
                <select
                  value={replacementItemId}
                  onChange={(e) => setReplacementItemId(e.target.value)}
                >
                  <option value="">Elegí el producto</option>
                  {replacementPurchase.data?.items
                    .filter((entry) => entry.productId === line.productId)
                    .map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.name} · recibido {quantityInput(entry.quantityBase, entry.unit)}
                      </option>
                    ))}
                </select>
              </label>
              {replacementPurchase.isError && (
                <p role="alert">No se pudo consultar la recepción de reposición.</p>
              )}
              <button type="button" disabled={busy || !replacementItemId} onClick={replace}>
                Vincular reposición
              </button>
            </>
          )}
          {detail.data.settlementsTruncated && <p>Se muestran las últimas 100 resoluciones.</p>}
        </div>
      )}
    </section>
  );
}
