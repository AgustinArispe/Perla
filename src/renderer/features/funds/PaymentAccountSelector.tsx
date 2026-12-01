import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { FeatureStatus } from '../../../shared/features';
import { webValue } from '../../web-client';

type Accounts = {
  items: { id: string; name: string; active: number }[];
  nextCursor: { name: string; id: string } | null;
};

/** Selects a destination only for non-cash payments while manual treasury is enabled. */
export function PaymentAccountSelector({
  method,
  value,
  onChange,
  allowHistorical = false,
}: {
  method: string;
  value: string;
  onChange: (value: string) => void;
  allowHistorical?: boolean;
}) {
  const [cursor, setCursor] = useState<{ name: string; id: string } | null>(null);
  const features = useQuery({
    queryKey: ['features'],
    queryFn: () => webValue<FeatureStatus>('/settings/features'),
  });
  const enabled =
    (Boolean(features.data?.enabled.MANUAL_TREASURY) || allowHistorical) && method !== 'CASH';
  const accounts = useQuery({
    queryKey: ['funds-accounts', 'payment-selection', cursor],
    enabled,
    queryFn: () => webValue<Accounts>('/funds/payment-accounts', 'POST', cursor ? { cursor } : {}),
  });
  if (!enabled) return null;
  return (
    <label>
      Cuenta de fondos
      <select
        aria-label="Cuenta de fondos"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Elegí una cuenta</option>
        {accounts.data?.items
          .filter((account) => account.active)
          .map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
      </select>
      {accounts.isError && <span role="alert">No se pudieron cargar las cuentas de fondos.</span>}
      <button
        type="button"
        disabled={!cursor}
        onClick={() => {
          setCursor(null);
          onChange('');
        }}
      >
        Primera página
      </button>
      <button
        type="button"
        disabled={!accounts.data?.nextCursor}
        onClick={() => {
          setCursor(accounts.data?.nextCursor ?? null);
          onChange('');
        }}
      >
        Siguiente
      </button>
    </label>
  );
}
