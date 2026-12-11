---
tags: [Airflow, Orchestration]
---

# Orchestration

!!! success "In one line"
    An orchestrator decides **what runs when**: schedules, dependencies, retries, alerts. It does **not** do the heavy work itself.

```mermaid
flowchart LR
    O["Orchestrator<br/>Airflow / Dagster / ADF /<br/>Databricks Jobs"] -->|"trigger + track"| I["Ingestion"]
    O -->|"trigger + track"| T["Spark / dbt transform"]
    O -->|"trigger + track"| Q["Quality checks"]
    O -->|"trigger + track"| P["Publish"]
```

| Tool | Pick it when |
|---|---|
| Airflow | Default: many systems, dependencies, retries, backfills, big community |
| Databricks Jobs / Lakeflow Jobs | Everything runs inside Databricks |
| Dagster | Asset-centric, strong typing and local testing |
| Azure Data Factory | Azure-first, low-code copy pipelines |
| Cloud-native (Step Functions, Composer, MWAA) | Managed service in your cloud |

## Rules that keep orchestration healthy

- **Orchestrate, don't process.** Heavy work belongs in Spark, the warehouse or Glue.
- **Idempotent tasks.** Every rerun gives the same result (MERGE / partition overwrite, dates from the data interval).
- **Small payloads between tasks.** Pass paths and IDs, not data.
- **Fail loudly.** Retries with backoff, then an alert; SLA alerts for late data.
- **Event-driven where possible.** Asset or file-arrival triggers instead of sensors polling all day.
