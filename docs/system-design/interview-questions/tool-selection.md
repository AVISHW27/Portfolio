---
tags: [System Design, Tool Selection]
---

# Choosing tools

<span class="badge medium">Medium</span>

## New project from scratch: how do you pick tools?

!!! success "Short answer"
    Requirements first, tools second. Five questions decide almost everything, then compare 2–3 options per layer.

1. **Volume:** how much data, how fast does it grow?
2. **Latency:** daily, hourly, minutes, seconds?
3. **Data type:** tables, JSON, files/images/logs?
4. **Consumers:** BI, ad-hoc SQL, ML, applications/APIs?
5. **Constraints:** team skills, budget, existing cloud, compliance.

| Layer | Options | Decide by |
|---|---|---|
| Ingestion | Fivetran/Airbyte (SaaS), DMS/Debezium (CDC), Kafka (events), custom Python | Source type, latency, maintenance, cost |
| Storage / compute | Snowflake, BigQuery, Redshift, Databricks, Postgres | Volume, concurrency, workload mix, skills, lock-in |
| Transformation | dbt (SQL), Spark (large/complex), Python | Skills, data size, testing and lineage needs |
| Orchestration | Airflow, Dagster, ADF, cloud-native | Dependencies, retries, existing stack |
| Serving | BI tool, semantic layer, reverse ETL, APIs | Consumers and SLAs |

| Size | Roughly | Tool |
|---|---|---|
| Small | < 100 GB | Postgres + Python/dbt + cron/Airflow (Spark = over-engineering) |
| Medium | 100 GB – a few TB | Snowflake / BigQuery / Redshift + dbt |
| Large | Tens of TB – PB, mixed formats, ML | Databricks / Spark + Delta/Iceberg on S3 |

## Why Snowflake and not Postgres?

- **Postgres:** excellent for OLTP and small analytics. Row-oriented, usually single-node, storage and compute scale together; heavy analytics and many users hurt it.
- **Snowflake:** separate storage and compute, elastic scaling, high concurrency (separate warehouses), semi-structured data, little admin.
- **Trade-offs:** cost can grow unpredictably (needs FinOps), lock-in, data leaves your infrastructure.
- **Honest close:** with small data and a tiny team, Postgres could be enough. The choice follows the requirements.

## Practice: pick the stack

| Scenario | Stack | Why |
|---|---|---|
| Startup, 20 GB, daily dashboard | Postgres replica → dbt → Metabase | Small data, minimal cost |
| E-commerce, 2 TB, 50 analysts, hourly | Fivetran/CDC → Snowflake → dbt → Tableau | SQL team, BI, concurrency |
| 5 TB/day clickstream + ML | Kafka → S3 (Delta) → Databricks → feature store | Volume, semi-structured, ML |
| Fraud in 30 s | Kafka → Flink → alert + S3 archive | Event latency, per-card state |
| Live ops dashboard < 1 s | Kafka → Druid / Pinot | Warehouses aren't sub-second on fresh data |
| 200 microservice DBs → lake | CDC → Kafka → bronze/silver/gold | No source load, deletes, replay |
| Pharma, regulated, daily | Batch → warehouse/lakehouse, versioned + audited | Correctness and audit > speed |
| Startup 15 GB, CTO wants "Databricks + Kafka" | Postgres replica + dbt + Metabase, with growth triggers | Push back on over-engineering, and say when you'd move |

## Logistics: 300 vans send GPS every 10 s; live map + morning report

Math first: 300 ÷ 10 s = **30 events/sec** ≈ 2.6M/day ≈ 0.5 GB/day. Small data, but real-time.

| Option | Verdict | Why |
|---|---|---|
| Everything in Snowflake, map reads from it | ✗ | Row-by-row inserts are a warehouse anti-pattern; warehouse on 24×7; not for lookups |
| Nightly CSV → Airflow → Snowflake | ✗ | Fine for the report, impossible for a live map |
| Kafka → Flink → Druid + Databricks | ⚠ | Works, but a stack for 100Ks of events/sec; 5 systems to run |
| Kinesis → small consumer → Postgres; S3 → daily batch | ✓ | Right-sized: serving in Postgres, analytics in batch, raw in S3 |

```mermaid
flowchart LR
    V["300 vans<br/>GPS every 10 s"] --> K["Kinesis<br/>1 shard"]
    K --> L["Lambda upsert"] --> PG[("Postgres<br/>latest position<br/>300 rows")] --> MAP["Live map<br/>seconds"]
    K --> S3["S3 raw<br/>Parquet by date"] --> B["Daily dbt / SQL"] --> REP["Morning report"]
```

```sql
INSERT INTO van_current_position (van_id, lat, lon, event_time)
VALUES (42, 50.94, 6.96, '2026-11-16 17:50:10')
ON CONFLICT (van_id) DO UPDATE
SET lat = EXCLUDED.lat, lon = EXCLUDED.lon, event_time = EXCLUDED.event_time
WHERE EXCLUDED.event_time > van_current_position.event_time;   -- late events can't overwrite
```

"Van stopped for 15 min" alert = a `last_moved_at` column in Postgres + one query per minute. No Flink needed.

!!! tip "Answer formula"
    "Requirement (500 GB/day, hourly SLA, SQL analysts) → Snowflake → because columnar MPP, concurrency, little ops → Databricks was the alternative, but without ML or streaming the extra complexity isn't justified → I'd revisit at 10× volume or when ML arrives."
