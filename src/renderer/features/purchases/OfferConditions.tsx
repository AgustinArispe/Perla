import { parseArs, parseQuantity } from '../../../domain/values';
import { OfferTerms } from '../../../shared/supplier-offers';
export const defaultHeader = {
  validUntil: '',
  delivery: '',
  tax: '',
  freight: '',
  payment: '',
  minimumOrder: '',
};
export type Header = typeof defaultHeader;
export const defaultLine = {
  pack: '',
  minimum: '',
  available: '',
  discount: '',
  charge: '',
  tiers: '',
  evidence: '',
};
export type Conditions = typeof defaultLine;
export function termsOf(
  header: Header,
  lines: { product: { productId: string; unit: 'KG' | 'UNIT' }; conditions?: Conditions }[],
) {
  const parsed = OfferTerms.safeParse({
    validUntil: header.validUntil || null,
    freight: header.freight.trim() ? parseArs(header.freight) : null,
    taxBps: header.tax === '' ? null : Number(header.tax),
    payment: header.payment,
    minimumOrder: parseArs(header.minimumOrder || '0'),
    lines: Object.fromEntries(
      lines.map(({ product, conditions = defaultLine }) => {
        const qty = (raw: string) => parseQuantity(raw, product.unit);
        const tiers = conditions.tiers.trim()
          ? conditions.tiers.split(';').map((pair) => {
              const [from, price, extra] = pair.split('=');
              if (!from || !price || extra !== undefined)
                throw Error('Escribí cada escala como cantidad=precio.');
              return { from: qty(from), price: parseArs(price) };
            })
          : [];
        return [
          product.productId,
          {
            pack: conditions.pack ? qty(conditions.pack) : 1,
            minimum: conditions.minimum ? qty(conditions.minimum) : 1,
            available: conditions.available ? qty(conditions.available) : null,
            discountBps: parseArs(conditions.discount || '0'),
            charge: parseArs(conditions.charge || '0'),
            tiers,
            evidence: conditions.evidence,
          },
        ];
      }),
    ),
  });
  if (!parsed.success)
    throw Error('Revisá vigencia, cantidades, descuentos y escalas progresivas de la oferta.');
  return parsed.data;
}
export function HeaderFields({
  value,
  onChange,
}: {
  value: Header;
  onChange: (value: Header) => void;
}) {
  const field = (key: keyof Header, label: string, type = 'text') => (
    <label>
      {label}
      <input
        type={type}
        value={value[key]}
        maxLength={160}
        onChange={(e) => onChange({ ...value, [key]: e.target.value })}
      />
    </label>
  );
  return (
    <div className="offer-terms offer-fields">
      {field('validUntil', 'Válida hasta', 'date')}
      {field('delivery', 'Entrega prevista', 'date')}
      {field('freight', 'Flete final ($)')}
      {field('minimumOrder', 'Pedido mínimo ($)')}
      <label>
        Impuestos
        <select value={value.tax} onChange={(e) => onChange({ ...value, tax: e.target.value })}>
          <option value="">Sin informar</option>
          <option value="0">Precio final</option>
          <option value="1050">Agregar 10,5 %</option>
          <option value="2100">Agregar 21 %</option>
          <option value="2700">Agregar 27 %</option>
        </select>
      </label>
      {field('payment', 'Condición de pago')}
    </div>
  );
}
export function LineFields({
  name,
  value = defaultLine,
  onChange,
}: {
  name: string;
  value: Conditions | undefined;
  onChange: (value: Conditions) => void;
}) {
  const labels = {
    pack: 'Cantidad por bulto',
    minimum: 'Cantidad mínima',
    available: 'Disponible',
    discount: 'Descuento (%)',
    charge: 'Cargo final ($)',
    tiers: 'Escalas · ej. 10=95; 20=90',
  };
  return (
    <details className="offer-terms">
      <summary>Condiciones de {name}</summary>
      <div className="offer-fields">
        {(Object.keys(labels) as (keyof typeof labels)[]).map((key) => (
          <label key={key}>
            {labels[key]}
            <input
              value={value[key]}
              maxLength={240}
              onChange={(e) => onChange({ ...value, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {value.evidence && <small>Texto de origen · {value.evidence}</small>}
    </details>
  );
}
