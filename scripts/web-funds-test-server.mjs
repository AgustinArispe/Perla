import { mkdtempSync, readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const directory = mkdtempSync(join(tmpdir(), 'perla-funds-ui-'));
const port = process.env.BOCHA_WEB_TEST_PORT ?? '19482';
if (!/^\d+$/.test(port) || Number(port) < 1024 || Number(port) > 65535)
  throw new Error('Puerto inválido');
const env = {
  ...process.env,
  NODE_ENV: 'test',
  BOCHA_PUBLIC_ORIGIN: `http://localhost:${port}`,
  BOCHA_HOST: '127.0.0.1',
  BOCHA_PORT: port,
  BOCHA_DATABASE_PATH: join(directory, 'db.sqlite'),
  BOCHA_BACKUP_DIRECTORY: join(directory, 'backups'),
  BOCHA_BACKUP_KEY: randomBytes(32).toString('hex'),
};
const cli = spawn(
  process.execPath,
  ['dist/api/cli.cjs', 'owner:create', '--username', 'jefe', '--name', 'Dueña', '--password-stdin'],
  { env, stdio: ['pipe', 'ignore', 'inherit'] },
);
cli.stdin.end('Prueba-Web-Bocha-2026!\n');
await new Promise((resolve, reject) =>
  cli.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('Fixture no inicializada')))),
);
const db = new Database(env.BOCHA_DATABASE_PATH);
db.exec(readFileSync('src/worker/db/migrations/053_funds_draft.sql', 'utf8'));
for (const key of ['MANUAL_TREASURY', 'PERIOD_LOCKS', 'EXPENSES'])
  db.prepare(
    "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES (?,1,?,'ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
  ).run(key, new Date().toISOString());
const owner = db.prepare("SELECT id,name FROM users WHERE username='jefe'").get();
db.prepare(
  "INSERT INTO parties(id,name,search_name,is_customer,is_supplier,active,revision,created_at_utc,updated_at_utc) VALUES ('fund-test-party','Cliente prueba','cliente prueba',1,0,1,1,'2026-01-01','2026-01-01')",
).run();
db.prepare(
  "INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,actor_user_id,actor_name,created_at_utc,direction) VALUES ('fund-test-payment','fund-test-key','hash','fund-test-party','2026-10-20','TRANSFER',5000,?,?, '2026-10-20','IN')",
).run(owner.id, owner.name);
db.close();
const server = spawn(process.execPath, ['dist/api/index.cjs'], {
  env,
  stdio: ['ignore', 'ignore', 'inherit'],
});
process.on('SIGINT', () => server.kill());
process.on('SIGTERM', () => server.kill());
server.on('exit', (code) => {
  process.exitCode = code ?? 0;
});
