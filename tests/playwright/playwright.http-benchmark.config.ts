import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

const port = 43981;
export default defineConfig({
  testDir: '../web-e2e',
  testMatch: 'http-benchmark.spec.ts',
  workers: 1,
  outputDir: '../../test-results/http-benchmark',
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    cwd: resolve(__dirname, '../..'), command: 'node scripts/web-test-server.mjs',
    env: { BOCHA_WEB_TEST_PORT: String(port) },
    url: `http://localhost:${port}/api/v1/health`,
    reuseExistingServer: false,
    timeout: 30000,
  },
});
