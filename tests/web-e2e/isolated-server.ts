import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test as base, expect } from '@playwright/test';

// Each permissions scenario changes the business configuration and signs in as
// the same owner. Give it a fresh business and the regular production limits.
export const test = base.extend({
  baseURL: async ({}, use, info) => {
    const port = Number(process.env.BOCHA_WEB_TEST_PORT ?? 3087) + 32 + info.parallelIndex;
    const origin = 'http://localhost:' + port;
    const server = spawn(process.execPath, ['scripts/web-test-server.mjs'], {
      env: { ...process.env, BOCHA_WEB_TEST_PORT: String(port) },
      stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
    });
    const stopped = once(server, 'exit');
    try {
      await expect.poll(async () => {
        if (server.exitCode !== null) throw new Error('El servidor de prueba terminó');
        return fetch(origin + '/api/v1/health').then(r => r.ok, () => false);
      }, { timeout: 20000 }).toBe(true);
      await use(origin);
    } finally {
      if (server.connected) server.disconnect();
      await stopped;
    }
  },
});
