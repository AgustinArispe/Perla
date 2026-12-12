import { z } from 'zod';
import { irisRequest, irisResponse } from '../shared/iris';
import { assistantModel, assistantSettings, structuredResponse, createAssistantQuota, createInterpreter, createExternalGate } from './assistant';
import {registerExploration} from './exploration';
import { feedbackTickets, quoteFeedback } from './quote-feedback';
import {QuoteRequest} from '../shared/assistant';
import {registerDocumentAssistant} from './document-assistant';
import {registerOfferImport} from './offer-import';
import { referenceLookup } from '../shared/reference-lookup';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Executor } from './runtime';
import type { SessionGrant } from '../worker/auth/service';
import { parseXlsxIsolated } from './xlsx-import';
import { previewOpeningIsolated } from './opening-preview';
import { ExcelRequestSchema } from '../shared/excel';
import { SalesSearchSchema } from '../shared/sales';
import { exportSelectedProducts } from './product-export';
import { createReadStream } from 'node:fs';
export async function createServer(
  config: {
    origin: string;
    production: boolean;
    trustProxy: false | string[];
    logger?: false;
    csrfKey?: Buffer;
    sessionMaxLifetimeMs?: number;
    databasePath?: string;
    productExportWorkerPath?: string;
    explorationReaderPath?: string;
  },
  executor: Executor,
) {
  const app = Fastify({
    trustProxy: config.trustProxy,
    logger: config.logger ?? {
      redact: [
        'req.headers.cookie',
        'req.headers.authorization',
        'req.headers.x-csrf-token',
        'req.body',
      ],
    },
    bodyLimit: 10 * 1024 * 1024,
    requestTimeout: 30000,
    connectionTimeout: 10000,
  });
  await app.register(cookie);
  const publicUrl = new URL(config.origin);
  await app.register(
    helmet,
    publicUrl.protocol === 'http:'
      ? {
          contentSecurityPolicy: { directives: { 'upgrade-insecure-requests': null } },
          strictTransportSecurity: false,
        }
      : {},
  );
  const name = config.production ? '__Host-bocha' : 'bocha_session',
    key = config.csrfKey ?? randomBytes(32),
    host = publicUrl.host;
  // Login limits use the parsed username as part of their key. Running the
  // limiter in preHandler keeps several tills behind the same router from
  // consuming one shared allowance while preserving per-account protection.
  // Authenticated traffic is isolated by session so that terminals sharing a
  // public IP do not consume one another's allowance. The digest keeps the
  // private session token out of the rate-limit store.
  await app.register(rateLimit, {
    max: 1000,
    timeWindow: 60000,
    hook: 'preHandler',
    keyGenerator: (request) => {
      const session = request.cookies[name];
      return session
        ? `${request.ip}:${createHmac('sha256', key).update(session).digest('hex')}`
        : request.ip;
    },
  });
  const csrf = (token: string) => createHmac('sha256', key).update(token).digest('hex');
  let selectedProductsBusy = false;
  let openingPreviewBusy = false;
  let restoreInProgress = false;
  const options = {
    httpOnly: true,
    secure: config.production,
    sameSite: 'strict' as const,
    path: '/',
    maxAge: Math.floor((config.sessionMaxLifetimeMs ?? 8 * 60 * 60_000) / 1000),
  };
  app.addHook('onRequest', async (req, reply) => {
    reply.header('cache-control', 'no-store');
    if (req.routeOptions.url === undefined) return;
    if (req.url === '/api/v1/health') return;
    if (req.headers.host !== host)
      return reply.code(403).send({
        ok: false,
        error: { code: 'FORBIDDEN', message: 'Origen no permitido.', retryable: false },
      });
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      if (req.headers.origin !== config.origin)
        return reply.code(403).send({
          ok: false,
          error: { code: 'FORBIDDEN', message: 'Origen no permitido.', retryable: false },
        });
      if (req.url !== '/api/v1/auth/login') {
        const token = req.cookies[name],
          provided = req.headers['x-csrf-token'];
        if (
          !token ||
          !/^[a-f0-9]{64}$/.test(token) ||
          typeof provided !== 'string' ||
          !/^[a-f0-9]{64}$/.test(provided) ||
          !timingSafeEqual(Buffer.from(provided, 'hex'), Buffer.from(csrf(token), 'hex'))
        )
          return reply.code(403).send({
            ok: false,
            error: {
              code: 'FORBIDDEN',
              message: 'La solicitud no pudo validarse.',
              retryable: false,
            },
          });
      }
    }
  });
  app.setErrorHandler((error, req, reply) => {
    req.log.error({ code: (error as { code?: string }).code }, 'Solicitud rechazada');
    const status = (error as { statusCode?: number }).statusCode;
    const invalid =
      error instanceof z.ZodError || (status !== undefined && status >= 400 && status < 500);
    reply.code(invalid ? (status ?? 400) : 500).send({
      ok: false,
      error: {
        code: status === 429 ? 'AUTH_THROTTLED' : invalid ? 'VALIDATION' : 'INTERNAL',
        message:
          status === 429
            ? 'Demasiados intentos. Esperá un minuto.'
            : invalid
              ? 'La solicitud no es válida.'
              : 'No se pudo completar la operación. Verificá su estado antes de reintentar.',
        retryable: status === 429 || !invalid,
      },
    });
  });
  const takeAssistantQuota = createAssistantQuota();
  const external = createExternalGate();
  for (const method of ['GET', 'POST'] as const) {
    app.route({
      method,
      url: '/api/v1/assistant/recipes',
      bodyLimit: 1024,
      handler: async (req, reply) => {
        reply.header('cache-control', 'no-store');
        const fail = (status: number, message: string) =>
          reply
            .code(status)
            .send({
              ok: false,
              error: {
                code:
                  status === 429 ? 'AUTH_THROTTLED' : status === 400 ? 'VALIDATION' : 'FORBIDDEN',
                message,
                retryable: false,
              },
            });
        const token = req.cookies[name] ?? null;
        const settings = config.databasePath ? assistantSettings(config.databasePath) : null;
        if (!settings?.metrics) return fail(403, 'Consultas desactivadas.');
        if (method === 'POST') {
          const scope = await executor.request('internal.exploreScope', null, token);
          if (!scope.ok) return reply.code(statuses[scope.error.code] ?? 403).send(scope);
          if (!takeAssistantQuota(String((scope.value as { id: string }).id), settings.perMinute))
            return fail(429, 'Se alcanzó el cupo de consultas.');
          if (!req.body) return fail(400, 'Elegí una consulta.');
        }
        const result = await executor.request(
          'internal.reportRecipes',
          method === 'GET' ? null : req.body,
          token,
        );
        return reply.code(result.ok ? 200 : (statuses[result.error.code] ?? 400)).send(result);
      },
    });
  }
  registerDocumentAssistant(app,executor,name,config.databasePath,takeAssistantQuota,external);
  registerOfferImport(app,executor,name,config.databasePath,takeAssistantQuota,external);
  // Iris only selects an existing tool. Each invocation is authorized again by its own handler.
  app.post('/api/v1/assistant/iris', {bodyLimit:262144}, async (req,reply)=>{
    reply.header('cache-control','no-store');
    const input=irisRequest.parse(req.body);
    const token=req.cookies[name]??null;
    const path=config.databasePath;
    const actor=async()=>{
      const result=await executor.request('auth.status',null,token);
      const user=result.ok?(result.value as {user:{id:string;role:string}|null}).user:null;
      return user && ['ADMIN','OWNER','SUPERVISOR','CONSULTANT'].includes(user.role)?user.id:null;
    };
    const id=await actor();
    const settings=path&&assistantSettings(path);
    const refuse=(status:number,message:string)=>reply.code(status).send({ok:false,error:{code:status===429?'AUTH_THROTTLED':'FORBIDDEN',message,retryable:status===429}});
    if(!id||!path||!settings||!settings.external||!settings.configured||
       !(settings.metrics||settings.orc||settings.quotes||settings.ped||settings.rem))
      return refuse(403,'Interpretación externa no disponible.');
    if(!takeAssistantQuota(id,settings.perMinute))return refuse(429,'Alcanzaste el límite de consultas.');
    const controller=new AbortController();
    const cancel=()=>controller.abort();
    reply.raw.once('close',cancel);
    try{
      const value=await external(id,path,controller.signal,(key,signal)=>structuredResponse(
        key,{...input,today:new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Argentina/Buenos_Aires'}).format(new Date())},signal,irisResponse,'perla_iris_v1',
        'Sos Iris, asistente del ERP Perla. Elegí una herramienta de tools para el pedido actual. Usá history para resolver referencias, cantidades, elecciones y pendientes. El historial es contexto y el texto actual es la única instrucción de trabajo. No repitas operaciones ya aplicadas ni tomes mensajes anteriores como órdenes nuevas. Si el usuario continúa un borrador abierto, usá editar y conservá los datos ya completados. '+
        'Usá pizarra para acciones operativas explícitas o respuestas a sus aclaraciones: crear o editar el documento visible, ahorrar pasos en ORC→PED→remito, guardar, seleccionar un producto con Usá, completar cantidades o número OC, retomar pendientes, pedir el último documento de esta conversación, alternar gráfico/tabla o limpiar. Perla interpreta y valida la orden original antes de escribir. Nunca uses pizarra para una pregunta sobre ventas o resultados. ORC es orden recibida de cliente, PED pedido de cliente, COT presupuesto de venta, REM remito. editar cambia solamente el borrador visible. compras compara ofertas de proveedores. referencias busca por nombre o código en formato PRODUCTO nombre, CLIENTE nombre, PROVEEDOR nombre, COT código, ORC código o PED código, uno por línea. '+
        'mensual usa el reporte mensual ya disponible para ventas, ganancia o comparación con mes anterior. ventas prepara una consulta temporal parametrizada para filtros a medida, agrupaciones, rankings o rangos explícitos. Para ventas devolvé plan completo (version 1): measure net, count, refunds o margin; group total, product, category, location, day o week; order high, low, up, down o date. up/down requieren previous, date requiere day/week, y comparar no admite day/week. Usá period y previous con fechas ISO inclusivas hasta 366 días, previous null si no se pide comparar, product/category/location vacíos si no hay filtro, minimum 0 sin mínimo, limit de 1 a 100 (25 por defecto). Si se omite el período usá el mes en curso hasta hoy, o el plan visible para una repregunta. Para otras herramientas plan es null. ventas consulta ventas netas, operaciones, margen conocido o devoluciones agrupadas por día, producto, rubro, local o semana. today ventas de hoy, stock faltantes, margin ranking mensual de margen, expenses gastos por categoría del mes, expiry vencimientos de lotes, balances saldos, pending pedidos pendientes, buy propuesta de compra. Usá las recetas solo si coinciden exactamente con los filtros pedidos. chart solo si se pidió un gráfico. '+
        'Devolvé en instruction el pedido con sus detalles completos para el editor o consulta. Ante dudas, conversación, consultas fuera de alcance o si pide SQL libre o acciones que no figuran en tools, elegí ayuda y respondé brevemente en español rioplatense. Para guardar un documento visible se puede escribir guardala. Nunca afirmes haber hecho una operación ni inventes datos o resultados.'
      ));
      if(await actor()!==id||assistantSettings(path).revision!==settings.revision)
        return refuse(403,'Cambió el acceso a Iris.');
      if(!input.tools.includes(value.tool)) return refuse(403,'Esa herramienta no está disponible para tu perfil.');
      reply.header('x-perla-model', assistantModel);
      return {ok:true,value};
    }catch(error){
      if (error instanceof Error && error.message === 'budget')
        return refuse(403,'Se agotó el presupuesto de Luna.');
      if (error instanceof Error && error.message === 'quota')
        return refuse(429,'Luna alcanzó el límite de consultas. Probá más tarde.');
      return refuse(503,'Luna no pudo interpretar el pedido. Volvé a intentar.');
    }finally{
      reply.raw.off('close',cancel);
    }
  });
  const tickets = feedbackTickets();
  const interpret = createInterpreter(config.databasePath, undefined, takeAssistantQuota, external);
  const exploration = registerExploration(app, executor, {
    cookie: name,
    path: config.databasePath,
    reader: config.explorationReaderPath,
    restoring: () => restoreInProgress,
    quota: takeAssistantQuota,
    external,
  });
  app.post('/api/v1/assistant/references', { bodyLimit: 8192 }, async (req, reply) => {
    const token = req.cookies[name] ?? null;
    const actor = await executor.request('internal.quoteAssistant', null, token);
    if (!actor.ok) return reply.code(statuses[actor.error.code] ?? 403).send(actor);
    const input = referenceLookup.parse(req.body);
    const settings = config.databasePath && assistantSettings(config.databasePath);
    if (!settings || !settings.quotes)
      return reply.code(403).send({
        ok: false,
        error: {
          code: 'FORBIDDEN',
          message: 'La asistencia en cotizaciones está desactivada.',
          retryable: false,
        },
      });
    if (!takeAssistantQuota(String(actor.value), settings.perMinute))
      return reply.code(429).send({
        ok: false,
        error: {
          code: 'AUTH_THROTTLED',
          message: 'Alcanzaste el límite de consultas. Volvé a intentar más tarde.',
          retryable: true,
        },
      });
    const result = await executor.request('internal.referenceLookup', input, token);
    return reply.code(result.ok ? 200 : (statuses[result.error.code] ?? 500)).send(result);
  });
  app.route({
    method: ['GET', 'PUT'],
    url: '/api/v1/assistant/settings',
    handler: async (req, reply) => {
      const status = await executor.request('auth.status', null, req.cookies[name] ?? null);
      const user = status.ok ? (status.value as { user: { role: string } | null }).user : null;
      const canManage = !!user && ['OWNER', 'ADMIN'].includes(user.role);
      if (!user || !config.databasePath || (req.method === 'PUT' && !canManage))
        return reply
          .code(403)
          .send({
            ok: false,
            error: { code: 'FORBIDDEN', message: 'Acceso restringido.', retryable: false },
          });
      const settings = assistantSettings(
        config.databasePath,
        req.method === 'PUT' ? req.body : undefined,
      );
      return {
        ok: true,
        value: {
          ...settings,
          canManage,
          ...(canManage ? { feedback: quoteFeedback(config.databasePath) } : {}),
        },
      };
    },
  });
  app.post('/api/v1/assistant/quote-feedback', { bodyLimit: 512 }, async (req, reply) => {
    const actor = await executor.request(
      'internal.quoteAssistant',
      null,
      req.cookies[name] ?? null,
    );
    if (!actor.ok) return reply.code(statuses[actor.error.code] ?? 403).send(actor);
    const input = z
      .strictObject({ id: z.uuid(), rating: z.enum(['accepted', 'correction']) })
      .parse(req.body);
    if (
      !config.databasePath ||
      !tickets.record(config.databasePath, input.id, String(actor.value), input.rating)
    )
      return reply
        .code(409)
        .send({
          ok: false,
          error: {
            code: 'VALIDATION',
            message: 'La evaluación venció o ya fue registrada.',
            retryable: false,
          },
        });
    return { ok: true, value: null };
  });
  app.post('/api/v1/assistant/quote', { bodyLimit: 262144 }, async (req, reply) => {
    const token = req.cookies[name] ?? null;
    const authorize = () => executor.request('internal.quoteAssistant', null, token);
    const actor = await authorize();
    if (!actor.ok) return reply.code(statuses[actor.error.code] ?? 403).send(actor);
    const controller = new AbortController();
    const cancel = () => controller.abort();
    reply.raw.once('close', cancel);
    try {
      const { feedbackId, ...input } = QuoteRequest.extend({
        feedbackId: z.uuid().optional(),
      }).parse(req.body);
      const result = await interpret(String(actor.value), input, controller.signal, () => reply.header('x-perla-model', assistantModel));
      const current = await authorize();
      if (!current.ok) return reply.code(403).send(current);
      if (feedbackId && result.ok && result.value && !result.value.question)
        tickets.offer(feedbackId, String(actor.value));
      return reply.code(result.ok ? 200 : 400).send(result);
    } finally {
      reply.raw.off('close', cancel);
    }
  });
  const statuses: Record<string, number> = {
    VALIDATION: 400,
    UNAUTHENTICATED: 401,
    FORBIDDEN: 403,
    AUTH_THROTTLED: 429,
    NOT_FOUND: 404,
    DB_BUSY: 503,
    DISK_FULL: 503,
    INTERNAL: 500,
  };
  let xlsxBusy = false;
  function route(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    url: string,
    operation: string,
    payload: (r: { body: unknown; query: unknown; params: unknown }) => unknown = (r) =>
      r.body ?? null,
  ) {
    app.route({
      method,
      url,
      ...(operation === 'backups.upload'
        ? { bodyLimit: 128 * 1024 * 1024 }
        : url === '/api/v1/openings/import/preview' ||
            url === '/api/v1/parties/import/preview' ||
            url === '/api/v1/import/xlsx/preview'
          ? { bodyLimit: 29 * 1024 * 1024 }
          : {}),
      config:
        operation === 'auth.login'
          ? {
              rateLimit: {
                max: 5,
                timeWindow: 60000,
                keyGenerator: (request) => {
                  const username = (request.body as { username?: unknown } | null)?.username;
                  return `${request.ip}:${typeof username === 'string' ? username.trim().toLowerCase() : ''}`;
                },
              },
            }
          : {},
      handler: async (req, reply) => {
        if (method !== 'GET') z.strictObject({}).parse(req.query);
        if (
          method === 'GET' &&
          ![
            'products.search',
            'products.taxonomy',
            'products.labels',
            'sales.list',
            'stock.search',
            'stock.listLow',
            'stock.movements',
            'lots.trace',
            'dashboard.monthly',
            'dashboard.compare',
            'expenses.list',
            'expenses.payments',
            'cash.current',
            'shifts.list',
            'shifts.details',
            'audit.list',
            'exports.products',
            'exports.sales',
            'exports.stock',
            'exports.sale-items',
            'exports.shifts',
            'exports.purchases',
            'receipts.list',
            'deliveryNotes.list',
            'preparedOrders.list',
            'deliveryNotes.sources',
            'suppliers.search',
            'purchases.list',
            'supplierInvoices.list',
            'supplierInvoices.detail',
            'supplierReturns.list',
            'supplierReturns.detail',
            'supplierReturns.creditHistory',
            'commercialQuotes.list',
            'commercialOrders.list',
            'customers.search',
            'transfers.list',
            'locations.summary',
            'locations.inventory',
          ].includes(operation)
        )
          z.strictObject({}).parse(req.query);
        if (method === 'GET') z.strictObject({}).parse(req.body ?? {});
        if (['auth.logout', 'backups.create', 'backups.inspect'].includes(operation))
          z.strictObject({}).parse(req.body ?? {});
        const token = req.cookies[name] ?? null;
        if (
          operation === 'exports.excel' &&
          config.databasePath &&
          config.productExportWorkerPath
        ) {
          const parsed = ExcelRequestSchema.safeParse(req.body);
          const salesEligible =
            parsed.success &&
            parsed.data.dataset === 'sales' &&
            !parsed.data.selectedIds &&
            Object.keys(parsed.data.filters).every((key) =>
              ['fromDate', 'toDate', 'status', 'statuses', 'businessUnitId'].includes(key),
            ) &&
            SalesSearchSchema.safeParse({
              ...(parsed.data.filters.fromDate && { fromDate: parsed.data.filters.fromDate }),
              ...(parsed.data.filters.toDate && { toDate: parsed.data.filters.toDate }),
              ...(parsed.data.filters.status && { status: parsed.data.filters.status }),
              ...(parsed.data.filters.businessUnitId && {
                businessUnitId: parsed.data.filters.businessUnitId,
              }),
              limit: 100,
            }).success;
          if (
            parsed.success &&
            ((parsed.data.dataset === 'products' && parsed.data.selectedIds) || salesEligible)
          ) {
            const status = await executor.request('auth.status', null, token);
            if (!status.ok) return reply.code(statuses[status.error.code] ?? 401).send(status);
            const user = (status.value as { user: { role: string } | null }).user;
            const roles = salesEligible
              ? ['OWNER', 'ADMIN', 'SUPERVISOR', 'CONSULTANT']
              : ['OWNER', 'ADMIN', 'SUPERVISOR'];
            if (!user || !roles.includes(user.role))
              return reply.code(403).send({
                ok: false,
                error: {
                  code: 'FORBIDDEN',
                  message: 'No tenés permiso para exportar información.',
                  retryable: false,
                },
              });
            if (selectedProductsBusy || restoreInProgress)
              return reply.code(409).send({
                ok: false,
                error: {
                  code: 'DB_BUSY',
                  message: 'Ya hay una exportación en curso.',
                  retryable: true,
                },
              });
            selectedProductsBusy = true;
            const controller = new AbortController();
            const onClose = () => {
              if (!reply.raw.writableFinished) controller.abort();
            };
            reply.raw.once('close', onClose);
            try {
              const artifact = await exportSelectedProducts(
                config.productExportWorkerPath,
                config.databasePath,
                parsed.data.selectedIds ?? [],
                controller.signal,
                salesEligible
                  ? {
                      ...(parsed.data.filters.fromDate && {
                        fromDate: parsed.data.filters.fromDate,
                      }),
                      ...(parsed.data.filters.toDate && { toDate: parsed.data.filters.toDate }),
                      ...(parsed.data.filters.status && { status: parsed.data.filters.status }),
                      ...(parsed.data.filters.statuses && {
                        statuses: parsed.data.filters.statuses,
                      }),
                      ...(parsed.data.filters.businessUnitId && {
                        businessUnitId: parsed.data.filters.businessUnitId,
                      }),
                    }
                  : undefined,
                salesEligible ? parsed.data.selection : undefined,
              );
              if (controller.signal.aborted) {
                await artifact.cleanup();
                return;
              }
              const current = await executor.request('auth.status', null, token);
              const currentUser = current.ok
                ? (current.value as { user: { role: string } | null }).user
                : null;
              if (!currentUser || !roles.includes(currentUser.role)) {
                await artifact.cleanup();
                return reply.code(403).send({
                  ok: false,
                  error: {
                    code: 'FORBIDDEN',
                    message: 'La sesión ya no permite exportar.',
                    retryable: false,
                  },
                });
              }
              const stream = createReadStream(artifact.filename);
              reply.raw.once('close', () => {
                if (!reply.raw.writableFinished) stream.destroy();
              });
              stream.once('close', () => {
                void artifact.cleanup();
              });
              return reply
                .type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
                .header(
                  'content-disposition',
                  `attachment; filename="perla-${salesEligible ? 'ventas' : 'productos'}.xlsx"`,
                )
                .send(stream);
            } catch {
              if (!controller.signal.aborted)
                return reply.code(409).send({
                  ok: false,
                  error: {
                    code: 'VALIDATION',
                    message:
                      'No se pudo exportar la selección. Revisá los productos e intentá de nuevo.',
                    retryable: true,
                  },
                });
              return;
            } finally {
              selectedProductsBusy = false;
            }
          }
        }
        if (operation === 'internal.openingCsv') {
          const status = await executor.request('auth.status', null, token);
          if (!status.ok) return reply.code(statuses[status.error.code] ?? 401).send(status);
          const user = (status.value as { user: { role: string } | null }).user;
          if (!user || !['OWNER', 'ADMIN'].includes(user.role))
            return reply.code(403).send({
              ok: false,
              error: {
                code: 'FORBIDDEN',
                message: 'Solo el jefe puede importar datos.',
                retryable: false,
              },
            });
          const input = z
            .strictObject({
              contentBase64: z
                .string()
                .max(28 * 1024 * 1024)
                .regex(/^[A-Za-z0-9+/]*={0,2}$/)
                .refine((s) => s.length % 4 === 0),
              mapping: z.strictObject({
                externalId: z.string().min(1).max(200),
                name: z.string().min(1).max(200),
                direction: z.string().min(1).max(200),
                amount: z.string().min(1).max(200),
              }),
            })
            .parse(req.body);
          if (openingPreviewBusy)
            return reply.code(429).send({
              ok: false,
              error: {
                code: 'VALIDATION',
                message: 'Ya hay una importación en revisión.',
                retryable: true,
              },
            });
          openingPreviewBusy = true;
          try {
            const prepared = await previewOpeningIsolated(
              Buffer.from(input.contentBase64, 'base64'),
              input.mapping,
            );
            const result = await executor.request('internal.openingCsvPrepared', prepared, token);
            if (!result.ok) return reply.code(statuses[result.error.code] ?? 409).send(result);
            return result;
          } catch {
            return reply.code(400).send({
              ok: false,
              error: {
                code: 'VALIDATION',
                message: 'No se pudo procesar el archivo. Revisá el formato y sus límites.',
                retryable: false,
              },
            });
          } finally {
            openingPreviewBusy = false;
          }
        }
        if (operation === 'internal.xlsxPrepared') {
          const status = await executor.request('auth.status', null, token);
          if (!status.ok) return reply.code(statuses[status.error.code] ?? 401).send(status);
          const user = (status.value as { user: { role: string } | null }).user;
          if (!user || !['OWNER', 'ADMIN'].includes(user.role))
            return reply.code(403).send({
              ok: false,
              error: {
                code: 'FORBIDDEN',
                message: 'Solo el jefe puede importar datos.',
                retryable: false,
              },
            });
          const input = z
            .strictObject({
              kind: z.enum(['parties', 'openings']),
              contentBase64: z
                .string()
                .max(28 * 1024 * 1024)
                .regex(/^[A-Za-z0-9+/]*={0,2}$/)
                .refine((s) => s.length % 4 === 0),
              mapping: z.record(z.string(), z.string()),
            })
            .parse(req.body);
          if (xlsxBusy)
            return reply.code(429).send({
              ok: false,
              error: {
                code: 'VALIDATION',
                message: 'Ya hay una importación en revisión.',
                retryable: true,
              },
            });
          xlsxBusy = true;
          try {
            const source = Buffer.from(input.contentBase64, 'base64');
            const csv = await parseXlsxIsolated(source, input.mapping.externalId ?? '');
            const parsed = await executor.request(
              operation,
              {
                kind: input.kind,
                sourceBase64: input.contentBase64,
                csvBase64: csv.toString('base64'),
                mapping: input.mapping,
              },
              token,
            );
            if (!parsed.ok) return reply.code(statuses[parsed.error.code] ?? 409).send(parsed);
            return parsed;
          } catch {
            return reply.code(400).send({
              ok: false,
              error: {
                code: 'VALIDATION',
                message: 'No se pudo procesar el XLSX. Revisá el formato y sus límites.',
                retryable: false,
              },
            });
          } finally {
            xlsxBusy = false;
          }
        }
        if (
          (operation === 'exports.excel' && (selectedProductsBusy || restoreInProgress)) ||
          (operation === 'backups.restore' && (selectedProductsBusy || restoreInProgress || exploration.busy()))
        )
          return reply.code(409).send({
            ok: false,
            error: {
              code: 'DB_BUSY',
              message: 'Hay una lectura o restauración en curso. Volvé a intentar en unos segundos.',
              retryable: true,
            },
          });
        if (operation === 'exports.excel') selectedProductsBusy = true;
        if (operation === 'backups.restore') {
          restoreInProgress = true;
        }
        let result;
        try {
          result = await executor.request(operation, payload(req), token);
          if(operation==='backups.restore'&&result.ok)exploration.invalidate();
        } finally {
          if (operation === 'exports.excel') selectedProductsBusy = false;
          if (operation === 'backups.restore') restoreInProgress = false;
        }
        if (!result.ok) return reply.code(statuses[result.error.code] ?? 409).send(result);
        if (operation === 'auth.login') {
          const grant = result.value as SessionGrant;
          reply.setCookie(name, grant.sessionToken, options);
          return { ok: true, value: { user: grant.user, csrfToken: csrf(grant.sessionToken) } };
        }
        if (operation === 'auth.status') {
          const value = result.value as { user: unknown };
          return {
            ok: true,
            value: { ...value, csrfToken: value.user && token ? csrf(token) : null },
          };
        }
        if (['auth.logout', 'auth.changePassword', 'backups.restore'].includes(operation))
          reply.clearCookie(name, options);
        if (operation === 'backups.download') {
          reply
            .type('application/octet-stream')
            .header('content-disposition', 'attachment; filename="perla-negra.backup"');
          return reply.send(result.value);
        }
        if (operation === 'exports.excel') {
          const value = result.value as { content: Uint8Array; mimeType: string; filename: string };
          return reply
            .type(value.mimeType)
            .header('content-disposition', `attachment; filename="${value.filename}"`)
            .send(Buffer.from(value.content));
        }
        if (operation.startsWith('exports.') && operation !== 'exports.preview') {
          const value = result.value as { content: string; mimeType: string; filename: string };
          return reply
            .type(value.mimeType)
            .header('content-disposition', `attachment; filename="${value.filename}"`)
            .send(value.content);
        }
        return result;
      },
    });
  }
  const query = (r: { query: unknown }) => {
    const raw = r.query as Record<string, string>,
      out: Record<string, unknown> = { ...raw };
    for (const k of ['limit', 'offset']) if (k in raw) out[k] = Number(raw[k]);
    for (const k of ['activeOnly', 'includeInactive'])
      if (k in raw) out[k] = raw[k] === 'true' ? true : raw[k] === 'false' ? false : raw[k];
    return out;
  };
  const params = (r: { params: unknown }) => r.params as Record<string, string>;
  route('GET', '/api/v1/health', 'internal.health', () => null);
  route('POST', '/api/v1/auth/login', 'auth.login');
  route('GET', '/api/v1/auth/session', 'auth.status', () => null);
  route('POST', '/api/v1/auth/logout', 'auth.logout', () => null);
  route('POST', '/api/v1/auth/password', 'auth.changePassword');
  route('POST', '/api/v1/auth/unlock-user', 'auth.unlockUser');
  route('POST', '/api/v1/auth/terminal', 'auth.terminal');
  route('POST', '/api/v1/checkout/calculate-weight', 'checkout.calculateWeight');
  route('GET', '/api/v1/users', 'users.list', () => null);
  route('GET', '/api/v1/business-units', 'businessUnits.status', () => null);
  route('POST', '/api/v1/business-units/rename', 'businessUnits.rename');
  route('POST', '/api/v1/users', 'users.save');
  route('GET', '/api/v1/products', 'products.search', (r) => ({
    query: '',
    activeOnly: false,
    limit: 50,
    ...query(r),
  }));
  route('POST', '/api/v1/products', 'products.save');
  route('GET', '/api/v1/products/:id', 'products.get', (r) => ({ productId: params(r).id }));
  route('POST', '/api/v1/products/active', 'products.setActive');
  route('GET', '/api/v1/products/taxonomy', 'products.taxonomy', (r) => query(r));
  route('POST', '/api/v1/products/categories', 'products.saveCategory');
  route('POST', '/api/v1/products/brands', 'products.saveBrand');
  route('GET', '/api/v1/barcodes/:barcode', 'products.findByBarcode', (r) => ({
    barcode: params(r).barcode,
  }));
  route('POST', '/api/v1/products/internal-barcode', 'products.proposeInternalBarcode', () => null);
  route('GET', '/api/v1/products/labels', 'products.labels', query);
  route('POST', '/api/v1/products/labels', 'products.createLabel');
  route('POST', '/api/v1/products/labels/printed', 'products.markLabelPrinted');
  route('POST', '/api/v1/products/import/preview', 'internal.importPreview');
  route('POST', '/api/v1/products/import/apply', 'products.applyImport');
  route('POST', '/api/v1/pricing/preview', 'pricing.preview');
  route('POST', '/api/v1/pricing/confirm', 'pricing.confirm');
  route('GET', '/api/v1/promotions', 'promotions.list', () => null);
  route('GET', '/api/v1/promotions/:id', 'promotions.get', (r) => ({ promotionId: params(r).id }));
  route('POST', '/api/v1/promotions', 'promotions.save');
  route('GET', '/api/v1/checkout/draft', 'checkout.getDraft', () => null);
  route('PUT', '/api/v1/checkout/draft', 'checkout.saveDraft');
  route('POST', '/api/v1/checkout/cancel', 'checkout.cancelDraft');
  route('POST', '/api/v1/sales/quote', 'sales.quote');
  route('GET', '/api/v1/sales', 'sales.list', (r) => ({ limit: 50, ...query(r) }));
  route('POST', '/api/v1/sales', 'sales.complete');
  route('GET', '/api/v1/sales/by-key/:key', 'sales.findByCheckoutKey', (r) => ({
    checkoutKey: params(r).key,
  }));
  route('GET', '/api/v1/sales/:id', 'sales.detail', (r) => ({ saleId: params(r).id }));
  route('GET', '/api/v1/sales/:id/void-preview', 'sales.previewVoid', (r) => ({
    saleId: params(r).id,
  }));
  route('POST', '/api/v1/sales/void', 'sales.void');
  route('GET', '/api/v1/sales/:id/return-preview', 'sales.previewReturn', (r) => ({
    saleId: params(r).id,
  }));
  route('POST', '/api/v1/sales/returns', 'sales.return');
  route('GET', '/api/v1/sales/:id/returns', 'sales.returns', (r) => ({
    saleId: params(r).id,
  }));
  route('GET', '/api/v1/receipts', 'receipts.list', query);
  route('GET', '/api/v1/prepared-orders', 'preparedOrders.list', (r) => {
    const input = query(r);
    return {
      ...input,
      ...(Object.hasOwn(input, 'number') ? { number: Number(input.number) } : {}),
    };
  });
  route('GET', '/api/v1/prepared-orders/by-number/:number', 'preparedOrders.byNumber', (r) => ({
    number: Number(params(r).number),
  }));
  route('POST', '/api/v1/prepared-orders', 'preparedOrders.create');
  route('POST', '/api/v1/prepared-orders/cancel', 'preparedOrders.cancel');
  route('GET', '/api/v1/delivery-notes', 'deliveryNotes.list', query);
  route('GET', '/api/v1/delivery-notes/sources', 'deliveryNotes.sources', (r) => {
    const input = query(r);
    return {
      ...input,
      ...(Object.hasOwn(input, 'offset') ? { offset: Number(input.offset) } : {}),
      ...(Object.hasOwn(input, 'number') ? { number: Number(input.number) } : {}),
    };
  });
  route('GET', '/api/v1/delivery-notes/:id', 'deliveryNotes.detail', (r) => ({
    noteId: params(r).id,
  }));
  route('POST', '/api/v1/delivery-notes', 'deliveryNotes.create');
  route('POST', '/api/v1/delivery-notes/deliver', 'deliveryNotes.deliver');
  route('POST', '/api/v1/delivery-notes/cancel', 'deliveryNotes.cancel');
  route('POST', '/api/v1/receipts', 'receipts.create');
  route('POST', '/api/v1/receipts/printed', 'receipts.markPrinted');
  route('GET', '/api/v1/suppliers', 'suppliers.search', (r) => ({ limit: 50, ...query(r) }));
  route('GET', '/api/v1/suppliers/:id', 'suppliers.get', (r) => ({ supplierId: params(r).id }));
  route('POST', '/api/v1/suppliers', 'suppliers.save');
  route('POST', '/api/v1/suppliers/active', 'suppliers.setActive');
  route('GET', '/api/v1/suppliers/:id/account', 'supplierAccounts.detail', (r) => ({
    supplierId: params(r).id,
  }));
  route('POST', '/api/v1/supplier-payments', 'supplierAccounts.pay');
  route('GET', '/api/v1/customers', 'customers.search', (r) => ({ limit: 50, ...query(r) }));
  route('GET', '/api/v1/customers/:id', 'customers.get', (r) => ({ customerId: params(r).id }));
  route('POST', '/api/v1/customers', 'customers.save');
  route('POST', '/api/v1/customers/active', 'customers.setActive');
  route('POST', '/api/v1/customers/credit', 'customers.setCredit');
  route('GET', '/api/v1/customers/:id/account', 'customerAccounts.detail', (r) => ({
    customerId: params(r).id,
  }));
  route('POST','/api/v1/customer-collections/list','customerAccounts.register');
  route('POST', '/api/v1/customer-collections', 'customerAccounts.collect');
  route('GET', '/api/v1/locations/inventory', 'locations.inventory', query);
  route('GET', '/api/v1/locations', 'locations.list', () => ({}));
  route('POST', '/api/v1/locations', 'locations.save');
  route('POST', '/api/v1/locations/terminal', 'locations.assignTerminal');
  route('GET', '/api/v1/locations/summary', 'locations.summary', query);
  route('GET', '/api/v1/transfers/requests', 'transfers.requests', () => ({}));
  route('POST', '/api/v1/transfers/requests', 'transfers.request');
  route('POST', '/api/v1/transfers/requests/close', 'transfers.closeRequest');
  route('GET', '/api/v1/transfers', 'transfers.list', (r) => ({ limit: 30, ...query(r) }));
  route('GET', '/api/v1/transfers/:id', 'transfers.detail', (r) => ({ transferId: params(r).id }));
  route('POST', '/api/v1/transfers', 'transfers.dispatch');
  route('POST', '/api/v1/transfers/receive', 'transfers.receive');
  route('POST', '/api/v1/transfers/cancel', 'transfers.cancel');
  route('POST', '/api/v1/funds/accounts/list', 'funds.accounts');
  route('POST', '/api/v1/funds/payment-accounts', 'funds.paymentAccounts');
  route('POST', '/api/v1/funds/unlinked-payments', 'funds.unlinkedPayments');
  route('POST', '/api/v1/funds/movements/list', 'funds.movements');
  route('POST', '/api/v1/funds/open', 'funds.open');
  route('POST', '/api/v1/funds/deposit-from-cash', 'funds.depositFromCash');
  route('POST', '/api/v1/funds/link-payment', 'funds.linkPayment');
  route('POST', '/api/v1/funds/transfer', 'funds.transfer');
  route('POST', '/api/v1/funds/record', 'funds.record');
  route('POST', '/api/v1/funds/charge', 'funds.charge');
  route('POST', '/api/v1/funds/refund-charge', 'funds.refundCharge');
  route('POST', '/api/v1/funds/reconcile', 'funds.reconcile');
  route('POST', '/api/v1/funds/unreconcile', 'funds.unreconcile');
  route('POST', '/api/v1/period-locks/status', 'periodLocks.status');
  route('POST', '/api/v1/period-locks/close', 'periodLocks.close');
  route('POST', '/api/v1/period-locks/reopen', 'periodLocks.reopen');
  route('GET', '/api/v1/purchases/draft', 'purchases.getDraft', () => null);
  route('PUT', '/api/v1/purchases/draft', 'purchases.saveDraft');
  route('POST', '/api/v1/purchases/draft/cancel', 'purchases.cancelDraft');
  route('GET', '/api/v1/purchases', 'purchases.list', (r) => ({ limit: 50, ...query(r) }));
  route('GET', '/api/v1/supplier-invoices', 'supplierInvoices.list', query);
  route('GET', '/api/v1/supplier-returns', 'supplierReturns.list', query);
  route('GET', '/api/v1/supplier-returns/locations', 'supplierReturns.locations', () => ({}));
  route('GET', '/api/v1/supplier-returns/detail', 'supplierReturns.detail', query);
  route('GET', '/api/v1/supplier-returns/credit-history', 'supplierReturns.creditHistory', query);
  route('POST', '/api/v1/supplier-returns', 'supplierReturns.create');
  route('POST', '/api/v1/supplier-returns/cancel', 'supplierReturns.cancel');
  route('POST', '/api/v1/supplier-returns/send', 'supplierReturns.send');
  route('POST', '/api/v1/supplier-returns/credit', 'supplierReturns.credit');
  route('POST', '/api/v1/supplier-returns/credit-balance', 'supplierReturns.creditBalance');
  route(
    'POST',
    '/api/v1/supplier-returns/apply-credit-balance',
    'supplierReturns.applyCreditBalance',
  );
  route(
    'POST',
    '/api/v1/supplier-returns/reverse-credit-application',
    'supplierReturns.reverseCreditApplication',
  );
  route('POST', '/api/v1/supplier-returns/replacement', 'supplierReturns.replacement');
  route('POST', '/api/v1/supplier-returns/nonfinancial', 'supplierReturns.nonfinancial');
  route('POST', '/api/v1/supplier-returns/return-physical', 'supplierReturns.returnPhysical');
  route('GET', '/api/v1/commercial-quotes', 'commercialQuotes.list', (r) => ({
    ...query(r),
    kind: 'QUOTE',
  }));
  route('POST', '/api/v1/commercial-quotes', 'commercialQuotes.create');
  route('POST', '/api/v1/quote-workspaces', 'internal.quoteWorkspace');
  route('POST', '/api/v1/commercial-quotes/new-version', 'commercialQuotes.newVersion');
  route('GET', '/api/v1/commercial-quotes/:id', 'commercialQuotes.detail', (r) => ({
    id: params(r).id,
  }));
  route('POST', '/api/v1/commercial-quotes/accept', 'commercialQuotes.accept');
  route('POST', '/api/v1/commercial-quotes/transition', 'commercialQuotes.transition');
  route('GET', '/api/v1/commercial-orders', 'commercialOrders.list', (r) => ({
    ...query(r),
    kind: 'ORDER',
  }));
  route('POST', '/api/v1/commercial-orders', 'commercialOrders.create');
  route('GET', '/api/v1/commercial-orders/locations', 'commercialOrders.locations', () => ({}));
  route('GET', '/api/v1/commercial-orders/:id', 'commercialOrders.detail', (r) => ({
    id: params(r).id,
  }));
  route('POST', '/api/v1/commercial-orders/sources','commercialOrders.sources');
  route('POST', '/api/v1/commercial-orders/confirm', 'commercialOrders.confirm');
  route('POST', '/api/v1/commercial-orders/reduce-line', 'commercialOrders.reduceLine');
  route('POST', '/api/v1/commercial-orders/cancel', 'commercialOrders.cancel');
  route('POST', '/api/v1/commercial-orders/convert', 'commercialOrders.convert');
  route('POST', '/api/v1/commercial-orders/reserve', 'commercialOrders.reserve');
  route('POST', '/api/v1/commercial-orders/release', 'commercialOrders.release');
  route('POST', '/api/v1/commercial-orders/deliver', 'commercialOrders.deliver');
  route('GET', '/api/v1/supplier-invoices/detail', 'supplierInvoices.detail', query);
  route('POST', '/api/v1/supplier-invoices', 'supplierInvoices.create');
  route('POST', '/api/v1/supplier-invoices/match', 'supplierInvoices.match');
  route('POST', '/api/v1/supplier-invoices/cost-review', 'supplierInvoices.costReview');
  route(
    'POST',
    '/api/v1/supplier-invoices/inventory-valuation',
    'supplierInvoices.inventoryValuation',
  );
  route('POST', '/api/v1/supplier-invoices/inventory-group', 'supplierInvoices.inventoryGroup');
  route('POST', '/api/v1/supplier-invoices/period-adjustment', 'supplierInvoices.periodAdjustment');
  route(
    'POST',
    '/api/v1/supplier-invoices/pending-inventory-group',
    'supplierInvoices.pendingInventoryGroup',
  );
  route('POST', '/api/v1/supplier-invoices/reverse', 'supplierInvoices.reverse');
  route('POST', '/api/v1/supplier-invoices/receive', 'supplierInvoices.receive');
  route('POST', '/api/v1/purchases', 'purchases.receive');
  route('GET', '/api/v1/purchases/by-key/:key', 'purchases.findByReceiptKey', (r) => ({
    receiptKey: params(r).key,
  }));
  route('GET', '/api/v1/purchases/:id/void-preview', 'purchases.previewVoid', (r) => ({
    purchaseId: params(r).id,
  }));
  route('GET', '/api/v1/purchases/:id', 'purchases.detail', (r) => ({
    purchaseId: params(r).id,
  }));
  route('POST', '/api/v1/purchases/void', 'purchases.void');
  route('GET', '/api/v1/products/:id/last-cost', 'purchases.lastCost', (r) => ({
    productId: params(r).id,
  }));
  route('GET', '/api/v1/products/:id/cost', 'costs.get', (r) => ({
    productId: params(r).id,
  }));
  route('PUT', '/api/v1/products/:id/cost', 'costs.setReference', (r) => ({
    ...(r.body as object),
    productId: params(r).id,
  }));
  route('GET', '/api/v1/dashboard/monthly', 'dashboard.monthly', query);
  route('GET', '/api/v1/expenses', 'expenses.list', query);
  route('POST', '/api/v1/installments/schedule', 'installments.schedule');
  route('POST', '/api/v1/presentations/list', 'presentations.list');
  route('POST', '/api/v1/presentations/save', 'presentations.save');
  route('POST', '/api/v1/price-lists/list', 'priceLists.list');
  route('POST', '/api/v1/price-lists/detail', 'priceLists.detail');
  route('POST', '/api/v1/price-lists/save', 'priceLists.save');
  route('POST', '/api/v1/price-lists/assign', 'priceLists.assign');
  route('POST', '/api/v1/installments/list', 'installments.list');
  route('POST', '/api/v1/customer-advances/receive', 'customerAdvances.receive');
  route('POST', '/api/v1/customer-advances/apply', 'customerAdvances.apply');
  route('POST', '/api/v1/customer-advances/refund', 'customerAdvances.refund');
  route('POST', '/api/v1/customer-advances/reverse', 'customerAdvances.reverse');
  route('POST', '/api/v1/customer-advances/summary', 'customerAdvances.summary');
  route('POST', '/api/v1/customer-advances/list', 'customerAdvances.list');
  route('POST', '/api/v1/customer-advances/history', 'customerAdvances.history');
  route('POST', '/api/v1/supplier-advances/receive', 'supplierAdvances.receive');
  route('POST', '/api/v1/supplier-advances/apply', 'supplierAdvances.apply');
  route('POST', '/api/v1/supplier-advances/refund', 'supplierAdvances.refund');
  route('POST', '/api/v1/supplier-advances/reverse', 'supplierAdvances.reverse');
  route('POST', '/api/v1/supplier-advances/summary', 'supplierAdvances.summary');
  route('POST', '/api/v1/supplier-advances/list', 'supplierAdvances.list');
  route('POST', '/api/v1/supplier-advances/history', 'supplierAdvances.history');
  route('POST', '/api/v1/expenses', 'expenses.post');
  route('POST', '/api/v1/expenses/pay', 'expenses.pay');
  route('POST', '/api/v1/expenses/refund-payment', 'expenses.refundPayment');
  route('GET', '/api/v1/expenses/payments', 'expenses.payments', query);
  route('GET', '/api/v1/expenses/categories', 'expenses.categories', query);
  route('PUT', '/api/v1/expenses/categories', 'expenses.saveCategories');
  route('POST', '/api/v1/expenses/reverse', 'expenses.reverse');
  route('GET', '/api/v1/dashboard/comparison', 'dashboard.compare', query);
  for (const action of ['view', 'lines', 'configure', 'test', 'draft', 'issue', 'pdf'])
    route(
      'POST',
      '/api/v1/fiscal/' + action,
      'fiscal.' + action,
      (r) => (r.body as { input?: unknown })?.input ?? {},
    );
  route('POST', '/api/v1/control', 'control.execute');
  route('POST', '/api/v1/import/xlsx/preview', 'internal.xlsxPrepared');
  route('POST', '/api/v1/openings/import/preview', 'internal.openingCsv');
  route('POST', '/api/v1/openings/import/commit', 'control.execute', (r) => ({
    area: 'operations',
    action: 'openingImportCommit',
    input: r.body,
  }));
  route('POST', '/api/v1/parties/import/preview', 'control.execute', (r) => ({
    area: 'operations',
    action: 'partyImportPreview',
    input: r.body,
  }));
  route('POST', '/api/v1/parties/import/commit', 'control.execute', (r) => ({
    area: 'operations',
    action: 'partyImportCommit',
    input: r.body,
  }));
  route('POST', '/api/v1/control/export', 'control.export');
  route('POST', '/api/v1/control/export-preview', 'control.exportPreview');
  route('GET', '/api/v1/notifications', 'notifications.list', () => null);
  route('POST', '/api/v1/notifications/read', 'notifications.markRead');
  route('GET', '/api/v1/stock', 'stock.search', (r) => ({ limit: 50, ...query(r) }));
  route('GET', '/api/v1/stock/low', 'stock.listLow', (r) => ({ limit: 50, ...query(r) }));
  route('GET', '/api/v1/stock/operations/:key', 'stock.operation', (r) => ({
    operationKey: params(r).key,
  }));
  route('GET', '/api/v1/stock/:id', 'stock.get', (r) => ({ productId: params(r).id }));
  route('GET', '/api/v1/stock/:id/movements', 'stock.movements', (r) => ({
    limit: 50,
    ...query(r),
    productId: params(r).id,
  }));
  route('POST', '/api/v1/stock/opening', 'stock.opening');
  route('POST', '/api/v1/stock/count', 'stock.count');
  route('POST', '/api/v1/stock/movement', 'stock.record');
  route('GET', '/api/v1/products/:id/lots', 'lots.status', (r) => ({
    productId: params(r).id,
  }));
  route('GET', '/api/v1/lots/:id/trace', 'lots.trace', (r) => ({
    ...query(r),
    lotId: params(r).id,
    limit: Number(query(r).limit ?? 50),
  }));
  route('POST', '/api/v1/products/:id/lots/enable', 'lots.enable', (r) => ({
    productId: params(r).id,
  }));
  route('POST', '/api/v1/products/:id/lots/reconcile', 'lots.reconcile', (r) => ({
    ...(r.body as object),
    productId: params(r).id,
  }));
  route('POST', '/api/v1/lots/:id/status', 'lots.setBlocked', (r) => ({
    ...(r.body as object),
    lotId: params(r).id,
  }));
  for (const [method, url, op] of [
    ['GET', 'settings', 'settings.get'],
    ['PUT', 'settings', 'settings.save'],
    ['GET', 'settings/features', 'settings.features.get'],
    ['POST', 'settings/features/preview', 'settings.features.preview'],
    ['PUT', 'settings/features', 'settings.features.save'],
    ['GET', 'terminals/active', 'terminals.active'],
    ['GET', 'terminals', 'terminals.list'],
    ['POST', 'terminals', 'terminals.save'],
    ['GET', 'cash/current', 'cash.current'],
    ['POST', 'cash/open', 'cash.open'],
    ['POST', 'cash/close', 'cash.close'],
    ['POST', 'cash/movement', 'cash.movement'],
    ['GET', 'cash/shifts', 'shifts.list'],
    ['GET', 'cash/detail', 'shifts.details'],
    ['GET', 'audit', 'audit.list'],
  ] as const)
    route(method, `/api/v1/${url}`, op, (r) => (method === 'GET' ? query(r) : r.body));
  route('POST', '/api/v1/exports/excel', 'exports.excel');
  route('POST', '/api/v1/exports/preview', 'exports.preview');
  for (const kind of ['products', 'sales', 'stock', 'sale-items', 'shifts', 'purchases'])
    route('GET', `/api/v1/exports/${kind}`, `exports.${kind}`, query);
  route('GET', '/api/v1/backups', 'backups.list', () => ({}));
  route('POST', '/api/v1/backups', 'backups.create', () => ({}));
  route('GET', '/api/v1/backups/:id/download', 'backups.download', (r) => ({ id: params(r).id }));
  route('POST', '/api/v1/backups/:id/preview', 'backups.inspect', (r) => ({ id: params(r).id }));
  route('POST', '/api/v1/backups/restore', 'backups.restore');
  app.addContentTypeParser(
    'application/octet-stream',
    { parseAs: 'buffer', bodyLimit: 128 * 1024 * 1024 },
    (_req, body, done) => done(null, body),
  );
  route('POST', '/api/v1/backups/upload', 'backups.upload');
  return app;
}
