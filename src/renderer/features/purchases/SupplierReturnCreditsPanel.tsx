import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { formatMoney, parseArs } from '../../../domain/values';
import type { SupplierAccount } from '../../../shared/supplier-accounts';
import type { FeatureStatus } from '../../../shared/features';
import { webValue } from '../../web-client';

type Credit = NonNullable<SupplierAccount['returnCreditBalances']>[number];
type Application = {
  id: string;
  invoiceNumber: number;
  amountCents: number;
  reversed: boolean;
  reversalReason: string | null;
};

export function SupplierReturnCreditsPanel({
  credits,
  payables,
}: {
  credits: Credit[];
  payables: SupplierAccount['payables'];
}) {
  const client = useQueryClient();
  const [creditId, setCreditId] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const key = useRef(crypto.randomUUID());
  const flags = useQuery({
    queryKey: ['business-features'],
    queryFn: () => webValue<FeatureStatus>('/settings/features'),
    retry: false,
  });
  const enabled = Boolean(flags.data?.enabled.SUPPLIER_RETURNS);
  const history = useQuery({
    queryKey: ['supplier-return-credit-history', creditId, cursor],
    queryFn: () =>
      webValue<{ items: Application[]; nextCursor: string | null }>(
        `/supplier-returns/credit-history?${new URLSearchParams({ creditId, ...(cursor ? { cursor } : {}) })}`,
      ),
    enabled: Boolean(creditId),
    retry: false,
  });
  let cents = 0;
  try {
    cents = parseArs(amount);
  } catch {
    /* Input is incomplete. */
  }
  const credit = credits.find((item) => item.id === creditId);
  const payable = payables.find((item) => item.purchaseId === invoiceId && item.status === 'OPEN');
  async function execute(path: string, payload: Record<string, unknown>) {
    setBusy(true);
    setError('');
    try {
      await webValue(path, 'POST', { ...payload, operationKey: key.current });
      key.current = crypto.randomUUID();
      setAmount('');
      setReason('');
      await Promise.all([
        client.invalidateQueries({ queryKey: ['supplier-account'] }),
        client.invalidateQueries({ queryKey: ['supplier-return-credit-history'] }),
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar el saldo.');
    } finally {
      setBusy(false);
    }
  }
  if (!credits.length) return null;
  return (
    <section aria-label="Saldos a favor por devoluciones">
      <h3>Saldos a favor por devoluciones</h3>
      <p>Aplicá el saldo a una factura pendiente sin registrar otro pago.</p>
      <label>
        Saldo a favor
        <select
          value={creditId}
          onChange={(e) => {
            setCreditId(e.target.value);
            setCursor(null);
            key.current = crypto.randomUUID();
          }}
        >
          <option value="">Elegí un saldo</option>
          {credits.map((item) => (
            <option key={item.id} value={item.id}>
              {formatMoney(item.balanceCents)} disponibles · {item.reason}
            </option>
          ))}
        </select>
      </label>
      {enabled && credit && credit.balanceCents > 0 && (
        <>
          <label>
            Factura pendiente
            <select
              value={invoiceId}
              onChange={(e) => {
                setInvoiceId(e.target.value);
                key.current = crypto.randomUUID();
              }}
            >
              <option value="">Elegí una factura</option>
              {payables
                .filter((item) => item.status === 'OPEN' && item.balanceCents > 0)
                .map((item) => (
                  <option value={item.purchaseId} key={item.purchaseId}>
                    Factura N.º {item.purchaseNumber} · {formatMoney(item.balanceCents)}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Importe
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                key.current = crypto.randomUUID();
              }}
            />
          </label>
          <button
            className="button secondary"
            disabled={
              busy ||
              !payable ||
              cents <= 0 ||
              cents > credit.balanceCents ||
              cents > payable.balanceCents
            }
            onClick={() =>
              void execute('/supplier-returns/apply-credit-balance', {
                creditId,
                invoiceId,
                amountCents: cents,
              })
            }
          >
            Aplicar saldo
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {history.isError && <p role="alert">No se pudo consultar el historial.</p>}
      {history.data?.items.map((item) => (
        <article key={item.id}>
          <span>
            Factura N.º {item.invoiceNumber} · {formatMoney(item.amountCents)} ·{' '}
            {item.reversed ? `Revertida: ${item.reversalReason}` : 'Aplicada'}
          </span>
          {enabled && !item.reversed && (
            <>
              <div className="reason-inline">
                <label>
                  Motivo de reversión
                  <input
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      key.current = crypto.randomUUID();
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="button danger"
                  disabled={busy || reason.trim().length < 3}
                  onClick={() =>
                    void execute('/supplier-returns/reverse-credit-application', {
                      applicationId: item.id,
                      reason: reason.trim(),
                    })
                  }
                >
                  Revertir imputación
                </button>
              </div>
            </>
          )}
        </article>
      ))}
      {history.data?.nextCursor && (
        <button className="button secondary" onClick={() => setCursor(history.data!.nextCursor)}>
          Más movimientos
        </button>
      )}
      {cursor && (
        <button className="button secondary" onClick={() => setCursor(null)}>
          Volver al inicio
        </button>
      )}
    </section>
  );
}
