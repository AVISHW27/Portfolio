---
tags: [dbt]
---

# dbt project setup (Databricks)

dbt (data build tool) manages SQL transformations **inside the warehouse** as models, tests and seeds.

| Option | What it is |
|---|---|
| dbt Core | Open source, runs from the command line |
| dbt Cloud | Managed platform built on dbt Core |
| dbt Canvas | Visual drag-and-drop editor inside dbt Cloud |

## Setup steps

```bash
uv init && uv sync                  # project + .venv (pyproject.toml holds dependencies)
.venv\Scripts\activate              # activate before installing dbt
uv add dbt-core dbt-databricks      # dbt + the adapter for your warehouse
dbt init                            # new project + profile (host, http_path, token, catalog, schema)
cd DBT_Project && dbt debug         # check profiles.yml, dbt_project.yml, git: all OK
```

Need a `requirements.txt` anyway? `uv pip freeze > requirements.txt` gives a one-time snapshot.

## How the pieces fit

```mermaid
flowchart LR
    SRC["sources.yml<br/>declares raw tables"] --> BR["models/bronze<br/>select * from {{ source() }}"]
    BR --> SI["models/silver"] --> GO["models/gold"]
    P["profiles.yml<br/>connection + target schema"] -.-> BR
    PR["dbt_project.yml<br/>+materialized: table"] -.-> BR
```

```yaml
# models/source/sources.yml
version: 2
sources:
  - name: source
    database: dbt_development   # Databricks catalog
    schema: source
    tables:
      - name: fact_sales
      - name: dim_customer
```

```sql
-- models/bronze/bronze_sales.sql
select * from {{ source('source', 'fact_sales') }}
```

- `{{ source('name', 'table') }}` resolves the full table name from `sources.yml` and builds **lineage** (fact_sales → bronze_sales).
- The project name must be the same in `dbt_project.yml` (`name`, `profile`) and `profiles.yml`.
- `profiles.yml` lives in `~/.dbt/` by default; dbt looks in the project folder first.
- Tables landed in `default` instead of `bronze`? The schema in `profiles.yml` was `default`.

## Three places to configure (priority)

| Where | Scope | Priority |
|---|---|---|
| `dbt_project.yml` | Defaults for folders (`+materialized: table`) | Lowest |
| `.yml` properties (`config:` block) | Specific models: descriptions, tests, config | Medium |
| `{{ config(...) }}` at the top of a model | One SQL file | Highest |

```sql
{{ config(materialized='view') }}
select customer_id, customer_name from {{ source('source', 'dim_customer') }}
```

## The target folder

| Folder | Holds | Example |
|---|---|---|
| `target/compiled/` | Jinja turned into pure SQL | ``select * from `dbt_development`.`source`.`fact_sales` `` |
| `target/run/` | The DDL that actually ran | `create or replace table ... using delta as select ...` |

Deleting a model doesn't delete its old compiled file: `dbt clean` removes `target/` and `dbt_packages/`, then `dbt run` rebuilds a fresh target.
