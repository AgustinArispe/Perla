import { mkdtempSync, readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const directory = mkdtempSync(join(tmpdir(), 'perla-party-import-'));
const port = process.env.BOCHA_WEB_TEST_PORT ?? '19455';
if (!/^\d+$/.test(port) || Number(port) < 1024 || Number(port) > 65535) throw new Error('Puerto inválido.');
const env = { ...process.env, NODE_ENV: 'test', BOCHA_PUBLIC_ORIGIN: `http://localhost:${port}`,
  BOCHA_HOST: '127.0.0.1', BOCHA_PORT: port, BOCHA_DATABASE_PATH: join(directory, 'perla.sqlite'),
  BOCHA_BACKUP_DIRECTORY: join(directory, 'backups'), BOCHA_BACKUP_KEY: randomBytes(32).toString('hex') };
const cli = spawn(process.execPath, ['dist/api/cli.cjs', 'owner:create', '--username', 'jefe', '--name', 'Perla', '--password-stdin'],
  { env, stdio: ['pipe', 'ignore', 'inherit'] });
cli.stdin.end('Prueba-Web-Bocha-2026!\n');
await new Promise((resolve, reject) => cli.on('exit', (code) => code === 0 ? resolve() : reject(new Error('Fixture no inicializada'))));
const db = new Database(env.BOCHA_DATABASE_PATH);
db.pragma('foreign_keys=OFF');
db.transaction(() => {
  db.exec(readFileSync('src/worker/db/migrations/045_supplier_invoices.sql', 'utf8'));
  db.exec(readFileSync('src/worker/db/migrations/047_opening_balances.sql', 'utf8'));
}).immediate();
db.pragma('legacy_alter_table=OFF');
db.pragma('foreign_keys=ON');
db.prepare("INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('OPENING_IMPORTS',1,'2026-01-01')").run();
db.close();
const server = spawn(process.execPath, ['dist/api/index.cjs'], { env, stdio: ['ignore', 'ignore', 'inherit'] });
process.on('SIGINT', () => server.kill());
process.on('SIGTERM', () => server.kill());
server.on('exit', (code) => { process.exitCode = code ?? 0; });
