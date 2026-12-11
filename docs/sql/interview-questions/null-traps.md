---
tags: [SQL]
---

# NULL traps

<span class="badge medium">Medium</span>

!!! success "The one rule"
    NULL means **unknown**, not 0 and not empty text. Any comparison with NULL gives **UNKNOWN**, and `WHERE` keeps only TRUE rows. NULL bugs never throw errors; they silently drop data.

| Expression | Result |
|---|---|
| `NULL = NULL` | UNKNOWN (not TRUE) |
| `NULL <> 5` | UNKNOWN |
| `col IS NULL` | Always TRUE or FALSE (the right way) |

## How do aggregates treat NULL?

| Function | Behaviour |
|---|---|
| `COUNT(*)` | Counts every row |
| `COUNT(col)` | Skips NULLs |
| `SUM(col)` | Ignores NULLs; all NULL gives NULL, not 0 |
| `AVG(col)` | Removes NULLs from **both** the sum and the count |
| `GROUP BY col` | All NULLs land in one group |
| `JOIN ON key` | NULL never matches NULL |

**Example:** bonus values `100, NULL, 200, NULL`.

`COUNT(*) = 4`, `COUNT(bonus) = 2`, `SUM = 300`, `AVG = 150`.
If NULL means "no bonus = 0", the real average is `300 / 4 = 75`:

```sql
SELECT AVG(COALESCE(bonus, 0)) FROM employees;   -- 75
```

!!! tip
    Always ask the business: does NULL mean **zero** or **data missing**? Same data, different answer.

## NOT IN vs NOT EXISTS (most famous trap)

Goal: customers who are **not** blocked. `blocked_customers` has the values `1` and `NULL`.

```sql
-- Returns 0 rows! No error.
SELECT * FROM customers
WHERE customer_id NOT IN (SELECT customer_id FROM blocked_customers);

-- Correct
SELECT * FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM blocked_customers b WHERE b.customer_id = c.customer_id);
```

```mermaid
flowchart LR
    A["NOT IN (1, NULL)"] --> B["id <> 1 AND id <> NULL"]
    B --> C["... AND UNKNOWN"]
    C --> D["Never TRUE: 0 rows"]
```

- `NOT IN` is an AND chain: one NULL makes everything UNKNOWN.
- `NOT EXISTS` only asks "did a matching row exist?", so it is always TRUE or FALSE.
- For anti-joins use `NOT EXISTS` or `LEFT JOIN ... WHERE b.key IS NULL`.

## Why does `WHERE status <> 'CANCELLED'` lose rows?

Rows with `status = NULL` give UNKNOWN and are dropped. Write:

```sql
WHERE status <> 'CANCELLED' OR status IS NULL
-- or
WHERE status IS DISTINCT FROM 'CANCELLED'
```

## NULL-safe comparison (CDC and SCD)

To detect a change when either side can be NULL, `old.email <> new.email` misses NULL-to-value changes.

```sql
WHERE old.email IS DISTINCT FROM new.email      -- standard SQL
WHERE NOT (old.email <=> new.email)             -- Spark / Databricks
WHERE NOT EQUAL_NULL(old.email, new.email)      -- Snowflake
```

## COALESCE in four common uses

```sql
COALESCE(mobile, office_phone, 'No contact')        -- first non-NULL value
COALESCE(dept, 'Unassigned')                         -- readable label
COALESCE(SUM(amount), 0)                             -- 0 instead of blank on empty days
COALESCE(a.customer_id, b.customer_id)               -- merge keys after FULL OUTER JOIN
```

- `COALESCE` is ANSI standard and takes many arguments; `ISNULL`, `IFNULL`, `NVL` are engine-specific with two.
- Keep types the same: `COALESCE(age, 'NA')` fails in many engines.
- Don't apply it blindly: turning NULL into 0 can hide a data quality problem.

??? quote "Interview line"
    "For anti-joins I always use NOT EXISTS, because one NULL in a NOT IN subquery empties the result without any error. For change detection in CDC and SCD2 I use NULL-safe comparison, otherwise a change from NULL to a value is missed and history is silently wrong."
