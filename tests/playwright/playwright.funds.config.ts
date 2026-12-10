import { defineConfig } from '@playwright/test';
const port = 19482;
export default defineConfig({
  testDir: '../web-e2e', outputDir: '../../output/qa/funds-playwright',
  testMatch: '**/funds.spec.ts', workers: 1,
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
});
