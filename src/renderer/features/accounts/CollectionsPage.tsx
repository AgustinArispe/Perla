import { QuickFilters } from '../documents/QuickFilters';
import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrap, errorMessage } from '../../api';
import { Dialog } from '../../components/Dialog';
import { EntityPicker } from '../../components/EntityPicker';
import { activeCustomers } from '../../components/catalogPicker';
import type { Customer, CustomerCollection, CollectionRow } from '../../../shared/customers';
import { formatMoney, parseArs, moneyInput } from '../../../domain/values';
import { PaymentAccountSelector } from '../funds/PaymentAccountSelector';
import { webValue } from '../../web-client';
import type { WebSession } from '../../../shared/web';
import type { RegisterShift } from '../../../shared/frontend-operations';
import './collections.css';

const methods = {
  TRANSFER: 'Transferencia',
  CASH: 'Efectivo',
  DEBIT: 'Débito',
  CREDIT: 'Crédito',
  OTHER: 'Otro',
};
const rec = (id: string) => 'REC ' + id.slice(0, 8).toUpperCase();
const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
    new Date(),
  );
function money(text: string) {
  try {
    return parseArs(text || '0');
  } catch {
    return NaN;
  }
}
type Selection = Pick<Customer, 'id' | 'name'>;
export function CollectionsPage() {
  const [tab, setTab] = useState<'pending' | 'receipts'>('pending'),
    [search, setSearch] = useState(''),
    [offset, setOffset] = useState(0);
  const [status, setStatus] = useState('');
  const [draft, setDraft] = useState<{ customer?: Selection; row?: CollectionRow } | null>(null);
  const [receipt, setReceipt] = useState<{ id: string; customer: Selection } | null>(null);
  const client = useQueryClient();
  const register = useQuery({
    queryKey: ['collections', tab, search, status, offset],
    queryFn: async () =>
      unwrap(
        await api().customerAccounts.register({
          view: tab,
          query: search,
          offset,
          ...(status ? { filter: status } : {}),
        }),
      ),
  });
  const rows = register.data?.slice(0, 50) ?? [];
  return (
    <main className="collections">
      <header>
        <h1>Cobranzas</h1>
        <button className="button primary" onClick={() => setDraft({})}>
          Nuevo recibo
        </button>
      </header>
      <div className="collection-tools">
        <div>
          {(['pending', 'receipts'] as const).map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              className={'button ' + (tab === t ? 'primary' : 'secondary')}
              onClick={() => {
                setTab(t);
                setStatus('');
                setOffset(0);
              }}
            >
              {t === 'pending' ? 'Pendientes' : 'Recibos'}
            </button>
          ))}
        </div>
        <input
          aria-label="Buscar en Cobranzas"
          placeholder="Cliente o comprobante"
          maxLength={120}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setOffset(0);
          }}
        />
      </div>
      <QuickFilters
        label={tab === 'pending' ? 'Filtrar por saldo o vencimiento' : 'Medio de cobro'}
        value={status}
        options={
          tab === 'pending'
            ? { '': 'Todos', OVERDUE: 'Vencidos', DUE: 'Vencen hoy', PARTIAL: 'Saldo parcial' }
            : { '': 'Todos', ...methods }
        }
        onChange={(v) => {
          setStatus(v);
          setOffset(0);
        }}
      />
      {register.isError ? (
        <p role="alert">{errorMessage(register.error)}</p>
      ) : register.isPending ? (
        <p>Cargando…</p>
      ) : (
        <div className="collection-table">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Comprobante</th>
                <th>Cliente</th>
                {tab === 'pending' && <th>Vencimiento</th>}
                <th>{tab === 'pending' ? 'Saldo' : 'Cobrado'}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.date}</td>
                  <td>{row.document}</td>
                  <td>{row.customer}</td>
                  {tab === 'pending' && <td>{row.due ?? '—'}</td>}
                  <td>{formatMoney(tab === 'pending' ? row.balance : row.original)}</td>
                  <td>
                    <button
                      className="button secondary small"
                      onClick={() => {
                        const customer = { id: row.customerId, name: row.customer };
                        if (tab === 'pending') setDraft({ customer, row });
                        else setReceipt({ id: row.id, customer });
                      }}
                    >
                      {tab === 'pending' ? 'Cobrar' : 'Ver recibo'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && (
            <p>
              {search || status
                ? 'Sin coincidencias.'
                : tab === 'pending'
                  ? 'No hay comprobantes pendientes.'
                  : 'Todavía no hay recibos.'}
            </p>
          )}
        </div>
      )}
      {(offset > 0 || (register.data?.length ?? 0) > 50) && (
        <footer>
          <button
            className="button secondary"
            disabled={!offset}
            onClick={() => setOffset(offset - 50)}
          >
            Anterior
          </button>
          <button
            className="button secondary"
            disabled={(register.data?.length ?? 0) <= 50}
            onClick={() => setOffset(offset + 50)}
          >
            Siguiente
          </button>
        </footer>
      )}
      {draft && (
        <ReceiptDraft
          initial={draft}
          close={() => setDraft(null)}
          saved={(result, customer) => {
            setDraft(null);
            setTab('receipts');
            setStatus('');
            setOffset(0);
            setSearch('');
            setReceipt({ id: result.id, customer });
            for (const key of [
              'collections',
              'customer-account',
              'customers',
              'cash',
              'control',
              'commercial-detail',
              'funds',
            ])
              void client.invalidateQueries({ queryKey: [key] });
          }}
        />
      )}
      {receipt && <ReceiptDetail {...receipt} close={() => setReceipt(null)} />}
    </main>
  );
}
function ReceiptDraft({
  initial,
  close,
  saved,
}: {
  initial: { customer?: Selection; row?: CollectionRow };
  close: () => void;
  saved: (r: CustomerCollection, c: Selection) => void;
}) {
  const [customer, setCustomer] = useState<Selection | null>(initial.customer ?? null);
  const [values, setValues] = useState<Record<string, string>>(
    initial.row ? { [initial.row.id]: moneyInput(initial.row.balance) } : {},
  );
  const [date, setDate] = useState(today),
    [method, setMethod] = useState<CustomerCollection['method']>('TRANSFER'),
    [fund, setFund] = useState('');
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const lock = useRef(false),
    key = useRef(crypto.randomUUID());
  const session = useQuery({
    queryKey: ['web-session'],
    queryFn: () => webValue<WebSession>('/auth/session'),
  });
  const terminal = session.data?.terminalId;
  const shift = useQuery({
    queryKey: ['cash', 'current', terminal],
    queryFn: () => webValue<RegisterShift | null>('/cash/current?terminalId=' + terminal),
    enabled: method === 'CASH' && !!terminal,
  });
  const account = useQuery({
    queryKey: ['customer-account', customer?.id],
    queryFn: async () => unwrap(await api().customerAccounts.detail(customer!.id)),
    enabled: !!customer,
  });
  const open = (account.data?.receivables ?? []).filter(
    (r) => r.status === 'OPEN' && r.balanceCents > 0,
  );
  const allocations = open
    .filter((r) => values[r.saleId] && money(values[r.saleId]!) !== 0)
    .map((r) => ({
      saleId: r.saleId,
      expectedBalanceCents: r.balanceCents,
      amountCents: money(values[r.saleId]!),
    }));
  const total = allocations.reduce((s, a) => s + a.amountCents, 0);
  const valid =
    !!customer &&
    !!date &&
    total > 0 &&
    allocations.length <= 100 &&
    allocations.every((a) => a.amountCents > 0 && a.amountCents <= a.expectedBalanceCents) &&
    (method !== 'CASH' || !!shift.data);
  async function save() {
    if (!valid || !customer || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const result = unwrap(
        await api().customerAccounts.collect({
          customerId: customer.id,
          operationKey: key.current,
          businessDate: date,
          method,
          amountCents: total,
          allocations,
          ...(method === 'CASH'
            ? { shiftId: shift.data!.id }
            : fund
              ? { fundAccountId: fund }
              : {}),
        }),
      );
      saved(result, customer);
    } catch (e) {
      setError(errorMessage(e));
      void account.refetch();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Dialog title="Nuevo recibo" wide busy={busy} onClose={close}>
      <fieldset className="dialog-body rec-body" disabled={busy}>
        <EntityPicker<Selection>
          label="Cliente"
          queryKey="rec-client"
          local
          load={activeCustomers}
          value={customer}
          onChange={(c) => {
            setCustomer(c);
            setValues({});
            setError('');
          }}
        />
        {account.isError && <p role="alert">{errorMessage(account.error)}</p>}
        {customer && (
          <div className="collection-table">
            <table>
              <thead>
                <tr>
                  <th>Comprobante</th>
                  <th>Original</th>
                  <th>Saldo</th>
                  <th>Aplicar</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {open.map((r) => (
                  <tr key={r.saleId}>
                    <td>{r.document ?? 'Venta ' + r.saleNumber}</td>
                    <td>{formatMoney(r.originalCents)}</td>
                    <td>{formatMoney(r.balanceCents)}</td>
                    <td>
                      <input
                        aria-label={'Aplicar a venta ' + r.saleNumber}
                        inputMode="decimal"
                        placeholder="0,00"
                        value={values[r.saleId] ?? ''}
                        onChange={(e) => setValues({ ...values, [r.saleId]: e.target.value })}
                      />
                    </td>
                    <td>
                      <button
                        className="button secondary small"
                        onClick={() =>
                          setValues({ ...values, [r.saleId]: moneyInput(r.balanceCents) })
                        }
                      >
                        Completar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!open.length && (
              <p>{account.isPending ? 'Cargando…' : 'Sin comprobantes pendientes.'}</p>
            )}
          </div>
        )}
        <div className="dispatch-fields">
          <label>
            Fecha
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>
            Medio de cobro
            <select
              value={method}
              onChange={(e) => {
                setMethod(e.target.value as typeof method);
                setFund('');
              }}
            >
              {Object.entries(methods).map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <PaymentAccountSelector method={method} value={fund} onChange={setFund} />
        </div>
        {method === 'CASH' && !shift.data && (
          <p>Seleccioná una terminal con caja abierta para recibir efectivo.</p>
        )}
        {error && <p role="alert">{error}</p>}
      </fieldset>
      <div className="dialog-footer">
        <strong>Total aplicado · {Number.isFinite(total) ? formatMoney(total) : '—'}</strong>
        <button disabled={busy} className="button secondary" onClick={close}>
          Volver
        </button>
        <button className="button primary" disabled={!valid || busy} onClick={() => void save()}>
          Registrar cobro
        </button>
      </div>
    </Dialog>
  );
}
function ReceiptDetail({
  id,
  customer,
  close,
}: {
  id: string;
  customer: Selection;
  close: () => void;
}) {
  const data = useQuery({
    queryKey: ['customer-account', customer.id],
    queryFn: async () => unwrap(await api().customerAccounts.detail(customer.id)),
  });
  const receipt = data.data?.collections.find((r) => r.id === id);
  const applications = receipt
    ? [
        ...receipt.allocations.map((a) => {
          const debt = data.data?.receivables.find((r) => r.saleId === a.saleId);
          return {
            id: a.saleId,
            document: debt?.document ?? 'Venta ' + a.saleNumber,
            original: debt?.originalCents,
            balance: debt?.balanceCents,
            applied: a.amountCents,
          };
        }),
        ...receipt.openingAllocations.map((a) => {
          const debt = data.data?.openingReceivables.find((r) => r.id === a.openingId);
          return {
            id: a.openingId,
            document: 'Saldo inicial',
            original: debt?.originalCents,
            balance: debt?.balanceCents,
            applied: a.amountCents,
          };
        }),
      ]
    : [];
  return (
    <Dialog
      title={receipt?.number ? 'REC ' + String(receipt.number).padStart(8, '0') : rec(id)}
      onClose={close}
    >
      <div className="dialog-body rec-body">
        <strong>{customer.name}</strong>
        {data.isError ? (
          <p role="alert">{errorMessage(data.error)}</p>
        ) : receipt ? (
          <>
            <p>
              {receipt.businessDate} · {methods[receipt.method]} · {receipt.actorName}
            </p>
            <div className="collection-table">
              <table>
                <thead>
                  <tr>
                    <th>Comprobante</th>
                    <th>Original</th>
                    <th>Aplicado</th>
                    <th>Saldo actual</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((a) => (
                    <tr key={a.id}>
                      <td>{a.document}</td>
                      <td>{a.original == null ? '—' : formatMoney(a.original)}</td>
                      <td>{formatMoney(a.applied)}</td>
                      <td>{a.balance == null ? '—' : formatMoney(a.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <strong>Total recibido · {formatMoney(receipt.amountCents)}</strong>
          </>
        ) : (
          <p>{data.isPending ? 'Cargando…' : 'Recibo no disponible.'}</p>
        )}
      </div>
    </Dialog>
  );
}
