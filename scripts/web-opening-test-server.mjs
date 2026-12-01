import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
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
const benchmarkSource = process.env.PERLA_OPENING_BENCH_DB;
if (benchmarkSource) {
  const allowed = `${resolve('.data/query-benchmarks')}${sep}`;
  if (!resolve(benchmarkSource).startsWith(allowed))
    throw new Error('Fixture de benchmark fuera del directorio permitido');
  const source = new Database(resolve(benchmarkSource), { readonly: true, fileMustExist: true });
  try {
    await source.backup(env.BOCHA_DATABASE_PATH);
  } finally {
    source.close();
  }
}
const cli =
  !benchmarkSource &&
  spawn(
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
if (cli) {
  cli.stdin.end('Prueba-Web-Bocha-2026!\n');
  await new Promise((resolve, reject) =>
    cli.on('exit', (code) =>
      code === 0 ? resolve() : reject(new Error('Fixture no inicializada')),
    ),
  );
}
const db = new Database(env.BOCHA_DATABASE_PATH);
db.pragma('foreign_keys=OFF');
db.transaction(() =>
  db.exec(
    readFileSync('src/worker/db/migrations/045_supplier_invoices.sql', 'utf8') +
      readFileSync('src/worker/db/migrations/047_opening_balances.sql', 'utf8') +
      readFileSync('src/worker/db/migrations/048_consultant_role.sql', 'utf8'),
  ),
).immediate();
db.pragma('legacy_alter_table=OFF');
db.pragma('foreign_keys=ON');
db.prepare(
  `INSERT INTO users(id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc)
 SELECT 'test-consultant','contador','Contador','CONSULTANT',1,password_hash,1,created_at_utc,updated_at_utc FROM users WHERE username=?`,
).run(benchmarkSource ? 'benchmark' : 'jefe');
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
db.transaction(() => {
  for (
    let i = 1;
    i <= (benchmarkSource ? (process.env.PERLA_OPENING_BENCH_FULL === '1' ? 25000 : 2501) : 501);
    i++
  ) {
    const suffix = String(i).padStart(12, '0');
    const name = `Importación ${suffix}`;
    addParty.run(
      `00000000-0000-4000-8000-${suffix}`,
      name,
      name.toLowerCase(),
      1,
      0,
      '2026-01-01',
      '2026-01-01',
    );
  }
})();
const supplierId = randomUUID();
addParty.run(supplierId, 'Proveedor prueba', 'proveedor prueba', 0, 1, '2026-01-01', '2026-01-01');
db.prepare(
  `INSERT INTO purchases(id,number,receipt_key,payload_hash,supplier_id,supplier_name,status,received_at_utc,business_date,total_cents,stock_applied,actor_user_id,actor_name,debt_party_id,debt_original_cents,debt_balance_cents,debt_status,debt_created_at_utc,debt_updated_at_utc)
 SELECT ?,1,?,'hash',?,'Proveedor prueba','RECEIVED','2026-01-01','2026-01-01',12345,1,id,name,?,12345,12345,'OPEN','2026-01-01','2026-01-01' FROM users WHERE username='jefe'`,
).run(randomUUID(), randomUUID(), supplierId, supplierId);
db.prepare(
  "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('OPENING_IMPORTS',1,'2026-01-01')",
).run();
db.close();
const server = spawn(process.execPath, ['dist/api/index.cjs'], {
  env,
  stdio: ['ignore', 'ignore', 'inherit'],
});
if (process.env.PERLA_EXPORT_BENCH_MARKER)
  writeFileSync(process.env.PERLA_EXPORT_BENCH_MARKER, JSON.stringify({ pid: server.pid, databasePath: env.BOCHA_DATABASE_PATH }));
const stop = () => server.kill();
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
server.on('exit', (code) => {
  process.exitCode = code ?? 0;
});
