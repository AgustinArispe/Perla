import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useQueryClient } from '@tanstack/react-query';
import type { FeatureFlags } from '../../../shared/features';
import { deliveryNoteFeatures, type DeliveryNoteKind } from '../../../shared/delivery-notes';
import type { Plan } from '../../../shared/exploration';
import { metricFor } from '../../../shared/assistant';
import { productInstruction } from '../../../shared/document-assistant';
import { purchaseText, type RecipeReport, type ReportId } from '../../../shared/report-recipes';
import type { ReferenceGroup, ReferenceTerm } from '../../../shared/reference-lookup';
import { irisContextLimit, type IrisHistory, type IrisResponse } from '../../../shared/iris';
import { normalizeSearch, quantityInput } from '../../../domain/values';
import { errorMessage } from '../../api';
import { webValue } from '../../web-client';
import { Icon } from '../../components/Icon';
import { useAssistantStatus } from '../settings/AssistantSettingsPanel';
import { CommercialOrdersPanel, type Detail } from '../commercial-orders/CommercialOrdersPanel';
import { AllocateDocument } from '../commercial-orders/AllocateDocument';
import { plannedSource, sourceKey } from '../commercial-orders/StockOrigin';
import { dispatchSources, orcCircuit } from './circuit';
import { DispatchOrder } from '../commercial-orders/DispatchOrder';
import { CreateNote } from '../delivery-notes/DeliveryNotesPage';
import { SupplierQuotations } from '../purchases/SupplierQuotations';
import type { Seed } from '../purchases/PurchaseProposal';
import {
  IrisChoice,
  IrisEditor,
  type IrisOption,
  type EditorAction,
  type EditorEdit,
} from './editor';
import {
  clean,
  documentCommand,
  monthPeriod,
  references,
  reportText,
  saveCommand,
  type Code,
} from './intent';
import { endpoint, monthly, ReportBoard, sales, summarize, type Report } from './Reports';
import './iris.css';

type Props = {
  enabled: FeatureFlags;
  areas: string[];
  reports: boolean;
  canBuy: boolean;
  onOpenOrder: (id: string) => void;
};
type Editor = {
  code: Code;
  source?: Detail;
  kinds?: DeliveryNoteKind[];
  key: string;
  notes?: number[];
};
type Board = Report | { kind: 'buy'; seed: Seed | null; importing: boolean; key: string } | null;
type Message = { text: string; mine: boolean; choices?: IrisOption[]; model?: string };
const names = {
  ORC: 'orden de compra del cliente',
  COT: 'cotización',
  PED: 'pedido',
  REM: 'remito',
};
const examples = {
  ORC: 'Prepará una ORC',
  COT: 'Armá una cotización',
  PED: 'Creá un pedido',
  REM: 'Nuevo remito',
};
const help =
  'Pedime una consulta de ventas, una búsqueda o un documento. Por ejemplo, «Prepará una ORC con 2 kg de tomate».';
const unavailable = 'Esa herramienta está desactivada o requiere otro permiso.';
const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
    new Date(),
  );

export default function IrisPage({ enabled, areas, reports, canBuy, onOpenOrder }: Props) {
  const { data: status, isError } = useAssistantStatus();
  const client = useQueryClient();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [board, setBoard] = useState<Board>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [chart, setChart] = useState(false);
  const [focusBoard, setFocusBoard] = useState(false);
  const [activity, setActivity] = useState(0);
  const edit = useRef<EditorEdit | null>(null);
  const save = useRef<EditorAction | null>(null);
  const pending = useRef<((clear?: boolean) => boolean) | null>(null);
  const circuit = useRef<ReturnType<typeof orcCircuit>>(null);
  const resume = useRef(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const recent = useRef<Partial<Record<'ORC' | 'PED', string>>>({});
  const modelUsed = useRef<string | undefined>(undefined);
  const markModel = (model: string) => {
    modelUsed.current = model;
  };
  const metrics = !!status?.metrics && reports;
  const allowed: Record<Code, boolean> = {
    ORC: !!status?.orc && areas.includes('ORC'),
    COT: !!status?.quotes && areas.includes('Presupuestos'),
    PED: !!status?.ped && areas.includes('Pedidos de clientes'),
    REM: !!status?.rem && areas.includes('Remitos de salida'),
  };
  const codes = (Object.keys(allowed) as Code[]).filter((code) => allowed[code]);
  const offers = canBuy && areas.includes('COT proveedor');
  const suggestions = [
    ...(allowed.ORC ? [examples.ORC] : []),
    ...(metrics && status?.exploration
      ? ['Graficá las ventas por día', 'Mostrame ventas por producto en tabla']
      : []),
    ...(offers ? ['Comparar cotizaciones de proveedores'] : []),
    ...codes.filter((code) => code !== 'ORC').map((code) => examples[code]),
    ...(metrics ? ['¿Cuánto vendí hoy?'] : []),
  ];
  const showEditor = !!editor && !board;
  function say(message: string, mine = false, choices?: IrisOption[]) {
    const model = mine ? undefined : modelUsed.current;
    setMessages((current) => {
      const next = [
        ...current,
        { text: message, mine, ...(model ? { model } : {}), ...(choices ? { choices } : {}) },
      ];
      let queries = 0;
      for (let i = next.length - 1; i >= 0; i--) {
        if (next[i]!.mine && ++queries > irisContextLimit) {
          const first = next.findIndex((item, index) => index > i && item.mine);
          return next.slice(first);
        }
      }
      return next;
    });
  }
  const history: IrisHistory = messages.slice(-2 * (irisContextLimit - 1)).map((message) => ({
    role: message.mine ? 'user' : 'assistant',
    text: message.text.slice(0, 1200),
  }));
  async function editDraft(instruction: string) {
    if (!edit.current) throw Error('Abrí un borrador para editar.');
    const result = await edit.current(instruction, history, markModel);
    if (circuit.current) resume.current = true;
    return result;
  }
  function reset() {
    recent.current = {};
    circuit.current = null;
    resume.current = false;
    generation.current++;
    inFlight.current = false;
    setBoard(null);
    setMessages([]);
    setText('');
    setChart(false);
    setBusy(false);
    setEditor(null);
    setFocusBoard(false);
  }
  function discard() {
    return (
      !((editor && (save.current || editor.code === 'REM')) || board?.kind === 'buy') ||
      window.confirm('¿Cerrar el trabajo de la pizarra? Se perderán los cambios sin guardar.')
    );
  }
  useEffect(() => {
    const timer = setTimeout(reset, 900000);
    window.addEventListener('pagehide', reset);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', reset);
    };
  }, [activity, messages, board, text]);
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, busy]);
  useEffect(() => {
    if (board?.kind !== 'sales') return;
    let live = true;
    const verify = async () => {
      const access = await webValue<{ scope: string }>(endpoint, 'POST', {
        action: 'access',
      }).catch(() => null);
      if (live && board.page.scope !== access?.scope) reset();
    };
    const timer = setInterval(() => void verify(), 30000);
    window.addEventListener('focus', verify);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener('focus', verify);
    };
  }, [board]);
  async function run(action: (check: () => void) => Promise<string>, question?: string) {
    if (inFlight.current) return;
    const id = ++generation.current;
    const check = () => {
      if (generation.current !== id) throw Error('Consulta vencida.');
    };
    modelUsed.current = undefined;
    inFlight.current = true;
    setBusy(true);
    if (question) {
      say(question, true);
      setText('');
    }
    try {
      const answer = await action(check);
      check();
      if (answer) say(answer);
      if (resume.current && circuit.current) {
        resume.current = false;
        say(await continueCircuit(check));
      }
    } catch (e) {
      if (generation.current === id) {
        setFocusBoard(false);
        if (e instanceof IrisChoice) say(e.prompt, false, e.choices);
        else say(errorMessage(e));
      }
    } finally {
      if (generation.current === id) {
        inFlight.current = false;
        setBusy(false);
        if (question && document.activeElement === document.body) input.current?.focus();
      }
    }
  }
  function show(next: Board, draw = false) {
    if (
      board?.kind === 'buy' &&
      next !== board &&
      !window.confirm('¿Cerrar Compras? Se perderán los cambios sin guardar.')
    )
      throw Error('Conservé la propuesta de compra.');
    setBoard(next);
    setChart(draw);
    setFocusBoard(true);
  }
  function buy(seed: Seed | null, importing = false) {
    if (!offers) throw Error(unavailable);
    show({ kind: 'buy', seed, importing, key: crypto.randomUUID() });
  }
  async function recipe(
    id: ReportId,
    question: string,
    check: () => void,
    locationId?: string,
    draw = false,
  ) {
    if (!metrics) throw Error(unavailable);
    const list = purchaseText(question);
    const data = await webValue<RecipeReport>('/assistant/recipes', 'POST', {
      recipe: id,
      month: today().slice(0, 7),
      percent: id === 'margin' && question.includes('porcentaje'),
      locationId,
      list,
    });
    check();
    if (id === 'buy') {
      buy({ items: data.items ?? [], pins: {}, limit: 12, split: false, deadline: '' });
      return 'Revisá las cantidades y elegí las cotizaciones para calcular la compra.';
    }
    const points = data.values?.map((value, i) => ({
      value,
      label: data.rows[i]![0]!,
      display: data.rows[i]![1]!,
    }));
    const report: Report = { kind: 'rows', data, ...(points ? { points } : {}) };
    show(report, draw);
    return summarize(report);
  }
  async function lookup(terms: ReferenceTerm[]) {
    if (!allowed.COT) throw Error(unavailable);
    return webValue<ReferenceGroup[]>('/assistant/references', 'POST', { terms });
  }
  async function showReferences(terms: ReferenceTerm[], check: () => void) {
    const groups = await lookup(terms);
    check();
    const rows = groups.flatMap((g) =>
      g.matches.length
        ? g.matches.map((m) => [
            g.kind + ' ' + g.query,
            m.label,
            m.evidence + (g.more ? ' · Hay más coincidencias' : ''),
          ])
        : [[g.kind + ' ' + g.query, g.restricted ? 'Acceso restringido' : 'Sin resultados', '']],
    );
    show({
      kind: 'rows',
      data: {
        source: 'Referencias',
        note: 'Hasta cinco coincidencias por búsqueda.',
        headers: ['Búsqueda', 'Resultado', 'Detalle'],
        rows,
      },
    });
    return groups.length === 1
      ? 'Te dejé el resultado de la búsqueda en la pizarra.'
      : 'Revisé ' + groups.length + ' búsquedas.';
  }
  async function openDocument(
    { code, instruction, source }: NonNullable<ReturnType<typeof documentCommand>>,
    check: () => void,
    savedOrcId?: string,
    replace = false,
  ) {
    if (!allowed[code]) throw Error(unavailable);
    if (!replace && showEditor && editor.code === code && !source && edit.current && instruction) {
      show(null);
      return editDraft(instruction);
    }
    if (!replace && !savedOrcId && editor && board?.kind !== 'buy' && !discard())
      return 'Conservé el trabajo de la pizarra.';
    const next: Editor = { key: crypto.randomUUID(), code };
    if (source || savedOrcId) {
      const kind = code === 'ORC' ? 'COT' : code === 'PED' ? 'ORC' : 'PED';
      if (code === 'COT' || kind !== (source?.kind ?? 'ORC') || !allowed[kind])
        throw Error('Revisá el tipo y la referencia del documento de origen.');
      let originId = savedOrcId;
      if (source && !originId) {
        const group = (await lookup([{ kind, query: source.query }]))[0];
        check();
        if (group?.matches.length !== 1 || group.more)
          throw Error('Necesito una referencia de origen única. Buscá el documento por código.');
        originId = group.matches[0]!.id;
      }
      const detail = await webValue<Detail>(
        (kind === 'COT' ? '/commercial-quotes/' : '/commercial-orders/') + originId,
      );
      check();
      const doc = detail.document;
      if (
        kind === 'PED'
          ? !enabled.PARTIAL_DELIVERIES ||
            !detail.plan ||
            !['CONFIRMED', 'PARTIAL'].includes(doc.status) ||
            !detail.lines.some((l) => l.quantityBase > l.deliveredBase)
          : doc.status !== 'ACCEPTED' ||
            !!doc.associatedOrderId ||
            !doc.customerId ||
            !detail.lines.some((l) => l.quantityBase > l.allocatedBase)
      )
        throw Error('Revisá el estado, el cliente y el saldo del documento de origen.');
      next.source = detail;
    } else if (code === 'REM') {
      const scope = normalizeSearch(instruction);
      const selected = scope.includes('entrada')
        ? 'PURCHASE'
        : scope.includes('traslado')
          ? 'TRANSFER'
          : scope.includes('salida')
            ? 'SALE'
            : null;
      next.kinds = (['SALE', 'PURCHASE', 'TRANSFER'] as const).filter(
        (k) => (!selected || selected === k) && enabled[deliveryNoteFeatures[k]],
      );
      if (!next.kinds.length) throw Error(unavailable);
    }
    flushSync(() => {
      if (replace) {
        setBoard(null);
        setFocusBoard(true);
      } else show(null);
      setEditor(next);
    });
    if (code === 'REM' && !source)
      return 'Elegí la operación de origen. Después podés indicarme quién recibe y la dirección.';
    if (instruction && edit.current) return editDraft(instruction);
    return code === 'ORC'
      ? 'Completá el cliente, el número de OC y los productos. Podés dictármelos en el chat o editarlos en la pizarra.'
      : 'Abrí el borrador de ' + names[code] + '. Indicame qué querés completar.';
  }
  async function explore(plan: Plan, draw: boolean, check: () => void) {
    if (!metrics || !status?.exploration) throw Error(unavailable);
    const report = await sales(plan);
    check();
    show(report, draw);
    return summarize(report);
  }
  async function continueCircuit(check: () => void, omit = false) {
    const job = circuit.current;
    if (!job) return '';
    if (!save.current) {
      circuit.current = null;
      throw Error('Abrí la ORC en la pizarra para continuar.');
    }
    if (pending.current?.() && !omit) {
      throw new IrisChoice(
        'Todavía quedan productos por resolver. Elegí una variante o continuá con los renglones cargados.',
        [
          ...(messages.at(-1)?.choices ?? []),
          { label: 'Continuar sin pendientes', message: 'Continuá sin los productos pendientes' },
        ],
      );
    }
    if (omit) pending.current?.(true);
    if (job.reference) {
      if (!edit.current) throw Error(unavailable);
      await edit.current('OC: ' + job.reference, history, markModel);
      check();
      // Let the editor register the updated reference before calling its save action.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      check();
      job.reference = '';
    }
    const saved = await save.current();
    check();
    circuit.current = null;
    resume.current = false;
    if (!job.ped) {
      recent.current.ORC = saved.id;
      return saved.message;
    }
    recent.current.ORC = saved.id;
    say(saved.message);
    let stage = 'preparar el PED';
    try {
      await openDocument(
        { code: 'PED', instruction: 'Todo el saldo', source: null },
        check,
        saved.id,
        true,
      );
      check();
      if (!job.remit)
        return 'Preparé el PED con el saldo de esa ORC. Podés revisarlo en la pizarra.';
      if (!save.current) throw Error('El editor del PED todavía no está disponible.');
      // Paint the populated PED before proceeding to the next document.
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      check();
      stage = 'guardar el PED';
      const order = await save.current();
      check();
      recent.current.PED = order.id;
      say(order.message);
      const read = () => webValue<Detail>('/commercial-orders/' + order.id);
      let detail = await read();
      check();
      stage = 'confirmar el PED';
      const sources = dispatchSources(detail);
      await webValue('/commercial-orders/confirm', 'POST', {
        id: order.id,
        expectedRevision: detail.document.revision,
        sources,
      });
      detail = await read();
      check();
      stage = 'emitir el remito';
      const notes: number[] = [];
      while (detail.lines.some((line) => line.quantityBase > line.deliveredBase)) {
        const snapshot = detail;
        const plan = snapshot.plan;
        const recipient = snapshot.document.customerName;
        if (!plan || !recipient) throw Error('El PED requiere un origen y un destinatario.');
        const remaining = snapshot.lines.filter((line) => line.quantityBase > line.deliveredBase);
        const origin = plannedSource(plan, remaining[0]!.id);
        const items = remaining
          .filter((line) => sourceKey(plannedSource(plan, line.id)) === sourceKey(origin))
          .map((line) => ({
            lineId: line.id,
            quantityBase: line.quantityBase - line.deliveredBase,
          }));
        flushSync(() => setEditor({ key: crypto.randomUUID(), code: 'REM', source: snapshot }));
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        );
        check();
        const result = await webValue<{ note: { number: number } }>(
          '/commercial-orders/deliver',
          'POST',
          {
            orderId: order.id,
            expectedRevision: snapshot.document.revision,
            operationKey: crypto.randomUUID(),
            locationId: origin.locationId,
            recipient,
            items,
          },
        );
        check();
        notes.push(result.note.number);
        say('Remito emitido · ' + result.note.number);
        detail = await read();
        check();
        if (detail.document.revision <= snapshot.document.revision)
          throw Error('El PED no actualizó su saldo.');
      }
      setEditor({ key: crypto.randomUUID(), code: 'REM', notes });
      void client.invalidateQueries({ queryKey: ['delivery-notes'] });
      return 'Terminé. La ORC quedó guardada y el PED quedó remitido.';
    } catch (error) {
      check();
      return 'La ORC quedó guardada. Me detuve al ' + stage + '. ' + errorMessage(error);
    }
  }
  async function ask(question: string, check: () => void): Promise<string> {
    if (!status) throw Error(unavailable);
    const q = clean(question);
    if (!status.external || !status.configured)
      throw Error('Luna no está disponible. Verificá la configuración del asistente.');
    const tools = [
      'ayuda',
      'pizarra',
      ...codes.filter((code) => !showEditor || editor.code !== code || !edit.current),
      ...(showEditor && edit.current ? ['editar'] : []),
      ...(metrics
        ? [
            'mensual',
            'today',
            'stock',
            'expiry',
            'margin',
            'expenses',
            'balances',
            'pending',
            ...(status.exploration ? ['ventas'] : []),
          ]
        : []),
      ...(offers ? ['buy', 'compras'] : []),
      ...(allowed.COT ? ['referencias'] : []),
    ];
    const route = await webValue<IrisResponse>(
      '/assistant/iris',
      'POST',
      {
        text: question.trim(),
        board: board?.kind === 'sales' ? 'ventas' : board ? 'informe' : (editor?.code ?? 'vacia'),
        tools,
        history,
        visiblePlan: board?.kind === 'sales' ? board.plan : undefined,
        state: {
          pendingChoice: !!pending.current?.(),
          pendingCircuit: !!circuit.current,
          canSave: showEditor && !!save.current,
        },
      },
      markModel,
    );
    check();
    if (!tools.includes(route.tool)) throw Error(unavailable);
    if (route.tool === 'ayuda') return route.instruction || help;
    if (route.tool === 'editar' && edit.current) return editDraft(route.instruction || q);
    const routedText = route.instruction.trim() || q;
    if (route.tool === 'ventas') {
      if (!route.plan) throw Error(route.instruction || 'Precisá los filtros de la consulta.');
      return explore(route.plan, route.chart, check);
    }
    if (route.tool === 'mensual') {
      const metric = metricFor(routedText);
      if (!metric) throw Error('Precisá si querés ventas, rentabilidad o comparar ventas.');
      const report = await monthly(
        metric,
        monthPeriod(
          today(),
          /mes (?:pasado|anterior)/.test(normalizeSearch(routedText)),
        ).from.slice(0, 7),
        enabled.COSTS_MARGIN,
      );
      check();
      show(report, route.chart);
      return summarize(report);
    }
    if (route.tool === 'compras') {
      buy(null);
      return 'Elegí las ofertas que querés comparar.';
    }
    if (route.tool === 'referencias') {
      const requested = references(route.instruction);
      if (!requested) return 'Indicá el tipo y el nombre. Por ejemplo, «Buscá proveedor Norte».';
      return showReferences(requested.terms, check);
    }
    if (
      route.tool === 'ORC' ||
      route.tool === 'PED' ||
      route.tool === 'COT' ||
      route.tool === 'REM'
    ) {
      const explicit = documentCommand(q);
      return openDocument(
        explicit?.code === route.tool
          ? explicit
          : { code: route.tool, instruction: route.instruction, source: null },
        check,
      );
    }
    if (route.tool === 'editar') throw Error('Abrí un borrador para editar.');
    if (route.tool !== 'pizarra')
      return recipe(route.tool, routedText, check, undefined, route.chart);
    const { raw, question: subject, chart: draw, table } = reportText(q);
    if (/^(?:la )?orc (?:la )?guardaste$/.test(raw)) {
      const id = recent.current.ORC;
      if (!id) return 'En esta conversación todavía no guardé una ORC.';
      const detail = await webValue<Detail>('/commercial-orders/' + id);
      check();
      return (
        'La ORC quedó guardada · ' +
        (detail.document.customerReference ?? id.slice(0, 8).toUpperCase())
      );
    }
    const reference =
      /^(?:corresponde (?:el )?|(?:el )?numero (?:de )?oc (?:es )?)(\d+)(?: de oc)?$/.exec(
        raw,
      )?.[1];
    if (reference && showEditor && editor.code === 'ORC' && edit.current) {
      if (circuit.current) circuit.current.reference = '';
      return editDraft('OC: ' + reference);
    }
    const workflow = orcCircuit(q);
    if (workflow) {
      if (
        !allowed.ORC ||
        (workflow.ped && !allowed.PED) ||
        (workflow.remit && (!allowed.REM || !enabled.PARTIAL_DELIVERIES))
      )
        throw Error(unavailable);
      if (!workflow.draft && (!showEditor || editor.code !== 'ORC' || !save.current))
        throw Error('Abrí el borrador de ORC que querés guardar.');
      if (workflow.draft) {
        circuit.current = workflow;
        const prepared = await openDocument(workflow.draft, check, undefined, true);
        check();
        resume.current = false;
        return prepared + ' ' + (await continueCircuit(check));
      }
      circuit.current = workflow;
      return continueCircuit(check);
    }
    if (
      circuit.current &&
      (/^continua sin los productos pendientes[.!]?$/.test(raw) ||
        (/^(si|dale|confirmo)$/.test(raw) &&
          messages
            .at(-1)
            ?.choices?.some(
              (option) => option.message === 'Continuá sin los productos pendientes',
            )))
    )
      return continueCircuit(check, true);
    const command = saveCommand(q);
    if (command) {
      if (!editor || board || !save.current)
        throw Error('Para guardar, abrí el borrador de ORC, COT o PED en la pizarra.');
      const target = command[1];
      if (
        target &&
        target !== 'documento' &&
        !{
          ORC: ['orden', 'orc'],
          PED: ['ped', 'pedido'],
          COT: ['cotizacion', 'cot', 'presupuesto'],
          REM: [] as string[],
        }[editor.code].includes(target)
      )
        throw Error('El documento visible es otro. Revisá qué querés guardar.');
      const saved = await save.current();
      if (editor.code === 'ORC' || editor.code === 'PED') recent.current[editor.code] = saved.id;
      return saved.message;
    }
    if (/^(?:no |todavia no |aun no ).*guard/.test(raw)) return 'El borrador sigue en la pizarra.';
    if (/^(hola|buenas|ayuda|que podes hacer|que haces|hola iris)$/.test(raw)) return help;
    if (/^(gracias|muchas gracias|perfecto|listo)$/.test(raw)) return '¡De nada!';
    if (/^(limpia|borra|vacia)(me)? (?:toda )?(?:la )?pizarra$/.test(raw)) {
      circuit.current = null;
      resume.current = false;
      setEditor(null);
      setBoard(null);
      return 'Limpié la pizarra.';
    }
    if (
      editor &&
      /^(volver|volve|retoma|mostrame)( a| al| la| el| mi| a la)* (orc|cot|ped|rem|borrador|documento|orden|cotizacion|pedido|remito)$/.test(
        raw,
      )
    ) {
      show(null);
      return 'Volví al documento.';
    }
    if (
      board &&
      board.kind !== 'buy' &&
      (draw || table) &&
      /^(grafico|tabla|filas|barras|graficame|grafica|graficamelo|eso|esto)$/.test(subject)
    ) {
      if (draw && board.kind === 'rows' && !board.points?.length)
        throw Error(
          'Estas filas se muestran como tabla. Para un gráfico pedime una métrica de ventas.',
        );
      setChart(draw);
      return draw ? 'Te lo muestro en barras.' : 'Acá están las filas.';
    }
    if (/\b(select|insert|update|delete|drop|alter|pragma|truncate)\b/i.test(raw))
      return 'Describime la métrica y los filtros en palabras. Puedo consultar hasta 100 grupos de ventas.';
    if (
      /\b(proveedores?|ofertas?)\b/.test(raw) &&
      /\b(compara|comparar|comparame|importa|importar|carga|cargar|nueva|subir|excel|pdf|foto)\b/.test(
        raw,
      )
    ) {
      const importing = /import|carga|nueva|subir|excel|pdf|foto/.test(raw);
      buy(null, importing);
      return importing
        ? 'Elegí el archivo o pegá la oferta en la pizarra.'
        : 'Seleccioná las cotizaciones y pulsá Comparar ofertas.';
    }
    if (/^(propon[eé]|proponer|prepara|arma)( una)? compra$/.test(raw)) {
      buy({ items: [], pins: {}, limit: 12, split: false, deadline: '' });
      return 'Elegí los productos, el destino y las ofertas.';
    }
    const recentLookup =
      /^(?:busca(?:me)?|mostra(?:me)?|abri(?:me)?) (?:el |la )?(?:ultim[oa] )?(ped|pedido|orc|orden)(?: (?:que hiciste|que hicimos|que guardaste|de recien|recien|anterior))*$/.exec(
        raw,
      );
    if (recentLookup && /\b(?:recien|ultim[oa]|hiciste|hicimos|guardaste|anterior)\b/.test(raw)) {
      const code = /^(ped|pedido)$/.test(recentLookup[1]!) ? 'PED' : 'ORC';
      const id = recent.current[code];
      if (!id)
        return (
          'En esta conversación todavía no registré un ' +
          (code === 'ORC' ? 'documento ORC' : 'PED') +
          '. Si lo guardaste en otro chat, pasame su referencia.'
        );
      const detail = await webValue<Detail>('/commercial-orders/' + id);
      check();
      const doc = detail.document;
      show({
        kind: 'rows',
        data: {
          source: code + ' · ' + (doc.customerReference || doc.id.slice(0, 8).toUpperCase()),
          note: doc.customerName ?? '',
          headers: ['Artículo', 'Cantidad', 'Unidad'],
          rows: detail.lines.map((line) => [
            line.productName,
            quantityInput(line.quantityBase, line.unit === 'KG' ? 'KG' : 'UNIT'),
            line.unit === 'KG' ? 'kg' : 'un.',
          ]),
        },
      });
      return 'Encontré el ' + code + ' guardado en esta conversación.';
    }
    const ref = references(q);
    if (
      ref &&
      (/^(busca|encontra|mostrame)/.test(raw) ||
        ref.terms.length > 1 ||
        (!documentCommand(q) && !(showEditor && raw.startsWith('cliente '))))
    ) {
      return showReferences(ref.terms, check);
    }
    if (
      editor?.code === 'ORC' &&
      edit.current &&
      /^(?:us[aá]\s|(?:bueno[,\s]+)?(?:agreg[aá]|carg[aá]) (?:el resto|lo que (?:puedas|encuentres))\b)/iu.test(
        q,
      )
    ) {
      show(null);
      return editDraft(q);
    }
    if (showEditor && editor.code === 'ORC' && edit.current) {
      if (/^\d+$/.test(raw) && messages.at(-1)?.text.includes('Indicá el número de OC del cliente'))
        return editDraft('OC: ' + raw);
      const combined =
        /^(?:pon[eé](?:le)?|agreg[aá])\s+(?:el\s+)?cliente\s+([^,;]+)[,;]\s*(.+)$/iu.exec(q);
      if (combined) {
        const items = productInstruction(combined[2]!.trim());
        if (items) return editDraft('Cliente: ' + combined[1]!.trim() + '; ' + items);
      }
      const customer =
        /^(?:agreg[aá]|pon[eé]|cambi[aá])\s+(?:el\s+)?cliente(?:\s+a la orc)?\s*:?\s+(.+)$/iu.exec(
          q,
        )?.[1];
      if (customer && !/^(?:ese|el mismo|el que|al que)\b/i.test(customer))
        return editDraft('Cliente: ' + customer);
      const products = productInstruction(q);
      if (products) return editDraft(products);
      if (/\b(?:para ese cliente|al que esta puesto|el mismo cliente)\b/.test(raw))
        return 'Sigo trabajando sobre la ORC abierta con el cliente seleccionado.';
    }
    const doc = documentCommand(q);
    if (doc) return openDocument(doc, check);
    if (
      showEditor &&
      edit.current &&
      /^(?:\d|agreg|suma|pone|cambia|modifica|quita|saca|elimina|cliente|oc\b|referencia|recibe|direccion|todo el saldo|nota|observaciones|para |vigencia|condiciones)/.test(
        raw,
      )
    )
      return editDraft(
        editor.code === 'ORC' || editor.code === 'PED'
          ? documentCommand(editor.code + ' ' + q.replace(/^cliente\s+/i, 'Cliente: '))
              ?.instruction || q
          : q,
      );
    if (editor?.code === 'REM' && !board && !edit.current)
      return 'Elegí la operación de origen en la pizarra antes de completar el remito.';
    return 'Para esa acción, precisá qué querés hacer con la pizarra.';
  }
  function send(value: string) {
    const message = value.trim();
    if (!message || !status || busy) return;
    void run((check) => ask(message, check), message);
  }
  function closeEditor() {
    setEditor(null);
    setFocusBoard(false);
    void client.invalidateQueries({ queryKey: ['commercial-documents'] });
    void client.invalidateQueries({ queryKey: ['commercial-detail'] });
  }
  const source = editor?.source;
  const tools = {
    edit,
    save,
    pending,
    saved: (message: string, id: string) => {
      if (editor?.code === 'ORC' || editor?.code === 'PED') recent.current[editor.code] = id;
      say(message);
    },
  };
  return (
    <div
      className={'iris-space' + (focusBoard ? ' iris-view-board' : '')}
      onInput={() => setActivity(Date.now())}
      onClick={() => setActivity(Date.now())}
    >
      <div className="iris-mobile">
        <button onClick={() => setFocusBoard(false)} aria-pressed={!focusBoard}>
          Chat
        </button>
        <button onClick={() => setFocusBoard(true)} aria-pressed={focusBoard}>
          Pizarra
        </button>
      </div>
      <section className="iris-board" aria-label="Pizarra de Iris" aria-busy={busy}>
        {(editor || board) && (
          <div className="iris-actions">
            {editor && board && (
              <button
                disabled={busy}
                onClick={() => {
                  if (board.kind !== 'buy' || discard()) setBoard(null);
                }}
              >
                Volver a {editor.code}
              </button>
            )}
            <button
              disabled={busy}
              onClick={() => {
                circuit.current = null;
                resume.current = false;
                setBoard(null);
                setEditor(null);
              }}
            >
              <Icon name="close" size={16} />
              Limpiar pizarra
            </button>
          </div>
        )}
        <div className="iris-scroll" inert={busy}>
          {editor && (
            <div hidden={!!board} key={editor.key} className="iris-work">
              <IrisEditor.Provider value={tools}>
                {editor.notes ? (
                  <section className="iris-paper">
                    <h2>Remitos emitidos</h2>
                    <ul>
                      {editor.notes.map((number) => (
                        <li key={number}>Remito {number}</li>
                      ))}
                    </ul>
                  </section>
                ) : source ? (
                  <div className="iris-paper">
                    <small>
                      Origen · {source.document.customerReference || source.document.id.slice(0, 8)}{' '}
                      · {source.document.customerName}
                    </small>
                    {editor.code === 'REM' && source.plan ? (
                      <DispatchOrder
                        inline
                        orderId={source.document.id}
                        plan={source.plan}
                        revision={source.document.revision}
                        lines={source.lines}
                        customerName={source.document.customerName}
                        customerId={source.document.customerId}
                        onClose={closeEditor}
                        onIssued={() => {
                          closeEditor();
                          say('Remito emitido.');
                        }}
                      />
                    ) : (
                      <AllocateDocument
                        quote={editor.code === 'ORC'}
                        id={source.document.id}
                        revision={source.document.revision}
                        lines={source.lines}
                        onClose={closeEditor}
                        onCreated={closeEditor}
                      />
                    )}
                  </div>
                ) : editor.code === 'REM' ? (
                  <div className="iris-paper">
                    <CreateNote
                      inline
                      available={editor.kinds!}
                      onClose={closeEditor}
                      onCreated={(note) => {
                        closeEditor();
                        say('Remito emitido · ' + note.number);
                        void client.invalidateQueries({ queryKey: ['delivery-notes'] });
                      }}
                    />
                  </div>
                ) : (
                  <CommercialOrdersPanel
                    onOpenOrc={() => setEditor({ ...editor, code: 'ORC' })}
                    onKindChange={(kind) =>
                      setEditor({ ...editor, code: kind === 'QUOTE' ? 'COT' : 'PED' })
                    }
                    initialKind={editor.code === 'COT' ? 'QUOTE' : 'ORDER'}
                    customerOrder={editor.code === 'ORC'}
                    quotationsEnabled={allowed.COT}
                    ordersEnabled={editor.code === 'ORC' ? allowed.ORC : allowed.PED}
                    reservationsEnabled={enabled.STOCK_RESERVATIONS}
                    deliveriesEnabled={enabled.PARTIAL_DELIVERIES}
                    lotsEnabled={enabled.LOTS}
                    advancesEnabled={enabled.CUSTOMER_ADVANCES}
                  />
                )}
              </IrisEditor.Provider>
            </div>
          )}
          {board?.kind === 'buy' ? (
            <div className="iris-work iris-paper" key={board.key}>
              <SupplierQuotations
                canCompare={offers}
                initial={board.seed}
                startEditing={board.importing}
                onOpenOrder={onOpenOrder}
              />
            </div>
          ) : (
            board && (
              <ReportBoard
                report={board}
                chart={chart}
                toggle={() => setChart(!chart)}
                more={() =>
                  void run(async (check) => {
                    if (board.kind !== 'sales' || !board.page.cursor) return '';
                    const next = await sales(board.plan, board);
                    check();
                    setBoard(next);
                    return '';
                  })
                }
                location={(id) => void run((check) => recipe('stock', '', check, id))}
                propose={offers ? (ids) => buy({ source: { kind: 'minimum', ids } }) : undefined}
              />
            )
          )}
        </div>
      </section>
      <aside className="iris-chat" aria-label="Chat con Iris">
        <header>
          <span className="iris-mark" aria-hidden="true" />
          <h1>Iris</h1>
          <button
            disabled={busy}
            aria-label="Nuevo chat"
            title="Nuevo chat"
            onClick={() => {
              if (discard()) reset();
            }}
          >
            <Icon name="plus" size={19} />
            Nuevo chat
          </button>
        </header>
        <div className="iris-log" role="log" ref={log}>
          {!messages.length && (
            <div className="iris-start">
              <h2>¿Qué hacemos hoy?</h2>
              {suggestions.slice(0, 4).map((s) => (
                <button key={s} onClick={() => send(s)}>
                  {s}
                  <Icon name="arrow" size={18} />
                </button>
              ))}
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={m.mine ? 'iris-user' : 'iris-reply'}>
              {!m.mine && <span className="iris-mark" aria-hidden="true" />}
              <div>
                <p>{m.text}</p>
                {!m.mine && (
                  <small className="iris-provenance">
                    {m.model ? m.model + ' · Interpretación' : 'Perla · Procesamiento local'}
                  </small>
                )}
                {m.choices?.length && i === messages.length - 1 ? (
                  <div className="iris-choices" role="group" aria-label="Elegir producto">
                    {m.choices.map((option) => (
                      <button
                        key={option.message ?? option.label}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          if (option.message) send(option.message);
                          else {
                            setText(option.prefill ?? '');
                            input.current?.focus();
                          }
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          {busy && (
            <div role="status" className="iris-reply">
              <span className="iris-mark" />
              Procesando…
            </div>
          )}
          {isError && <p role="alert">No pude cargar la configuración de Iris.</p>}
        </div>
        <form
          className="iris-compose"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <textarea
            ref={input}
            aria-label="Mensaje para Iris"
            placeholder="Escribile a Iris…"
            rows={3}
            maxLength={1200}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(text);
              }
            }}
          />
          <div>
            <small>Enter para enviar</small>
            <button aria-label="Enviar mensaje" disabled={!status || busy || !text.trim()}>
              <Icon name="arrow" size={23} />
            </button>
          </div>
        </form>
        <small className="iris-privacy">
          Últimas 20 consultas · 15 min de inactividad
          {status?.external && status.configured ? ' · Interpretación con GPT-6 Luna' : ''}
        </small>
      </aside>
    </div>
  );
}
