import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/web-e2e',
  testMatch: '**/sales-export-benchmark.spec.ts',
  workers: 1,
  use: { baseURL: 'http://localhost:19451' },
  webServer: {
    command: 'node scripts/web-opening-test-server.mjs',
    env: { BOCHA_WEB_TEST_PORT: '19451' },
    url: 'http://localhost:19451/api/v1/health',
    reuseExistingServer: false,
    timeout: 180000,
  },
});
