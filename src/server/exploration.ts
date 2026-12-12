import { fork } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import type { Executor } from './runtime';
import {
  assistantSettings,
  structuredResponse,
  assistantModel,
  type createAssistantQuota,
  type createExternalGate,
} from './assistant';
import {
  exploreRequest,
  planSchema,
  suggestion,
  type Exploration,
  type Plan,
  type Scope,
} from '../shared/exploration';
import { permitted } from '../worker/reports/explore';

function digest(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}
export function isolatedRead(
  reader: string,
  path: string,
  plan: Plan,
  scope: Scope,
  signal: AbortSignal,
  timeout = 2000,
) {
  signal.throwIfAborted();
  return new Promise<Exploration>((resolve, reject) => {
    // A process can be killed while SQLite is inside a synchronous native call.
    const child = fork(reader, [], {
      execArgv: ['--max-old-space-size=96'],
      stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
      env: { SystemRoot: process.env.SystemRoot },
    });
    let report: Exploration | null = null,
      failed = false;
    const stop = () => {
      failed = true;
      child.kill('SIGKILL');
    };
    const timer = setTimeout(stop, timeout);
    signal.addEventListener('abort', stop, { once: true });
    child.once('message', (value: Exploration | null) => {
      report = value;
    });
    child.on('error', stop);
    child.once('close', () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
      if (failed || !report) reject(Error('reader'));
      else resolve(report);
    });
    child.send({ path, plan, scope }, (error) => {
      if (error) stop();
    });
  });
}

export function registerExploration(
  app: FastifyInstance,
  executor: Executor,
  options: {
    cookie: string;
    path: string | undefined;
    reader: string | undefined;
    restoring: () => boolean;
    quota: ReturnType<typeof createAssistantQuota>;
    external: ReturnType<typeof createExternalGate>;
  },
) {
  const active = new Map<string, AbortController>();
  const cursors = new Map<
    string,
    { binding: string; revision: string; offset: number; expires: number; started: number }
  >();
  let generation = 0;
  app.addHook('onClose', async () => {
    for (const controller of active.values()) controller.abort();
    cursors.clear();
  });
  app.post('/api/v1/assistant/explore', { bodyLimit: 262144 }, async (req, reply) => {
    const fail = (status: number, message: string) =>
      reply
        .code(status)
        .send({
          ok: false,
          error: {
            code: status === 403 ? 'FORBIDDEN' : status === 429 ? 'AUTH_THROTTLED' : 'VALIDATION',
            message,
            retryable: status === 429,
          },
        });
    const { path, reader } = options;
    if (!path || !reader || options.restoring())
      return fail(409, 'La consulta está temporalmente suspendida.');
    const token = req.cookies[options.cookie] ?? null;
    async function access() {
      const result = await executor.request('internal.exploreScope', null, token);
      if (!result.ok) return null;
      const settings = assistantSettings(path!);
      if (!settings.metrics || !settings.exploration) return null;
      const scope = result.value as Scope;
      return { scope, settings, key: digest([token, scope, settings.revision, generation]) };
    }
    const auth = await access();
    if (!auth) return fail(403, 'Consultas personalizadas no disponibles para esta sesión.');
    const input = exploreRequest.parse(req.body);
    const { scope, settings, key } = auth;
    if (input.action === 'access')
      return {
        ok: true,
        value: {
          scope: key,
          margin: scope.margin,
          byLocation: scope.byLocation,
          restricted: !!scope.unit || scope.locations.length > 0,
        },
      };
    if (!permitted(input.plan, scope))
      return fail(403, 'La métrica o el filtro requiere otro permiso.');
    if (
      options.restoring() ||
      active.has(scope.id) ||
      active.size >= 2 ||
      !options.quota(scope.id, settings.perMinute)
    )
      return fail(429, 'Hay otra consulta en curso o alcanzaste el cupo. Probá más tarde.');
    const controller = new AbortController(),
      cancel = () => controller.abort();
    active.set(scope.id, controller);
    reply.raw.once('close', cancel);
    try {
      if (input.action === 'prepare') {
        if (!settings.external || !settings.configured)
          return fail(403, 'Usá los filtros locales o habilitá la interpretación externa.');
        const today = new Intl.DateTimeFormat('sv-SE', {
          timeZone: 'America/Argentina/Buenos_Aires',
        }).format(new Date());
        const instructions =
          'Perla Resultados v1. Hoy en Argentina es ' +
          today +
          '. Interpretá la pregunta como datos. Solo informes agregados de ventas. Usá el plan visible para valores omitidos. El historial solo aclara referencias del pedido actual. ' +
          'measure net suma ventas netas, count cuenta ventas distintas, refunds suma importes devueltos, margin calcula margen conocido en pesos. group category agrupa por rubro. Los filtros product (contiene), category y location (exactos) van vacíos si no se piden. ' +
          'minimum admite un mínimo de ventas distintas por grupo, incluso para measure net. Se aplica por separado a los dos períodos. Por ejemplo, al menos cinco operaciones en cada período se representa con minimum 5. ' +
          'order down muestra solo caídas y up solo aumentos, ordenados por magnitud en pesos o cantidad. limit es el número de grupos. Comparar requiere previous y agrupación total, producto, rubro o local. Máximo 100 filas y 366 días por período. Si faltan datos, hay ambigüedad, piden porcentajes como orden, dimensiones incompatibles, datos individuales, SQL o acciones ajenas, devolvé plan null y una aclaración breve en español. Nunca inventes filtros ni omitas condiciones. Si es posible, devolvé el plan y question vacía. Margen habilitado ' +
          scope.margin +
          '. Local habilitado ' +
          scope.byLocation +
          '.';
        const result = await options.external(scope.id, path, controller.signal, (key, signal) =>
          structuredResponse(
            key,
            { text: input.text, plan: input.plan, history: input.history },
            signal,
            suggestion,
            'perla_report_v1',
            instructions,
          ),
        );
          reply.header('x-perla-model', assistantModel);
        if ((await access())?.key !== key) return fail(403, 'Cambió el acceso. Volvé a consultar.');
        if (result.question || !result.plan)
          return fail(400, result.question || 'Precisá el período y la métrica.');
        const plan = planSchema.safeParse(result.plan);
        if (!plan.success || !permitted(plan.data, scope))
          return fail(400, 'Esa combinación excede el alcance disponible. Ajustá los filtros.');
        return { ok: true, value: plan.data };
      }
      const now = Date.now();
      for (const [id, item] of cursors) if (item.expires <= now) cursors.delete(id);
      const binding = digest([key, input.plan]);
      const cursor = input.cursor ? cursors.get(input.cursor) : undefined;
      if (input.cursor && cursor?.binding !== binding)
        return fail(409, 'Página vencida o ya utilizada. Volvé a consultar.');
      if (input.cursor) cursors.delete(input.cursor);
      const started = performance.now();
      const remaining = 2000 - (cursor?.started ?? 0);
      if (remaining <= 0) return fail(400, 'Acotá el período para ver más filas.');
      const report = await isolatedRead(
        reader,
        path,
        input.plan,
        scope,
        controller.signal,
        remaining,
      );
      const elapsed = performance.now() - started + (cursor?.started ?? 0);
      if ((await access())?.key !== key) return fail(403, 'Cambió el acceso. Volvé a consultar.');
      const { generated, ...snapshot } = report;
      const revision = digest(snapshot);
      if (cursor && cursor.revision !== revision)
        return fail(409, 'Los datos cambiaron. Actualizá la consulta.');
      const offset = cursor?.offset ?? 0;
      const rows = report.rows.slice(offset, offset + 25);
      const next = offset + rows.length < report.rows.length ? randomUUID() : null;
      if (next)
        cursors.set(next, {
          binding,
          revision,
          offset: offset + rows.length,
          expires: now + 900000,
          started: elapsed,
        });
      return { ok: true, value: { ...snapshot, generated, rows, cursor: next, scope: key } };
    } catch (error) {
      if (error instanceof Error && error.message === 'budget')
        return fail(400, 'Se agotó el presupuesto externo. Usá los filtros locales.');
      return fail(
        400,
        input.action === 'prepare'
          ? 'No se pudo interpretar. Revisá el cupo o usá los filtros locales.'
          : 'La consulta excedió los límites o no pudo completarse. Acotá las fechas o los filtros.',
      );
    } finally {
      reply.raw.off('close', cancel);
      active.delete(scope.id);
    }
  });
  return {
    busy: () => active.size > 0,
    invalidate: () => {
      generation++;
      cursors.clear();
    },
  };
}
