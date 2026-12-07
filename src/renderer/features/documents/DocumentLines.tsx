import { Fragment, type ReactNode } from 'react';
import { formatStock } from '../../../domain/inventory';
import { formatMoney } from '../../../domain/values';
import './document-lines.css';

type Item = {
  id: string;
  name: string;
  origin?: string;
  sku?: string | undefined;
  unit: string;
  quantity: number;
  price: number | null;
  total?: number;
  attributes?: Record<string, ReactNode>;
  actions?: ReactNode;
};

export function DocumentLines({
  items,
  purchase = false,
  total,
}: {
  items: Item[];
  purchase?: boolean;
  total?: number;
}) {
  const priceLabel = purchase ? 'Costo estimado' : 'Precio unitario';
  const columns = [...new Set(items.flatMap((item) => Object.keys(item.attributes ?? {})))];
  const amounts = items.map((item) => {
    if (item.total !== undefined) return item.total;
    if (item.price === null) return null;
    const amount = BigInt(item.quantity) * BigInt(item.price);
    return Number(item.unit === 'KG' ? (amount + 500n) / 1000n : amount);
  });
  const sum =
    total ??
    (amounts.includes(null) ? null : amounts.reduce<number>((acc, value) => acc + (value ?? 0), 0));
  const priced = items.some((item) => item.price !== null);
  const width = 2 + columns.length + (priced ? 2 : 0);
  return (
    <div className="document-lines">
      <table aria-label="Productos del documento">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            {columns.map((label) => (
              <th key={label}>{label}</th>
            ))}
            {priced && (
              <>
                <th>{priceLabel}</th>
                <th>Importe</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <Fragment key={item.id}>
              <tr>
                <td>
                  <strong>{item.name}</strong>
                  {item.sku && <small>{item.sku}</small>}
                  {item.origin && <small>{item.origin}</small>}
                </td>
                <td data-label="Cantidad">
                  {formatStock(item.quantity, item.unit === 'KG' ? 'KG' : 'UNIT')}
                </td>
                {columns.map((label) => (
                  <td key={label} data-label={label}>
                    {item.attributes?.[label] ?? '—'}
                  </td>
                ))}
                {priced && (
                  <>
                    <td data-label={priceLabel}>
                      {item.price === null ? '—' : formatMoney(item.price)}
                    </td>
                    <td data-label="Importe">
                      {amounts[index] == null ? '—' : formatMoney(amounts[index]!)}
                    </td>
                  </>
                )}
              </tr>
              {item.actions && (
                <tr className="line-actions">
                  <td colSpan={width}>{item.actions}</td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
      {priced && (
        <div className="line-total">
          <span>{purchase ? 'Total estimado' : 'Total'}</span>
          <strong>{sum === null ? 'Costo incompleto' : formatMoney(sum)}</strong>
        </div>
      )}
    </div>
  );
}
