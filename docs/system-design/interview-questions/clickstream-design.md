---
tags: [System Design, Streaming]
---

# Design a real-time clickstream platform

<span class="badge hard">Hard</span>

**Assumptions:** 50M daily users, ~100 events each; live dashboard under 1 minute; finance numbers final next day (T+1); consumers: live dashboard, analysts, ML; mobile events can be up to 24 h late; PII (user_id, IP) under GDPR.

**Numbers:** ~5B events/day, ~58K/sec average, ~175K/sec peak, ~0.5–1 TB/day as Parquet, 64 Kafka partitions.

```mermaid
flowchart LR
    APP["App / web<br/>click events"] --> K["Kafka<br/>64 partitions<br/>schema registry"]
    K --> F["Flink<br/>dedup, enrich,<br/>1-min windows"] --> D["Druid / Pinot<br/>real-time OLAP"] --> LD["Live dashboard<br/>< 1 min"]
    K --> S3["S3 raw Parquet<br/>by ingest hour"] --> SP["Spark / dbt<br/>hourly MERGE<br/>Iceberg / Delta"] --> AN["Analysts, ML<br/>correct, T+1 final"]
```

**One click's story:** the user taps "Add to cart" → a collector writes the event to Kafka (key = session_id), the schema registry validates it → Flink dedups on event_id, enriches with user data, writes 1-minute windows to Druid → live dashboard. In parallel, raw events land in S3 Parquet (partitioned by ingestion hour) → an hourly Spark/dbt MERGE builds the fact table and daily aggregates → analysts query with SQL, ML reads features.

!!! tip "Why two paths?"
    Streaming = **freshness**, batch = **correctness** (late data and dedup settled). Trade-off: two code paths, so keep business logic in a shared library or dbt to avoid drift.

## Deep-dive questions

| Question | Senior answer |
|---|---|
| New column or type change at the source? | Schema registry (backward compatible): new optional columns allowed, type changes fail in the producer's CI. Bypassed? DLQ/quarantine + alert. Raw layer is schema-on-read |
| Late events? | Event time + watermark; after allowed lateness → side output; daily batch re-merges the last 2 days; dashboard shows provisional vs final; raw partitioned by ingestion date |
| Job fails at 3 AM? | Bounded retries + backoff; idempotent jobs (MERGE / partition overwrite) so reruns are safe; page on SLA miss; downstream waits; write-audit-publish |
| 10× volume? | What breaks: Kafka partitions / consumer lag, Flink state size, S3 small files (compaction), warehouse cost. Targeted fixes, not a redesign |
| Daily → every 5 minutes? | "Run it more often" is wrong. Incremental processing: CDC/streaming or micro-batch with incremental reads. Say that cost and ops go up |
| Upstream duplicates? | Producer event_id; dedup state in the stream, ROW_NUMBER in batch; duplicate-rate metric + alert; idempotent sink |
| How do you know the numbers are right? | Freshness, volume anomaly, schema, null/unique tests; source-target reconciliation; business invariants; an owner per dataset |

## Kafka consumer lag keeps growing

Is the producer faster or the consumer slower? Check lag per partition, processing time per message, rebalances, sink latency. Fix: more consumers (up to the partition count), more partitions, batch writes to the sink, speed up slow processing or external calls, tune poll/fetch, stop frequent rebalances. Watch for hot partitions from bad keys; add lag alerts and back-pressure.
