---
tags: [System Design, Performance]
---

# Scalability and bottlenecks

<span class="badge hard">Hard</span>

!!! success "Golden rule"
    Measure first, then fix. Never answer "add more compute" before locating the bottleneck. Bottlenecks usually sit in **IO** (reading too much), **compute**, **shuffle/network**, **skew**, or **orchestration** (waiting, not working).

## Bottleneck cheat sheet

| Symptom | Likely cause | First fix |
|---|---|---|
| One slow task | Data skew | AQE, salting |
| Huge shuffle | Big joins, wide transforms | Broadcast, filter early |
| Many tiny files | Over-partitioning, streaming | Compaction |
| High data scanned | No pruning, wrong format | Parquet, partitioning |
| Tasks queued | Orchestration limits | Concurrency, pools |
| Growing lag | Slow consumer or sink | Scale consumers, batch writes |
| OOM or spill | Skew, big partitions | Fix skew, then memory |
| Source DB slow | Heavy extracts | CDC, read replica |

## How do you make a solution scale?

More data should mean **more machines, not a redesign**:

- Separate storage and compute (S3/ADLS + Spark or Snowflake).
- Distributed engines with autoscaling.
- Incremental processing instead of full loads.
- Partitioning and clustering so queries stay fast as tables grow.
- Stateless, idempotent jobs that can be rerun or parallelised.
- Monitor rows, runtime and cost per run to act before it breaks.

## A pipeline for billions of records

```mermaid
flowchart LR
    I["Auto Loader / Kafka / CDC"] --> B["Bronze<br/>append-only Delta"] --> S["Silver<br/>incremental MERGE<br/>checkpoints"] --> G["Gold<br/>pre-aggregates"]
    S -.-> L["Layout: partition by date,<br/>liquid clustering, OPTIMIZE"]
```

Avoid UDFs, broadcast small tables, handle skew; make every step idempotent with retries, data quality checks and alerts on runtime and row counts.

## More data without more cost

Incremental loads; read less (pruning, clustering, needed columns); right-size compute (autoscaling, auto-stop, job clusters, spot instances); storage tiers and retention (VACUUM, cheaper tiers); pre-aggregate for dashboards; track cost per job and fix the top spenders.

## Data volume grows 10×

Find which step's runtime grows fastest. Then: full loads → incremental (watermarks, CDC, MERGE); remove single-node steps (pandas, `collect()`, Python loops); fix layout and small files; broadcast and fix skew; move from one nightly window to micro-batches; **load-test with 10× data** before going live.

## Batch or streaming?

Decide by required freshness and its business value. Batch (hourly/daily) for reports, finance, ML training: simpler and cheaper. Streaming (seconds) for fraud, live tracking, alerts. Micro-batch is often the middle ground. Ask: "If this data is an hour late, what goes wrong?" If nothing, choose batch.

## More bottleneck scenarios

| Scenario | What to check | Fix |
|---|---|---|
| Airflow tasks stuck in queued | Scheduler lag, parallelism, pools, worker slots, DAG parse time | Raise concurrency, pools, light DAG files, deferrable sensors; move heavy work out |
| Postgres source slows because of extracts | `pg_stat_statements`, slow log, `EXPLAIN ANALYZE`, locks | Log-based CDC, read replica, indexes, incremental extract on indexed columns, off-peak |
| DMS replication lag rising | CDC latency (source/target), instance CPU/memory, big transactions, target write speed | Scale the instance, split tasks by table groups, tune batch apply, limited LOB mode, lag alarms |
| Window + join query on a huge table is slow | Plan: full scans, big sorts, row explosion | Reduce rows before joins and windows, sensible window partition key, no unbounded windows, replace correlated subqueries; verify results match |
