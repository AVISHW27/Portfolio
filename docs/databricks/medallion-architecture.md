---
tags:
  - Databricks
  - Architecture
---

# What is the Medallion architecture?

<span class="badge easy">Easy</span>

!!! success "Short answer"
    A way of organising a lakehouse into three layers. **Bronze** keeps raw data as it
    arrived, **Silver** holds cleaned, deduplicated and conformed data, and **Gold** holds
    business-level aggregates and models ready for BI and ML.

## Explanation

```mermaid
flowchart LR
    SRC[(Sources<br/>APIs, files, DBs)] --> B[Bronze<br/>raw, append-only]
    B --> S[Silver<br/>clean, typed, deduped]
    S --> G[Gold<br/>facts, dimensions, KPIs]
    G --> BI[Dashboards / ML]
```

| Layer | Contents | Typical operations |
|---|---|---|
| Bronze | Raw data plus load metadata (`_ingested_at`, `_source_file`) | Auto Loader, append |
| Silver | Clean, validated entities | Type casting, dedup, MERGE, data quality checks |
| Gold | Business-ready tables | Joins, aggregations, star schema |

!!! info "Why keep Bronze raw?"
    If a bug is found in Silver logic, you can rebuild Silver and Gold from Bronze
    without going back to the source systems.

## From my projects

!!! example "CMS drug spending pipeline"
    Write here how you structured bronze, silver and gold in Unity Catalog, and how
    Databricks Asset Bundles and GitHub Actions deployed the jobs.

## Follow-up questions

??? question "Is Medallion a Databricks-only concept?"
    No. Databricks popularised the name, but the same raw / cleaned / curated layering
    is used on Snowflake (often with dbt), BigQuery and plain S3 data lakes.
