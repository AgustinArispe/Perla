import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, errorMessage, unwrap } from '../../api';
import { webValue } from '../../web-client';
import { formatMoney, parseArs, parseQuantity } from '../../../domain/values';

type Line = { id: string; productId: string; productName: string; unit: string };
type Location = { id: string; name: string };

/** These controls remain behind the disabled customer-order module. */
export function OrderLineActions({
  orderId,
  revision,
  line,
  lotsEnabled,
  reservationsEnabled,
  deliveriesEnabled,
  customerId,
  advancesEnabled,
  onChanged,
}: {
  orderId: string;
  revision: number;
  line: Line;
  lotsEnabled: boolean;
  reservationsEnabled: boolean;
  deliveriesEnabled: boolean;
  customerId: string | null;
  advancesEnabled: boolean;
  onChanged: () => Promise<void>;
}) {
  const [locationId, setLocationId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [lotId, setLotId] = useState('');
  const [recipient, setRecipient] = useState('');
  const [method, setMethod] = useState<'DEBIT' | 'CASH' | 'TRANSFER' | 'ACCOUNT'>('DEBIT');
  const [amount, setAmount] = useState('');
  const [secondMethod, setSecondMethod] = useState<'' | 'DEBIT' | 'CASH' | 'TRANSFER' | 'ACCOUNT'>(
    '',
  );
  const [secondAmount, setSecondAmount] = useState('');
  const [advanceId, setAdvanceId] = useState('');
  const [advanceAmount, setAdvanceAmount] = useState('');
  const [advanceCursor, setAdvanceCursor] = useState<{ createdAt: string; id: string } | null>(
    null,
  );
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const keys = useRef({
    reserve: crypto.randomUUID(),
    release: crypto.randomUUID(),
    deliver: crypto.randomUUID(),
  });
  const locations = useQuery({
    queryKey: ['commercial-locations'],
    queryFn: () => webValue<Location[]>('/commercial-orders/locations'),
    enabled: open,
    retry: false,
  });
  const lots = useQuery({
    queryKey: ['lots', line.productId],
    queryFn: async () => unwrap(await api().lots.status(line.productId)),
    enabled: open && lotsEnabled && reservationsEnabled,
    retry: false,
  });
  const advances = useQuery({
    queryKey: ['commercial-advances', customerId, advanceCursor],
    queryFn: () =>
      webValue<{
        items: { id: string; businessDate: string; availableCents: number }[];
        nextCursor: { createdAt: string; id: string } | null;
      }>('/customer-advances/list', 'POST', {
        partyId: customerId,
        ...(advanceCursor ? { cursor: advanceCursor } : {}),
      }),
    enabled: open && deliveriesEnabled && advancesEnabled && Boolean(customerId),
    retry: false,
  });
  async function execute(action: 'reserve' | 'release' | 'deliver') {
    try {
      if (!locationId) throw new Error('Elegí una ubicación.');
      if (lotsEnabled && lots.error)
        throw new Error('No se pudieron consultar los lotes del producto.');
      const quantityBase =
        action === 'release' ? 0 : parseQuantity(quantity, line.unit === 'KG' ? 'KG' : 'UNIT');
      if (action === 'reserve' && lots.data?.enabled && !lotId)
        throw new Error('Elegí el lote que vas a reservar.');
      const amountCents = action === 'deliver' ? parseArs(amount) : 0;
      const secondCents = action === 'deliver' && secondMethod ? parseArs(secondAmount) : 0;
      const advanceCents = action === 'deliver' && advanceId ? parseArs(advanceAmount) : 0;
      if (action === 'deliver' && secondMethod === method)
        throw new Error('Elegí medios de pago diferentes.');
      const payload =
        action === 'reserve'
          ? {
              lineId: line.id,
              locationId,
              quantityBase,
              operationKey: keys.current.reserve,
              expectedRevision: revision,
              ...(lotId ? { lotId } : {}),
            }
          : action === 'release'
            ? {
                lineId: line.id,
                locationId,
                reason,
                operationKey: keys.current.release,
                expectedRevision: revision,
              }
            : {
                orderId,
                expectedRevision: revision,
                operationKey: keys.current.deliver,
                locationId,
                recipient,
                items: [{ lineId: line.id, quantityBase }],
                payments: [
                  ...(method === 'ACCOUNT' || amountCents === 0 ? [] : [{ method, amountCents }]),
                  ...(secondMethod && secondMethod !== 'ACCOUNT' && secondCents > 0
                    ? [{ method: secondMethod, amountCents: secondCents }]
                    : []),
                ],
                onAccountCents:
                  (method === 'ACCOUNT' ? amountCents : 0) +
                  (secondMethod === 'ACCOUNT' ? secondCents : 0) +
                  advanceCents,
                ...(advanceId
                  ? { advance: { paymentId: advanceId, amountCents: advanceCents } }
                  : {}),
              };
      setBusy(true);
      setError('');
      await webValue(`/commercial-orders/${action}`, 'POST', payload);
      keys.current[action] = crypto.randomUUID();
      setQuantity('');
      setAmount('');
      setSecondMethod('');
      setSecondAmount('');
      setAdvanceId('');
      setAdvanceAmount('');
      if (action === 'deliver' && advancesEnabled && customerId) await advances.refetch();
      setReason('');
      await onChanged();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Reservar o entregar {line.productName}</summary>
      {error && <p role="alert">{error}</p>}
      {locations.error && <p role="alert">{errorMessage(locations.error)}</p>}
      <label>
        Ubicación{' '}
        <select value={locationId} onChange={(event) => setLocationId(event.target.value)}>
          <option value="">Elegir</option>
          {locations.data?.map((location) => (
            <option key={location.id} value={location.id}>
              {location.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Cantidad ({line.unit === 'KG' ? 'kg' : 'unidades'}){' '}
        <input value={quantity} onChange={(event) => setQuantity(event.target.value)} />
      </label>
      {lots.data?.enabled && (
        <label>
          Lote{' '}
          <select value={lotId} onChange={(event) => setLotId(event.target.value)}>
            <option value="">Elegir</option>
            {lots.data.lots
              .filter((lot) => lot.status === 'ACTIVE')
              .map((lot) => (
                <option key={lot.id} value={lot.id}>
                  {lot.code}
                  {lot.expiresOn ? ` · vence ${lot.expiresOn}` : ''}
                </option>
              ))}
          </select>
        </label>
      )}
      {reservationsEnabled && (
        <>
          <button type="button" disabled={busy} onClick={() => void execute('reserve')}>
            Reservar
          </button>
          <label>
            Motivo de liberación{' '}
            <input value={reason} onChange={(event) => setReason(event.target.value)} />
          </label>
          <button type="button" disabled={busy} onClick={() => void execute('release')}>
            Liberar reserva en ubicación
          </button>
        </>
      )}
      {deliveriesEnabled && (
        <>
          <label>
            Recibe{' '}
            <input value={recipient} onChange={(event) => setRecipient(event.target.value)} />
          </label>
          <label>
            Medio de pago{' '}
            <select
              value={method}
              onChange={(event) => setMethod(event.target.value as typeof method)}
            >
              <option value="DEBIT">Débito</option>
              <option value="CASH">Efectivo</option>
              <option value="TRANSFER">Transferencia</option>
              <option value="ACCOUNT">Cuenta corriente</option>
            </select>
          </label>
          <label>
            Importe a cobrar o imputar{' '}
            <input value={amount} onChange={(event) => setAmount(event.target.value)} />
          </label>
          <label>
            Segundo medio de pago{' '}
            <select
              value={secondMethod}
              onChange={(event) => setSecondMethod(event.target.value as typeof secondMethod)}
            >
              <option value="">Sin segundo medio</option>
              <option value="DEBIT">Débito</option>
              <option value="CASH">Efectivo</option>
              <option value="TRANSFER">Transferencia</option>
              <option value="ACCOUNT">Cuenta corriente</option>
            </select>
          </label>
          {secondMethod && (
            <label>
              Importe del segundo medio{' '}
              <input
                value={secondAmount}
                onChange={(event) => setSecondAmount(event.target.value)}
              />
            </label>
          )}
          {advancesEnabled && customerId && (
            <div>
              <label>
                Aplicar seña{' '}
                <select value={advanceId} onChange={(event) => setAdvanceId(event.target.value)}>
                  <option value="">Sin seña</option>
                  {advances.data?.items
                    .filter((item) => item.availableCents > 0)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.businessDate} · disponible {formatMoney(item.availableCents)}
                      </option>
                    ))}
                </select>
              </label>
              {advances.error && <p role="alert">No se pudieron consultar las señas.</p>}
              {advanceId && (
                <label>
                  Importe de la seña{' '}
                  <input
                    value={advanceAmount}
                    onChange={(event) => setAdvanceAmount(event.target.value)}
                  />
                </label>
              )}
              {advanceCursor && (
                <button
                  type="button"
                  onClick={() => {
                    setAdvanceCursor(null);
                    setAdvanceId('');
                  }}
                >
                  Primera página
                </button>
              )}
              {advances.data?.nextCursor && (
                <button
                  type="button"
                  onClick={() => {
                    setAdvanceCursor(advances.data!.nextCursor);
                    setAdvanceId('');
                  }}
                >
                  Más señas
                </button>
              )}
            </div>
          )}
          <button type="button" disabled={busy} onClick={() => void execute('deliver')}>
            Entregar esta cantidad
          </button>
        </>
      )}
    </details>
  );
}
