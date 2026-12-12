import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { localQuote, metricFor, QuoteRequest, QuoteIntent } from '../../src/shared/assistant';
import { openAIProvider, reserveAttempt, createInterpreter } from '../../src/server/assistant';

describe('Asistente comercial', () => {
  it('requiere seleccionar un origen para repetir un pedido', () => {
    expect(localQuote('Repetí el pedido anterior')).toMatchObject({
      changes: [],
      question: expect.stringMatching(/origen/),
    });
  });
  it('cancela la interpretación, limita concurrencia y conserva la cuota tras reiniciar', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'perla-cancel-'));
    const file = join(dir, 'data.sqlite');
    vi.stubEnv('OPENAI_API_KEY', 'simulado');
    vi.stubEnv('PERLA_AI_BUDGET_CENTS', '2');
    try {
      const run = createInterpreter(file, () => ({
        interpret: async (_input, signal) =>
          new Promise((_resolve, reject) => {
            signal.addEventListener('abort', () => reject(new Error('cancelado')), { once: true });
          }),
      }));
      const controller = new AbortController();
      const input = { version: 1, text: 'Cotizame medio kilo de tomate', lines: [] };
      const pending = run('a', input, controller.signal);
      expect((await run('a', input, controller.signal)).ok).toBe(false);
      controller.abort();
      expect((await pending).ok).toBe(false);
      const restarted = createInterpreter(file, () => {
        throw new Error('No debe invocar el proveedor');
      });
      expect(await restarted('a', input, new AbortController().signal)).toMatchObject({
        ok: false,
        error: { message: expect.stringMatching(/presupuesto/i) },
      });
      expect(
        (await restarted('a', { ...input, text: '1 kg de tomate' }, new AbortController().signal))
          .ok,
      ).toBe(true);
    } finally {
      vi.unstubAllEnvs();
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it('quitar una línea conserva los precios negociados de las demás', () => {
    expect(localQuote('Sacá la leche y dejá el precio negociado del resto')?.changes).toEqual([
      { action: 'remove', product: 'la leche', quantity: '', unit: 'unknown' },
    ]);
  });
  it.each([
    ['¿Cuánto gané este mes?', 'profit'],
    ['¿Cuánto vendí?', 'sales'],
    ['Compará ventas', 'compare'],
    ['Ventas por cliente', null],
    ['Borrá usuarios', null],
  ])('interpreta %s', (text, expected) => expect(metricFor(text!)).toBe(expected));
  it('conserva pesos, unidades y cambios', () => {
    expect(localQuote('Cotizá 1,5 kg de tomate y 2 unidades de leche')?.changes).toEqual([
      { action: 'add', quantity: '1,5', unit: 'KG', product: 'tomate' },
      { action: 'add', quantity: '2', unit: 'UNIT', product: 'leche' },
    ]);
    expect(localQuote('Cambiá tomate a 3 kg')?.changes[0]?.action).toBe('set');
    expect(localQuote('Quitá tomate')?.changes[0]?.action).toBe('remove');
  });
  it('rechaza acciones y campos ajenos', () => {
    expect(
      QuoteRequest.safeParse({ version: 1, text: 'hola', lines: [], sql: 'DELETE' }).success,
    ).toBe(false);
    expect(QuoteIntent.safeParse({ ...localQuote('2 kg de tomate'), emit: true }).success).toBe(
      false,
    );
  });
  it('resuelve sin clave y limita por usuario', async () => {
    const run = createInterpreter(undefined);
    const ask = (id: string) =>
      run(id, { version: 1, text: '2 kg de tomate', lines: [] }, new AbortController().signal);
    for (let i = 0; i < 10; i++) expect((await ask('a')).ok).toBe(true);
    expect((await ask('a')).ok).toBe(false);
    expect((await ask('b')).ok).toBe(true);
  });
  it('conserva la reserva entre aperturas y falla cerrado', () => {
    const dir = mkdtempSync(join(tmpdir(), 'perla-budget-'));
    try {
      const file = join(dir, 'store.sqlite');
      expect(reserveAttempt(file, 0)).toBe(false);
      expect(reserveAttempt(file, 2)).toBe(true);
      expect(reserveAttempt(file, 2)).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it('simula Responses con esquema estricto y sin almacenamiento', async () => {
    const expected = localQuote('2 kg de tomate');
    const provider = openAIProvider('test', async (_, init) => {
      const body = JSON.parse(String(init?.body));
      expect(body.store).toBe(false);
      expect(body.text.format.strict).toBe(true);
      return Response.json({
        status: 'completed',
        output: [
          { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(expected) }] },
        ],
      });
    });
    expect(
      await provider.interpret(
        { version: 1, text: 'dos kilos de tomate', lines: [] },
        new AbortController().signal,
      ),
    ).toEqual(expected);
  });
});
