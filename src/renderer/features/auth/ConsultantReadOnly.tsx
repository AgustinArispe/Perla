import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, errorMessage, unwrap } from '../../api';
import { ExportButton } from '../../components/ExportButton';
import { formatMoney } from '../../../domain/values';

export function ConsultantReadOnly({ area }: { area: 'purchases' | 'customers' | 'suppliers' }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [pages, setPages] = useState<(string | undefined)[]>([undefined]);
  const cursor = pages.at(-1);
  const purchases = useQuery({
    queryKey: ['consultant-purchases', cursor],
    queryFn: async () =>
      unwrap(
        await api().purchases.list({ status: 'ALL', limit: 50, ...(cursor ? { cursor } : {}) }),
      ),
    enabled: area === 'purchases',
    retry: false,
  });
  const customers = useQuery({
    queryKey: ['consultant-customers', query, cursor],
    queryFn: async () =>
      unwrap(
        await api().customers.search({
          query,
          activeOnly: false,
          limit: 100,
          ...(cursor ? { cursor } : {}),
        }),
      ),
    enabled: area === 'customers',
    retry: false,
  });
  const suppliers = useQuery({
    queryKey: ['consultant-suppliers', query, cursor],
    queryFn: async () =>
      unwrap(
        await api().suppliers.search({
          query,
          status: 'ALL',
          limit: 100,
          ...(cursor ? { cursor } : {}),
        }),
      ),
    enabled: area === 'suppliers',
    retry: false,
  });
  const customerAccount = useQuery({
    queryKey: ['consultant-customer-account', selected],
    queryFn: async () => unwrap(await api().customerAccounts.detail(selected!)),
    enabled: area === 'customers' && !!selected,
    retry: false,
  });
  const supplierAccount = useQuery({
    queryKey: ['consultant-supplier-account', selected],
    queryFn: async () => unwrap(await api().supplierAccounts.detail(selected!)),
    enabled: area === 'suppliers' && !!selected,
    retry: false,
  });
  const failed =
    purchases.error ??
    customers.error ??
    suppliers.error ??
    customerAccount.error ??
    supplierAccount.error;
  const nextCursor =
    area === 'purchases'
      ? purchases.data?.nextCursor
      : area === 'customers'
        ? customers.data?.nextCursor
        : suppliers.data?.nextCursor;
  return (
    <section className="surface" style={{ padding: 24 }}>
      <h1>
        {area === 'purchases' ? 'Compras' : area === 'customers' ? 'Clientes' : 'Proveedores'}
      </h1>
      <p>Consulta de información registrada.</p>
      <ExportButton dataset={area} filters={area === 'purchases' ? { status: 'ALL' } : { query }} />
      {area !== 'purchases' && (
        <label className="field">
          Buscar{' '}
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(null);
              setPages([undefined]);
            }}
          />
        </label>
      )}
      {failed && <p role="alert">{errorMessage(failed)}</p>}
      {area === 'purchases' && (
        <>
          <p>Compras registradas.</p>
          <ul>
            {purchases.data?.items.map((row) => (
              <li key={row.id}>
                N.º {row.number} · {row.supplierName} · {row.businessDate} ·{' '}
                {formatMoney(row.totalCents)}
              </li>
            ))}
          </ul>
        </>
      )}
      {area === 'customers' && (
        <ul>
          {customers.data?.items.map((row) => (
            <li key={row.id}>
              <button className="button ghost" onClick={() => setSelected(row.id)}>
                {row.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {area === 'suppliers' && (
        <ul>
          {suppliers.data?.items.map((row) => (
            <li key={row.id}>
              <button className="button ghost" onClick={() => setSelected(row.id)}>
                {row.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div>
        <button
          className="button secondary"
          disabled={pages.length === 1}
          onClick={() => {
            setPages((p) => p.slice(0, -1));
            setSelected(null);
          }}
        >
          Anterior
        </button>{' '}
        <span>Página {pages.length}</span>{' '}
        <button
          className="button secondary"
          disabled={!nextCursor}
          onClick={() => {
            if (nextCursor) setPages((p) => [...p, nextCursor]);
            setSelected(null);
          }}
        >
          Siguiente
        </button>
      </div>
      {customerAccount.data && area === 'customers' && (
        <div>
          <h2>{customerAccount.data.customer.name}</h2>
          <p>Saldo pendiente: {formatMoney(customerAccount.data.balanceCents)}</p>
          <p>Crédito por operaciones: {formatMoney(customerAccount.data.creditCents)}</p>
          {Boolean(customerAccount.data.openingCredits?.length) && <p>Saldo inicial a favor del cliente: {formatMoney(customerAccount.data.openingCredits?.reduce((sum, credit) => sum + credit.balanceCents, 0) ?? 0)}</p>}
          <ExportButton dataset="customerAccount" filters={{ customerId: selected! }} />
        </div>
      )}
      {supplierAccount.data && area === 'suppliers' && (
        <div>
          <h2>{supplierAccount.data.supplierName}</h2>
          <p>Saldo pendiente: {formatMoney(supplierAccount.data.balanceCents)}</p>
          <p>Crédito por operaciones: {formatMoney(supplierAccount.data.creditCents)}</p>
          {Boolean(supplierAccount.data.openingCredits?.length) && <p>Saldo inicial a favor del negocio: {formatMoney(supplierAccount.data.openingCredits?.reduce((sum, credit) => sum + credit.balanceCents, 0) ?? 0)}</p>}
          <ExportButton dataset="supplierAccount" filters={{ supplierId: selected! }} />
        </div>
      )}
    </section>
  );
}
