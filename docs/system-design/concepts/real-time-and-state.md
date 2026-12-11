---
tags: [System Design, Streaming]
---

# Real-time, state and streaming tools

## "Real-time" has four meanings

| Meaning | Example | Snowflake | Databricks |
|---|---|---|---|
| Ingestion | Events land in a table within seconds | ✓ Snowpipe Streaming, Kafka connector | ✓ Structured Streaming, Auto Loader |
| Fresh analytics | Dashboard refreshes every 1–5 min | ✓ Dynamic Tables, streams + tasks | ✓ Streaming tables / MVs + SQL warehouse |
| Per-event processing | Fraud in 30 s, stateful windows | ✗ needs Flink / Spark Streaming | ✓ mostly (stateful streaming); ms-level → Flink |
| Low-latency serving | Live map, app needs ms response | ✗ use Postgres / Redis / Druid | ✗ separate serving store |

```mermaid
flowchart LR
    S["Sources"] --> K["Kafka<br/>carries"] --> F["Flink<br/>thinks fast<br/>(if needed)"] --> W["Warehouse /<br/>lakehouse<br/>stores + analyses"] --> O["Operational store<br/>serves apps fast<br/>(if needed)"]
```

Decide per scenario which boxes you really need.

| Freshness | Pattern | Tools |
|---|---|---|
| Daily / hourly | Batch | Airflow + dbt/Spark |
| 5–15 min | Micro-batch | Structured Streaming, Snowpipe / Dynamic Tables, incremental dbt |
| Seconds | True streaming | Kafka/Kinesis + Flink (or Spark Streaming) |
| Sub-second queries | Real-time OLAP | Druid / Pinot / ClickHouse |

!!! tip
    Lower latency = more cost and ops. Always ask: "Do we really need real-time, or is 15 minutes fine? If this data is an hour late, what breaks?"

## Kafka, Flink, Druid

| Tool | What it does | Analogy |
|---|---|---|
| Kafka / Kinesis | Durable queue of events; many consumers read at their own pace; replay possible. Doesn't process | Post office: carries |
| Flink | Event-by-event logic with state (remembers past events) and windows | Thinks |
| Druid / Pinot | Sub-second aggregations on billions of fresh rows for many users | Answers |
| Spark Structured Streaming | Flink's role inside Databricks (stateful micro-batch) | Thinks |

**When is a queue justified?** Buffering (DB down, data not lost), replay (rerun after a bug fix), multiple consumers. At 30 events/sec an API could write straight to Postgres; keep Kinesis only if you need those.

## Stateless vs stateful

Ask: to process this event, must I remember earlier events? No → **stateless**. Yes → **stateful**; that memory is the state.

| Task | Type |
|---|---|
| Save the van's new GPS position | Stateless |
| Celsius → Fahrenheit, mask an email, drop bad records | Stateless |
| Alert if a van hasn't moved for 15 min | Stateful |
| Orders per 5-minute window | Stateful |
| Same card in 3 countries within 5 min | Stateful |
| Remove duplicate events, join two streams | Stateful |

!!! tip "Easy example"
    A toll booth is stateless (car comes, pays, leaves). A bank cashier is stateful (balance = all past transactions).

| | Stateless | Stateful |
|---|---|---|
| Scaling | Just run more copies | All events of a key must reach where its state is |
| Crash | Rerun | Needs a checkpoint |
| Late events | Don't matter | Watermarks decide when a window closes |

**Stateful doesn't automatically mean Flink.** Ask where the state can live: small state → a DB column or Redis; minutes are fine → SQL every 5 minutes; big volume + seconds + complex windows → a stream engine.

## Flink and its alternatives

| Tool | When |
|---|---|
| Spark Structured Streaming | Company is on Databricks; micro-batch is enough for a 30 s SLA |
| Structured Streaming real-time mode | Sub-second decisions on Databricks (newer runtimes, dedicated compute) |
| Kafka Streams / ksqlDB | Kafka-heavy team, simple logic, no extra cluster |
| Managed Flink (AWS) | AWS, no Flink ops |
| Dataflow (Beam) | GCP |
| Azure Stream Analytics | Azure, simple SQL rules |

```mermaid
flowchart LR
    K["Kafka<br/>transactions"] --> SE["Stream engine<br/>features: tx per card, 5 min"] --> ML["ML model<br/>fraud score"] --> D["Decision<br/>block / allow + alert"]
```

In a real fraud system, features also go to a feature store so training and live scoring use the same features.
