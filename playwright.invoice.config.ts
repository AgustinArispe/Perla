import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './tests/web-e2e', testMatch: '**/supplier-invoices-draft.spec.ts', workers: 1, use: { baseURL: 'http://localhost:19448', trace: 'retain-on-failure' }, webServer: { command: 'node scripts/web-invoice-test-server.mjs', url: 'http://localhost:19448/api/v1/health', reuseExistingServer: false, timeout: 30000 } });
