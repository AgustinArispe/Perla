import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Shared runners can spend several seconds migrating SQLite fixtures under load.
    testTimeout: process.env.CI ? 30_000 : 5_000,
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'],
    // SQLite Node-API bindings are shared by Node tests and Electron workers.
    pool: 'threads',
  },
});
