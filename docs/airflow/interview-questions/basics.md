---
tags: [Airflow]
---

# Airflow basics

<span class="badge easy">Easy</span>

## What is Airflow, and what is it not?

!!! success "Short answer"
    Airflow is an **orchestrator**: it authors, schedules and monitors workflows. It is **not a processing engine**. Heavy work runs in Spark, Databricks, Snowflake or Glue; Airflow only triggers and tracks it.

## What are the core components?

```mermaid
flowchart LR
    DP["DAG processor<br/>parses DAG files"] --> DB[("Metadata DB<br/>Postgres / MySQL")]
    SCH["Scheduler<br/>queues ready tasks"] <--> DB
    SCH --> EX["Executor<br/>decides where tasks run"]
    EX --> W["Workers<br/>run tasks"]
    TR["Triggerer<br/>async waits"] <--> DB
    UI["Webserver / API"] <--> DB
```

| Component | Job |
|---|---|
| Scheduler | Watches DAGs, puts ready tasks in the queue |
| Executor | Decides where a task runs (Local, Celery, Kubernetes) |
| Workers | Run the tasks |
| Metadata DB | Stores all state |
| Webserver / API server | UI and REST API |
| DAG processor | Parses DAG files (separate and required in Airflow 3) |
| Triggerer | Async waiting for deferrable operators |

## DAG vs task vs operator vs sensor?

- **DAG:** directed acyclic graph that defines dependencies.
- **Operator:** a template (`PythonOperator`, `BashOperator`).
- **Task:** an instance of an operator in a DAG.
- **Sensor:** a special operator that waits for a condition (file arrived, partition exists).

## What is `logical_date` (formerly `execution_date`)?

The **start of the data interval**, not the time the run happens. A daily DAG for 1 Dec runs at **2 Dec 00:00**. The most common trick question.

```mermaid
flowchart LR
    I["Data interval<br/>1 Dec 00:00 → 2 Dec 00:00<br/>logical_date = 1 Dec"] --> R["Run starts<br/>2 Dec 00:00"]
```

## catchup and backfill?

`catchup=True` runs every missed interval from `start_date` until now. In production keep `catchup=False` and run backfills explicitly. In Airflow 3, backfills run through the scheduler and are started from the UI or API.
