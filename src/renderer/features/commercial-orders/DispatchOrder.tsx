import { createPortal } from 'react-dom';
import { useRef, useState } from 'react';
import { plannedSource, sourceKey, sourceLabel } from './StockOrigin';
import type { StockPlan } from '../../../shared/order-sources';
import { Dialog } from '../../components/Dialog';
import { errorMessage } from '../../api';
import { webValue } from '../../web-client';
import { formatMoney, parseQuantity, quantityInput } from '../../../domain/values';
import { EntityPicker } from '../../components/EntityPicker';
import { activeCustomers } from '../../components/catalogPicker';
import type { Customer } from '../../../shared/customers';
import './dispatch.css';
import {SourceAssistant} from './DocumentAssistant';
type Item = {
  id: string;
  productName: string;
  sku?: string;
  presentation?: string | null;
  quantityBase: number;
  deliveredBase: number;
  unit: string;
  unitPriceCents: number;
};
const unit = (line: Item) => (line.unit === 'KG' ? 'KG' : 'UNIT');
const remaining = (line: Item) => line.quantityBase - line.deliveredBase;
export function DispatchOrder({
  plan,
  orderId,
  revision,
  lines,
  customerName,
  customerId,

  onClose,
  onIssued,
  inline = false,
}: {
  inline?: boolean;
  plan: StockPlan;
  orderId: string;
  revision: number;
  lines: Item[];
  customerName: string | null;
  customerId: string | null;

  onClose: () => void;
  onIssued: (id: string) => void;
}) {
  const open = lines.filter((l) => remaining(l) > 0);
  const groups = new Map(
    open.map((l) => {
      const s = plannedSource(plan, l.id);
      return [sourceKey(s), s];
    }),
  );
  const [group, setGroup] = useState([...groups.keys()][0]!);
  const source = groups.get(group);
  const pending = open.filter((l) => sourceKey(plannedSource(plan, l.id)) === group);
  const all = (items: Item[]) =>
    Object.fromEntries(items.map((l) => [l.id, quantityInput(remaining(l), unit(l))]));
  const [values, setValues] = useState<Record<string, string>>(() => all(open));

  const groupKeys = useRef(new Map<string,string>());
  const sending = useRef(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [recipient, setRecipient] = useState(customerName ?? '');
  const [address, setAddress] = useState('');
  const [party, setParty] = useState<Customer | null>(null);
  const locationId = source?.locationId;
  const rows = pending.map((line) => {
    const raw = values[line.id]?.trim() || '';
    let qty = 0;
    try {
      if (raw && !/^0+(,0+)?$/.test(raw)) qty = parseQuantity(raw, unit(line));
    } catch {
      qty = NaN;
    }
    const invalid = !Number.isFinite(qty) || qty > remaining(line);
    return {
      line,
      qty,
      invalid,
      total: invalid
        ? 0
        : Math.round((qty * line.unitPriceCents) / (unit(line) === 'KG' ? 1000 : 1)),
    };
  });
  const items = rows
    .filter((r) => r.qty > 0)
    .map((r) => ({ lineId: r.line.id, quantityBase: r.qty }));
  const total = rows.reduce((sum, r) => sum + r.total, 0);
  const problem = rows.some((r) => r.invalid)
    ? 'Revisá las cantidades marcadas.'
    : !items.length
      ? 'Elegí al menos un artículo.'
      : !locationId
        ? 'Elegí la ubicación de salida.'
        : recipient.trim().length < 2
          ? 'Indicá quién recibe.'
          : !customerId && !party
            ? 'Elegí el cliente para Cobranzas.'
            : '';
  async function issue() {
    if (problem || sending.current) return;
    sending.current = true;
    setBusy(true);
    setError('');
    try {
      const operationKey=groupKeys.current.get(group)??crypto.randomUUID();
      groupKeys.current.set(group,operationKey);
      const result = await webValue<{ note: { id: string } }>(
        '/commercial-orders/deliver',
        'POST',
        {
          orderId,
          expectedRevision: revision,
          operationKey,
          locationId,
          recipient,
          ...(address.trim() ? { address } : {}),
          items,
          ...(party ? { customerId: party.id } : {}),
        },
      );
      onIssued(result.note.id);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  const fields = (<>
      <fieldset disabled={busy} className="dialog-body" onChange={() => setError('')}>
        {groups.size > 1 ? (
          <label className="field">
            Origen a remitir
            <select
              value={group}
              onChange={(e) => {
                setGroup(e.target.value);
              }}
            >
              {[...groups].map(([key, s]) => (
                <option key={key} value={key}>
                  {sourceLabel(plan, s)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          source && <strong>{sourceLabel(plan, source)}</strong>
        )}
        <SourceAssistant key={group} flow="PED_REM" context={[orderId,revision,group,values,recipient,address,party]}
          lines={pending.map(l=>({id:l.id,name:l.productName,unit:unit(l),remaining:remaining(l)}))}
          apply={(edit,selection)=>{
            if(selection)setValues(current=>({...current,...Object.fromEntries(pending.map(l=>[l.id,selection[l.id]??'']))}));
            if(edit.recipient)setRecipient(edit.recipient);
            if(edit.address)setAddress(edit.address);
          }}/>
        <p>Al confirmar este origen se registrarán la venta y el remito al cliente.
          {source && source.unitId!==plan.seller.id && (' Documentos internos: '+(source.route==='RDT'?'REM, REE y RDT.':'REM y REE.'))}
          {groups.size>1 && ' Cada origen se confirma por separado.'}</p>
        <div className="dispatch-bar">
          <strong>
            PED {orderId.slice(0, 8).toUpperCase()}
            {customerName && customerName !== recipient ? ' · ' + customerName : ''}
          </strong>
          {pending.length > 1 && (
            <>
              <button
                className="button secondary small"
                onClick={() => {
                  setError('');
                  setValues({ ...values, ...all(pending) });
                }}
              >
                Todo lo pendiente
              </button>
              <button
                className="button secondary small"
                onClick={() => {
                  setError('');
                  setValues({ ...values, ...Object.fromEntries(pending.map((l) => [l.id, ''])) });
                }}
              >
                Limpiar
              </button>
            </>
          )}
        </div>
        <div className="dispatch-lines">
          <div aria-hidden="true">
            <span>Producto</span>
            <span>Pendiente</span>
            <span>A entregar</span>
            <span>Importe</span>
          </div>
          {rows.map(({ line, qty, total, invalid }) => (
            <div key={line.id}>
              <strong>
                {line.productName}
                <small>{[line.sku, line.presentation].filter(Boolean).join(' · ')}</small>
              </strong>
              <span>
                {quantityInput(remaining(line), unit(line))} {line.unit === 'KG' ? 'kg' : 'u.'}
              </span>
              <label>
                <input
                  aria-label={'A entregar ' + line.productName}
                  inputMode="decimal"
                  aria-invalid={invalid}
                  placeholder="0"
                  value={values[line.id] ?? ''}
                  onChange={(e) => setValues({ ...values, [line.id]: e.target.value })}
                />
                {invalid ? (
                  <small>Máximo {quantityInput(remaining(line), unit(line))}</small>
                ) : (
                  qty < remaining(line) && (
                    <small>Quedan {quantityInput(remaining(line) - qty, unit(line))}</small>
                  )
                )}
              </label>
              <strong>{invalid ? '—' : formatMoney(total)}</strong>
            </div>
          ))}
        </div>
        {!customerId && (
          <EntityPicker<Customer>
            label="Cliente"
            local
            queryKey="dispatch-customer"
            value={party}
            onChange={(v) => {
              setParty(v);
              setRecipient(v?.name ?? '');
            }}
            load={activeCustomers}
          />
        )}
        <div className="dispatch-fields">
          <label>
            Recibe{' '}
            <input
              maxLength={160}
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
            />
          </label>
          <label>
            Dirección de entrega
            <input
              placeholder="Opcional"
              maxLength={300}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>
        </div>
      </fieldset>
      <div className="dialog-footer">
        <div>
          <strong>Total {formatMoney(total)}</strong>
          <small>Pendiente en Cobranzas.</small>
          {error && <p role="alert">{error}</p>}
          {!error && problem && <small>{problem}</small>}
        </div>
        <button disabled={busy} className="button secondary" onClick={onClose}>
          Volver
        </button>
        <button
          disabled={busy || !!problem}
          className="button primary"
          onClick={() => void issue()}
        >
          {busy ? 'Emitiendo…' : 'Emitir remito'}
        </button>
      </div>
    </>);
  if(inline) return <section className="dispatch"><h2>Crear remito</h2>{fields}</section>;
  return createPortal(
    <Dialog wide title="Crear remito" busy={busy} onClose={onClose} className="dispatch">{fields}</Dialog>,
    document.body,
  );
}
