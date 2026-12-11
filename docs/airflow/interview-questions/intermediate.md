---
tags: [Airflow]
---

# Airflow intermediate

<span class="badge medium">Medium</span>

## What is XCom and what is its limit?

Passes **small** data between tasks: IDs, paths, counts. Stored in the metadata DB by default, so never send DataFrames or big files. Write big data to S3 and pass only the path (or use a custom XCom backend like S3).

## Compare the executors

| Executor | How | Note |
|---|---|---|
| Sequential | One task at a time | Testing only |
| Local | Parallel tasks on one machine | Small setups |
| Celery | Distributed workers, needs a broker (Redis/RabbitMQ) | Workers always up |
| Kubernetes | One pod per task | Good isolation, no idle cost, pod startup delay |
| Multiple executors (2.10+) | Pick the executor per task | Fast small tasks on Celery, heavy ones on K8s |

## Why does idempotency matter?

A retry or rerun must give the **same result**. Use partition overwrite or `MERGE` instead of `INSERT`, and build paths/partitions from `{{ ds }}` or the data interval, never from `datetime.now()`.

## What is the top-level code problem?

DAG files are parsed again and again (every 30 s by default). DB calls, API calls or heavy imports at the top level slow parsing and the scheduler. Put them inside the task or `@task` function.

## Sensor modes?

| Mode | Behaviour |
|---|---|
| `poke` | Holds a worker slot the whole time |
| `reschedule` | Frees the slot between checks |
| Deferrable | Waits asynchronously on the triggerer: most efficient |

Always set a `timeout`.

## Pools, priority_weight, max_active_runs?

- **Pools** limit concurrency on a resource (e.g. max 5 queries on Redshift).
- **priority_weight** decides order in the queue.
- **max_active_runs / max_active_tasks** set limits per DAG.

## Trigger rules?

Default `all_success`. Others: `all_done` (cleanup task), `one_failed` (alert task), `none_failed_min_one_success` (join after branching).

## Dynamic task mapping?

`.expand()` creates N parallel tasks **at runtime**, e.g. one per file. Better than a loop because the count is decided at runtime.

## Datasets / Assets?

A producer DAG updates an asset; a consumer DAG with `schedule=[asset]` is triggered. Cleaner than `ExternalTaskSensor` for cross-DAG dependencies. Airflow 3 renamed datasets to **Assets** and added event-driven scheduling.

```mermaid
flowchart LR
    P["Producer DAG<br/>writes s3://.../orders"] -->|"updates asset"| A(["Asset: orders"])
    A -->|"schedule=[orders]"| C["Consumer DAG"]
```

## What's new in Airflow 3?

DAG versioning, a new React UI, Task SDK / Task Execution API (workers no longer talk to the metadata DB directly), Assets, scheduler-managed backfills. SubDAGs are gone; use TaskGroups.
