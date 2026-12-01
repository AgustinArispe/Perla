import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { formatMoney, parseArs } from '../../../domain/values';
import { downloadExcel, webValue } from '../../web-client';

type Account = { id: string; name: string; balanceCents: number; active: number };
type Cursor = { name: string; id: string };
type Accounts = { items: Account[]; nextCursor: Cursor | null };
type Movement = {
  id: string;
  kind: string;
  amountCents: number;
  businessDate: string;
  reference: string | null;
  externalDate: string | null;
  revision: number;
  expenseId: string | null;
  expenseRevision: number | null;
  refunded: number;
};
type MovementCursor = { date: string; id: string };
type Movements = { items: Movement[]; nextCursor: MovementCursor | null };
type UnlinkedPayment = {
  id: string;
  businessDate: string;
  method: string;
  direction: 'IN' | 'OUT';
  amountCents: number;
  partyName: string;
};
type UnlinkedPayments = { items: UnlinkedPayment[]; nextCursor: MovementCursor | null };
const movementLabels: Record<string, string> = {
  OPENING: 'Saldo inicial',
  TRANSFER_IN: 'Transferencia recibida',
  TRANSFER_OUT: 'Transferencia enviada',
  MANUAL_IN: 'Ingreso',
  MANUAL_OUT: 'Retiro',
  REFUND_IN: 'Reintegro de cargo',
};

/** Panel aislado: se integra sólo cuando el circuito M9 y sus permisos estén completos. */
export function FundsPanel({ expensesEnabled }: { expensesEnabled: boolean }) {
  const client = useQueryClient();
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [accountId, setAccountId] = useState('');
  const [selectedMovements, setSelectedMovements] = useState<string[]>([]);
  const [destinationId, setDestinationId] = useState('');
  const [reason, setReason] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [movementCursor, setMovementCursor] = useState<MovementCursor | null>(null);
  const [reference, setReference] = useState('');
  const [externalDate, setExternalDate] = useState('');
  const [unreconcileReason, setUnreconcileReason] = useState('');
  const [showUnlinked, setShowUnlinked] = useState(false);
  const [unlinkedCursor, setUnlinkedCursor] = useState<MovementCursor | null>(null);
  const pendingOperation = useRef(crypto.randomUUID());
  const accounts = useQuery({
    queryKey: ['funds-accounts', cursor],
    queryFn: () => webValue<Accounts>('/funds/accounts/list', 'POST', cursor ? { cursor } : {}),
  });
  const movements = useQuery({
    queryKey: ['funds-movements', accountId, movementCursor],
    enabled: Boolean(accountId),
    queryFn: () =>
      webValue<Movements>('/funds/movements/list', 'POST', {
        id: accountId,
        ...(movementCursor ? { cursor: movementCursor } : {}),
      }),
  });
  const unlinked = useQuery({
    queryKey: ['funds-unlinked-payments', unlinkedCursor],
    enabled: showUnlinked,
    queryFn: () =>
      webValue<UnlinkedPayments>(
        '/funds/unlinked-payments',
        'POST',
        unlinkedCursor ? { cursor: unlinkedCursor } : {},
      ),
  });
  async function linkPayment(paymentId: string) {
    setBusy(true);
    setError('');
    try {
      await webValue('/funds/link-payment', 'POST', {
        accountId,
        paymentId,
        operationKey: pendingOperation.current,
      });
      pendingOperation.current = crypto.randomUUID();
      await Promise.all([
        client.invalidateQueries({ queryKey: ['funds-unlinked-payments'] }),
        client.invalidateQueries({ queryKey: ['funds-accounts'] }),
        client.invalidateQueries({ queryKey: ['funds-movements'] }),
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo vincular el pago.');
    } finally {
      setBusy(false);
    }
  }
  async function reconcile(movement: Movement) {
    setBusy(true);
    setError('');
    try {
      await webValue(
        movement.reference ? '/funds/unreconcile' : '/funds/reconcile',
        'POST',
        movement.reference
          ? {
              movementId: movement.id,
              expectedRevision: movement.revision,
              reason: unreconcileReason,
            }
          : {
              movementId: movement.id,
              expectedRevision: movement.revision,
              reference,
              externalDate,
            },
      );
      setReference('');
      setExternalDate('');
      setUnreconcileReason('');
      await client.invalidateQueries({ queryKey: ['funds-movements', accountId] });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar la conciliación.');
      await client.invalidateQueries({ queryKey: ['funds-movements', accountId] });
    } finally {
      setBusy(false);
    }
  }
  async function submit(path: string, body: Record<string, unknown>) {
    setBusy(true);
    setError('');
    try {
      await webValue(path, 'POST', {
        ...body,
        ...(path === '/funds/deposit-from-cash' ? {} : { businessDate: date }),
        operationKey: pendingOperation.current,
      });
      pendingOperation.current = crypto.randomUUID();
      await client.invalidateQueries({ queryKey: ['funds-accounts'] });
      await client.invalidateQueries({ queryKey: ['funds-movements'] });
      setAmount('');
      setReason('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el movimiento.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label="Fondos">
      <h2>Fondos</h2>
      <p>Saldos registrados en Perla; la conciliación bancaria se realiza manualmente.</p>
      {accounts.isError && <p role="alert">No se pudieron cargar las cuentas.</p>}
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={() => setShowUnlinked(!showUnlinked)}>
        {showUnlinked ? 'Ocultar cobros y pagos' : 'Vincular cobros y pagos'}
      </button>
      {showUnlinked && (
        <section aria-label="Cobros y pagos sin vincular">
          <p>Seleccioná abajo la cuenta de destino y vinculá cada movimiento registrado.</p>
          {unlinked.isError && <p role="alert">No se pudieron cargar los movimientos.</p>}
          {unlinked.data?.items.map((payment) => (
            <div key={payment.id}>
              <span>
                {payment.direction === 'IN' ? 'Cobro' : 'Pago'} · {payment.partyName} ·{' '}
                {payment.businessDate} · {payment.method} · {formatMoney(payment.amountCents)}
              </span>{' '}
              <button
                type="button"
                disabled={busy || !accountId}
                onClick={() => void linkPayment(payment.id)}
              >
                Vincular a cuenta
              </button>
            </div>
          ))}
          {unlinked.data && unlinked.data.items.length === 0 && (
            <p>No hay cobros o pagos para vincular.</p>
          )}
          <button type="button" disabled={!unlinkedCursor} onClick={() => setUnlinkedCursor(null)}>
            Primera página
          </button>{' '}
          <button
            type="button"
            disabled={!unlinked.data?.nextCursor}
            onClick={() => setUnlinkedCursor(unlinked.data?.nextCursor ?? null)}
          >
            Siguiente
          </button>
        </section>
      )}
      <ul>
        {accounts.data?.items.map((a) => (
          <li key={a.id}>
            {a.name}: {formatMoney(a.balanceCents)}
          </li>
        ))}
      </ul>
      <button type="button" disabled={!cursor} onClick={() => setCursor(null)}>
        Primera página
      </button>{' '}
      <button
        type="button"
        disabled={!accounts.data?.nextCursor}
        onClick={() => setCursor(accounts.data?.nextCursor ?? null)}
      >
        Siguiente
      </button>
      <div>
        <label>
          Fecha <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <div>
        <label>
          Cuenta nueva <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>{' '}
        <button
          type="button"
          disabled={busy || !date || !name.trim()}
          onClick={() => void submit('/funds/open', { name, openingCents: 0 })}
        >
          Crear cuenta
        </button>
      </div>
      <div>
        <label>
          Cuenta{' '}
          <select
            value={accountId}
            onChange={(e) => {
              setAccountId(e.target.value);
              setMovementCursor(null);
              setSelectedMovements([]);
            }}
          >
            <option value="">Elegí una cuenta</option>
            {accounts.data?.items
              .filter((a) => a.active)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
          </select>
        </label>
      </div>
      {accountId && (
        <section aria-label="Movimientos de la cuenta">
          <h3>Movimientos de la cuenta</h3>
          <button
            type="button"
            disabled={selectedMovements.length > 5000}
            onClick={() => {
              setError('');
              void downloadExcel({
                dataset: 'fundMovements',
                filters: { accountId },
                ...(selectedMovements.length ? { selectedIds: selectedMovements } : {}),
              }).catch(() => setError('No se pudieron exportar los movimientos de la cuenta.'));
            }}
          >
            Exportar Excel{selectedMovements.length ? ` (${selectedMovements.length})` : ''}
          </button>
          {selectedMovements.length > 0 && (
            <button type="button" onClick={() => setSelectedMovements([])}>
              Limpiar selección
            </button>
          )}
          {selectedMovements.length > 5000 && (
            <p role="alert">Elegí hasta 5.000 movimientos para exportar.</p>
          )}
          {movements.isError && <p role="alert">No se pudieron cargar los movimientos.</p>}
          <label>
            Referencia bancaria{' '}
            <input value={reference} onChange={(e) => setReference(e.target.value)} />
          </label>
          <label>
            Fecha bancaria{' '}
            <input
              type="date"
              value={externalDate}
              onChange={(e) => setExternalDate(e.target.value)}
            />
          </label>
          <label>
            Motivo para deshacer conciliación{' '}
            <input
              value={unreconcileReason}
              onChange={(e) => setUnreconcileReason(e.target.value)}
            />
          </label>
          <ul>
            {movements.data?.items.map((movement) => (
              <li key={movement.id}>
                <input
                  type="checkbox"
                  aria-label={`Seleccionar movimiento ${movement.businessDate} ${movement.id}`}
                  checked={selectedMovements.includes(movement.id)}
                  onChange={(event) =>
                    setSelectedMovements((previous) =>
                      event.target.checked
                        ? [...previous, movement.id]
                        : previous.filter((id) => id !== movement.id),
                    )
                  }
                />{' '}
                {movement.businessDate} · {movementLabels[movement.kind] ?? 'Movimiento'} ·{' '}
                {formatMoney(movement.amountCents)} ·{' '}
                {movement.reference ? `Conciliado: ${movement.reference}` : 'Sin conciliar'}{' '}
                <button
                  type="button"
                  disabled={
                    busy ||
                    (movement.reference
                      ? unreconcileReason.trim().length < 3
                      : !reference.trim() || !externalDate)
                  }
                  onClick={() => void reconcile(movement)}
                >
                  {movement.reference ? 'Deshacer conciliación' : 'Conciliar'}
                </button>
                {expensesEnabled &&
                  movement.expenseId &&
                  movement.expenseRevision &&
                  !movement.refunded && (
                    <button
                      type="button"
                      disabled={busy || !date || reason.trim().length < 3}
                      onClick={() =>
                        void submit('/funds/refund-charge', {
                          movementId: movement.id,
                          expectedExpenseRevision: movement.expenseRevision,
                          reason,
                        })
                      }
                    >
                      Registrar reintegro del cargo
                    </button>
                  )}
              </li>
            ))}
          </ul>
          <button type="button" disabled={!movementCursor} onClick={() => setMovementCursor(null)}>
            Primera página
          </button>{' '}
          <button
            type="button"
            disabled={!movements.data?.nextCursor}
            onClick={() => setMovementCursor(movements.data?.nextCursor ?? null)}
          >
            Siguiente
          </button>
        </section>
      )}
      <div>
        <label>
          Importe{' '}
          <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
      </div>
      <div>
        <label>
          Motivo <input value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
      </div>
      <button
        type="button"
        disabled={busy || !accountId || !amount || reason.trim().length < 3}
        onClick={() => {
          try {
            void submit('/funds/deposit-from-cash', {
              accountId,
              amountCents: parseArs(amount),
              reason,
            });
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Importe inválido');
          }
        }}
      >
        Depositar efectivo de mi caja
      </button>
      {expensesEnabled && (
        <div>
          <label>
            Categoría del gasto{' '}
            <input value={category} onChange={(e) => setCategory(e.target.value)} />
          </label>{' '}
          <button
            type="button"
            disabled={busy || !accountId || !date || !amount || !category.trim() || !reason.trim()}
            onClick={() => {
              try {
                void submit('/funds/charge', {
                  accountId,
                  amountCents: parseArs(amount),
                  category,
                  description: reason,
                });
              } catch (e) {
                setError(e instanceof Error ? e.message : 'Importe inválido');
              }
            }}
          >
            Registrar cargo bancario
          </button>
        </div>
      )}
      {(['MANUAL_IN', 'MANUAL_OUT'] as const).map((kind) => (
        <button
          key={kind}
          type="button"
          disabled={busy || !accountId || !date || !amount || reason.trim().length < 3}
          onClick={() => {
            try {
              void submit('/funds/record', {
                accountId,
                kind,
                amountCents: parseArs(amount),
                reason,
              });
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Importe inválido');
            }
          }}
        >
          {kind === 'MANUAL_IN' ? 'Registrar ingreso' : 'Registrar retiro'}
        </button>
      ))}
      <div>
        <label>
          Destino{' '}
          <select value={destinationId} onChange={(e) => setDestinationId(e.target.value)}>
            <option value="">Elegí destino</option>
            {accounts.data?.items
              .filter((a) => a.active && a.id !== accountId)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
          </select>
        </label>{' '}
        <button
          type="button"
          disabled={busy || !accountId || !destinationId || !date || !amount}
          onClick={() => {
            try {
              void submit('/funds/transfer', {
                fromId: accountId,
                toId: destinationId,
                amountCents: parseArs(amount),
              });
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Importe inválido');
            }
          }}
        >
          Transferir
        </button>
      </div>
    </section>
  );
}
