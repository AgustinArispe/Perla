import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { webValue } from '../../web-client';

type Status = { revision: number; through: string | null };

/** No integrar hasta que todos los circuitos respeten el cierre administrativo. */
export function PeriodLockPanel({
  canReopen,
  canClose = true,
}: {
  canReopen: boolean;
  canClose?: boolean;
}) {
  const client = useQueryClient();
  const [through, setThrough] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const status = useQuery({
    queryKey: ['period-lock'],
    queryFn: () => webValue<Status>('/period-locks/status', 'POST', {}),
  });
  async function change(reopen: boolean) {
    if (!status.data) return;
    setBusy(true);
    setError('');
    try {
      await webValue(
        reopen ? '/period-locks/reopen' : '/period-locks/close',
        'POST',
        reopen
          ? { expectedRevision: status.data.revision, reason }
          : { expectedRevision: status.data.revision, through },
      );
      setReason('');
      await client.invalidateQueries({ queryKey: ['period-lock'] });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cambiar el cierre.');
      await client.invalidateQueries({ queryKey: ['period-lock'] });
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label="Cierre administrativo">
      <h2>Cierre administrativo</h2>
      <p>
        El cierre impide cambiar operaciones de fechas anteriores. No es un cierre contable ni
        fiscal.
      </p>
      {status.isError && <p role="alert">No se pudo consultar el cierre.</p>}
      {error && <p role="alert">{error}</p>}
      <p>{status.data?.through ? `Cerrado hasta ${status.data.through}` : 'Sin período cerrado'}</p>
      {canClose && (
        <>
          <label>
            Cerrar hasta{' '}
            <input type="date" value={through} onChange={(e) => setThrough(e.target.value)} />
          </label>{' '}
          <button
            type="button"
            disabled={busy || !status.data || !through}
            onClick={() => void change(false)}
          >
            Cerrar período
          </button>
        </>
      )}
      {canReopen && status.data?.through && (
        <div>
          <label>
            Motivo de reapertura{' '}
            <input value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>{' '}
          <button
            type="button"
            disabled={busy || reason.trim().length < 3}
            onClick={() => void change(true)}
          >
            Reabrir período
          </button>
        </div>
      )}
    </section>
  );
}
