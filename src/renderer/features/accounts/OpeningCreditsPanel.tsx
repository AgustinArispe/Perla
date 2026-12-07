import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { formatMoney, parseArs } from '../../../domain/values';
import { webValue } from '../../web-client';

type Credit = { id: string; balanceCents: number };
type Target = {
  id: string;
  kind: 'OPENING' | 'SALE' | 'INVOICE';
  label: string;
  balanceCents: number;
};
type Cursor = { createdAt: string; id: string };
type Allocation = {
  id: string;
  amountCents: number;
  createdAt: string;
  reversedAt: string | null;
  reversalReason: string | null;
  targetId: string | null;
  invoiceId: string | null;
  saleId: string | null;
};

export function OpeningCreditsPanel({
  credits,
  targets,
}: {
  credits: Credit[];
  targets: Target[];
}) {
  const client = useQueryClient();
  const [creditId, setCreditId] = useState('');
  const [targetKey, setTargetKey] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const key = useRef(crypto.randomUUID());
  const activeCredits = credits.filter((credit) => credit.balanceCents > 0);
  const activeTargets = targets.filter((target) => target.balanceCents > 0);
  let amountCents = 0;
  try {
    amountCents = parseArs(amount);
  } catch {
    /* Invalid input remains disabled. */
  }
  const history = useQuery({
    queryKey: ['opening-credit-history', creditId, cursor],
    queryFn: () =>
      webValue<{ items: Allocation[]; nextCursor: Cursor | null }>('/control', 'POST', {
        area: 'operations',
        action: 'openingCreditHistory',
        input: { creditId, ...(cursor ? { cursor } : {}) },
      }),
    enabled: Boolean(creditId),
    retry: false,
  });
  async function execute(
    action: 'openingCreditApply' | 'openingCreditReverse',
    input: Record<string, unknown>,
  ) {
    setBusy(true);
    setError('');
    try {
      await webValue('/control', 'POST', {
        area: 'operations',
        action,
        input: { ...input, operationKey: key.current },
      });
      key.current = crypto.randomUUID();
      setAmount('');
      setReason('');
      await client.invalidateQueries();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar el saldo.');
    } finally {
      setBusy(false);
    }
  }
  if (!credits.length) return null;
  const target = activeTargets.find((item) => `${item.kind}:${item.id}` === targetKey);
  return (
    <section aria-label="Aplicar saldos iniciales">
      <h3>Aplicar saldo inicial a favor</h3>
      <p>Aplicar el saldo reduce la deuda sin registrar otro pago.</p>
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
          {credits.map((credit) => (
            <option key={credit.id} value={credit.id}>
              {formatMoney(credit.balanceCents)} disponibles
            </option>
          ))}
        </select>
      </label>
      {activeCredits.some((credit) => credit.id === creditId) && (
        <>
          <label>
            Deuda
            <select
              value={targetKey}
              onChange={(e) => {
                setTargetKey(e.target.value);
                key.current = crypto.randomUUID();
              }}
            >
              <option value="">Elegí una deuda</option>
              {activeTargets.map((item) => (
                <option key={`${item.kind}:${item.id}`} value={`${item.kind}:${item.id}`}>
                  {item.label} · {formatMoney(item.balanceCents)}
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
            disabled={busy || !target || amountCents <= 0}
            onClick={() => {
              if (target)
                void execute('openingCreditApply', {
                  creditId,
                  targetKind: target.kind,
                  targetId: target.id,
                  amountCents,
                });
            }}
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
            {formatMoney(item.amountCents)} ·{' '}
            {item.reversedAt ? `Revertida: ${item.reversalReason}` : 'Aplicada'}
          </span>
          {!item.reversedAt && (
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
                    void execute('openingCreditReverse', {
                      allocationId: item.id,
                      reason: reason.trim(),
                    })
                  }
                >
                  Revertir aplicación
                </button>
              </div>
            </>
          )}
        </article>
      ))}
      {cursor && (
        <button className="button secondary" onClick={() => setCursor(null)}>
          Volver al inicio
        </button>
      )}
      {history.data?.nextCursor && (
        <button className="button secondary" onClick={() => setCursor(history.data!.nextCursor)}>
          Ver más
        </button>
      )}
    </section>
  );
}
