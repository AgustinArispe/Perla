import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { formatMoney, parseArs } from '../../../domain/values';
import type { Expense } from '../../../shared/expenses';
import type { WebSession } from '../../../shared/web';
import type { RegisterShift } from '../../../shared/frontend-operations';
import { errorMessage } from '../../api';
import { webValue } from '../../web-client';
import { useRememberedState } from '../../components/useRememberedState';

const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
    new Date(),
  );
export function ExpensesPanel({
  month,
  onMonth,
  historyOnly = false,
  locationsEnabled = false,
}: {
  month: string;
  onMonth: (month: string) => void;
  historyOnly?: boolean;
  locationsEnabled?: boolean;
}) {
  const [locationId, setLocationId] = useRememberedState('expenses-draft', 'location', '');
  const locations = useQuery({
    queryKey: ['locations'],
    queryFn: () => webValue<{ id: string; name: string; active: boolean }[]>('/locations'),
    enabled: locationsEnabled && !historyOnly,
  });
  const client = useQueryClient();
  const [postKey, setPostKey] = useRememberedState(
    'expenses-draft',
    'operationKey',
    crypto.randomUUID(),
  );
  const payKey = useRef(crypto.randomUUID());
  const [date, setDate] = useRememberedState('expenses-draft', 'date', today()),
    [category, setCategory] = useRememberedState('expenses-draft', 'category', ''),
    [description, setDescription] = useRememberedState('expenses-draft', 'description', ''),
    [reference, setReference] = useRememberedState('expenses-draft', 'reference', ''),
    [amount, setAmount] = useRememberedState('expenses-draft', 'amount', '');
  const [editing, setEditing] = useState(Boolean(description || amount));
  const [paymentId, setPaymentId] = useState(''),
    [paymentAmount, setPaymentAmount] = useState('');
  const [method, setMethod] = useRememberedState<
    'CASH' | 'TRANSFER' | 'DEBIT' | 'CREDIT' | 'OTHER'
  >('expenses-draft', 'method', 'TRANSFER');
  const [payNow, setPayNow] = useRememberedState('expenses-draft', 'payNow', false);
  const [newCategory, setNewCategory] = useState('');
  const [historyId, setHistoryId] = useState('');
  const [paymentCursors, setPaymentCursors] = useState<{ cursorAt: string; cursorId: string }[]>(
    [],
  );
  const paymentCursor = paymentCursors.at(-1);
  const [refundId, setRefundId] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const refundKey = useRef(crypto.randomUUID());
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const [reversingId, setReversingId] = useState(''),
    [reason, setReason] = useState('');
  const [cursors, setCursors] = useState<{ cursorDate: string; cursorId: string }[]>([]);
  const cursor = cursors.at(-1);
  const from = month + '-01',
    to = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0))
      .toISOString()
      .slice(0, 10);
  const expenses = useQuery({
    queryKey: ['expenses', from, to, cursor],
    queryFn: () =>
      webValue<{ items: Expense[]; nextCursor: { cursorDate: string; cursorId: string } | null }>(
        `/expenses?${new URLSearchParams({ from, to, ...(cursor ?? {}) })}`,
      ),

    retry: false,
  });
  const categories = useQuery({
    queryKey: ['expenses', 'categories'],
    enabled: !historyOnly,
    queryFn: () =>
      webValue<{ revision: number; categories: { key: string; name: string; active: boolean }[] }>(
        '/expenses/categories',
      ),
  });
  const saveCategories = async (next: { key: string; name: string; active: boolean }[]) => {
    if (!categories.data) return;
    setBusy(true);
    setError('');
    try {
      await webValue('/expenses/categories', 'PUT', {
        expectedRevision: categories.data.revision,
        categories: next,
      });
      await categories.refetch();
      setNewCategory('');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const session = useQuery({
    queryKey: ['web-session'],
    queryFn: () => webValue<WebSession>('/auth/session'),
    enabled: method === 'CASH' && (!!paymentId || payNow || !!refundId),
    retry: false,
  });
  const shift = useQuery({
    queryKey: ['cash', 'current', session.data?.terminalId],
    queryFn: () =>
      webValue<RegisterShift | null>(`/cash/current?terminalId=${session.data?.terminalId}`),
    enabled:
      method === 'CASH' && !!session.data?.terminalId && (!!paymentId || payNow || !!refundId),
    retry: false,
  });
  const payments = useQuery({
    queryKey: ['expenses', 'payments', historyId, paymentCursor],
    queryFn: () =>
      webValue<{
        items: {
          id: string;
          businessDate: string;
          method: typeof method;
          amountCents: number;
          refundDate: string | null;
          refundReason: string | null;
        }[];
        nextCursor: { cursorAt: string; cursorId: string } | null;
      }>(
        `/expenses/payments?${new URLSearchParams({ expenseId: historyId, ...(paymentCursor ?? {}) })}`,
      ),
    enabled: !!historyId,
  });
  const refund = async (expense: Expense) => {
    setBusy(true);
    setError('');
    try {
      if (method === 'CASH' && !shift.data)
        throw new Error('Abrí tu caja para registrar el reintegro en efectivo.');
      await webValue('/expenses/refund-payment', 'POST', {
        paymentId: refundId,
        operationKey: refundKey.current,
        expectedRevision: expense.revision,
        businessDate: today(),
        reason: refundReason,
        ...(method === 'CASH' ? { shiftId: shift.data!.id } : {}),
      });
      refundKey.current = crypto.randomUUID();
      setRefundId('');
      setRefundReason('');
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ['expenses'] }),
      client.invalidateQueries({ queryKey: ['dashboard'] }),
      client.invalidateQueries({ queryKey: ['location-summary'] }),
    ]);
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const cents = parseArs(amount);
      if (cents <= 0) throw new Error('Ingresá un importe mayor a cero.');
      if (payNow && method === 'CASH' && !shift.data)
        throw new Error('Abrí tu caja para pagar en efectivo.');
      await webValue('/expenses', 'POST', {
        operationKey: postKey,
        businessDate: date,
        category,
        description,
        ...(locationsEnabled && locationId ? { locationId } : {}),
        ...(reference.trim() ? { reference: reference.trim() } : {}),
        amountCents: cents,
        ...(payNow
          ? {
              payment: {
                businessDate: today(),
                method,
                amountCents: cents,
                ...(method === 'CASH' ? { shiftId: shift.data!.id } : {}),
              },
            }
          : {}),
      });
      setPostKey(crypto.randomUUID());
      setEditing(false);
      if (date.slice(0, 7) !== month) onMonth(date.slice(0, 7));
      setAmount('');
      setDescription('');
      setReference('');
      setPayNow(false);
      setCursors([]);
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const pay = async (expense: Expense) => {
    setBusy(true);
    setError('');
    try {
      const cents = parseArs(paymentAmount);
      if (cents <= 0) throw new Error('Ingresá un importe mayor a cero.');
      if (method === 'CASH' && !shift.data) throw new Error('Abrí tu caja para pagar en efectivo.');
      await webValue('/expenses/pay', 'POST', {
        expenseId: expense.id,
        expectedRevision: expense.revision,
        operationKey: payKey.current,
        businessDate: today(),
        method,
        amountCents: cents,
        ...(method === 'CASH' ? { shiftId: shift.data!.id } : {}),
      });
      payKey.current = crypto.randomUUID();
      setPaymentId('');
      setPaymentAmount('');
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const reverse = async (expense: Expense) => {
    setBusy(true);
    setError('');
    try {
      await webValue('/expenses/reverse', 'POST', {
        id: expense.id,
        expectedRevision: expense.revision,
        reason,
      });
      setReversingId('');
      setReason('');
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="dashboard-panel expense-book" aria-label="Gastos operativos">
      <header className="book-head">
        <h2>Gastos operativos</h2>
        {!historyOnly && (
          <button
            className="button primary"
            aria-expanded={editing}
            onClick={() => {
              if (!editing && !description && !amount)
                setDate(today().startsWith(month) ? today() : from);
              setEditing(!editing);
              setError('');
            }}
          >
            {editing
              ? 'Ocultar formulario'
              : description || amount
                ? 'Continuar borrador'
                : 'Nuevo gasto'}
          </button>
        )}
      </header>
      {!historyOnly && (
        <>
          {editing && (
            <form className="expense-editor" onSubmit={(event) => void submit(event)}>
              <label>
                Fecha{' '}
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setCursors([]);
                  }}
                />
              </label>{' '}
              <label>
                Importe{' '}
                <input
                  required
                  inputMode="decimal"
                  placeholder="$ 0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </label>{' '}
              <label>
                Categoría{' '}
                <input
                  required
                  placeholder="Ej. Servicios"
                  list="expense-categories"
                  maxLength={100}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </label>{' '}
              <datalist id="expense-categories">
                {categories.data?.categories
                  .filter((c) => c.active)
                  .map((c) => (
                    <option key={c.key} value={c.name} />
                  ))}
              </datalist>
              <label>
                Descripción{' '}
                <input
                  required
                  maxLength={240}
                  placeholder="Ej. Internet del local"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>{' '}
              {locationsEnabled && (
                <label>
                  Ubicación{' '}
                  <select
                    value={locationId}
                    onChange={(event) => setLocationId(event.target.value)}
                  >
                    <option value="">Gasto general</option>
                    {locations.data
                      ?.filter((location) => location.active)
                      .map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.name}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              <label>
                Referencia de comprobante{' '}
                <input
                  maxLength={240}
                  placeholder="Opcional"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </label>{' '}
              <div className="expense-pay">
                <label className="pay-toggle">
                  <input
                    type="checkbox"
                    checked={payNow}
                    onChange={(e) => setPayNow(e.target.checked)}
                  />{' '}
                  Pagar ahora
                </label>{' '}
                {payNow && (
                  <label>
                    Medio de pago{' '}
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value as typeof method)}
                    >
                      <option value="TRANSFER">Transferencia</option>
                      <option value="CASH">Efectivo</option>
                      <option value="DEBIT">Débito</option>
                      <option value="CREDIT">Crédito</option>
                      <option value="OTHER">Otro</option>
                    </select>
                  </label>
                )}{' '}
              </div>
              <footer>
                <button className="button primary" type="submit" disabled={busy}>
                  Registrar gasto
                </button>
              </footer>
            </form>
          )}
          <details>
            <summary>Administrar categorías</summary>
            <p>Las categorías archivadas se conservan en los gastos anteriores.</p>
            {categories.data?.categories.map((c) => (
              <div key={c.key}>
                {c.name} · {c.active ? 'Activa' : 'Archivada'}{' '}
                <button
                  className="button secondary small"
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void saveCategories(
                      categories.data!.categories.map((item) =>
                        item.key === c.key ? { ...item, active: !item.active } : item,
                      ),
                    )
                  }
                >
                  {c.active ? 'Archivar' : 'Activar'}
                </button>
              </div>
            ))}
            <label>
              Nueva categoría{' '}
              <input
                value={newCategory}
                maxLength={100}
                onChange={(e) => setNewCategory(e.target.value)}
              />
            </label>{' '}
            <button
              className="button secondary small"
              type="button"
              disabled={busy || !newCategory.trim() || !categories.data}
              onClick={() =>
                void saveCategories([
                  ...(categories.data?.categories ?? []),
                  { key: crypto.randomUUID(), name: newCategory.trim(), active: true },
                ])
              }
            >
              Agregar categoría
            </button>
          </details>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {expenses.isError && <p role="alert">{errorMessage(expenses.error)}</p>}
      {expenses.isPending && <p role="status">Consultando gastos…</p>}
      {expenses.data?.items.length === 0 && (
        <p className="book-empty">Sin gastos registrados este mes.</p>
      )}
      {expenses.data?.items.map((expense) => (
        <article key={expense.id}>
          <header className="expense-row">
            <div>
              <strong>{expense.description}</strong>
              <small>
                {expense.category}
                {expense.reference ? ' · ' + expense.reference : ''}
              </small>
            </div>
            <time>{expense.businessDate.split('-').reverse().join('/')}</time>
            <strong>{formatMoney(expense.amountCents)}</strong>
            <span className="expense-state">
              {expense.status === 'REVERSED'
                ? 'Revertido'
                : expense.balanceCents
                  ? 'Pendiente ' + formatMoney(expense.balanceCents)
                  : 'Pagado'}
            </span>
          </header>
          {!historyOnly && (
            <button
              className="button secondary small"
              type="button"
              onClick={() => {
                setEditing(true);
                setReference('');
                setLocationId('');
                requestAnimationFrame(() =>
                  document.querySelector('.expense-editor')?.scrollIntoView({ block: 'nearest' }),
                );
                setCategory(expense.category);
                setDescription(expense.description);
                setAmount(
                  `${Math.floor(expense.amountCents / 100)},${String(expense.amountCents % 100).padStart(2, '0')}`,
                );
                setDate(today());
                setPayNow(false);
                setPostKey(crypto.randomUUID());
                setError('');
              }}
            >
              Duplicar como borrador
            </button>
          )}
          <button
            className="button secondary small"
            type="button"
            onClick={() => {
              setHistoryId(historyId === expense.id ? '' : expense.id);
              setPaymentCursors([]);
              setRefundId('');
            }}
          >
            Ver pagos
          </button>
          {historyId === expense.id && (
            <div>
              {payments.isError && <p role="alert">{errorMessage(payments.error)}</p>}
              {payments.data?.items.map((payment) => (
                <div key={payment.id}>
                  {payment.businessDate} · {payment.method} · {formatMoney(payment.amountCents)}{' '}
                  {payment.refundDate &&
                    `· Reintegrado ${payment.refundDate}: ${payment.refundReason}`}
                  {!payment.refundDate && expense.status === 'POSTED' && (
                    <button
                      className="button secondary small"
                      type="button"
                      onClick={() => {
                        setRefundId(payment.id);
                        setMethod(payment.method);
                        setRefundReason('');
                        refundKey.current = crypto.randomUUID();
                      }}
                    >
                      Registrar reintegro
                    </button>
                  )}
                  {refundId === payment.id && (
                    <div>
                      <p>Confirmá sólo cuando el dinero haya sido reintegrado.</p>
                      <label>
                        Motivo{' '}
                        <input
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                        />
                      </label>
                      <button
                        className="button secondary small"
                        type="button"
                        disabled={busy || refundReason.trim().length < 3}
                        onClick={() => void refund(expense)}
                      >
                        Confirmar reintegro
                      </button>
                      <button
                        className="button secondary small"
                        type="button"
                        onClick={() => setRefundId('')}
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {paymentCursors.length > 0 && (
                <button
                  className="button secondary small"
                  type="button"
                  onClick={() => setPaymentCursors((current) => current.slice(0, -1))}
                >
                  Pagos anteriores
                </button>
              )}
              {payments.data?.nextCursor && (
                <button
                  className="button secondary small"
                  type="button"
                  onClick={() =>
                    setPaymentCursors((current) => [...current, payments.data!.nextCursor!])
                  }
                >
                  Más pagos
                </button>
              )}
            </div>
          )}
          {expense.status === 'POSTED' && expense.balanceCents > 0 && paymentId !== expense.id && (
            <button
              className="button secondary small"
              type="button"
              onClick={() => {
                setPaymentId(expense.id);
                payKey.current = crypto.randomUUID();
                setPaymentAmount('');
              }}
            >
              Registrar pago
            </button>
          )}
          {expense.status === 'POSTED' &&
            expense.balanceCents === expense.amountCents &&
            reversingId !== expense.id && (
              <button
                className="button secondary small"
                type="button"
                onClick={() => {
                  setReversingId(expense.id);
                  setReason('');
                }}
              >
                Revertir gasto
              </button>
            )}
          {reversingId === expense.id && (
            <div>
              <div className="reason-inline">
                <label>
                  Motivo de reversión{' '}
                  <input
                    value={reason}
                    minLength={3}
                    maxLength={240}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </label>{' '}
                <button
                  type="button"
                  className="button danger"
                  disabled={busy || reason.trim().length < 3}
                  onClick={() => void reverse(expense)}
                >
                  Confirmar reversión
                </button>{' '}
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => setReversingId('')}
                >
                  Cancelar reversión
                </button>
              </div>
            </div>
          )}
          {paymentId === expense.id && (
            <div>
              <label>
                Importe{' '}
                <input
                  inputMode="decimal"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
              </label>{' '}
              <label>
                Medio{' '}
                <select value={method} onChange={(e) => setMethod(e.target.value as typeof method)}>
                  <option value="TRANSFER">Transferencia</option>
                  <option value="CASH">Efectivo</option>
                  <option value="DEBIT">Débito</option>
                  <option value="CREDIT">Crédito</option>
                  <option value="OTHER">Otro</option>
                </select>
              </label>{' '}
              <button
                className="button secondary small"
                type="button"
                disabled={busy}
                onClick={() => void pay(expense)}
              >
                Confirmar pago
              </button>{' '}
              <button
                className="button secondary small"
                type="button"
                disabled={busy}
                onClick={() => setPaymentId('')}
              >
                Cancelar
              </button>
            </div>
          )}
        </article>
      ))}
      {(cursors.length > 0 || expenses.data?.nextCursor) && (
        <div aria-label="Páginas de gastos">
          <button
            className="button secondary small"
            type="button"
            disabled={!cursors.length}
            onClick={() => setCursors(cursors.slice(0, -1))}
          >
            Anterior
          </button>{' '}
          <span>Página {cursors.length + 1}</span>{' '}
          <button
            className="button secondary small"
            type="button"
            disabled={!expenses.data?.nextCursor}
            onClick={() => {
              if (expenses.data?.nextCursor) setCursors([...cursors, expenses.data.nextCursor]);
            }}
          >
            Siguiente
          </button>
        </div>
      )}
    </section>
  );
}
