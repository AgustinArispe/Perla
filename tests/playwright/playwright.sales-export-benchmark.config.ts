import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '../web-e2e',
  testMatch: '**/sales-export-benchmark.spec.ts',
  workers: 1,
  use: { baseURL: 'http://localhost:19451' },
  webServer: {
    cwd: resolve(__dirname, '../..'), command: 'node scripts/web-opening-test-server.mjs',
    env: { BOCHA_WEB_TEST_PORT: '19451' },
    url: 'http://localhost:19451/api/v1/health',
    reuseExistingServer: false,
    timeout: 180000,
  },
});
