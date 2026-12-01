import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import Database from 'better-sqlite3';
const plan = process.env.PERLA_TEST_PLAN;
if (!['NEGRA','NACAR','DORADA'].includes(plan)) throw new Error('Plan de prueba inválido');
const directory = mkdtempSync(join(tmpdir(), 'perla-real-plan-'));
const port = process.env.BOCHA_WEB_TEST_PORT;
const database = join(directory, 'pos.sqlite');
const env = { ...process.env, NODE_ENV:'test', BOCHA_PUBLIC_ORIGIN:`http://localhost:${port}`, BOCHA_HOST:'127.0.0.1', BOCHA_PORT:port, BOCHA_DATABASE_PATH:database, BOCHA_BACKUP_DIRECTORY:join(directory,'backups'), BOCHA_BACKUP_KEY:randomBytes(32).toString('hex') };
function cli(args, input) {
  const result = spawnSync(process.execPath,['dist/api/cli.cjs',...args],{env,input,encoding:'utf8'});
  if(result.status !== 0) throw new Error(result.stderr || 'CLI de fixture falló');
}
cli(['owner:create','--username','jefe','--name','Negocio de prueba','--password-stdin'],'Prueba-Web-Bocha-2026!\n');
// Fixture vacía: todas las opciones comienzan apagadas antes del aprovisionamiento confiable.
const db = new Database(database);
const keys = ['REPLENISHMENT','STOCK_CONTROL','MONTHLY_DASHBOARD','RECEIPTS','PRODUCT_LABELS','SUPPLIERS_PURCHASES','COSTS_MARGIN','RETURNS','LOTS','PROMOTIONS','NOTIFICATIONS','SUPPLIER_ACCOUNTS','CUSTOMERS','CUSTOMER_CREDIT','LOCATIONS_TRANSFERS'];
const disable = db.prepare("INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES (?,0,'OFF',?) ON CONFLICT(feature_key) DO UPDATE SET enabled=0,mode='OFF'");
for(const key of keys) disable.run(key,new Date().toISOString());
db.close();
cli(['plan:set','--plan',plan,'--revision','1']);
const server = spawn(process.execPath,['dist/api/index.cjs'],{env,stdio:['ignore','ignore','inherit']});
process.on('SIGTERM',()=>server.kill());process.on('SIGINT',()=>server.kill());
server.on('exit',code=>{process.exitCode=code??0;});
