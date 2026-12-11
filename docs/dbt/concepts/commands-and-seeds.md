---
tags: [dbt]
---

# dbt commands, selection and seeds

## Commands cheat sheet

| Command | What it does |
|---|---|
| `dbt debug` | Check connection and config |
| `dbt run` | Build models |
| `dbt run --select bronze_sales` | Only one model |
| `dbt run --select bronze_sales bronze_customers` | Several models |
| `dbt run --select bronze` | A whole folder |
| `dbt test` | Run all tests |
| `dbt test --select stg_orders` | Tests of one model |
| `dbt test --select test_type:singular` | Only singular tests |
| `dbt seed` | Load CSV seeds |
| `dbt clean` | Delete `target/` and `dbt_packages/` |
| `--full-refresh` | Drop and rebuild (seeds, incremental models) |
| `--empty` | Build with zero rows: validates SQL without scanning data |

`--select` (`-s`) saves time and compute.

## `--empty`: a free dry run

`dbt run --select model_name --empty` adds a `WHERE 1 = 0`-style limit, so models are built with 0 rows. It catches SQL, Jinja, join and type errors in seconds without scanning TBs, which makes it great for pull-request checks in CI.

## Seeds

`dbt seed` loads small, version-controlled CSV files from `seeds/` as tables: country codes, region mappings, business categories. Reference them in models like any table; rerun `dbt seed` when the CSV changes.

```yaml
# dbt_project.yml
seeds:
  DBT_Project:
    +schema: bronze          # default for all seeds
    country_codes:
      +schema: reference     # override for one file
```

```bash
dbt seed --select "country_codes" --full-refresh   # rebuild after column changes
```

!!! tip
    By default dbt **joins** the custom schema to the target schema: `bronze_reference`, not `reference`. For exact names, override the `generate_schema_name` macro.
