---
tags: [SQL]
---

# WHERE, HAVING and GROUP BY

<span class="badge easy">Easy</span>

## Why can't I use a SELECT alias in WHERE?

!!! success "Short answer"
    `WHERE` runs **before** `SELECT`, so the alias does not exist yet. `ORDER BY` runs **after** `SELECT`, so the alias works there.

```sql
-- Error: gross_amount does not exist yet
SELECT amount * 1.19 AS gross_amount FROM orders WHERE gross_amount > 100;

-- Works
SELECT amount * 1.19 AS gross_amount FROM orders WHERE amount * 1.19 > 100;

-- Works: ORDER BY runs after SELECT
SELECT amount * 1.19 AS gross_amount FROM orders ORDER BY gross_amount DESC;
```

## Why does this query fail?

```sql
SELECT customer_id, COUNT(*) AS total_orders
FROM orders
WHERE total_orders > 5
GROUP BY customer_id;
```

!!! success "Short answer"
    Two problems. The alias is not visible in `WHERE`, and more important, `WHERE` filters **rows before grouping**, so `COUNT(*)` does not exist yet. A filter on an aggregate goes in `HAVING`.

```sql
SELECT customer_id, COUNT(*) AS total_orders
FROM orders
GROUP BY customer_id
HAVING COUNT(*) > 5;
```

## WHERE vs HAVING

| | WHERE | HAVING |
|---|---|---|
| Runs | Before `GROUP BY` | After `GROUP BY` |
| Filters | Single rows | Whole groups |
| Can use `SUM`, `COUNT`? | No | Yes |

!!! tip "Easy way to remember"
    WHERE = security check for **every person** at the shop door. HAVING = check for **every team** after teams are formed.

**Performance:** put every non-aggregate filter in `WHERE`. Fewer rows reach `GROUP BY`, so Spark or Snowflake shuffle less data.

```sql
-- Slow: groups everything, then throws most of it away
SELECT customer_id, SUM(amount) FROM orders GROUP BY customer_id HAVING customer_id = 1;
-- Fast: filters first
SELECT customer_id, SUM(amount) FROM orders WHERE customer_id = 1 GROUP BY customer_id;
```

## Average salary per department, active employees only, departments with at least 5

```sql
SELECT dept, COUNT(*) AS active_employees, AVG(salary) AS avg_salary
FROM employees
WHERE status = 'ACTIVE'     -- row-level: each employee
GROUP BY dept
HAVING COUNT(*) >= 5;       -- group-level: each department
```

Edge cases worth saying out loud:

- `AVG(salary)` ignores NULL salaries but `COUNT(*)` counts them. Need "5 employees with a salary"? Use `COUNT(salary)`.
- NULL `dept` values form one group. Use `COALESCE(dept, 'Unassigned')`.
- Dirty values like `'Active '` need `UPPER(TRIM(status))`.

## The GROUP BY trap

```sql
SELECT customer_id, status, SUM(amount) FROM orders GROUP BY customer_id;
```

Every column in `SELECT` that is not aggregated must be in `GROUP BY`. Most engines raise an error. Old MySQL and SQLite run it and pick a **random** status, which is worse than an error.

Pick what the question really wants:

```sql
-- Total per customer and status
SELECT customer_id, status, SUM(amount) FROM orders GROUP BY customer_id, status;

-- One row per customer, split by status (conditional aggregation)
SELECT customer_id,
       SUM(CASE WHEN status = 'SHIPPED'   THEN amount ELSE 0 END) AS shipped_amt,
       SUM(CASE WHEN status = 'CANCELLED' THEN amount ELSE 0 END) AS cancelled_amt
FROM orders
GROUP BY customer_id;
```

??? quote "Interview line"
    "I keep row-level filters in WHERE so less data is aggregated and shuffled, and I use HAVING only for conditions on aggregates. That keeps results correct and makes distributed engines cheaper."
