import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';
const port = 3216;
export default defineConfig({ testDir: '../web-e2e', testMatch: '**/commercial-navigation.spec.ts', outputDir: '../../test-results/commercial-navigation', workers: 1,
use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
webServer: { cwd: resolve(__dirname, '../..'), command: 'node scripts/web-test-server.mjs', env: { BOCHA_WEB_TEST_PORT: String(port) }, url: `http://localhost:${port}/api/v1/health`, reuseExistingServer: false, timeout: 30000 } });
