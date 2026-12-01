import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';

test('mide Caja durante exportación de ventas con historial grande', async ({ page }) => {
  test.skip(!process.env.PERLA_OPENING_BENCH_DB, 'Requiere una copia aislada de perfil B');
  test.setTimeout(300000);
  const origin = 'http://localhost:19451';
  const login = await page.request.post('/api/v1/auth/login', {
    headers: { Origin: origin },
    data: { username: 'benchmark', password: 'Benchmark-Only-2026!' },
  });
  expect(login.ok()).toBeTruthy();
  const headers = {
    Origin: origin,
    'x-csrf-token': (await login.json()).value.csrfToken as string,
  };
  const post = async (path: string, data: unknown) => {
    const response = await page.request.post(`/api/v1${path}`, { headers, data });
    const result = await response.json();
    expect(result, `${path}: ${JSON.stringify(result)}`).toMatchObject({ ok: true });
    return result.value;
  };
  const terminal = await post('/terminals', { name: `Caja export ${randomUUID()}`, active: true });
  await post('/auth/terminal', { terminalId: terminal.id });
  await post('/cash/open', {
    terminalId: terminal.id,
    openingCashCents: 0,
    operationKey: randomUUID(),
  });
  const product = await post('/products', {
    sku: `EXPORT-${randomUUID()}`,
    name: 'Producto carga exportación',
    barcode: null,
    category: null,
    saleUnit: 'UNIT',
    priceCents: 1000,
    active: true,
    trackStock: true,
    minStockBase: 0,
  });
  const opening = await post('/stock/opening', {
    productId: product.id,
    countedBase: 1000,
    expectedRevision: 0,
    expectedProductRevision: product.revision,
    operationKey: randomUUID(),
    reason: 'Prueba de carga',
  });
  const sale = async () => {
    const started = performance.now();
    await post('/sales', {
      checkoutKey: randomUUID(),
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 1,
          expectedProductRevision: opening.productRevision,
          expectedPriceCents: 1000,
        },
      ],
      discount: { type: 'NONE' },
      payments: [{ method: 'DEBIT', amountCents: 1000 }],
    });
    return performance.now() - started;
  };
  for (let i = 0; i < 20; i++) await sale();
  const baseline = [];
  for (let i = 0; i < 200; i++) baseline.push(await sale());
  const concurrent = [];
  const fromDate = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
  let selection: string[] | undefined;
  if (process.env.PERLA_EXPORT_BENCH_SELECTED === '1') {
    const previewStarted = performance.now();
    let preview;
    try {
      preview = await post('/exports/preview', {
        request: { dataset: 'sales', filters: { fromDate } },
        page: { sheet: 0, offset: 0, limit: 1 },
      });
    } catch (error) {
      const info = JSON.parse(readFileSync(process.env.PERLA_EXPORT_BENCH_MARKER!, 'utf8')) as { pid: number };
      let alive = true;
      try { process.kill(info.pid, 0); } catch { alive = false; }
      console.error(`Preview falló; proceso API vivo=${alive}, PID=${info.pid}`);
      throw error;
    }
    console.log(`Vista previa de ventas: ${(performance.now() - previewStarted).toFixed(1)} ms; filas=${preview.total}`);
    selection = [preview.items[0].key];
    if (process.env.PERLA_EXPORT_PREVIEW_ONLY === '1') return;
  }
  const marker = process.env.PERLA_EXPORT_BENCH_MARKER;
  if (!marker) throw new Error('Falta el marcador temporal del benchmark');
  const info = JSON.parse(readFileSync(marker, 'utf8')) as { pid: number; databasePath: string };
  const escapedWal = (info.databasePath + '-wal').replaceAll("'", "''");
  const monitor = spawn('powershell', ['-NoProfile', '-Command',
    `$ErrorActionPreference='SilentlyContinue'; while ($true) { $p=Get-Process -Id ${info.pid}; if (!$p) { break }; $w=Get-Item -LiteralPath '${escapedWal}'; Write-Output ("{0},{1}" -f $p.WorkingSet64, $(if($w){$w.Length}else{0})); Start-Sleep -Milliseconds 100 }`,
  ], { stdio: ['ignore', 'pipe', 'ignore'] });
  let samples = '';
  monitor.stdout.on('data', (chunk: Buffer) => { samples += chunk.toString(); });
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const startSamples = samples;
  try {
  for (let i = 0; i < 40; i++) {
    const exporting = page.request.post('/api/v1/exports/excel', {
      headers,
      data: { dataset: 'sales', filters: { fromDate }, ...(selection ? { selection } : {}) },
    });
    for (let j = 0; j < 5; j++) concurrent.push(await sale());
    const response = await exporting;
    expect(response.status()).toBe(200);
    expect((await response.body()).length).toBeGreaterThan(100);
  }
  } finally { monitor.kill(); }
  const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
  const p95 = (xs: number[]) => sorted(xs)[Math.ceil(xs.length * .95) - 1]!;
  const parsed = (s: string) => s.split(/\r?\n/).map(l => l.match(/^(\d+),(\d+)$/)).filter((m): m is RegExpMatchArray => !!m).map(m => ({ rss: Number(m[1]), wal: Number(m[2]) }));
  const all = parsed(samples), before = parsed(startSamples);
  expect(all.length).toBeGreaterThan(0);
  expect(before.length).toBeGreaterThan(0);
  console.log(`Exportación de ventas perfil B (HTTP local, 200 ventas/escenario): p95 base=${p95(baseline).toFixed(1)} ms, simultáneo=${p95(concurrent).toFixed(1)} ms; RSS inicio=${Math.max(...before.map(x=>x.rss))} bytes, máximo=${Math.max(...all.map(x=>x.rss))} bytes; WAL inicio=${Math.max(...before.map(x=>x.wal))}, máximo=${Math.max(...all.map(x=>x.wal))} bytes. Muestreo cada 100 ms.`);
});
