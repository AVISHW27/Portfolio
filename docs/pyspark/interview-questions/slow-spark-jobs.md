---
tags: [PySpark, Databricks, Performance]
---

# Slow Spark jobs

<span class="badge hard">Hard</span>

## A Spark job went from 20 minutes to 3 hours

!!! success "Short answer"
    Measure first. Open the Spark UI, find the slow stage and look at task time spread, shuffle size, spill and GC. Then check what changed: data volume, code, config or source schema. Fix one thing at a time and re-measure.

```mermaid
flowchart LR
    A["Baseline"] --> B["Locate the<br/>slow stage"] --> C["Root cause"] --> D["Fix ONE thing"] --> E["Re-measure"] --> F["Prevent<br/>alerts, checks"]
```

| Symptom in Spark UI | Likely cause | First fix |
|---|---|---|
| One task much slower | Data skew | AQE skew join, salting |
| Huge shuffle read/write | Big joins, wide transforms | Broadcast, filter early |
| Thousands of tiny tasks/files | Small files | Compaction (`OPTIMIZE`) |
| Spill to disk, OOM | Skew, big partitions | Fix skew first, then memory |
| High bytes read | No pruning, wrong format | Partitioning, Parquet/Delta |

Prevent it next time: alerts on run duration, volume monitoring, regression checks.

## One task runs 40 minutes while 199 finish in 1 minute

Classic **data skew** on a join or `groupBy` key: NULL, a default value, or one huge customer. Confirm with key counts and task metrics. Fix with AQE skew join first, then salting, isolating the hot key, or a broadcast join if one side is small. See [Data skew](data-skew.md).

## How do you troubleshoot performance in Databricks?

Open the Spark UI or Query Profile, find the slowest stage, then check the usual suspects:

- **Skew:** max task time vs median.
- **Spill:** memory spill to disk → bigger nodes, fewer columns/rows.
- **Shuffle:** huge shuffle → broadcast joins, fewer wide operations.
- **Small files / no pruning:** many files read → `OPTIMIZE`, clustering, better filters.
- **Code:** Python UDFs, `collect()`, `toPandas()` on big data.
- **Cluster:** right size, Photon, latest runtime, AQE on.

## Should we just add more compute?

Only after you know the bottleneck. If the job is skewed or IO-heavy, more nodes add cost without speed. Check the Spark UI first, fix the root cause (partitioning, skew, file layout, SQL), and scale only when the job is truly compute-bound, using cost vs time as the metric.

## An ETL pipeline takes several hours

- Profile runtime per task and per stage; usually one or two steps take most of the time.
- Switch those to incremental processing.
- Run independent tasks in parallel in the workflow.
- Spark fixes: avoid Python UDFs and `collect()`, broadcast joins, fix skew, cache only reused data.
- Storage: compact small files, cluster tables, push filters to the source.
- Compute: right-size the cluster, use Photon.

??? quote "Interview line"
    "I never start with more compute. I open the Spark UI, find the slow stage, check skew, spill, shuffle and small files, and ask what changed. I fix the root cause one step at a time, re-measure, and add duration and volume alerts so it doesn't come back."
