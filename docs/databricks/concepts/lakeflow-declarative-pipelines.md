---
tags: [Databricks, DLT]
---

# Lakeflow Declarative Pipelines (DLT)

!!! success "In one line"
    DLT = Delta Live Tables = Lakeflow Declarative Pipelines. You **define tables**; the framework handles dependencies, incremental processing, checkpoints, retries and data quality.

| Streaming table | Materialized view |
|---|---|
| Processes only new data (append / CDC) | Stores a query result, updated on refresh |
| Bronze ingestion, CDC | Silver / gold aggregates |

```sql
CREATE OR REFRESH STREAMING TABLE silver_txn (
  CONSTRAINT valid_id EXPECT (txn_id IS NOT NULL) ON VIOLATION DROP ROW
) AS SELECT * FROM STREAM(bronze_txn);

-- AUTO CDC: SCD Type 2 in four lines
APPLY CHANGES INTO silver_customers FROM STREAM(bronze_customers)
KEYS (customer_id) SEQUENCE BY updated_at STORED AS SCD TYPE 2;
```

```mermaid
flowchart LR
    A["You declare<br/>tables + rules"] --> F["Framework builds<br/>the DAG"]
    F --> X["Handles: order, retries,<br/>checkpoints, CDC, expectations"]
```

| Good fit | Poor fit |
|---|---|
| Medallion flows, CDC / SCD1-2, Auto Loader streaming, data quality expectations | Very custom logic, external API calls, orchestration across many systems (use Jobs / Airflow) |
