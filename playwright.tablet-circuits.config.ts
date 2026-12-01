import { defineConfig } from '@playwright/test';

const port = Number(process.env.PERLA_TABLET_TEST_PORT ?? '3217');
export default defineConfig({
  testDir: './tests/web-e2e',
  testMatch: ['**/tablet-checkout.spec.ts', '**/tablet-business-circuits.spec.ts'],
  workers: 1,
  outputDir: './test-results-tablet-circuits',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  webServer: {
    command: 'node scripts/web-test-server.mjs',
    env: { BOCHA_WEB_TEST_PORT: String(port) },
    url: `http://localhost:${port}/api/v1/health`,
    reuseExistingServer: false,
    timeout: 30000,
  },
});
