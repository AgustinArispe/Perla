import { mkdtempSync } from 'node:fs';
import Database from 'better-sqlite3';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const directory = mkdtempSync(join(tmpdir(), 'perla-commercial-ui-'));
const port = process.env.BOCHA_WEB_TEST_PORT ?? '19470';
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
// Keep each test under the production login rate limit without weakening it.
db.prepare(
  `INSERT INTO users(id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc,system_admin)
  SELECT '00000000-0000-4000-8000-000000000098','jefe2','Dueña de prueba','OWNER',active,password_hash,revision,created_at_utc,updated_at_utc,system_admin
  FROM users WHERE username='jefe'`,
).run();
// Iris uses a separate quota in the disposable test database.
db.prepare(
  `INSERT INTO users(id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc,system_admin)
  SELECT '00000000-0000-4000-8000-000000000097','pruebairis','Prueba de Iris','OWNER',active,password_hash,revision,created_at_utc,updated_at_utc,system_admin
  FROM users WHERE username='jefe'`,
).run();
const now = new Date().toISOString();
for (const key of [
  'BUSINESS_UNITS',
  'CUSTOMER_CREDIT',
  'QUOTATIONS',
  'CUSTOMER_ORDERS',
  'CUSTOMER_ADVANCES',
  'STOCK_RESERVATIONS',
  'PARTIAL_DELIVERIES',
])
  db.prepare(
    "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES (?,1,?,'ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
  ).run(key, now);
db.prepare(
  "INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,stock_initialized,min_stock_base,revision,created_at_utc,updated_at_utc) VALUES('00000000-0000-4000-8000-000000000099','P-TEST','Producto de prueba','producto de prueba','UNIT',10000,1,1,1,0,1,?,?)",
).run(now, now);
db.exec(
  "INSERT INTO inventory_balances(product_id,quantity_base,revision) VALUES('00000000-0000-4000-8000-000000000099',10,1); INSERT INTO location_inventory_balances(location_id,product_id,quantity_base,revision) VALUES('00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000099',10,1); UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key='DELIVERY_NOTES_SALES'",
);
db.prepare(
  "INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,stock_initialized,min_stock_base,revision,created_at_utc,updated_at_utc) VALUES('00000000-0000-4000-8000-000000000098','P-REM','Caja de envío','caja de envio','UNIT',10000,1,1,1,0,1,?,?)",
).run(now, now);
db.exec(
  "INSERT INTO inventory_balances(product_id,quantity_base,revision) VALUES('00000000-0000-4000-8000-000000000098',10,1); INSERT INTO location_inventory_balances(location_id,product_id,quantity_base,revision) VALUES('00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000098',10,1)",
);
db.exec("UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key='LOTS'");
db.exec("UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key='CUSTOMERS'");
db.prepare("INSERT INTO parties(id,name,search_name,is_customer,credit_enabled,credit_limit_cents,created_at_utc,updated_at_utc) VALUES(?,?,?,1,1,10000000,?,?)").run('00000000-0000-4000-8000-000000000888','Cliente Cobranzas','cliente cobranzas',now,now);
const insertCatalogItem = db.prepare(
  "INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,min_stock_base,revision,created_at_utc,updated_at_utc) VALUES(?,?,?,?,'UNIT',10000,1,0,0,1,?,?)",
);
for (const [sku, name] of [
  ['TEST-CEM', 'Cemento Portland bolsa 50 kg'],
  ['TEST-CEM-R', 'Cemento rápido bolsa 25 kg'],
  ['TEST-LH-8', 'Ladrillo hueco 8x18x33'],
  ['TEST-LH-8-B', 'Ladrillo hueco 8x18x33'],
  ['TEST-LM', 'Ladrillo común macizo'],
  ['TEST-LH-12', 'Ladrillo hueco 12x18x33'],
]) insertCatalogItem.run(crypto.randomUUID(), sku, name, name.toLowerCase(), now, now);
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
