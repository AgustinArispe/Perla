import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  DocumentIntent,
  directFlow,
  emptyEdit,
  family,
  selectedQuantities,
  type DocumentFlow,
  type DocumentEdit,
  type SourceLine,
} from '../../../shared/document-assistant';
import { moneyInput, normalizeSearch, parseQuantity } from '../../../domain/values';
import type { EditorLine } from '../../../shared/quote-workspace';
import type { Customer } from '../../../shared/customers';
import { api, unwrap, errorMessage } from '../../api';
import { webRequest } from '../../web-client';
import { useAssistantStatus } from '../settings/AssistantSettingsPanel';
import '../assistant.css';

import { productMatches } from './product-match';
import { IrisChoice, useIrisEdit, useIrisPending } from '../iris/editor';

import type { IrisHistory } from '../../../shared/iris';

const normalizeCode = (value: string) => normalizeSearch(value).replace(/[\s-]+/g, '');
type Preview = {
  rows: string[];
  apply: () => void;
  pending?: { stamp: string; edit: DocumentEdit; choice: ProductChoice | QuantityChoice };
  added?: number;
  nextStamp?: string;
};
class ProductChoice extends IrisChoice {
  constructor(
    readonly product: string,
    readonly options: { sku: string; name: string }[],
  ) {
    super(
      options.length
        ? '¿Cuál elegís para «' +
            product +
            '»? Respondé «Usá» seguido del código: ' +
            options.map((option) => option.sku + ' (' + option.name + ')').join(' · ')
        : 'No encontré «' + product + '». Podés pedirme que agregue el resto.',
      [
        ...options.map((option) => {
          const dimensions = /^(.*?)\s+(\d+(?:\s*[x×]\s*\d+){1,2})(.*)$/iu.exec(option.name);
          const label = dimensions
            ? dimensions[2]!.replace(/\s*[x×]\s*/giu, ' × ') + ' · ' + dimensions[1] + dimensions[3]
            : option.name;
          const repeated = options.some(
            (other) =>
              other.sku !== option.sku &&
              normalizeSearch(other.name).replace(/\s*[x×]\s*(?=\d)/g, 'x') ===
                normalizeSearch(option.name).replace(/\s*[x×]\s*(?=\d)/g, 'x'),
          );
          return {
            label: repeated ? label + ' · ' + option.sku : label,
            message: 'Usá ' + option.sku,
          };
        }),
        { label: 'Otro producto', prefill: 'Usá ' },
      ],
      options.length ? '¿Cuál elegís para «' + product + '»?' : undefined,
    );
  }
}
function alternativeProduct(choice: string) {
  const stock = /\b(?:del stock|en stock|con stock)\b/iu.test(choice);
  const name = choice.replace(
    /\s+(?:busc[aá]\s+)?(?:algun[oa]\s+)?(?:del stock|en stock|con stock)$/iu,
    '',
  );
  const any = /^(?:alg[uú]n|alguna|cualquier)\s+/iu.test(name);
  return (
    (stock ? 'en stock ' : '') +
    (any ? 'cualquier ' : '') +
    name.replace(/^(?:alg[uú]n|alguna|cualquier)\s+/iu, '').trim()
  );
}
class QuantityChoice extends IrisChoice {
  constructor(
    readonly product: string,
    readonly sku: string,
    name: string,
    unit: 'KG' | 'UNIT',
  ) {
    super(
      '¿Cuánto querés agregar de ' +
        name +
        '? Indicá la cantidad ' +
        (unit === 'KG' ? 'en kg.' : 'en unidades.'),
      [],
    );
  }
}
const labels = {
  customer: 'Cliente',
  recipient: 'Recibe',
  address: 'Dirección',
  reference: 'Referencia',
  note: 'Observaciones',
  location: 'Depósito',
};
function headerRows(edit: DocumentEdit) {
  return (Object.keys(labels) as (keyof typeof labels)[])
    .filter((k) => edit[k])
    .map((k) => labels[k] + ' · ' + edit[k]);
}
const examples: Record<DocumentFlow, string> = {
  ORC: 'Cliente: Almacén Sur; OC: 452; 2 kg de tomate',
  COT_ORC: 'OC: 452; 2 kg de línea 1',
  PED: 'Prepará 2 kg de tomate',
  CAJA: 'Cliente: Ana; 2 kg de tomate',
  ORC_PED: 'Todo el saldo',
  PED_RESERVA: 'Todo el saldo; depósito: Principal',
  PED_REM: '2 kg de línea 1; recibe: Ana',
  SALE: 'Recibe: Ana; dirección: San Martín 450',
  PURCHASE: 'Proveedor: Almacén Sur; referencia: R-452',
  TRANSFER: 'Recibe: Depósito Norte; nota: Turno mañana',
};
function Assistant({
  flow,
  stamp,
  names,
  prepare,
  customerSelected,
}: {
  flow: DocumentFlow;
  stamp: string;
  names: string[];
  prepare: (edit: DocumentEdit, applyResolved?: boolean) => Promise<Preview> | Preview;
  customerSelected?: boolean;
}) {
  const status = useAssistantStatus();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [proposal, setProposal] = useState<(Preview & { stamp: string }) | null>(null);
  const controller = useRef<AbortController | null>(null);
  const pendingChoice = useRef<{
    stamp: string;
    edit: DocumentEdit;
    choice: ProductChoice | QuantityChoice;
  } | null>(null);
  useEffect(() => () => controller.current?.abort(), [controller]);
  useEffect(() => {
    const timer = setTimeout(() => {
      controller.current?.abort();
      setText('');
      setProposal(null);
      setError('');
      setBusy(false);
    }, 900000);
    return () => clearTimeout(timer);
  }, [text, proposal, controller]);
  async function interpret(
    instruction = text,
    direct = false,
    history?: IrisHistory,
    onModel?: (model: string) => void,
  ) {
    const request = new AbortController();
    controller.current = request;
    setBusy(true);
    setError('');
    setProposal(null);
    let edit: DocumentEdit | undefined;
    try {
      const pending = pendingChoice.current;
      const choice = /^us[aá](?:\s+el\s+c[oó]digo)?\s+(.+?)[.!]?$/iu.exec(instruction)?.[1];
      const partial =
        /^(?:bueno[,\s]+)?(?:agreg[aá]|carg[aá]) (?:el resto|lo que (?:puedas|encuentres))\b/iu.test(
          instruction,
        );
      const quantity =
        /^(?:pon[eé]\s+)?(\d+(?:,\d{1,3})?)(?:\s+(kg|kilos?|unidades?|bolsas?))?[.!]?$/iu.exec(
          instruction,
        );
      const addition =
        /^(?:agreg[aá]|sum[aá]|pon[eé]|carg[aá])\s+(?:(?:el|la|los|las)\s+)?([^\d:;,\n]+?)[.!]?$/iu.exec(
          instruction,
        );
      if (
        direct &&
        pending?.stamp === stamp &&
        pending.choice instanceof QuantityChoice &&
        quantity
      ) {
        const unit = quantity[2] ? (/^k/iu.test(quantity[2]) ? 'KG' : 'UNIT') : 'unknown';
        const requested = pending.choice;
        edit = {
          ...pending.edit,
          changes: pending.edit.changes.map((change) =>
            change.product === requested.product && change.quantity === ''
              ? { ...change, product: requested.sku, quantity: quantity[1]!, unit }
              : change,
          ),
        };
      } else if (direct && (choice || partial)) {
        if (pending?.stamp !== stamp)
          throw Error('El borrador cambió o no tiene productos pendientes.');
        const code =
          choice &&
          (pending.choice instanceof ProductChoice
            ? (pending.choice.options.find(
                (option) => normalizeCode(option.sku) === normalizeCode(choice),
              )?.sku ?? alternativeProduct(choice))
            : alternativeProduct(choice));
        edit = {
          ...pending.edit,
          changes: pending.edit.changes.flatMap((change) =>
            change.action === 'add' && change.product === pending.choice.product
              ? code
                ? [{ ...change, product: code }]
                : []
              : [change],
          ),
        };
      } else if (
        direct &&
        directFlow(flow) &&
        addition &&
        !/^(?:cliente|referencia|el resto|lo que)\b/iu.test(addition[1]!)
      ) {
        edit = {
          ...emptyEdit(),
          changes: [{ action: 'add', product: addition[1]!.trim(), quantity: '', unit: 'unknown' }],
        };
      } else {
        edit = DocumentIntent.parse(
          unwrap(
            await webRequest(
              '/assistant/document',
              'POST',
              {
                flow,
                text: instruction,
                lines: names.map((n) => n.slice(0, 160)),
                customerSelected,
                history,
              },
              request.signal,
              onModel,
            ),
          ),
        );
      }
      if (direct && !choice && !partial && !quantity && pending?.stamp === stamp) {
        const previous = pending.edit.changes.filter(
          (item) => !edit!.changes.some((change) => change.product === item.product),
        );
        if (edit.changes.every((change) => change.action === 'add'))
          edit = { ...edit, changes: [...edit.changes, ...previous] };
      }
      const omitted = partial && pending ? [pending.choice.product] : [];
      let preview: Preview;
      for (;;) {
        if (partial && !edit.changes.length && !edit.customer && !edit.reference && !edit.note)
          throw Error('Quedan productos por precisar: ' + omitted.join(', ') + '.');
        try {
          preview = await prepare(edit, direct && !partial);
          break;
        } catch (failure) {
          if (!partial || !(failure instanceof ProductChoice || failure instanceof QuantityChoice))
            throw failure;
          omitted.push(failure.product);
          edit = {
            ...edit,
            changes: edit.changes.filter((change) => change.product !== failure.product),
          };
        }
      }
      request.signal.throwIfAborted();
      pendingChoice.current = null;
      if (
        direct &&
        !choice &&
        !partial &&
        pending?.stamp === stamp &&
        preview.nextStamp &&
        edit.changes.some((change) => change.action !== 'add')
      ) {
        pendingChoice.current = { ...pending, stamp: preview.nextStamp };
      }
      if (direct) {
        // Iris can immediately save through callbacks that read the committed editor.
        flushSync(preview.apply);
        if (preview.pending) {
          pendingChoice.current = preview.pending;
          const { choice } = preview.pending;
          const added = preview.added
            ? 'Agregué ' + preview.added + (preview.added === 1 ? ' renglón. ' : ' renglones. ')
            : '';
          throw new IrisChoice(added + choice.prompt, choice.choices);
        }
        return omitted.length
          ? 'Actualicé el borrador. Quedaron por precisar: ' + omitted.join(', ') + '.'
          : 'Actualicé el borrador en la pizarra.';
      } else setProposal({ ...preview, stamp });
    } catch (e) {
      if (direct) {
        if ((e instanceof ProductChoice || e instanceof QuantityChoice) && edit)
          pendingChoice.current = { stamp, edit, choice: e };
        throw e;
      }
      if (!request.signal.aborted) setError(errorMessage(e));
    } finally {
      if (!request.signal.aborted) setBusy(false);
    }
  }
  useIrisPending((clear) => {
    if (clear) pendingChoice.current = null;
    return pendingChoice.current?.stamp === stamp;
  });
  const iris = useIrisEdit(async (instruction, history, onModel) => {
    return (await interpret(instruction, true, history, onModel))!;
  }, !!status.data?.[family(flow)]);
  if (iris || !status.data?.[family(flow)]) return null;
  return (
    <details className="perla-assistant">
      <summary>Preparar borrador con el asistente</summary>
      <label>
        ¿Qué querés preparar?
        <textarea
          disabled={busy}
          value={text}
          maxLength={1200}
          placeholder={examples[flow]}
          onChange={(e) => {
            setText(e.target.value);
            setProposal(null);
            setError('');
          }}
        />
      </label>
      <small>
        Ejemplo: {examples[flow]}. Para interpretar texto libre se pueden enviar el pedido y los
        nombres de las líneas a OpenAI.
      </small>
      <button
        type="button"
        className="button secondary"
        disabled={!text.trim() || busy}
        onClick={() => void interpret()}
      >
        {busy ? 'Preparando…' : 'Ver propuesta'}
      </button>
      {error && <p role="alert">{error}</p>}
      {proposal &&
        (proposal.stamp !== stamp ? (
          <p role="status">Cambió el documento. Volvé a preparar la propuesta.</p>
        ) : (
          <section aria-live="polite">
            <strong>Propuesta para el editor</strong>
            <ul>
              {proposal.rows.map((row, i) => (
                <li key={i}>{row}</li>
              ))}
            </ul>
            <button
              type="button"
              className="button primary"
              onClick={() => {
                proposal.apply();
                setProposal(null);
                setText('');
              }}
            >
              Aplicar al editor
            </button>
          </section>
        ))}
    </details>
  );
}
function match<T>(matches: T[], name: string, label: (t: T) => string) {
  const exact = matches.filter((v) => normalizeSearch(label(v)) === normalizeSearch(name));
  const rows = exact.length ? exact : matches;
  if (rows.length !== 1)
    throw Error(
      rows.length
        ? 'Hay varias coincidencias para «' + name + '». Precisá el nombre o el número de línea.'
        : 'No encontré «' + name + '».',
    );
  return rows[0]!;
}

export function DirectAssistant({
  flow,
  lines,
  customer,
  reference = '',
  note = '',
  apply,
}: {
  flow: 'ORC' | 'PED' | 'CAJA';
  lines: EditorLine[];
  customer: Customer | string | null;
  reference?: string;
  note?: string;
  apply: (
    lines: EditorLine[],
    customer: Customer | string | null,
    reference: string,
    note: string,
  ) => void;
}) {
  async function prepare(edit: DocumentEdit, applyResolved = false): Promise<Preview> {
    let party = customer;
    if (edit.customer)
      party =
        flow === 'CAJA'
          ? edit.customer
          : match(
              unwrap(
                await api().customers.search({ query: edit.customer, activeOnly: true, limit: 10 }),
              ).items,
              edit.customer,
              (c) => c.name,
            );
    const next = [...lines];
    const unresolved: DocumentEdit['changes'] = [];
    let firstChoice: ProductChoice | QuantityChoice | undefined;
    const incremental = applyResolved && edit.changes.every((change) => change.action === 'add');
    for (const change of edit.changes) {
      const name = change.product;
      if (change.action === 'add') {
        try {
          const stock = /^en stock /u.test(name);
          const { candidates: matched, any } = await productMatches(
            name.replace(/^en stock /u, ''),
            change.unit,
          );
          const candidates = stock
            ? (
                await Promise.all(
                  matched.slice(0, 10).map(async (product) => {
                    const balance = unwrap(await api().stock.get(product.id));
                    const required = change.quantity
                      ? parseQuantity(change.quantity, product.saleUnit)
                      : 1;
                    return (balance.quantityBase ?? 0) >= required ? product : null;
                  }),
                )
              ).filter((product) => product !== null)
            : matched;
          if (!candidates.length || (!any && candidates.length > 1))
            throw new ProductChoice(
              name,
              candidates.slice(0, 5).map(({ sku, name }) => ({ sku, name })),
            );
          const product = candidates[0]!;
          if (!change.quantity) {
            throw new QuantityChoice(name, product.sku, product.name, product.saleUnit);
          }
          verify(change.quantity, change.unit, product.saleUnit);
          next.push({
            lineId: crypto.randomUUID(),
            product,
            quantity: change.quantity,
            price: moneyInput(product.priceCents),
          });
        } catch (error) {
          if (!incremental || !(error instanceof ProductChoice || error instanceof QuantityChoice))
            throw error;
          firstChoice ??= error;
          unresolved.push(change);
        }
      } else {
        const ordinal = /^linea (\d+)$/.exec(normalizeSearch(name));
        const line = ordinal
          ? lines[Number(ordinal[1]) - 1]
          : match(
              lines.filter((l) => normalizeSearch(l.product.name).includes(normalizeSearch(name))),
              name,
              (l) => l.product.name,
            );
        const index = next.findIndex((l) => l.lineId === line?.lineId);
        if (!line || index < 0) throw Error('La línea indicada ya no está en el editor.');
        if (change.action === 'remove') next.splice(index, 1);
        else {
          verify(change.quantity, change.unit, line.product.saleUnit);
          next[index] = { ...next[index]!, quantity: change.quantity };
        }
      }
    }
    if (next.length > 100) throw Error('El máximo es de 100 líneas.');
    const rows = headerRows(edit);
    rows.push(
      ...next.map(
        (l) =>
          l.product.name +
          ' · ' +
          l.quantity +
          ' ' +
          (l.product.saleUnit === 'KG' ? 'kg' : 'un.') +
          ' · $ ' +
          l.price,
      ),
    );
    for (const line of lines)
      if (!next.some((l) => l.lineId === line.lineId)) rows.push('Se quita ' + line.product.name);
    const nextReference = edit.reference || reference;
    const nextNote = edit.note || note;
    return {
      rows,
      added: next.length - lines.length,
      nextStamp: JSON.stringify([flow, next, party, nextReference, nextNote]),
      ...(firstChoice
        ? {
            pending: {
              stamp: JSON.stringify([flow, next, party, nextReference, nextNote]),
              edit: { ...emptyEdit(), changes: unresolved },
              choice: firstChoice,
            },
          }
        : {}),
      apply: () => apply(next, party, nextReference, nextNote),
    };
  }
  return (
    <Assistant
      flow={flow}
      stamp={JSON.stringify([flow, lines, customer, reference, note])}
      names={lines.map((l) => l.product.name)}
      customerSelected={!!customer}
      prepare={prepare}
    />
  );
}
function verify(value: string, hint: string, unit: 'KG' | 'UNIT') {
  if (hint !== 'unknown' && hint !== unit)
    throw Error('La unidad solicitada difiere de la presentación.');
  if (parseQuantity(value, unit) <= 0) throw Error('La cantidad debe ser positiva.');
}

export function SourceAssistant({
  flow,
  context,
  lines = [],
  locations = [],
  apply,
}: {
  flow: Exclude<DocumentFlow, 'PED' | 'ORC' | 'CAJA'>;
  context: unknown;
  lines?: SourceLine[];
  locations?: { id: string; name: string }[];
  apply: (fields: DocumentEdit, qty: Record<string, string> | null, locationId?: string) => void;
}) {
  function prepare(edit: DocumentEdit) {
    const qty = selectedQuantities(lines, edit);
    const place = edit.location
      ? match(
          locations.filter((l) => normalizeSearch(l.name).includes(normalizeSearch(edit.location))),
          edit.location,
          (l) => l.name,
        )
      : null;
    const rows = headerRows({ ...edit, location: place?.name ?? '' });
    if (qty) {
      rows.push('Selección que quedará en este origen:');
      for (const l of lines)
        if (qty[l.id])
          rows.push(l.name + ' · ' + qty[l.id] + ' ' + (l.unit === 'KG' ? 'kg' : 'un.'));
    }
    return { rows, apply: () => apply(edit, qty, place?.id) };
  }
  return (
    <Assistant
      flow={flow}
      names={lines.map((l) => l.name)}
      stamp={JSON.stringify([flow, context, lines, locations])}
      prepare={prepare}
    />
  );
}
