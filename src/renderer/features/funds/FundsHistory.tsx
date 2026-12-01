import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { formatMoney } from '../../../domain/values';
import { downloadExcel, webValue } from '../../web-client';

type Account = { id: string; name: string; balanceCents: number };
type AccountCursor = { name: string; id: string };
type Movement = {
  id: string;
  kind: string;
  amountCents: number;
  businessDate: string;
  reference: string | null;
};
type MovementCursor = { date: string; id: string };
const labels: Record<string, string> = {
  OPENING: 'Saldo inicial',
  TRANSFER_IN: 'Transferencia recibida',
  TRANSFER_OUT: 'Transferencia enviada',
  MANUAL_IN: 'Ingreso',
  MANUAL_OUT: 'Retiro',
  REFUND_IN: 'Reintegro de cargo',
};

export function FundsHistory() {
  const [account, setAccount] = useState('');
  const [accountCursor, setAccountCursor] = useState<AccountCursor | null>(null);
  const [cursor, setCursor] = useState<MovementCursor | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const accounts = useQuery({
    queryKey: ['funds-history-accounts', accountCursor],
    queryFn: () =>
      webValue<{ items: Account[]; nextCursor: AccountCursor | null }>(
        '/funds/accounts/list',
        'POST',
        accountCursor ? { cursor: accountCursor } : {},
      ),
  });
  const movements = useQuery({
    queryKey: ['funds-history-movements', account, cursor],
    enabled: Boolean(account),
    queryFn: () =>
      webValue<{ items: Movement[]; nextCursor: MovementCursor | null }>(
        '/funds/movements/list',
        'POST',
        { id: account, ...(cursor ? { cursor } : {}) },
      ),
  });
  return (
    <section aria-label="Historial de fondos">
      <h2>Historial de fondos</h2>
      <p>La función está desactivada. Podés consultar las cuentas y sus movimientos.</p>
      {accounts.isError && <p role="alert">No se pudieron consultar las cuentas.</p>}
      <ul>
        {accounts.data?.items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => {
                setAccount(item.id);
                setCursor(null);
                setSelected([]);
              }}
            >
              {item.name}
            </button>{' '}
            · {formatMoney(item.balanceCents)}
          </li>
        ))}
      </ul>
      <button type="button" disabled={!accountCursor} onClick={() => setAccountCursor(null)}>
        Primera página de cuentas
      </button>{' '}
      <button
        type="button"
        disabled={!accounts.data?.nextCursor}
        onClick={() => setAccountCursor(accounts.data?.nextCursor ?? null)}
      >
        Más cuentas
      </button>
      {account && (
        <section aria-label="Movimientos históricos">
          <h3>Movimientos</h3>
          {movements.isError && <p role="alert">No se pudieron consultar los movimientos.</p>}
          {error && <p role="alert">{error}</p>}
          <button
            type="button"
            disabled={selected.length > 5000}
            onClick={() => {
              setError('');
              void downloadExcel({
                dataset: 'fundMovements',
                filters: { accountId: account },
                ...(selected.length ? { selectedIds: selected } : {}),
              }).catch(() => setError('No se pudieron exportar los movimientos.'));
            }}
          >
            Exportar Excel{selected.length ? ` (${selected.length})` : ''}
          </button>
          {selected.length > 0 && (
            <button type="button" onClick={() => setSelected([])}>
              Limpiar selección
            </button>
          )}
          {selected.length > 5000 && (
            <p role="alert">Elegí hasta 5.000 movimientos para exportar.</p>
          )}
          <ul>
            {movements.data?.items.map((item) => (
              <li key={item.id}>
                <input
                  type="checkbox"
                  aria-label={`Seleccionar movimiento ${item.businessDate} ${item.id}`}
                  checked={selected.includes(item.id)}
                  onChange={(event) =>
                    setSelected((previous) =>
                      event.target.checked
                        ? [...previous, item.id]
                        : previous.filter((id) => id !== item.id),
                    )
                  }
                />{' '}
                {item.businessDate} · {labels[item.kind] ?? 'Movimiento'} ·{' '}
                {formatMoney(item.amountCents)} ·{' '}
                {item.reference ? `Conciliado: ${item.reference}` : 'Sin conciliar'}
              </li>
            ))}
          </ul>
          <button type="button" disabled={!cursor} onClick={() => setCursor(null)}>
            Primera página
          </button>{' '}
          <button
            type="button"
            disabled={!movements.data?.nextCursor}
            onClick={() => setCursor(movements.data?.nextCursor ?? null)}
          >
            Siguiente
          </button>
        </section>
      )}
    </section>
  );
}
