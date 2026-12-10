import { mkdtempSync, readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
const directory = mkdtempSync(join(tmpdir(), 'bocha-web-ui-'));
const port = process.env.BOCHA_WEB_TEST_PORT ?? '3087';
if (!/^\d+$/.test(port) || Number(port) < 1024 || Number(port) > 65535)
  throw new Error('Puerto de prueba inválido.');
const env = {
  ...process.env,
  NODE_ENV: 'test',
  BOCHA_PUBLIC_ORIGIN: `http://localhost:${port}`,
  BOCHA_HOST: '127.0.0.1',
  BOCHA_PORT: port,
  BOCHA_DATABASE_PATH: join(directory, 'bocha.sqlite'),
  BOCHA_BACKUP_DIRECTORY: join(directory, 'backups'),
  BOCHA_BACKUP_KEY: randomBytes(32).toString('hex'),
};
const cli = spawn(
  process.execPath,
  [
    'dist/api/cli.cjs',
    'owner:create',
    '--username',
    'jefe',
    '--name',
    'Perla Negra',
    '--password-stdin',
  ],
  { env, stdio: ['pipe', 'ignore', 'inherit'] },
);
cli.stdin.end('Prueba-Web-Bocha-2026!\n');
await new Promise((resolve, reject) =>
  cli.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('Fixture no inicializada')))),
);
const db = new Database(env.BOCHA_DATABASE_PATH);
db.pragma('foreign_keys=OFF');
db.transaction(() =>
  db.exec(readFileSync('src/worker/db/migrations/048_consultant_role.sql', 'utf8')),
).immediate();
db.pragma('legacy_alter_table=OFF');
db.pragma('foreign_keys=ON');
db.prepare(
  `INSERT INTO users(id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc)
 SELECT 'test-consultant','contador','Contador','CONSULTANT',1,password_hash,1,created_at_utc,updated_at_utc FROM users WHERE username='jefe'`,
).run();
db.prepare(
  "UPDATE business_features SET enabled=1 WHERE feature_key IN ('MONTHLY_DASHBOARD','SUPPLIERS_PURCHASES','SUPPLIER_ACCOUNTS','CUSTOMERS','CUSTOMER_CREDIT')",
).run();
const addParty = db.prepare(
  `INSERT INTO parties(id,name,search_name,active,revision,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES(?,?,?,1,1,?,?,?,?)`,
);
for (let i = 1; i <= 101; i++) {
  const name = `Cliente ${String(i).padStart(3, '0')}`;
  addParty.run(randomUUID(), name, name.toLowerCase(), 1, 0, '2026-01-01', '2026-01-01');
}
const supplierId = randomUUID();
addParty.run(supplierId, 'Proveedor prueba', 'proveedor prueba', 0, 1, '2026-01-01', '2026-01-01');
db.prepare(
  `INSERT INTO purchases(id,number,receipt_key,payload_hash,supplier_id,supplier_name,status,received_at_utc,business_date,total_cents,stock_applied,actor_user_id,actor_name,debt_party_id,debt_original_cents,debt_balance_cents,debt_status,debt_created_at_utc,debt_updated_at_utc)
 SELECT ?,1,?,'hash',?,'Proveedor prueba','RECEIVED','2026-01-01','2026-01-01',12345,1,id,name,?,12345,12345,'OPEN','2026-01-01','2026-01-01' FROM users WHERE username='jefe'`,
).run(randomUUID(), randomUUID(), supplierId, supplierId);
db.exec(`INSERT INTO supplier_invoices(id,number,supplier_id,business_date,total_cents,balance_cents,status,legacy_purchase_id,operation_key,payload_hash,actor_user_id,created_at_utc)
 SELECT id,number,supplier_id,business_date,total_cents,total_cents,'POSTED',id,receipt_key,payload_hash,actor_user_id,received_at_utc FROM purchases WHERE number=1`);
db.close();
const server = spawn(process.execPath, ['dist/api/index.cjs'], {
  env,
  stdio: ['ignore', 'ignore', 'inherit'],
});
const stop = () => server.kill();
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
server.on('exit', (code) => {
  process.exitCode = code ?? 0;
});
