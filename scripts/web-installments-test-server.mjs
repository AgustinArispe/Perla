import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import Database from 'better-sqlite3';
const directory = mkdtempSync(join(tmpdir(), 'perla-cuotas-e2e-'));
const port = '19521';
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
db.transaction(() => {
  for (const file of [
    '045_supplier_invoices.sql',
    '050_advances_draft.sql',
    '052_wholesale_draft.sql',
  ])
    db.exec(readFileSync(`src/worker/db/migrations/${file}`, 'utf8'));
}).immediate();
db.pragma('legacy_alter_table=OFF');
db.pragma('foreign_keys=ON');
for (const key of [
  'PRODUCT_PRESENTATIONS',
  'PROMOTIONS',
  'CUSTOMER_PRICE_LISTS',
  'PAYMENT_TERMS',
  'EXPENSES',
  'MONTHLY_DASHBOARD',
  'COSTS_MARGIN',
  'CUSTOMERS',
  'CUSTOMER_CREDIT',
  'SUPPLIERS_PURCHASES',
  'SUPPLIER_ACCOUNTS',
])
  db.prepare(
    "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES(?,1,'ACTIVE',?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
  ).run(key, new Date().toISOString());
if (process.env.PERLA_PRICE_LIST_PAGES === '1') {
  const list = randomUUID();
  const product = db.prepare(
    `INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,min_stock_base,revision,created_at_utc,updated_at_utc) VALUES(?,?,?,?, 'UNIT',100,1,0,0,1,?,?)`,
  );
  const item = db.prepare(
    'INSERT INTO price_list_items(id,list_id,product_id,presentation_id,price_cents) VALUES(?,?,?,NULL,100)',
  );
  db.transaction(() => {
    db.prepare(
      "INSERT INTO price_lists(id,name,active,allow_promotion,revision) VALUES(?,'Lista multipágina',1,0,1)",
    ).run(list);
    for (let i = 0; i < 105; i++) {
      const id = randomUUID();
      const number = String(i).padStart(3, '0');
      product.run(
        id,
        `PAGE-${number}`,
        `Artículo página ${number}`,
        `articulo pagina ${number}`,
        '2026-01-01',
        '2026-01-01',
      );
      item.run(randomUUID(), list, id);
    }
  })();
}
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
