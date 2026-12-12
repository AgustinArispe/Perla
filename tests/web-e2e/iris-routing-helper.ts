import type { Page } from '@playwright/test';
import { initialPlan } from '../../src/shared/exploration';

export async function mockLunaRouting(page: Page) {
  await page.route('**/api/v1/assistant/settings', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const response = await route.fetch();
    const data = await response.json();
    if (data.ok) Object.assign(data.value, { external: true, configured: true });
    await route.fulfill({ response, json: data });
  });
  await page.route('**/api/v1/assistant/iris', async (route) => {
    const { text } = route.request().postDataJSON() as { text: string };
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date());
    const plan = /ventas por producto/.test(text)
      ? { ...initialPlan({ from: today.slice(0, 7) + '-01', to: today }), group: 'product' }
      : null;
    await route.fulfill({
      json: {
        ok: true,
        value: { tool: plan ? 'ventas' : 'pizarra', instruction: '', chart: false, plan },
      },
      headers: { 'x-perla-model': 'gpt-6-luna' },
    });
  });
}
