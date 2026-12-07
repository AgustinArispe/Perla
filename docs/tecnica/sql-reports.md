# Consultas · reports

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Buscar por tabla](consultas.md)

<a id="src-worker-reports-queries-ts-1926"></a>

### rows · [worker/reports/queries.ts:41](../../src/worker/reports/queries.ts#L41)

```ts
this.db
      .prepare(sql)
      .safeIntegers(true)
```


<a id="src-worker-reports-queries-ts-6904"></a>

### month · [worker/reports/queries.ts:157](../../src/worker/reports/queries.ts#L157)

```ts
this.db
        .prepare(
          `CREATE TEMP TABLE perla_month_movements AS ${movementLines} SELECT * FROM movements`,
        )
        .run(period.from, period.to, period.from, period.to)
```


<a id="src-worker-reports-queries-ts-14563"></a>

### month · [worker/reports/queries.ts:314](../../src/worker/reports/queries.ts#L314)

```ts
this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoice_period_adjustments'",
        )
        .get()
```


<a id="src-worker-reports-queries-ts-14774"></a>

### month · [worker/reports/queries.ts:320](../../src/worker/reports/queries.ts#L320)

```ts
this.db
            .prepare(
              'SELECT COALESCE(SUM(amount_cents),0) amount,COUNT(*) count FROM supplier_invoice_period_adjustments WHERE business_date BETWEEN ? AND ?',
            )
            .get(period.from, period.to)
```


<a id="src-worker-reports-queries-ts-15456"></a>

### month · [worker/reports/queries.ts:333](../../src/worker/reports/queries.ts#L333)

```ts
this.db.exec('DROP TABLE temp.perla_month_movements')
```
