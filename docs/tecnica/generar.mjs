// Regenera referencias exclusivamente desde el código; nunca abre una base del negocio.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const require = createRequire(resolve(root, 'package.json'));
const bundle = await build({
  stdin: {
    contents: `export * from './src/worker/db/migrations'; export * from './src/domain/permissions'; export * from './src/shared/requests'; export * from './src/shared/operations'; export * from './src/shared/fiscal'; export * from './src/shared/excel'; export * from './src/shared/control'; export * from './src/shared/web';`,
    resolveDir: root,
    loader: 'ts',
  },
  write: false,
  bundle: true,
  platform: 'node',
  format: 'cjs',
  packages: 'external',
  plugins: [
    {
      name: 'sql',
      setup(b) {
        b.onResolve({ filter: /\.sql\?raw$/ }, (a) => ({
          path: resolve(a.resolveDir, a.path.slice(0, -4)),
          namespace: 'sql',
        }));
        b.onLoad({ filter: /.*/, namespace: 'sql' }, async (a) => ({
          contents: await readFile(a.path, 'utf8'),
          loader: 'text',
        }));
      },
    },
  ],
});
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, mod, mod.exports);
const { SCHEMA_VERSION, migrate } = mod.exports;
const Database = require('better-sqlite3');
const db = new Database(':memory:');
db.pragma('foreign_keys = ON');
migrate(db);
import ts from 'typescript';
import { z } from 'zod';
const config = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile);
const options = ts.parseJsonConfigFileContent(config.config, ts.sys, root).options;
const files = ts.sys.readDirectory(resolve(root, 'src'), ['.ts', '.tsx']).sort();
const program = ts.createProgram(files, options),
  checker = program.getTypeChecker();
const walk = (n, fn) => {
  fn(n);
  ts.forEachChild(n, (c) => walk(c, fn));
};
const line = (n) => n.getSourceFile().getLineAndCharacterOfPosition(n.getStart()).line + 1;
const path = (n) => relative(root, n.getSourceFile().fileName);
const ref = (n, label = path(n).slice(4) + ':' + line(n)) =>
  '[' + label + '](../../' + path(n) + '#L' + line(n) + ')';
const code = (x) => '`' + x + '`';
const block = (lang, s) => '\n```' + lang + '\n' + s + '\n```\n\n';
const save = (name, title, s) =>
  writeFile(
    resolve(here, name + '.md'),
    '# ' +
      title +
      '\n\n[Índice técnico](README.md) · Referencia generada · SQLite ' +
      SCHEMA_VERSION +
      '\n\n' +
      s.trimEnd() + '\n',
  );
const sf = program.getSourceFile(resolve(root, 'src/server/app.ts')),
  routes = [];
walk(sf, (n) => {
  if (!ts.isCallExpression(n) || n.expression.getText() !== 'route') return;
  const [m, u, o, a] = n.arguments;
  const add = (method, url, op) =>
    routes.push({ method, url, op, adapter: a?.getText() ?? 'r.body ?? null', n });
  if (ts.isStringLiteral(o)) return add(m.text, u.text, o.text);
  let loop = n.parent;
  while (loop && !ts.isForOfStatement(loop)) loop = loop.parent;
  const entries = (loop.expression.expression ?? loop.expression).elements;
  for (const e of entries) {
    if (ts.isArrayLiteralExpression(e)) {
      const [method, url, op] = e.elements.map((x) => x.text);
      add(method, '/api/v1/' + url, op);
    } else {
      const group = m.text === 'POST' ? 'fiscal' : 'exports';
      add(m.text, '/api/v1/' + group + '/' + e.text, group + '.' + e.text);
    }
  }
});
const schemas = { ...mod.exports.RequestSchemas, ...mod.exports.OperationSchemas };
const methodRefs = new Map();
const validators = {},
  methods = {},
  screens = new Map();
const E = mod.exports,
  none = z.strictObject({}),
  id = z.uuid();
const base = z
    .string()
    .max(28 * 1024 * 1024)
    .regex(/^[A-Za-z0-9+/]*={0,2}$/),
  col = z.string().min(1).max(200);
Object.assign(schemas, {
  'auth.terminal': E.SelectTerminalSchema,
  'checkout.calculateWeight': E.WeightCalculatorSchema,
  'exports.preview': E.ExcelPreviewRequestSchema,
  'exports.excel': E.ExcelRequestSchema,
  'control.export': E.ControlExportRequestSchema,
  'control.exportPreview': E.ControlExportRequestSchema,
  'backups.inspect': E.BackupIdSchema,
  'backups.download': E.BackupIdSchema,
  'backups.list': none,
  'backups.create': none,
  'backups.restore': E.RestoreBackupSchema,
  'internal.health': z.null(),
  'internal.importPreview': z.strictObject({
    content: z.string().max(10 * 1024 * 1024),
    sourceName: z.string().max(180),
  }),
  'internal.openingCsv': z.strictObject({
    contentBase64: base,
    mapping: z.strictObject({ externalId: col, name: col, direction: col, amount: col }),
  }),
  'internal.xlsxPrepared': z.strictObject({
    contentBase64: base,
    kind: z.enum(['parties', 'openings']),
    mapping: z.record(z.string(), z.string()),
  }),
  'fiscal.view': z.object({
    state: z.enum(['BORRADOR', 'PENDIENTE', 'AUTORIZADA', 'RECHAZADA']).optional(),
    documentKind: z.enum(['ALL', 'INVOICE', 'CREDIT']).default('ALL'),
    query: z.string().trim().max(100).default(''),
    page: z.number().int().min(0).max(100000).default(0),
  }),
  'fiscal.test': none,
  'fiscal.configure': E.profileSchema,
  'fiscal.lines': id,
  'fiscal.pdf': id,
  'fiscal.issue': id,
  'fiscal.draft': z.strictObject({
    sourceId: id,
    receiver: E.receiverSchema,
    rateIds: z.record(z.string(), z.number().int()),
  }),
});
const objects = db
  .prepare(
    "SELECT * FROM sqlite_master WHERE type IN ('table','view','trigger') AND name NOT LIKE 'sqlite_%' ORDER BY type,name",
  )
  .all();
const usage = new Map(objects.filter((x) => x.type !== 'trigger').map((x) => [x.name, new Map()]));
const groups = {},
  sql = {},
  hits = {},
  types = {},
  control = {};
const ops = new Set(routes.map((x) => x.op));
const anchor = (x) => x.replace(/[^a-z0-9]/gi, '-').toLowerCase();
for (const file of files) {
  const f = program.getSourceFile(file),
    p = path(f),
    domain = p.split('/')[1],
    unit = p.split('/')[2].replace(/\.tsx?$/, '');
  const key = domain === 'worker' ? unit : domain;
  walk(f, (n) => {
    if (domain === 'renderer' && ts.isStringLiteral(n) && n.text.startsWith('/')) {
      const url = n.text.split('?')[0].replace(/^\/api\/v1/, '');
      if (!screens.has(url)) screens.set(url, new Map());
      screens.get(url).set(p, n);
    }
    if (
      ['worker', 'server'].includes(domain) &&
      (ts.isMethodDeclaration(n) || ts.isFunctionDeclaration(n)) &&
      n.name &&
      n.body
    ) {
      const sig = checker.getSignatureFromDeclaration(n);
      if (sig) {
        const result = checker
          .typeToString(
            checker.getReturnTypeOfSignature(sig),
            n,
            ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias,
          )
          .replaceAll(root + '/', '');
        const aid = anchor(p) + '-' + n.getStart();
        methodRefs.set(n, aid);
        (methods[key] ??= []).push(
          '<a id="' +
            aid +
            '"></a>\n\n' +
            ref(n, (n.parent.name?.getText() ?? unit) + '.' + n.name.getText()) +
            block('ts', result),
        );
      }
    }
    if (
      ts.isStringLiteral(n) &&
      ops.has(n.text) &&
      ['renderer', 'server', 'worker', 'shared', 'preload'].includes(domain) &&
      !p.includes('test') &&
      p !== 'src/server/app.ts'
    ) {
      const h = (hits[n.text] ??= new Map());
      const weight = ts.isCaseClause(n.parent) ? 2 : ts.isBinaryExpression(n.parent) ? 3 : 1;
      if (!h.has(p) || h.get(p).weight < weight) h.set(p, { weight, n });
    }
    if (
      ts.isCallExpression(n) &&
      ts.isPropertyAccessExpression(n.expression) &&
      ['prepare', 'exec'].includes(n.expression.name.text) &&
      n.arguments.length &&
      ['worker', 'server'].includes(domain) &&
      !p.includes('/migrations')
    ) {
      if (
        n.expression.name.text === 'exec' &&
        !/db|database|sqlite/i.test(n.expression.expression.getText())
      )
        return;
      let stmt = n;
      if (ts.isPropertyAccessExpression(n.parent) && ts.isCallExpression(n.parent.parent))
        stmt = n.parent.parent;
      const arg = n.arguments[0];
      const init = ts.isIdentifier(arg)
        ? checker.getSymbolAtLocation(arg)?.valueDeclaration?.initializer
        : undefined;
      const expression = init?.getText() ?? arg.getText();
      const target = anchor(p) + '-' + n.getStart();
      let owner = n.parent;
      while (owner.parent && !ts.isMethodDeclaration(owner) && !ts.isFunctionDeclaration(owner))
        owner = owner.parent;
      const label = p.slice(4) + ':' + line(n);
      (sql[key] ??= []).push(
        '<a id="' +
          target +
          '"></a>\n\n### ' +
          (owner.name?.getText() ?? unit) +
          ' · ' +
          ref(n, label) +
          '\n' +
          (init ? ref(init, 'Expresión inicial') + block('ts', expression) : '') +
          block('ts', stmt.getText()),
      );
      for (const match of expression.matchAll(
        /\b(delete\s+from|from|join|into|update)\s+["`[]?([a-z_]\w*)/gi,
      )) {
        const map = usage.get(match[2].toLowerCase());
        if (!map) continue;
        const mode = /^(from|join)$/i.test(match[1]) ? 'Lee' : 'Modifica';
        map.set(target + mode, mode + ' [' + label + '](sql-' + key + '.md#' + target + ')');
      }
    }
    if (
      domain === 'shared' &&
      ts.isVariableStatement(n) &&
      n.parent === f &&
      /Schema|\bz\s*\./.test(n.getText())
    )
      (validators[unit] ??= []).push(
        ref(n, n.declarationList.declarations[0].name.getText()) + block('ts', n.getText()),
      );
    if (domain === 'shared' && (ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n)))
      (types[unit] ??= []).push(ref(n, n.name.text) + block('ts', n.getText()));
    if (
      domain === 'worker' &&
      unit === 'control' &&
      ts.isCallExpression(n) &&
      /\.parse$/.test(n.expression.getText())
    ) {
      let at = n.parent;
      while (
        at.parent &&
        !ts.isCaseClause(at) &&
        !ts.isMethodDeclaration(at) &&
        !ts.isIfStatement(at)
      )
        at = at.parent;
      const context = (at.expression ?? at.name)?.getText().replace(/\s+/g, ' ') ?? unit;
      (control[p] ??= []).push('### ' + code(context) + ' · ' + ref(n) + block('ts', n.getText()));
    }
  });
}
let idx = '| Operación | Método y ruta |\n|---|---|\n';
const grouped = Object.groupBy(routes, (r) => r.op);
for (const op of [...ops].sort()) {
  const group = op[0] < 'd' ? 'a-c' : op[0] < 'p' ? 'd-o' : 'p-z';
  let out = '<a id="' + anchor(op) + '"></a>\n\n## ' + op + '\n\n';
  for (const r of grouped[op]) {
    idx +=
      '| [' +
      op +
      '](api-' +
      group +
      '.md#' +
      anchor(op) +
      ') | ' +
      code(r.method + ' ' + r.url) +
      ' |\n';
    out += code(r.method + ' ' + r.url) + ' · ' + ref(r.n, 'Adaptador') + block('ts', r.adapter);
  }
  if (op === 'backups.upload')
    out += 'Archivo binario con `Content-Type: application/octet-stream`.\n\n';
  else {
    if (!schemas[op]) throw Error(op);
    const data = z.toJSONSchema(schemas[op], {
      io: 'input',
      unrepresentable: 'any',
    });
    out += '**Entrada**' + block('json', JSON.stringify(data, null, 2));
  }
  const dispatch = new Set();
  for (const { n } of hits[op]?.values() ?? []) {
    if (
      ![
        'src/worker/application.ts',
        'src/worker/operations/service.ts',
        'src/server/runtime.ts',
      ].includes(path(n))
    )
      continue;
    let branch = n.parent;
    if (ts.isBinaryExpression(branch)) {
      while (ts.isBinaryExpression(branch.parent)) branch = branch.parent;
      if (!ts.isIfStatement(branch.parent)) continue;
      branch = branch.parent.thenStatement;
    } else if (!ts.isCaseClause(branch)) continue;
    walk(branch, (ret) => {
      if (!ts.isReturnStatement(ret) || !ret.expression || !ts.isCallExpression(ret.expression))
        return;
      const d = checker.getResolvedSignature(ret.expression)?.declaration;
      if (!d?.name || !path(d).startsWith('src/')) return;
      const label = [d.parent.name?.getText(), d.name.getText()].filter(Boolean).join('.');
      dispatch.add(
        methodRefs.has(d) ? '[' + label + '](salidas.md#' + methodRefs.get(d) + ')' : ref(d, label),
      );
    });
  }
  if (dispatch.size)
    out +=
      'Métodos y retornos de la rama · ' +
      [...dispatch].join(' · ') +
      ' · [Tipos de retorno](salidas.md)\n\n';
  const links = [...(hits[op]?.values() ?? [])].map((x) => ref(x.n));
  for (const r of grouped[op])
    for (const n of screens.get(r.url.slice(7))?.values() ?? []) links.push(ref(n));
  if (op.startsWith('fiscal.')) links.push('[Servicio fiscal](../../src/server/fiscal/service.ts)');
  out += links.join(' · ') + '\n\n';
  (groups[group] ??= []).push(out);
}
for (const [g, entries] of Object.entries(groups))
  await save(
    'api-' + g,
    'Contratos ' + g.toUpperCase(),
    '[Cómo leer las entradas y respuestas](contratos.md) · [Buscar ruta](rutas.md)\n\n' +
      entries.join(''),
  );
await save('rutas', 'Índice de ' + routes.length + ' rutas HTTP', idx);
const sections = (obj) =>
  Object.entries(obj)
    .map(([name, a]) => '## ' + name + '\n\n' + a.join('\n'))
    .join('\n');
await save('salidas', 'Retornos de los servicios por método', sections(methods));
await save('validadores', 'Esquemas y reglas compartidas', sections(validators));
await save('tipos', 'Tipos y estructuras compartidas', sections(types));
await save('control', 'Validaciones internas de Control', sections(control));
let catalog = '';
for (const [key, a] of Object.entries(sql).sort()) {
  catalog += '- [' + key + '](sql-' + key + '.md) · ' + a.length + ' llamadas\n';
  await save(
    'sql-' + key,
    'Consultas · ' + key,
    '[Buscar por tabla](consultas.md)\n\n' + a.join('\n'),
  );
}
catalog += '\n## Por tabla o vista\n\n';
for (const [name, map] of [...usage].sort())
  catalog +=
    '### ' +
    name +
    '\n\n' +
    ([...map.values()].map((x) => '- ' + x).join('\n') || 'Sin coincidencias literales.') +
    '\n\n';
await save(
  'consultas',
  'Índice SQL',
  '[Alcance de la búsqueda](datos.md)\n\n## Por servicio\n\n' + catalog,
);
let ddl = '';
for (const kind of ['view', 'trigger']) {
  const rows = objects.filter((o) => o.type === kind);
  ddl += '## ' + (kind === 'view' ? 'Vistas' : 'Disparadores') + ' (' + rows.length + ')\n\n';
  for (const r of rows)
    ddl +=
      '### ' +
      r.name +
      '\n\n' +
      (kind === 'view'
        ? db
            .pragma('table_info("' + r.name + '")')
            .map((c) => code(c.name))
            .join(', ')
        : 'Sobre ' + code(r.tbl_name)) +
      block('sql', r.sql);
}
await save('vistas', 'Vistas y disparadores', ddl);

const samples = async (name, language) => {
  const md = await readFile(resolve(here, name + '.md'), 'utf8');
  return [...md.matchAll(/```(sql|json)\n([\s\S]*?)\n```/g)]
    .filter((m) => m[1] === language)
    .map((m) => m[2]);
};
const json = await samples('circuitos', 'json'),
  queries = await samples('datos', 'sql');
const exampleOps = [
  'commercialQuotes.create',
  'commercialOrders.convert',
  'commercialOrders.deliver',
  'customerAccounts.collect',
  'control.execute',
];
if (json.length !== exampleOps.length || queries.length !== 2) throw Error('Revisar ejemplos');
json.forEach((s, i) => schemas[exampleOps[i]].parse(JSON.parse(s)));
z.strictObject({ orderId: id }).parse(JSON.parse(json.at(-1)).input);
for (const q of queries) db.prepare(q).all({ ped: 'ejemplo' });
if (db.pragma('foreign_key_check').length || db.pragma('quick_check', { simple: true }) !== 'ok')
  throw Error('Integridad SQLite');
db.close();
console.log(
  routes.length,
  'rutas,',
  ops.size,
  'operaciones,',
  Object.values(sql).flat().length,
  'llamadas SQL. Ejemplos e integridad verificados.',
);
