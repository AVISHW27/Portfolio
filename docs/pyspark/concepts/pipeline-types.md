---
tags: [Pipelines]
---

# Pipeline types: four separate questions

These terms describe **different sides** of the same pipeline, so one pipeline can be in several categories at once.

| How is the code written? | Where are the rules? | When does data arrive? | Which engine? |
|---|---|---|---|
| Declarative vs imperative | Metadata-driven vs hard-coded | Streaming vs batch | Spark Structured Streaming, Flink, ... |

## Declarative vs imperative

**Declarative:** you say **what** you want (this table, from this source, with these rules); the framework handles order, dependencies, retries, incremental processing and checkpoints. Examples: Lakeflow Declarative Pipelines (formerly DLT), dbt, SQL views.

```sql
CREATE OR REFRESH STREAMING TABLE silver_customers
AS SELECT * FROM STREAM(bronze_customers) WHERE customer_id IS NOT NULL;
```

**Imperative:** you write every step yourself: read → filter → MERGE → update watermark.

| Declarative | |
|---|---|
| Pros | Less code, dependency graph built for you, data quality rules built in |
| Cons | Custom logic outside the framework is hard |
| Use for | Standard bronze → silver → gold flows where speed matters more than control |

## Metadata-driven vs hard-coded

**Metadata-driven:** the code is generic; a config says which tables to load and how.

```mermaid
flowchart LR
    C["Config table / YAML<br/>customers, accounts, transactions<br/>key, load type, watermark"] --> G["ONE generic notebook"]
    G --> L["for-each loop over tables"]
    L --> T1["customers"] & T2["accounts"] & T3["transactions"]
```

- New table = one config row, no new code.
- Cost: you must build and maintain the framework; business logic still lives in code.
- By layer: bronze fully config, silver mostly config, gold = config for orchestration, code for logic.

## Style × config is a 2×2

| | Hard-coded | Metadata-driven |
|---|---|---|
| **Imperative** | One notebook per table | Generic notebooks + config + for-each |
| **Declarative** | One DLT definition per table | Python loop over config generates DLT tables |

Declarative frameworks remove the **plumbing inside one pipeline** ("how"). Metadata removes the **repetition across many tables** ("what"). With 100+ similar sources, use both.

## Related terms in one line

| Term | Meaning |
|---|---|
| ETL | Extract → Transform → Load (transform before the warehouse) |
| ELT | Extract → Load → Transform (load raw, transform inside); medallion is ELT |
| Event-driven pipeline | Runs when an event arrives (file landed, message received) |
| Orchestrated pipeline | Jobs or Airflow tasks run in order on a schedule |
| Lambda architecture | Separate batch and streaming paths, merged later |
| Kappa architecture | Streaming only; history by replaying the stream |
| Data contract | Agreed schema and quality between producer and consumer |

??? quote "Interview line"
    "These are separate dimensions: declarative vs imperative is how the code is written, metadata-driven is where the config lives, streaming vs batch is when data is processed, and Structured Streaming is an engine. For example, one pipeline can be imperative, metadata-driven and incremental-batch on Spark and Auto Loader, in a medallion ELT pattern."
