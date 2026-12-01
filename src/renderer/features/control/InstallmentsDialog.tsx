import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { formatMoney } from '../../../domain/values';
import type { AgendaRow } from '../../../shared/operational-control';
import { Dialog } from '../../components/Dialog';
import { webValue } from '../../web-client';

type Item = {
  id: string;
  position: number;
  dueOn: string;
  originalCents: number;
  balanceCents: number;
};

export function InstallmentsDialog({ row, onClose }: { row: AgendaRow; onClose: () => void }) {
  const queryClient = useQueryClient();
  const kind = row.kind === 'CUSTOMER' ? 'SALE' : row.kind === 'EXPENSE' ? 'EXPENSE' : 'INVOICE';
  const target = { kind, obligationId: row.obligationId };
  const key = useRef(crypto.randomUUID());
  const [dates, setDates] = useState<string[]>(['']);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const list = useQuery({
    queryKey: ['installments', kind, row.obligationId],
    queryFn: () => webValue<Item[]>('/installments/list', 'POST', target),
  });
  async function schedule() {
    setBusy(true);
    setError('');
    try {
      await webValue('/installments/schedule', 'POST', {
        ...target,
        dueDates: dates,
        operationKey: key.current,
      });
      await list.refetch();
      await queryClient.invalidateQueries({ queryKey: ['control', 'agenda'] });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron programar las cuotas.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title={`Cuotas · ${row.name}`} onClose={onClose} busy={busy}>
      <div className="dialog-body">
        <p>Saldo pendiente {formatMoney(row.balanceCents)}</p>
        {list.isPending && <p>Cargando cuotas…</p>}
        {list.isError && <p role="alert">{list.error.message}</p>}
        {list.data && list.data.length > 0 && (
          <ul>
            {list.data.map((item) => (
              <li key={item.id}>
                Cuota {item.position} · {item.dueOn} · {formatMoney(item.balanceCents)} pendiente de{' '}
                {formatMoney(item.originalCents)}
              </li>
            ))}
          </ul>
        )}
        {list.data?.length === 0 && (
          <>
            <p>El saldo se divide en partes iguales; el último importe incluye el redondeo.</p>
            {dates.map((date, i) => (
              <label key={i}>
                Vencimiento {i + 1}
                <input
                  type="date"
                  value={date}
                  onChange={(e) =>
                    setDates((previous) =>
                      previous.map((value, index) => (index === i ? e.target.value : value)),
                    )
                  }
                />
              </label>
            ))}
            <button
              type="button"
              className="button secondary"
              disabled={dates.length >= 120}
              onClick={() => setDates((previous) => [...previous, ''])}
            >
              Agregar cuota
            </button>
            {dates.length > 1 && (
              <button
                type="button"
                className="button secondary"
                onClick={() => setDates((previous) => previous.slice(0, -1))}
              >
                Quitar última
              </button>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="dialog-footer">
        {list.data?.length === 0 && (
          <button
            className="button primary"
            disabled={busy || dates.some((date) => !date)}
            onClick={() => void schedule()}
          >
            Programar cuotas
          </button>
        )}
      </div>
    </Dialog>
  );
}
