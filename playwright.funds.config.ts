import { defineConfig } from '@playwright/test';
const port = 19482;
export default defineConfig({
  testDir: './tests/web-e2e', outputDir: './output/qa/funds-playwright',
  testMatch: '**/funds.spec.ts', workers: 1,
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  webServer: { command: 'node scripts/web-funds-test-server.mjs', env: { BOCHA_WEB_TEST_PORT: String(port) }, url: `http://localhost:${port}/api/v1/health`, reuseExistingServer: false, timeout: 30000 },
});
