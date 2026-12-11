---
tags: [SQL, Window Functions]
---

# Window functions

<span class="badge medium">Medium</span>

## How do you write a window function from scratch?

```text
FUNCTION() OVER ( PARTITION BY ___  ORDER BY ___ ) AS name
   |                    |                |
   |                    |                └─ 3. In which order inside the group?
   |                    └─ 2. For which group? ("per / each ___")
   └─ 1. What to calculate? (rank, sum, previous row...)
```

```mermaid
flowchart LR
    A["Table"] --> B["PARTITION BY<br/>split into boxes"]
    B --> C["ORDER BY<br/>sort each box"]
    C --> D["Function runs<br/>per box, restarts at 1"]
    D --> E["Every row comes back<br/>+ new column"]
```

No row disappears. That is the big difference from `GROUP BY`.

!!! tip
    If the question says "**per / each** department / customer / month", that word goes into `PARTITION BY`. No "each"? No `PARTITION BY`.

## ROW_NUMBER vs RANK vs DENSE_RANK

| name | salary | ROW_NUMBER | RANK | DENSE_RANK |
|---|---:|:-:|:-:|:-:|
| Amit | 100 | 1 | 1 | 1 |
| Ravi | 90 | 2 | 2 | 2 |
| Neha | 90 | 3 | 2 | 2 |
| Sara | 80 | 4 | 4 | 3 |

| Use case | Function |
|---|---|
| Remove duplicates, latest record per key | `ROW_NUMBER` |
| Competition ranking (gaps expected) | `RANK` |
| "Nth highest salary" | `DENSE_RANK` |

## 2nd highest salary (with ties)

```sql
SELECT name, salary
FROM (
  SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS dr
  FROM employees
) t
WHERE dr = 2;          -- Ravi and Neha (90)
```

- `ROW_NUMBER` would return only one of them, randomly.
- `RANK = 3` returns nothing for "3rd highest" because 3 was skipped.
- `ORDER BY salary` without `DESC` gives the 2nd **lowest**. No error, same row count, wrong answer.

## PARTITION BY vs GROUP BY

| | GROUP BY | PARTITION BY |
|---|---|---|
| Rows | Collapse to one per group | All rows stay |
| Output | Only the summary | Each row + its group's value |

```sql
SELECT name, dept, salary,
       MAX(salary) OVER (PARTITION BY dept) AS dept_max,
       ROUND(salary * 100.0 / SUM(salary) OVER (PARTITION BY dept), 1) AS pct_of_dept
FROM employees;
```

Add `ORDER BY` inside `OVER` and `SUM` becomes a **running total**:

```sql
SUM(amount) OVER (PARTITION BY customer_id)                 -- 2100, 2100, 2100
SUM(amount) OVER (PARTITION BY customer_id ORDER BY amount) -- 500, 1200, 2100
```

## Latest record per customer, deterministic

```sql
SELECT customer_id, email, updated_at
FROM customer_updates
QUALIFY ROW_NUMBER() OVER (
          PARTITION BY customer_id
          ORDER BY updated_at DESC NULLS LAST, ingestion_id DESC) = 1;
```

- `ROW_NUMBER`, because we need **exactly one** row per customer.
- The tie-breaker `ingestion_id` makes reruns pick the same row. Without it, Spark can pick a different row each run.
- `QUALIFY` works in Snowflake, BigQuery, Databricks, DuckDB. Elsewhere use a CTE + `WHERE rn = 1`.

## Why does `WHERE rn = 1` fail in the same query?

`rn` is created in the `SELECT` step, which runs **after** `WHERE`. Use a CTE/subquery or `QUALIFY`.

| Clause | Runs | Filters |
|---|---|---|
| WHERE | Before GROUP BY | Rows |
| HAVING | After GROUP BY | Aggregates |
| QUALIFY | After window functions | Window results |

## LAG and LEAD

```sql
SELECT sale_date, sales,
       LAG(sales)  OVER (ORDER BY sale_date) AS prev_day,
       LEAD(sales) OVER (ORDER BY sale_date) AS next_day,
       sales - LAG(sales) OVER (ORDER BY sale_date) AS change
FROM daily_sales;
```

The first row's `LAG` and the last row's `LEAD` are NULL. Use a default: `LAG(sales, 1, 0)`.

## What does the OVER clause change?

| Inside OVER | SUM / AVG | ROW_NUMBER / RANK | LAG / LEAD |
|---|---|---|---|
| `()` | Grand total | Random / error | Random / error |
| `(PARTITION BY x)` | Group total | Random / error | Random / error |
| `(ORDER BY y)` | Running total | Proper rank | Previous / next row |
| `(PARTITION BY x ORDER BY y)` | Running total per group | Rank per group | Previous / next per group |

`ROW_NUMBER`, `RANK`, `LAG`, `LEAD`, `NTILE` only work with `OVER`.

??? quote "Interview line"
    "For dedup I use ROW_NUMBER with a deterministic tie-breaker so reruns give the same result. For Nth highest I use DENSE_RANK with DESC. When I need row detail together with a group value, a PARTITION BY window avoids a self join or GROUP BY plus join back."
