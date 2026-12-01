import { mkdtempSync, readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
const directory = mkdtempSync(join(tmpdir(), 'perla-invoice-ui-'));
const port = '19449';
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
  ['dist/api/cli.cjs', 'owner:create', '--username', 'jefe', '--name', 'Jefe', '--password-stdin'],
  { env, stdio: ['pipe', 'ignore', 'inherit'] },
);
cli.stdin.end('Prueba-Web-Bocha-2026!\n');
await new Promise((resolve, reject) =>
  cli.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('Fixture no inicializada')))),
);
const db = new Database(env.BOCHA_DATABASE_PATH);
db.exec(readFileSync('src/worker/db/migrations/045_supplier_invoices.sql', 'utf8'));
db.exec(readFileSync('src/worker/db/migrations/051_supplier_returns_draft.sql', 'utf8'));
db.prepare(
  "UPDATE business_features SET enabled=1 WHERE feature_key IN ('SUPPLIERS_PURCHASES','SUPPLIER_ACCOUNTS','STOCK_CONTROL','COSTS_MARGIN','MONTHLY_DASHBOARD','LOTS')",
).run();
db.prepare(
  "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('PURCHASE_INVOICING',1,?,'ACTIVE')",
).run(new Date().toISOString());
db.prepare(
  "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('SUPPLIER_RETURNS',1,?,'ACTIVE')",
).run(new Date().toISOString());
const now = new Date().toISOString();
db.prepare(
  'INSERT INTO parties(id,name,search_name,active,revision,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES(?,?,?,1,1,0,1,?,?)',
).run(randomUUID(), 'Proveedor factura', 'proveedor factura', now, now);
const productId = randomUUID();
db.prepare(
  'INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,stock_initialized,min_stock_base,revision,created_at_utc,updated_at_utc) VALUES(?,?,?,?,?,1000,1,1,1,0,1,?,?)',
).run(productId, 'ART-1', 'Producto factura', 'producto factura', 'UNIT', now, now);
db.prepare('INSERT INTO inventory_balances(product_id,quantity_base,revision) VALUES (?,0,1)').run(
  productId,
);
db.prepare(
  'INSERT INTO location_inventory_balances(location_id,product_id,quantity_base,revision) VALUES ((SELECT id FROM locations WHERE is_default=1),?,0,1)',
).run(productId);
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
