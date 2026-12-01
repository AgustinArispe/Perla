import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { formatMoney, parseArs } from '../../../domain/values';
import type { FeatureStatus } from '../../../shared/features';
import type { RegisterShift } from '../../../shared/frontend-operations';
import type { WebSession } from '../../../shared/web';
import { errorMessage } from '../../api';
import { webValue } from '../../web-client';
import { PaymentAccountSelector } from '../funds/PaymentAccountSelector';

type Advance = {
  id: string;
  businessDate: string;
  amountCents: number;
  availableCents: number;
  method: string;
};
type Cursor = { createdAt: string; id: string };
type Allocation = {
  id: number;
  saleId: string | null;
  invoiceId: string | null;
  amountCents: number;
  reversedAt: string | null;
};

/** Se muestra sólo cuando la función está activa y el usuario puede operar la cuenta. */
export function AdvancesPanel({
  partyId,
  kind,
  obligations,
}: {
  partyId: string;
  kind: 'customer' | 'supplier';
  obligations: { id: string; label: string; balanceCents: number }[];
}) {
  const [expanded, setExpanded] = useState(false);
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const [historyId, setHistoryId] = useState('');
  const [historyCursor, setHistoryCursor] = useState(0);
  const [refundCursor, setRefundCursor] = useState<Cursor | null>(null);
  const [selected, setSelected] = useState('');
  const [target, setTarget] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [fundAccountId, setFundAccountId] = useState('');
  const [method, setMethod] = useState<'CASH' | 'TRANSFER' | 'DEBIT' | 'CREDIT' | 'OTHER'>(
    'TRANSFER',
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const key = useRef(crypto.randomUUID());
  const client = useQueryClient();
  const flags = useQuery({
    queryKey: ['business-features'],
    queryFn: () => webValue<FeatureStatus>('/settings/features'),
    retry: false,
  });
  const session = useQuery({
    queryKey: ['web-session'],
    queryFn: () => webValue<WebSession>('/auth/session'),
    retry: false,
  });
  const featureKey = kind === 'customer' ? 'CUSTOMER_ADVANCES' : 'SUPPLIER_ADVANCES';
  const feature = flags.data?.features.find((f) => f.key === featureKey);
  const closing = feature?.mode === 'CLOSING';
  const readOnly = feature?.mode === 'OFF';
  const enabled = Boolean(
    (Boolean(flags.data?.enabled[featureKey]) ||
      closing ||
      (readOnly && feature?.previouslyConfigured)) &&
    ['OWNER', 'ADMIN'].includes(session.data?.user?.role ?? ''),
  );
  const path = `/${kind}-advances`;
  const list = useQuery({
    queryKey: ['advances', kind, partyId, cursor],
    queryFn: () =>
      webValue<{ items: Advance[]; nextCursor: Cursor | null }>(`${path}/list`, 'POST', {
        partyId,
        ...(cursor ? { cursor } : {}),
      }),
    enabled: enabled && expanded,
    retry: false,
  });
  const history = useQuery({
    queryKey: ['advance-history', kind, historyId, historyCursor, refundCursor],
    queryFn: () =>
      webValue<{
        items: Allocation[];
        nextAfterId: number | null;
        refunds: {
          items: {
            id: string;
            businessDate: string;
            amountCents: number;
            method: string;
            reason: string;
            actorName: string;
          }[];
          nextCursor: Cursor | null;
        };
      }>(`${path}/history`, 'POST', {
        paymentId: historyId,
        afterId: historyCursor,
        ...(refundCursor ? { refundCursor } : {}),
      }),
    enabled: enabled && expanded && !!historyId,
    retry: false,
  });
  const terminal = session.data?.terminalId;
  const shift = useQuery({
    queryKey: ['cash', 'current', terminal],
    queryFn: () => webValue<RegisterShift | null>(`/cash/current?terminalId=${terminal}`),
    enabled: enabled && expanded && !readOnly && method === 'CASH' && !!terminal,
    retry: false,
  });
  if (!enabled) return null;
  const day = () =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
      new Date(),
    );
  async function execute(
    action: 'receive' | 'apply' | 'refund' | 'reverse',
    allocationId?: number,
  ) {
    setBusy(true);
    setError('');
    try {
      const value = action === 'reverse' ? 0 : parseArs(amount);
      if (action !== 'reverse' && value <= 0) throw new Error('Ingresá un importe mayor a cero.');
      if ((action === 'receive' || action === 'refund') && method === 'CASH' && !shift.data)
        throw new Error('Abrí una caja para operar en efectivo.');
      const common = { operationKey: key.current };
      const cash =
        method === 'CASH' ? { shiftId: shift.data!.id } : fundAccountId ? { fundAccountId } : {};
      const body =
        action === 'receive'
          ? {
              ...common,
              partyId,
              direction: kind === 'customer' ? 'IN' : 'OUT',
              businessDate: day(),
              method,
              amountCents: value,
              ...cash,
            }
          : action === 'apply'
            ? {
                ...common,
                paymentId: selected,
                targetKind: kind === 'customer' ? 'SALE' : 'INVOICE',
                targetId: target,
                amountCents: value,
              }
            : action === 'refund'
              ? {
                  ...common,
                  paymentId: selected,
                  businessDate: day(),
                  method,
                  amountCents: value,
                  reason,
                  ...cash,
                }
              : { ...common, allocationId, reason };
      await webValue(`${path}/${action}`, 'POST', body);
      key.current = crypto.randomUUID();
      setAmount('');
      setReason('');
      await Promise.all([
        client.invalidateQueries({ queryKey: ['advances'] }),
        client.invalidateQueries({ queryKey: ['advance-history'] }),
        client.invalidateQueries({ queryKey: ['customer-account', partyId] }),
        client.invalidateQueries({ queryKey: ['supplier-account', partyId] }),
        client.invalidateQueries({ queryKey: ['cash'] }),
        client.invalidateQueries({ queryKey: ['control'] }),
      ]);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="supplier-payment-form">
      <button
        type="button"
        className="button secondary"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        {kind === 'customer' ? 'Señas de cliente' : 'Anticipos al proveedor'}
      </button>
      {expanded && (
        <div>
          <p>El saldo disponible puede aplicarse a una deuda o reintegrarse.</p>
          {readOnly && <p>Función desactivada: consulta del historial.</p>}
          {list.isError && <p role="alert">{errorMessage(list.error)}</p>}
          <label className="field">
            Anticipo
            <select
              value={selected}
              onChange={(e) => {
                setSelected(e.target.value);
                setHistoryId('');
              }}
            >
              <option value="">Elegí un anticipo</option>
              {list.data?.items.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.businessDate} · Disponible {formatMoney(a.availableCents)} de{' '}
                  {formatMoney(a.amountCents)}
                </option>
              ))}
            </select>
          </label>
          <div>
            <button
              type="button"
              className="button secondary"
              disabled={!cursor}
              onClick={() => setCursor(null)}
            >
              Primera página
            </button>
            {list.data?.nextCursor && (
              <button
                type="button"
                className="button secondary"
                onClick={() => setCursor(list.data!.nextCursor)}
              >
                Siguiente
              </button>
            )}
          </div>
          <label className="field">
            Importe
            <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <label className="field">
            Medio de pago
            <select value={method} onChange={(e) => setMethod(e.target.value as typeof method)}>
              <option value="TRANSFER">Transferencia</option>
              <option value="CASH">Efectivo</option>
              <option value="DEBIT">Débito</option>
              <option value="CREDIT">Crédito</option>
              <option value="OTHER">Otro</option>
            </select>
          </label>
          {!readOnly && (
            <PaymentAccountSelector
              method={method}
              value={fundAccountId}
              onChange={setFundAccountId}
            />
          )}
          <button
            type="button"
            className="button secondary"
            disabled={busy || closing || readOnly}
            onClick={() => void execute('receive')}
          >
            {kind === 'customer' ? 'Registrar seña' : 'Registrar anticipo'}
          </button>
          <label className="field">
            Deuda a aplicar
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="">Elegí una deuda</option>
              {obligations
                .filter((o) => o.balanceCents > 0)
                .map((o) => (
                  <option value={o.id} key={o.id}>
                    {o.label} · {formatMoney(o.balanceCents)}
                  </option>
                ))}
            </select>
          </label>
          <button
            type="button"
            className="button secondary"
            disabled={busy || readOnly || !selected || !target}
            onClick={() => void execute('apply')}
          >
            Aplicar a deuda
          </button>
          <label className="field">
            Motivo de reintegro o reversión
            <input value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <button
            type="button"
            className="button secondary"
            disabled={busy || readOnly || !selected || reason.trim().length < 3}
            onClick={() => void execute('refund')}
          >
            Registrar reintegro
          </button>
          <button
            type="button"
            className="button secondary"
            disabled={!selected}
            onClick={() => {
              setHistoryId(selected);
              setHistoryCursor(0);
              setRefundCursor(null);
            }}
          >
            Ver aplicaciones
          </button>
          {history.data?.items.map((a) => (
            <div key={a.id}>
              {a.saleId ? 'Venta' : 'Factura'} · {formatMoney(a.amountCents)}{' '}
              {a.reversedAt ? (
                '· Revertida'
              ) : (
                <button
                  type="button"
                  className="button secondary"
                  disabled={busy || readOnly || reason.trim().length < 3}
                  onClick={() => void execute('reverse', a.id)}
                >
                  Revertir aplicación
                </button>
              )}
            </div>
          ))}
          {history.data?.nextAfterId && (
            <button
              type="button"
              className="button secondary"
              onClick={() => setHistoryCursor(history.data!.nextAfterId!)}
            >
              Más aplicaciones
            </button>
          )}
          {history.data && <h4>Reintegros</h4>}
          {history.data?.refunds.items.map((refund) => (
            <div key={refund.id}>
              {refund.businessDate} · {formatMoney(refund.amountCents)} · {refund.method} ·{' '}
              {refund.reason} · {refund.actorName}
            </div>
          ))}
          {history.data?.refunds.nextCursor && (
            <button
              type="button"
              className="button secondary"
              onClick={() => setRefundCursor(history.data!.refunds.nextCursor)}
            >
              Más reintegros
            </button>
          )}
          {history.isError && <p role="alert">{errorMessage(history.error)}</p>}
          {error && <p role="alert">{error}</p>}
        </div>
      )}
    </section>
  );
}
