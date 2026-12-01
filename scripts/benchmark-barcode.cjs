const Database = require('better-sqlite3');
const { performance } = require('node:perf_hooks');
const path = require('node:path');
const { realpathSync } = require('node:fs');
const directory = process.argv[2] && realpathSync(process.argv[2]);
if (!directory || !directory.startsWith(realpathSync('.data/query-benchmarks') + path.sep)) {
  throw new Error('Usá un fixture aislado dentro de .data/query-benchmarks');
}
const { CatalogRepository } = require(path.resolve(directory, 'runtime.cjs'));
const db = new Database(path.resolve(directory, 'fixture.sqlite'));
try {
  db.prepare("UPDATE products SET barcode=? WHERE sku=?").run('7791234567890', 'BENCH-0000');
  const repository = new CatalogRepository(db);
  for (let i = 0; i < 100; i++) repository.findByBarcode('7791234567890');
  const samples = [];
  for (let i = 0; i < 1000; i++) {
    const start = performance.now();
    const product = repository.findByBarcode('7791234567890');
    if (product.sku !== 'BENCH-0000') throw new Error('Incorrect product');
    samples.push(performance.now() - start);
  }
  samples.sort((a, b) => a - b);
  console.log(JSON.stringify({p50: samples[499], p95: samples[949], p99: samples[989], max: samples[999]}));
} finally { db.close(); }
