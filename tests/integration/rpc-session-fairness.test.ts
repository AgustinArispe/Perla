import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { WebWorkerClient } from '../../src/server/rpc';

test('una sesión no ocupa toda la cola y otras sesiones conservan acceso', async () => {
 const dir = mkdtempSync(join(tmpdir(), 'perla-fair-rpc-'));
 const path = join(dir, 'worker.cjs');
 writeFileSync(path, `const {parentPort}=require('node:worker_threads');parentPort.postMessage({ready:true});parentPort.on('message',m=>{setTimeout(()=>parentPort.postMessage({id:m.id,result:{ok:true,value:m.operation}}),100)})`);
 const client = new WebWorkerClient(path, { databasePath: ':memory:', backupDirectory: dir, backupKey: Buffer.alloc(32), appVersion: 'test' });
 try {
  await client.ready;
  const first = Array.from({length:16}, () => client.request('test', {}, 'session-a'));
  expect(await client.request('overflow', {}, 'session-a')).toMatchObject({ok:false,error:{code:'DB_BUSY'}});
  expect(await client.request('other', {}, 'session-b')).toEqual({ok:true,value:'other'});
  await Promise.all(first);
  expect(await client.request('again', {}, 'session-a')).toMatchObject({ok:true});
 } finally { await client.close(); rmSync(dir,{recursive:true,force:true}); }
});
