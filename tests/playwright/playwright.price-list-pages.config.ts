import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '../web-e2e',
  testMatch: '**/price-list-pages.spec.ts',
  workers: 1,
  use: { baseURL: 'http://localhost:19521', trace: 'retain-on-failure' },
  webServer: {
    cwd: resolve(__dirname, '../..'), command: 'node scripts/web-installments-test-server.mjs',
    env: { PERLA_PRICE_LIST_PAGES: '1' },
    url: 'http://localhost:19521/api/v1/health',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
