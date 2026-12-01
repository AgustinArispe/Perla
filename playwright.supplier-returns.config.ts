import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/web-e2e',
  testMatch: '**/supplier-returns-draft.spec.ts',
  workers: 1,
  use: { baseURL: 'http://localhost:19449', trace: 'retain-on-failure' },
  webServer: {
    command: 'node scripts/web-supplier-return-test-server.mjs',
    url: 'http://localhost:19449/api/v1/health',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
