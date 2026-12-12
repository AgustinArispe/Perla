import { useIrisSave } from '../iris/editor';
import { useState, useRef } from 'react';
import { parseQuantity } from '../../../domain/values';
import { formatStock } from '../../../domain/inventory';
import { webValue } from '../../web-client';
import { errorMessage } from '../../api';
import { Dialog } from '../../components/Dialog';
import {SourceAssistant} from './DocumentAssistant';

type Line = {
  id: string;
  productName: string;
  sku?: string;
  presentation?:string|null;
  unit: string;
  quantityBase: number;
  allocatedBase: number;
};
export function AllocateDocument({
  quote,
  id,
  revision,
  lines,
  onClose,
  onCreated,
}: {
  quote: boolean;
  id: string;
  revision: number;
  lines: Line[];
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const [qty, setQty] = useState<Record<string, string>>({});
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const attempt = useRef({ payload: '', key: '' });
  async function save(fromChat = false) {
    try {
      setBusy(true);
      setError('');
      if (quote && !reference.trim()) throw Error('Indicá el número de orden del cliente.');
      const items = lines
        .filter((l) => qty[l.id]?.trim())
        .map((l) => {
          const quantity = parseQuantity(qty[l.id]!, l.unit === 'KG' ? 'KG' : 'UNIT');
          if (quantity <= 0 || quantity > l.quantityBase - l.allocatedBase)
            throw Error('Revisá la cantidad de ' + l.productName + '.');
          return { lineId: l.id, quantity };
        });
      if (!items.length) throw Error('Ingresá la cantidad de al menos un producto.');
      const payload = {
        id,
        allocation: { revision, items },
        ...(quote ? { customerReference: reference.trim() } : {}),
      };
      const signature = JSON.stringify(payload);
      if (attempt.current.payload !== signature)
        attempt.current = { payload: signature, key: crypto.randomUUID() };
      const doc = await webValue<{ id: string }>('/commercial-orders/convert', 'POST', {
        ...payload,
        operationKey: attempt.current.key,
      });
      onCreated(doc.id);
      const message = (quote ? 'ORC guardada' : 'Pedido guardado')+' · '+doc.id.slice(0,8).toUpperCase();
      if(!fromChat) iris?.saved(message, doc.id);
      return { id: doc.id, message };
    } catch (e) {
      if(fromChat) throw e;
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  const iris = useIrisSave(async () => {
    if (busy) throw Error('Ya estoy guardando el documento.');
    return (await save(true))!;
  }, true);
  const title = quote ? 'Adjudicar cotización' : 'Preparar pedido';
  const fields = (<>
      <SourceAssistant flow={quote?'COT_ORC':'ORC_PED'} context={[id,revision,qty,reference]} lines={lines.map(l=>({
        id:l.id,name:l.productName,unit:l.unit==='KG'?'KG':'UNIT',remaining:l.quantityBase-l.allocatedBase
      }))} apply={(edit,selection)=>{if(selection)setQty(selection);if(edit.reference)setReference(edit.reference);}}/>
      {quote && (
        <label className="field">
          Número de OC del cliente
          <input maxLength={100} value={reference} onChange={(e) => setReference(e.target.value)} />
        </label>
      )}
      <table>
        <thead>
          <tr>
            <th>Producto</th>
            <th>{quote?'Por adjudicar':'Por asignar'}</th>
            <th>{quote ? 'Adjudicar' : 'Pedir'}</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.id}>
              <td><strong>{l.productName}</strong><small>{[l.sku,l.presentation].filter(Boolean).join(' · ')}</small></td>
              <td>
                {formatStock(l.quantityBase - l.allocatedBase, l.unit === 'KG' ? 'KG' : 'UNIT')}
              </td>
              <td>
                <input
                  disabled={busy || l.allocatedBase >= l.quantityBase}
                  aria-label={'Cantidad de ' + l.productName}
                  inputMode="decimal"
                  placeholder="0"
                  value={qty[l.id] ?? ''}
                  onChange={(e) => setQty({ ...qty, [l.id]: e.target.value })}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {error && <p role="alert">{error}</p>}
      <button className="button primary" disabled={busy} onClick={() => void save()}>
        {quote ? 'Generar ORC' : 'Generar pedido'}
      </button>
    </>);
  if(iris) return <section className="allocation-dialog"><h2>{title}</h2>{fields}</section>;
  return <Dialog wide className="allocation-dialog" title={title} onClose={onClose} busy={busy}>{fields}</Dialog>;
}
