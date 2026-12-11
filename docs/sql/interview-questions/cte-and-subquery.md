---
tags: [SQL]
---

# CTEs, subqueries and recursion

<span class="badge medium">Medium</span>

## What is a CTE and why use it?

!!! success "Short answer"
    A CTE (`WITH name AS (...)`) is a named, temporary result that lives only for one query. It breaks a big query into readable steps, like functions in code.

```sql
WITH customer_revenue AS (              -- step 1
  SELECT customer_id, SUM(amount) AS revenue FROM orders GROUP BY customer_id
),
avg_revenue AS (                        -- step 2 reuses step 1
  SELECT AVG(revenue) AS avg_rev FROM customer_revenue
)
SELECT c.customer_id, c.revenue         -- step 3
FROM customer_revenue c CROSS JOIN avg_revenue a
WHERE c.revenue > a.avg_rev;
```

| | CTE | Subquery | Temp table |
|---|---|---|---|
| Readability | Best | Nested, confusing | Good |
| Reuse in one query | Yes | No | Yes |
| Lives for | One query | One query | Whole session |
| Stored physically | Usually no | No | Yes |

## Is a CTE computed once?

!!! warning "Senior trap"
    Usually **not**. Spark/Databricks inline a CTE, so referencing it 3 times can run it 3 times. Snowflake may reuse it; Postgres 12+ inlines unless you write `MATERIALIZED`.

**Scenario:** a CTE reads 2 TB of events, filters and dedups, and is used 3 times. The job is slow because it scans 2 TB and shuffles three times. Fix: write the CTE once to a Delta table (or `cache()`), or compute all three aggregations in one pass with conditional aggregation or `GROUPING SETS`.

## Recursive CTE (org chart)

```sql
WITH RECURSIVE org AS (
  SELECT emp_id, name, manager_id, 1 AS level      -- anchor: the CEO
  FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.emp_id, e.name, e.manager_id, o.level + 1   -- next level each round
  FROM employees e JOIN org o ON e.manager_id = o.emp_id
)
SELECT * FROM org ORDER BY level;
```

```mermaid
flowchart TB
    A["Anchor: CEO (level 1)"] --> B["Round 1: direct reports (level 2)"]
    B --> C["Round 2: their reports (level 3)"]
    C --> D["No new rows: stop"]
```

If the data has a cycle (A manages B, B manages A) it loops forever. Add a limit like `WHERE level < 20`.

??? quote "Interview line"
    "I use CTEs for readability, but in most engines they are not materialized. When a heavy CTE is referenced several times, I write it to an intermediate table or cache it."
