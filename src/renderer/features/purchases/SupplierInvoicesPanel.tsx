import { QuickFilters } from '../documents/QuickFilters';
import { activeSuppliers } from '../../components/catalogPicker';
import { activeCatalog } from '../../components/catalogPicker';
import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { EntityPicker } from '../../components/EntityPicker';
import { api, errorMessage, unwrap } from '../../api';
import { webValue } from '../../web-client';
import { formatMoney, parseArs, parseQuantity } from '../../../domain/values';
import type { PurchaseDetail, Supplier } from '../../../shared/purchases';
import type { Product } from '../../../shared/catalog';

type Invoice = {
  id: string;
  supplierId: string;
  number: number;
  externalType: string | null;
  externalNumber: string | null;
  businessDate: string;
  totalCents: number;
  balanceCents: number;
  status: string;
};
type Line = { product: Product; quantity: string; amount: string };

export function SupplierInvoicesPanel() {
  const client = useQueryClient();
  const key = useRef(crypto.randomUUID());
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [date, setDate] = useState(() =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
      new Date(),
    ),
  );
  const [due, setDue] = useState('');
  const [kind, setKind] = useState('B');
  const [number, setNumber] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [status,setStatus]=useState("");
  const [cursor, setCursor] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<Invoice | null>(null);
  const list = useQuery({
    queryKey: ['supplier-invoices', supplier?.id, status, cursor],
    queryFn: () =>
      webValue<{ items: Invoice[]; nextCursor: number | null }>(
        `/supplier-invoices?${new URLSearchParams({ ...(status ? { status } : {}), ...(supplier ? { supplierId: supplier.id } : {}), ...(cursor ? { cursor: String(cursor) } : {}) })}`,
      ),
    retry: false,
  });
  async function save() {
    try {
      if (!supplier || !lines.length) throw new Error('Elegí un proveedor y al menos un producto.');
      const parsed = lines.map((line) => ({
        productId: line.product.id,
        quantityBase: parseQuantity(line.quantity, line.product.saleUnit),
        amountCents: parseArs(line.amount),
      }));
      const amountCents = parsed.reduce((sum, line) => sum + line.amountCents, 0);
      setBusy(true);
      setError('');
      await webValue('/supplier-invoices', 'POST', {
        operationKey: key.current,
        supplierId: supplier.id,
        businessDate: date,
        dueOn: due || null,
        externalType: kind,
        externalNumber: number,
        amountCents,
        lines: parsed,
      });
      key.current = crypto.randomUUID();
      setLines([]);
      setNumber('');
      setCursor(null);
      await client.invalidateQueries({ queryKey: ['supplier-invoices'] });
      await client.invalidateQueries({ queryKey: ['supplier-accounts'] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="dashboard-panel">
      <h2>Facturas de proveedores</h2>
      <p>Registrá la factura. La mercadería se recibe por separado.</p>
      {error && <p role="alert">{error}</p>}
      <EntityPicker<Supplier>
        label="Proveedor"
        queryKey="invoice-supplier"
        value={supplier}
        onChange={(value) => {
          setSupplier(value);
          setCursor(null);
        }}
        local
        load={activeSuppliers}
      />
      <label>
        Fecha <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label>
        Vencimiento <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      </label>
      <label>
        Tipo <input value={kind} onChange={(e) => setKind(e.target.value)} maxLength={20} />
      </label>
      <label>
        Número <input value={number} onChange={(e) => setNumber(e.target.value)} maxLength={100} />
      </label>
      <EntityPicker<Product>
        label="Agregar producto"
        queryKey="invoice-product"
        value={null}
        onChange={(product) => {
          if (product) setLines((current) => [...current, { product, quantity: '1', amount: '' }]);
        }}
        local
        load={async () => await activeCatalog()}
      />
      {lines.map((line, index) => (
        <div key={`${line.product.id}-${index}`}>
          <strong>{line.product.name}</strong>
          <label>
            Cantidad ({line.product.saleUnit === 'KG' ? 'kg' : 'unidades'}){' '}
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
            Importe de línea{' '}
            <input
              value={line.amount}
              onChange={(e) =>
                setLines((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, amount: e.target.value } : item,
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
      <button className="button primary" type="button" disabled={busy} onClick={() => void save()}>
        Registrar factura
      </button>
      <h3>Facturas registradas</h3>
      <QuickFilters
        value={status}
        options={{
          '': 'Todas',
          OPEN: 'Con saldo',
          PAID: 'Pagadas',
          REVERSED: 'Anuladas',
        }}
        onChange={(v) => {
          setStatus(v);
          setCursor(null);
        }}
      />
      {list.data?.items.length===0 && <p>Sin coincidencias.</p>}
      {list.error && <p role="alert">{errorMessage(list.error)}</p>}
      {list.data?.items.map((invoice) => (
        <div key={invoice.id}>
          {invoice.externalType ?? 'Interna'} {invoice.externalNumber ?? invoice.number} ·{' '}
          {invoice.businessDate} · {formatMoney(invoice.totalCents)} · Pendiente{' '}
          {formatMoney(invoice.balanceCents)} ·{' '}
          {invoice.status === 'REVERSED' ? 'Anulada' : 'Registrada'}
          <button type="button" onClick={() => setSelected(invoice)}>
            Ver y conciliar
          </button>
        </div>
      ))}
      {selected && <InvoiceMatching invoice={selected} onClose={() => setSelected(null)} />}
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

type InvoiceLine = {
  id: string;
  productId: string | null;
  productName: string | null;
  productUnit: 'UNIT' | 'KG' | null;
  quantityBase: number;
  matchedBase: number;
  amountCents: number;
  matchedCents: number;
  costAdjustment: string;
  differenceCents: number;
  costReview: { inventoryCents: number; periodCents: number; reason: string } | null;
};
function InvoiceMatching({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const client = useQueryClient();
  const operationKey = useRef(crypto.randomUUID());
  const [lineId, setLineId] = useState('');
  const [purchaseId, setPurchaseId] = useState('');
  const [receiptId, setReceiptId] = useState('');
  const [lineCursor, setLineCursor] = useState(-1);
  const [receiptCursor, setReceiptCursor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reviewInventory, setReviewInventory] = useState('');
  const [reviewPeriod, setReviewPeriod] = useState('');
  const [reviewReason, setReviewReason] = useState('');
  const [inventoryValue, setInventoryValue] = useState('');
  const [valuationReason, setValuationReason] = useState('');
  const [periodDate, setPeriodDate] = useState('');
  const [periodReason, setPeriodReason] = useState('');
  const periodKey = useRef(crypto.randomUUID());
  const valuationKey = useRef(crypto.randomUUID());
  const reviewKey = useRef(crypto.randomUUID());
  const detail = useQuery({
    queryKey: ['supplier-invoice', invoice.id, lineCursor],
    queryFn: () =>
      webValue<{ lines: InvoiceLine[]; nextPosition: number | null }>(
        `/supplier-invoices/detail?invoiceId=${encodeURIComponent(invoice.id)}&afterPosition=${lineCursor}`,
      ),
  });
  const purchases = useQuery({
    queryKey: ['invoice-receipts', invoice.supplierId, receiptCursor],
    queryFn: async () =>
      unwrap(
        await api().purchases.list({
          supplierId: invoice.supplierId,
          status: 'RECEIVED',
          limit: 50,
          ...(receiptCursor ? { cursor: receiptCursor } : {}),
        }),
      ),
  });
  const receipt = useQuery({
    queryKey: ['invoice-receipt', purchaseId],
    queryFn: async () => unwrap(await api().purchases.detail(purchaseId)),
    enabled: Boolean(purchaseId),
  });
  const line = detail.data?.lines.find((item) => item.id === lineId);
  const pendingGroup = useQuery({
    queryKey: ['invoice-pending-inventory-group', line?.productId],
    queryFn: async () =>
      webValue('/supplier-invoices/pending-inventory-group', 'POST', {
        productId: line!.productId!,
      }) as Promise<{
        items: {
          invoiceLineId: string;
          invoiceNumber: number;
          differenceCents: number;
          reviewed: boolean;
        }[];
        hasMore: boolean;
      }>,
    enabled: Boolean(line?.productId && line.costAdjustment === 'REVIEWED_UNAPPLIED'),
  });
  const valuationStock = useQuery({
    queryKey: ['invoice-valuation-stock', line?.productId],
    queryFn: async () => unwrap(await api().stock.get(line!.productId!)),
    enabled: Boolean(line?.productId && line.costAdjustment === 'REVIEWED_UNAPPLIED'),
  });
  const valuationCost = useQuery({
    queryKey: ['invoice-valuation-cost', line?.productId],
    queryFn: async () => unwrap(await api().costs.get(line!.productId!)),
    enabled: Boolean(line?.productId && line.costAdjustment === 'REVIEWED_UNAPPLIED'),
  });
  async function confirmValuation() {
    try {
      if (!line || !valuationStock.data || valuationCost.isLoading)
        throw new Error('Actualizá el stock y el costo antes de confirmar.');
      setBusy(true);
      setError('');
      if (
        !pendingGroup.data ||
        pendingGroup.data.hasMore ||
        pendingGroup.data.items.some((item) => !item.reviewed)
      )
        throw new Error('Revisá todas las diferencias pendientes del producto antes de valorar.');
      await webValue('/supplier-invoices/inventory-group', 'POST', {
        operationKey: valuationKey.current,
        productId: line.productId,
        lines: pendingGroup.data.items.map((item) => ({
          invoiceLineId: item.invoiceLineId,
          expectedDifferenceCents: item.differenceCents,
        })),
        expectedStockRevision: valuationStock.data.revision,
        expectedCostRevision: valuationCost.data?.revision ?? 0,
        confirmedInventoryValueCents: parseArs(inventoryValue),
        reason: valuationReason,
      });
      valuationKey.current = crypto.randomUUID();
      setInventoryValue('');
      setValuationReason('');
      await client.invalidateQueries({ queryKey: ['supplier-invoice', invoice.id] });
      await client.invalidateQueries({ queryKey: ['invoice-valuation-cost', line.productId] });
      await client.invalidateQueries({
        queryKey: ['invoice-pending-inventory-group', line.productId],
      });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  async function confirmPeriodAdjustment() {
    try {
      if (!line) throw new Error('Elegí una línea.');
      setBusy(true);
      setError('');
      await webValue('/supplier-invoices/period-adjustment', 'POST', {
        operationKey: periodKey.current,
        invoiceLineId: line.id,
        businessDate: periodDate,
        reason: periodReason,
      });
      periodKey.current = crypto.randomUUID();
      setPeriodDate('');
      setPeriodReason('');
      await client.invalidateQueries({ queryKey: ['supplier-invoice', invoice.id] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  const receiptItems: PurchaseDetail['items'] =
    receipt.data?.items.filter((item) => item.productId === line?.productId) ?? [];
  async function match() {
    try {
      if (!line?.productUnit || !receiptId)
        throw new Error('Elegí la línea de factura y la recepción correspondiente.');
      setBusy(true);
      setError('');
      await webValue('/supplier-invoices/match', 'POST', {
        operationKey: operationKey.current,
        allocations: [
          {
            invoiceLineId: line.id,
            receiptLineId: receiptId,
            quantityBase: parseQuantity(quantity, line.productUnit),
            amountCents: parseArs(amount),
          },
        ],
      });
      operationKey.current = crypto.randomUUID();
      setQuantity('');
      setAmount('');
      await client.invalidateQueries({ queryKey: ['supplier-invoice', invoice.id] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  async function reviewCost() {
    try {
      if (!line) throw new Error('Elegí una línea de factura.');
      const signedAmount = (value: string) => {
        const trimmed = value.trim();
        return trimmed.startsWith('-') ? -parseArs(trimmed.slice(1)) : parseArs(trimmed);
      };
      setBusy(true);
      setError('');
      await webValue('/supplier-invoices/cost-review', 'POST', {
        operationKey: reviewKey.current,
        invoiceLineId: line.id,
        expectedDifferenceCents: line.differenceCents,
        inventoryCents: signedAmount(reviewInventory),
        periodCents: signedAmount(reviewPeriod),
        reason: reviewReason,
      });
      reviewKey.current = crypto.randomUUID();
      setReviewInventory('');
      setReviewPeriod('');
      setReviewReason('');
      await client.invalidateQueries({ queryKey: ['supplier-invoice', invoice.id] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="dashboard-panel">
      <h3>Conciliar factura {invoice.externalNumber ?? invoice.number}</h3>
      <button type="button" onClick={onClose}>
        Cerrar detalle
      </button>
      {error && <p role="alert">{error}</p>}
      {detail.error && <p role="alert">{errorMessage(detail.error)}</p>}
      <label>
        Línea de factura{' '}
        <select
          value={lineId}
          onChange={(e) => {
            setLineId(e.target.value);
            setReceiptId('');
          }}
        >
          <option value="">Elegir producto</option>
          {detail.data?.lines.map((item) => (
            <option key={item.id} value={item.id}>
              {item.productName ?? 'Cargo'} · {item.quantityBase - item.matchedBase} pendientes (
              {item.productUnit === 'KG' ? 'gramos' : 'unidades'})
            </option>
          ))}
        </select>
      </label>
      {lineCursor >= 0 && (
        <button
          type="button"
          onClick={() => {
            setLineCursor(-1);
            setLineId('');
          }}
        >
          Primeras líneas
        </button>
      )}
      {detail.data?.nextPosition != null && (
        <button
          type="button"
          onClick={() => {
            setLineCursor(detail.data!.nextPosition!);
            setLineId('');
          }}
        >
          Más líneas
        </button>
      )}
      <label>
        Recepción{' '}
        <select
          value={purchaseId}
          onChange={(e) => {
            setPurchaseId(e.target.value);
            setReceiptId('');
          }}
        >
          <option value="">Elegir recepción</option>
          {purchases.data?.items.map((item) => (
            <option key={item.id} value={item.id}>
              N.º {item.number} · {item.businessDate}
            </option>
          ))}
        </select>
      </label>
      {receiptCursor && (
        <button
          type="button"
          onClick={() => {
            setReceiptCursor(null);
            setPurchaseId('');
          }}
        >
          Primeras recepciones
        </button>
      )}
      {purchases.data?.nextCursor && (
        <button
          type="button"
          onClick={() => {
            setReceiptCursor(purchases.data!.nextCursor);
            setPurchaseId('');
          }}
        >
          Más recepciones
        </button>
      )}
      <label>
        Línea recibida{' '}
        <select value={receiptId} onChange={(e) => setReceiptId(e.target.value)}>
          <option value="">Elegir producto</option>
          {receiptItems.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · {item.quantityBase} {item.unit === 'KG' ? 'gramos' : 'unidades'}
            </option>
          ))}
        </select>
      </label>
      <label>
        Cantidad a conciliar{' '}
        <input value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </label>
      <label>
        Importe a conciliar <input value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <button
        type="button"
        disabled={busy || invoice.status !== 'POSTED'}
        onClick={() => void match()}
      >
        Conciliar
      </button>
      {(line?.costAdjustment === 'PENDING' || line?.costAdjustment === 'REVIEWED_UNAPPLIED') && (
        <div>
          <p>La diferencia de {formatMoney(line.differenceCents)} está pendiente de valoración.</p>
          {line.matchedBase === line.quantityBase && (
            <>
              <p>
                Registrá el reparto revisado. No se aplicará automáticamente al stock ni al
                resultado; la cobertura seguirá pendiente.
              </p>
              <label>
                Parte atribuida al inventario{' '}
                <input
                  value={reviewInventory}
                  onChange={(e) => setReviewInventory(e.target.value)}
                />
              </label>
              <label>
                Parte atribuida al período{' '}
                <input value={reviewPeriod} onChange={(e) => setReviewPeriod(e.target.value)} />
              </label>
              <label>
                Fundamento de la revisión{' '}
                <input
                  value={reviewReason}
                  onChange={(e) => setReviewReason(e.target.value)}
                  maxLength={240}
                />
              </label>
              <button type="button" disabled={busy} onClick={() => void reviewCost()}>
                {line.costAdjustment === 'PENDING' ? 'Registrar revisión' : 'Corregir revisión'}
              </button>
            </>
          )}
        </div>
      )}
      {line?.costAdjustment === 'REVIEWED_UNAPPLIED' && line.costReview && (
        <div>
          <p>
            Revisión registrada: inventario {formatMoney(line.costReview.inventoryCents)}, período{' '}
            {formatMoney(line.costReview.periodCents)}. Aún sin aplicar; cobertura de costo
            pendiente. {line.costReview.reason}
          </p>
          <p>
            Confirmá el valor total actual de las existencias, calculado con tu documentación. La
            parte del período permanecerá pendiente y no se imputará automáticamente.
          </p>
          {pendingGroup.data && (
            <div>
              <p>Se valorarán juntas {pendingGroup.data.items.length} diferencias del producto:</p>
              <ul>
                {pendingGroup.data.items.map((item) => (
                  <li key={item.invoiceLineId}>
                    Factura N.º {item.invoiceNumber}: {formatMoney(item.differenceCents)} ·{' '}
                    {item.reviewed ? 'Revisada' : 'Pendiente de revisión'}
                  </li>
                ))}
              </ul>
              {pendingGroup.data.hasMore && (
                <p role="alert">
                  Hay más de 100 diferencias. Este grupo requiere revisión administrativa.
                </p>
              )}
            </div>
          )}
          {valuationStock.data && (
            <p>
              Existencia actual: {valuationStock.data.quantityBase}{' '}
              {valuationStock.data.unit === 'KG' ? 'gramos' : 'unidades'} · revisión{' '}
              {valuationStock.data.revision}
            </p>
          )}
          {(valuationStock.isError || valuationCost.isError) && (
            <p role="alert">
              No se pudieron consultar el stock y el costo. Actualizá y verificá que estén
              habilitados.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              void valuationStock.refetch();
              void valuationCost.refetch();
            }}
          >
            Actualizar stock y costo
          </button>
          <label>
            Valor total confirmado del stock{' '}
            <input
              value={inventoryValue}
              onChange={(e) => setInventoryValue(e.target.value)}
              inputMode="decimal"
            />
          </label>
          <label>
            Fundamento de la valuación{' '}
            <input
              value={valuationReason}
              onChange={(e) => setValuationReason(e.target.value)}
              maxLength={240}
            />
          </label>
          <button
            type="button"
            disabled={
              busy ||
              !valuationStock.data ||
              valuationCost.isLoading ||
              valuationCost.isError ||
              !pendingGroup.data ||
              pendingGroup.data.hasMore ||
              pendingGroup.data.items.some((item) => !item.reviewed)
            }
            onClick={() => void confirmValuation()}
          >
            Confirmar valuación de stock
          </button>
        </div>
      )}
      {line?.costAdjustment === 'INVENTORY_VALUED_PERIOD_PENDING' && (
        <div>
          <p>
            Stock valuado con importe confirmado. El ajuste del período sigue pendiente y no se
            imputó al resultado.
          </p>
          <label>
            Fecha de imputación{' '}
            <input
              type="date"
              value={periodDate}
              onChange={(event) => setPeriodDate(event.target.value)}
            />
          </label>
          <label>
            Fundamento{' '}
            <input
              value={periodReason}
              onChange={(event) => setPeriodReason(event.target.value)}
              maxLength={240}
            />
          </label>
          <button
            type="button"
            disabled={busy || !periodDate || periodReason.trim().length < 3}
            onClick={() => void confirmPeriodAdjustment()}
          >
            Imputar ajuste al período
          </button>
        </div>
      )}
      {line?.costAdjustment === 'APPLIED' && (
        <p>Ajuste del período imputado. Se conserva la valoración y la auditoría.</p>
      )}
    </section>
  );
}
