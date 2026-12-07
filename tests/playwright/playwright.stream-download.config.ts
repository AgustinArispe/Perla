import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '../web-e2e',
  testMatch: '**/stream-download.spec.ts',
  workers: 1,
  use: { baseURL: 'http://localhost:19497', trace: 'retain-on-failure' },
  webServer: {
    cwd: resolve(__dirname, '../..'), command: 'node scripts/web-test-server.mjs',
    env: { BOCHA_WEB_TEST_PORT: '19497' },
    url: 'http://localhost:19497/api/v1/health',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
