import { expect, test } from '@playwright/test';
import { openModule } from './navigation-helper';

test('línea de referencia HTTP en una instalación aislada', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const response = await fetch('/api/v1/settings/features', {
      method: 'PUT', headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({ expectedRevision: features.revision, enabled: { SUPPLIERS_PURCHASES: true } }),
    });
    if (!response.ok) throw new Error(`Activación: HTTP ${response.status}`);
  });
  await page.reload();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  const readings = await page.evaluate(async () => {
    const paths = ['/api/v1/products?limit=50', '/api/v1/settings/features', '/api/v1/terminals', '/api/v1/purchases/draft'];
    const result: Record<string, { p50: number; p95: number; bytes: number; samples: number }> = {};
    for (const path of paths) {
      const times: number[] = [];
      let bytes = 0;
      for (let i = 0; i < 110; i++) {
        const start = performance.now();
        const response = await fetch(path, { cache: 'no-store' });
        const body = await response.arrayBuffer();
        const duration = performance.now() - start;
        if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
        if (i >= 10) times.push(duration);
        bytes = body.byteLength;
      }
      times.sort((a, b) => a - b);
      result[path] = { p50: times[49]!, p95: times[94]!, bytes, samples: times.length };
    }
    return result;
  });
  console.log('HTTP_BENCHMARK', JSON.stringify(readings));
  for (const name of ['Productos', 'Compras', 'Configuración']) {
    const requests: string[] = [];
    const collect = (request: import('@playwright/test').Request) => {
      const url = new URL(request.url());
      if (url.pathname.startsWith('/api/')) requests.push(`${request.method()} ${url.pathname}`);
    };
    page.on('request', collect);
    await openModule(page, name);
    await page.waitForTimeout(1000);
    page.off('request', collect);
    console.log('NAV_BENCHMARK', JSON.stringify({ name, count: requests.length, requests }));
  }
});
