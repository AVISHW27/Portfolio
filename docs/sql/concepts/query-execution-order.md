---
tags:
  - SQL
---

# Logical order of query execution

!!! success "In one line"
    SQL is written starting with `SELECT`, but the database evaluates it starting with `FROM`.

## The order

```mermaid
flowchart LR
    A[FROM / JOIN] --> B[WHERE] --> C[GROUP BY] --> D[HAVING] --> E[SELECT] --> F[DISTINCT] --> G[ORDER BY] --> H[LIMIT]
```

| Step | Clause | What happens |
|:-:|---|---|
| 1 | `FROM` / `JOIN` | Tables are read and joined |
| 2 | `WHERE` | Rows are filtered (no aggregates allowed yet) |
| 3 | `GROUP BY` | Rows are grouped |
| 4 | `HAVING` | Groups are filtered using aggregates |
| 5 | `SELECT` | Columns, expressions and window functions are computed |
| 6 | `DISTINCT` | Duplicates are removed |
| 7 | `ORDER BY` | Result is sorted (column aliases can be used here) |
| 8 | `LIMIT` / `TOP` | Rows are cut |

## Why it matters

!!! tip "Common interview traps"
    - A column alias from `SELECT` **cannot** be used in `WHERE`, because `WHERE` runs first.
    - Window functions **cannot** be filtered in `WHERE`; wrap the query in a CTE or use `QUALIFY` (Snowflake, Databricks).
    - Use `WHERE` for row filters and `HAVING` only for aggregate filters, so fewer rows reach `GROUP BY`.

```sql
-- Fails: alias not known in WHERE
SELECT salary * 12 AS annual FROM employees WHERE annual > 100000;

-- Works
WITH e AS (SELECT salary * 12 AS annual FROM employees)
SELECT * FROM e WHERE annual > 100000;
```

!!! note
    This is the *logical* order. The optimizer may physically run things differently (for example pushing filters down), but the result is always the same as this order.
