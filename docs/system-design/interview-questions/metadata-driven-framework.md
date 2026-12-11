---
tags: [System Design, Ingestion]
---

# 150 source files with different schemas

<span class="badge hard">Hard</span>

## Today 100 files, +50 next year, each with different columns and types

**Wrong:** one job per file. Every new file = new code, deploy and validation; one bug fixed in 150 places; a changed column breaks the job.

**Right:** a **metadata-driven framework**: one generic job + one config entry per file.

```mermaid
flowchart LR
    F["150 source files<br/>different columns, types"] --> J["ONE generic job<br/>reads config,<br/>files in parallel"]
    C["Config (YAML)<br/>1 entry per file:<br/>path, keys, schema"] --> J
    J --> B["Bronze<br/>raw + file metadata"] --> S["Silver<br/>cast, dedup,<br/>MERGE (config)"] --> G["Gold<br/>business logic<br/>(dbt code)"]
    J --> Q["Quarantine<br/>type changes,<br/>bad files + alert"]
    J --> CT["Control table<br/>rows, status,<br/>schema changes"]
```

```yaml
- source_name: site_visits
  path_pattern: s3://landing/veeva/site_visits_*.csv
  format: csv
  primary_key: [visit_id]
  load_type: merge            # append / full_refresh
  target_table: silver.site_visits
  schema_mode: evolve         # new columns allowed
  columns:
    visit_dt: {rename: visit_date, type: date, format: "dd.MM.yyyy"}
    site_id: {type: int, not_null: true}
```

## Split schema changes into three kinds

| Change | Example | Action |
|---|---|---|
| New column | `site_region` added | Add via schema evolution, info alert |
| Column missing | `country` not sent | NULL + warning; if it's a key column, stop the file |
| Type changed | `enrollment_count` number → text | Quarantine + alert + talk to the source team; never convert silently |

Tools: Databricks Auto Loader (inference, evolution, rescued data column); Snowflake `INFER_SCHEMA`, `VARIANT`, schema evolution; in Python/Talend compare header vs config yourself. The **control table** stores rows_in, rows_loaded, status and schema_change per file, for idempotency and audit.

| | Before | After |
|---|---|---|
| Jobs | One per file | One generic, config-driven |
| New file | New code + deploy | A config entry |
| Schema change | Job fails | New column allowed, type change quarantined |
| Tracking | Search logs | Control table |
| Scale | Sequential | Parallel (Airflow dynamic tasks / Databricks) |

## But gold logic is still code

| Layer | Work | How |
|---|---|---|
| Source → bronze | Read, save raw, metadata columns | Config |
| Bronze → silver | Cast, rename, dedup, NULLs, MERGE, SCD | Mostly config |
| Silver → gold | Joins, business rules, KPIs | Code: one dbt model per gold table, tests, lineage |

!!! tip "Remember"
    Config for **patterns**, code for **business logic**. 50 new files = 50 config entries and maybe 5–10 gold models.

??? quote "Interview line"
    "I'd build a metadata-driven framework: one generic job, each source described in config, so onboarding is a config change, not a code change. New columns flow in via schema evolution, missing columns raise warnings, type changes go to quarantine with an alert, and a control table makes loads idempotent and auditable. Silver-to-gold is business logic, one tested dbt model per gold table."
