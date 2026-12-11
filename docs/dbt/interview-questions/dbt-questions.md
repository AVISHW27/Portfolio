---
tags: [dbt]
---

# dbt interview questions

<span class="badge medium">Medium</span>

## PySpark or an ETL tool can also transform data. Why dbt?

!!! success "Short answer"
    Never say "dbt is the best". Say: it depends on the use case, and they often **work together**.

| Tool | Use when |
|---|---|
| dbt | Data is already in the warehouse and logic fits SQL. Tests, lineage, docs and Git come free; analysts can contribute |
| PySpark | Very large or semi-structured data, complex logic, ML or streaming |
| ETL tool (Talend) | Connecting many systems; but often GUI-based and licensed, Git and code review are harder |

```mermaid
flowchart LR
    S["Sources"] --> I["Ingestion / PySpark<br/>bring data in,<br/>heavy processing"] --> W[("Warehouse /<br/>lakehouse")] --> D["dbt<br/>business models,<br/>tests, docs"] --> BI["BI"]
```

## What kinds of tests does dbt have?

| Type | Where | When |
|---|---|---|
| Generic (built-in) | `.yml` file, on columns | Standard checks: `unique`, `not_null`, `accepted_values`, `relationships` |
| Singular | `tests/` folder, a `.sql` file | One complex, one-off check |
| Custom generic | `tests/generic/` macro, then used in `.yml` | Your own reusable check |

```yaml
models:
  - name: stg_orders
    columns:
      - name: order_id
        tests: [unique, not_null]
      - name: order_status
        tests:
          - accepted_values:
              values: ['placed', 'shipped', 'delivered', 'cancelled']
      - name: customer_id
        tests:
          - relationships: {to: ref('stg_customers'), field: customer_id}
```

A **singular test** is a query that finds bad data: **any row returned = fail**, 0 rows = pass.

```sql
-- tests/assert_order_amount_is_positive.sql
select order_id, order_amount from {{ ref('stg_orders') }} where order_amount < 0
```

```sql
-- tests/generic/test_is_positive.sql  (custom generic)
{% test is_positive(model, column_name) %}
  select {{ column_name }} from {{ model }} where {{ column_name }} <= 0
{% endtest %}
```

## Where do you keep secrets for dbt?

dbt doesn't store secrets. `profiles.yml` reads them with `env_var()`. Variables starting with `DBT_ENV_SECRET_` are hidden in logs and errors.

```yaml
my_project:
  target: dev
  outputs:
    prod:
      type: databricks
      host: "{{ env_var('DBT_DATABRICKS_HOST') }}"
      http_path: "{{ env_var('DBT_DATABRICKS_HTTP_PATH') }}"
      token: "{{ env_var('DBT_ENV_SECRET_DATABRICKS_TOKEN') }}"
      catalog: prod
      schema: analytics
```

| Where | Secret comes from |
|---|---|
| Laptop | Shell export, or a `.env` file in `.gitignore` |
| GitHub Actions | Repo / environment secrets → env vars |
| dbt Cloud | Connection settings + `DBT_ENV_SECRET_` variables |
| Production (Airflow, ECS, K8s) | Secrets Manager / Key Vault / Databricks secret scope → env var at runtime |

Never commit tokens; separate dev and prod credentials; prefer service principals or key-pair auth over personal tokens; rotate tokens; least privilege for the dbt user.

## A dbt model takes 2 hours

- Find the slowest models in run results; look for full refreshes on huge tables.
- Use **incremental** materialization with a reliable watermark.
- Avoid long chains of views; push filters early; split giant models into staged steps.
- Use proper partition / cluster keys; let independent models run in parallel (`threads`).
- Trade-off: incremental models need late-data handling and an occasional full refresh.

??? quote "Interview line"
    "I choose by use case: dbt for SQL models inside the warehouse with tests and lineage, PySpark for heavy or complex processing, ETL tools for integration. In a modern setup they work together: PySpark or an ingestion tool brings the data in, dbt builds the business tables."
