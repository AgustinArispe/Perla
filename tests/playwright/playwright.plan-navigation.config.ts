import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';
const plans = ['NEGRA', 'NACAR', 'DORADA'];
export default defineConfig({
  testDir: '../web-e2e',
  testMatch: '**/plan-navigation.spec.ts',
  workers: 1,
  projects: plans.map((name, i) => ({
    name,
    use: {
      baseURL: 'http://localhost:' + (3221 + i),
      ...(process.env.PERLA_TEST_CHROME ? { channel: 'chrome' } : {}),
    },
  })),
  webServer: plans.map((plan, i) => ({
    cwd: resolve(__dirname, '../..'),
    command: 'node scripts/web-real-plans-test-server.mjs',
    url: 'http://localhost:' + (3221 + i) + '/api/v1/health',
    env: { PERLA_TEST_PLAN: plan, BOCHA_WEB_TEST_PORT: String(3221 + i) },
    reuseExistingServer: false,
  })),
});
