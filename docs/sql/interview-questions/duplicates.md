---
tags: [SQL]
---

# Finding and removing duplicates

<span class="badge easy">Easy</span>

## Find duplicate emails, with the full rows

!!! success "Short answer"
    First ask: duplicate **on which columns**? Then `GROUP BY ... HAVING` to see which values repeat, `COUNT(*) OVER (PARTITION BY ...)` to see the full rows, and `ROW_NUMBER` to keep one.

```sql
-- Which emails repeat?
SELECT email, COUNT(*) AS cnt
FROM users GROUP BY email HAVING COUNT(*) > 1;

-- The full rows
SELECT * FROM (
  SELECT u.*, COUNT(*) OVER (PARTITION BY lower(trim(email))) AS cnt
  FROM users u
) t
WHERE cnt > 1
ORDER BY email;
```

!!! tip "Easy way to remember"
    GROUP BY squeezes rows (details lost). `OVER (PARTITION BY)` keeps every row and adds the group count next to it.

`lower(trim(email))` makes `' A@x.com'` and `'a@x.com'` count as the same.

## Keep only the latest record per customer

```sql
WITH ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id
           ORDER BY updated_at DESC, ingested_at DESC   -- tie-breaker
         ) AS rn
  FROM customers_raw
)
SELECT * FROM ranked WHERE rn = 1;
```

- Partition by the **business key**, not the whole row.
- The tie-breaker decides when two rows have the same `updated_at`; without it the result can change between runs.
- **Why not RANK?** On a tie RANK gives both rows 1, so the duplicate stays.

Shorter in Databricks / Snowflake: `QUALIFY ROW_NUMBER() OVER (...) = 1`.

## Delete duplicates from the table itself

```sql
-- SQL Server: delete through the CTE
WITH d AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated_at DESC, id DESC) AS rn
  FROM customers
)
DELETE FROM d WHERE rn > 1;

-- Postgres / MySQL 8: delete by id
DELETE FROM customers WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated_at DESC, id DESC) AS rn
    FROM customers) t
  WHERE rn > 1);

-- Snowflake / Databricks: rebuild instead of row-by-row DELETE
CREATE OR REPLACE TABLE customers AS
SELECT * FROM customers
QUALIFY ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated_at DESC, id DESC) = 1;
```

- Run the `SELECT` first to see what will be deleted; keep a backup or time travel ready.
- Exact duplicates with no ID can't be told apart: rebuild with `SELECT DISTINCT *`.
- In a real pipeline, keep raw data as it is and dedup + `MERGE` into silver.

## Primary key vs unique key

| | Primary key | Unique key |
|---|---|---|
| Purpose | Identify each row | Keep values unique |
| NULL | Not allowed | Allowed |
| How many per table | One | Many |

!!! warning "Senior point"
    Snowflake, BigQuery and Databricks **do not enforce** PRIMARY KEY / UNIQUE constraints; they are only metadata. Prevent duplicates with `MERGE` logic in the pipeline and dbt `unique` tests.

??? quote "Interview line"
    "I first confirm which columns define a duplicate. I find them with GROUP BY and HAVING, see the full rows with COUNT OVER PARTITION BY, and keep one row with ROW_NUMBER and a tie-breaker, never RANK. In a warehouse I rebuild the table or MERGE into silver instead of deleting row by row."
