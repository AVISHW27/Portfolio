---
tags: [PySpark, Streaming]
---

# Structured Streaming

You treat a stream as a **table that keeps growing** and write normal DataFrame code on it.

```python
(spark.readStream.format("cloudFiles")          # or "kafka"
      .load(path)
      .writeStream
      .option("checkpointLocation", ckpt)
      .trigger(availableNow=True)                # or processingTime="1 minute"
      .toTable("bronze.table"))
```

```mermaid
flowchart LR
    SRC["Source<br/>Kafka, files, CDC"] --> MB["Micro-batch"] --> SINK["Delta table"]
    MB <--> CK[("Checkpoint<br/>what is done")]
```

| Piece | What it does |
|---|---|
| **Checkpoint** | Remembers progress: exactly-once, restarts where it stopped |
| **Trigger** | When to run: `processingTime` (every N min), `availableNow` (process what's there, then stop) |
| **foreachBatch** | Run custom code (like `MERGE`) on every micro-batch |
| **Watermark** | `withWatermark("event_time", "10 minutes")`: how long to wait for late events and when to drop old state |

!!! warning "Two different 'watermarks'"
    A **streaming watermark** is about late events and state. An **incremental-load watermark** is the last `updated_at` you loaded. Same word, different idea.

## Batch, micro-batch, incremental, continuous

| Mode | How it runs | When |
|---|---|---|
| Batch | Once a day/hour, big chunk | Daily reports, finance close |
| Micro-batch | Every few seconds/minutes | Near real-time dashboards |
| Incremental batch | Streaming code with `availableNow`, on a schedule | Cheap + exactly-once |
| Continuous | Always on, lowest latency | Fraud, alerts, IoT |

## How much does "availableNow every 30 minutes" cost?

Each run = startup + check + process + shutdown. Even with no new data you pay startup and check.

| | availableNow every 30 min | Continuous stream |
|---|---|---|
| Runs per day | 48 | 1 (never stops) |
| Compute on per day (rough) | 48 × 2–3 min ≈ 1.5–2.5 h | 24 h |
| Latency | Up to ~30 min | Seconds |

**Rule of thumb:** interval of 15 minutes or more → scheduled `availableNow`. Interval of 1–5 minutes (about the startup time) → continuous `processingTime`. Avoid empty runs with **file-arrival** or **table-update** triggers, serverless compute, or one job for all tables.
