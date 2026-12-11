---
tags: [Databricks, Architecture]
---

# Medallion architecture

!!! success "In one line"
    **Bronze** keeps raw data as it arrived, **silver** makes it clean and trustworthy, **gold** makes it ready for the business.

```mermaid
flowchart LR
    SRC[("Sources<br/>DBs, files, APIs")] --> L["Landing zone<br/>(optional)<br/>files as received"]
    L --> B["Bronze<br/>raw Delta + load_time,<br/>source_file"]
    SRC -.->|"connector / JDBC"| B
    B --> S["Silver<br/>clean, typed, deduped,<br/>MERGE, deletes"]
    S --> G["Gold<br/>facts, dims, KPIs"]
    G --> BI["BI / ML / APIs"]
```

## Do I need a separate "source schema" before bronze?

No. Bronze already means "raw, same as the source". Many teams keep a **landing zone** before bronze, but it's not a table, just a place to keep files exactly as they came.

- **Keep a landing zone** when the source sends files (SFTP, API dumps, vendor files) or you must keep the original for audit. Auto Loader loads landing → bronze.
- **Go straight to bronze** when the source is a database and a connector (Lakeflow Connect, Fivetran, JDBC) writes directly into Delta.

Names differ ("raw", "staging", "landing"); the idea is the same.

## What changes from bronze to silver?

| Change | Example |
|---|---|
| Fix data types | age `"32"` → `32`, date string → timestamp |
| Standard names | `CustName` → `customer_name` |
| Bad data | `age = -5` or NULL id → quarantine table |
| Remove duplicates | 104 arrived twice → keep latest `last_updated_date` |
| MERGE / upsert | 104 age 31 → 32; new rows inserted |
| Deletes | 105 → `is_deleted = true` |
| Clean text | `" neha verma "` → `"Neha Verma"` |
| History (if needed) | SCD Type 2 rows with `valid_from` / `valid_to` |
| Light lookups | `"MH"` → `"Maharashtra"` |

Goal: one clean, correct, deduplicated copy, still at detail level.

## What changes from silver to gold?

| Change | Example |
|---|---|
| Aggregation | Customers per city, monthly sales |
| Business logic | `age_group`: 18–30 "Young", 31–45 "Middle" |
| Bigger joins | customers + orders → `fact_sales` |
| Star schema | `dim_customer`, `dim_product`, `fact_orders` |
| KPIs | Revenue, active customers, churn rate |
| Filters | Only `is_deleted = false` |

Goal: dashboards and analysts use it directly, with no extra logic.

!!! info "Why keep bronze raw?"
    If a bug is found in silver, you rebuild silver and gold **from bronze** without going back to the source systems. This also makes backfills cheap.

Medallion is not Databricks-only: the same raw / clean / curated layering is used on Snowflake (often with dbt), BigQuery and plain S3 lakes.

??? quote "Interview line"
    "Bronze keeps the raw data as it came; if the source sends files I land them first and load them with Auto Loader. In silver I fix types, dedupe, merge updates and handle deletes. In gold I apply business logic, joins and aggregations for reporting."
