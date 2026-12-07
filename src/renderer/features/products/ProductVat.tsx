import { useState } from 'react';
import { formatMoney, moneyInput, parseArs } from '../../../domain/values';
import { splitVat, withVat, vatOptions, vatLabel } from '../../../shared/vat';
import type { Product } from '../../../shared/catalog';
import './product-vat.css';

function cents(text: string) {
  try {
    return parseArs(text);
  } catch {
    return null;
  }
}
export function ProductPrice({ product: p }: { product: Product }) {
  const id = p.vatRateId;
  return (
    <>
      <strong>{formatMoney(p.priceCents)}</strong>
      <small className="vat-caption">
        {id == null
          ? 'IVA sin definir'
          : formatMoney(splitVat(p.priceCents, id).base) + ' sin IVA · ' + vatLabel(id)}
      </small>
    </>
  );
}
export function ProductVat({ product, unit }: { product: Product | null; unit: string }) {
  const [rate, setRate] = useState<number | null>(product?.vatRateId ?? null);
  const [amount, setAmount] = useState({
    net: false,
    text: product ? moneyInput(product.priceCents) : '',
  });
  const value = cents(amount.text);
  const gross = amount.net && value !== null && rate !== null ? withVat(value, rate) : value;
  const parts = gross === null || rate === null ? null : splitVat(gross, rate);
  const finalText = amount.net ? (gross === null ? '' : moneyInput(gross)) : amount.text;
  const netText = amount.net ? amount.text : parts ? moneyInput(parts.base) : '';
  return (
    <div className="vat-editor">
      <label className="field">
        IVA
        <select
          name="vatRateId"
          value={rate ?? ''}
          onChange={(e) => {
            if (!e.target.value) setAmount({ net: false, text: finalText });
            setRate(e.target.value ? Number(e.target.value) : null);
          }}
        >
          <option value="">Sin definir</option>
          {vatOptions.map(([id]) => (
            <option key={id} value={id}>
              {vatLabel(Number(id))}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Precio sin IVA
        <input
          inputMode="decimal"
          required={rate !== null}
          disabled={rate === null}
          placeholder={rate === null ? 'Elegí IVA' : '0,00'}
          value={netText}
          onChange={(e) => setAmount({ net: true, text: e.target.value })}
        />
      </label>
      <label className="field">
        Precio final
        <input
          name="price"
          aria-label="Precio de venta"
          required
          inputMode="decimal"
          placeholder="0,00"
          value={finalText}
          onChange={(e) => setAmount({ net: false, text: e.target.value })}
        />
      </label>
      <output className="vat-summary">
        {parts ? 'IVA incluido ' + formatMoney(parts.tax) : 'IVA pendiente'} ·{' '}
        {unit === 'KG' ? 'Por kilo' : 'Por unidad'}
      </output>
    </div>
  );
}
