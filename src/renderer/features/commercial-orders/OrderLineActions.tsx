import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, errorMessage, unwrap } from '../../api';
import { webValue } from '../../web-client';
import { parseQuantity } from '../../../domain/values';
import {SourceAssistant} from './DocumentAssistant';

type Line = { id: string; productId: string; productName: string; unit: string };
type Location = { id: string; name: string };

export function OrderLineActions({
  source,
  revision,
  line,
  lotsEnabled,
  reservationsEnabled,
  pending,
  onChanged,
}: {
  source: import('../../../shared/order-sources').Source | undefined;
  revision: number;
  line: Line;
  lotsEnabled: boolean;
  reservationsEnabled: boolean;
  pending?: number;
  onChanged: () => Promise<void>;
}) {
  const [chosenLocation, setLocationId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [lotId, setLotId] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const keys = useRef({
    reserve: crypto.randomUUID(),
    release: crypto.randomUUID(),
  });
  const locations = useQuery({
    queryKey: ['commercial-locations'],
    queryFn: () => webValue<Location[]>('/commercial-orders/locations'),
    enabled: open,
    retry: false,
  });
  const locationId =
    source?.locationId ||
    chosenLocation ||
    (locations.data?.length === 1 ? locations.data[0]!.id : '');
  const lots = useQuery({
    queryKey: ['lots', line.productId],
    queryFn: async () => unwrap(await api().lots.status(line.productId)),
    enabled: open && lotsEnabled && reservationsEnabled,
    retry: false,
  });
  async function execute(action: 'reserve' | 'release') {
    try {
      if (!locationId) throw new Error('Elegí una ubicación.');
      if (lotsEnabled && lots.error)
        throw new Error('No se pudieron consultar los lotes del producto.');
      const quantityBase =
        action === 'release' ? 0 : parseQuantity(quantity, line.unit === 'KG' ? 'KG' : 'UNIT');
      if (action === 'reserve' && lots.data?.enabled && !lotId)
        throw new Error('Elegí el lote que vas a reservar.');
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
          : {
              lineId: line.id,
              locationId,
              reason,
              operationKey: keys.current.release,
              expectedRevision: revision,
            };
      setBusy(true);
      setError('');
      await webValue(`/commercial-orders/${action}`, 'POST', payload);
      keys.current[action] = crypto.randomUUID();
      setQuantity('');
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
      <summary>Gestionar reserva de {line.productName}</summary>
      {error && <p role="alert">{error}</p>}
      {locations.error && <p role="alert">{errorMessage(locations.error)}</p>}
      {open && reservationsEnabled && !!pending && locations.data && <SourceAssistant flow="PED_RESERVA"
        context={[revision,locationId,quantity,lotId]} locations={locations.data.filter(l=>!source||l.id===source.locationId)}
        lines={[{id:line.id,name:line.productName,unit:line.unit==='KG'?'KG':'UNIT',remaining:pending}]}
        apply={(_edit,selection,place)=>{if(selection)setQuantity(selection[line.id]??'');if(place)setLocationId(place);}}/>}
      <div className="receipt-fields">
        <label>
          Ubicación{' '}
          <select value={locationId} onChange={(event) => setLocationId(event.target.value)}>
            <option value="">Elegir</option>
            {locations.data
              ?.filter((l) => !source || l.id === source.locationId)
              .map((location) => (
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
        {!!pending && (
          <button
            className="button secondary"
            type="button"
            disabled={busy}
            onClick={() =>
              setQuantity(String(line.unit === 'KG' ? pending / 1000 : pending).replace('.', ','))
            }
          >
            Usar saldo pendiente
          </button>
        )}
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
            <button
              className="button secondary"
              type="button"
              disabled={busy}
              onClick={() => void execute('reserve')}
            >
              Reservar
            </button>
            <label>
              Motivo de liberación{' '}
              <input value={reason} onChange={(event) => setReason(event.target.value)} />
            </label>
            <button
              className="button secondary"
              type="button"
              disabled={busy}
              onClick={() => void execute('release')}
            >
              Liberar reserva en ubicación
            </button>
          </>
        )}
      </div>
    </details>
  );
}
