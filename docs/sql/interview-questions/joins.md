---
tags: [SQL]
---

# Joins and their traps

<span class="badge medium">Medium</span>

## Join types at a glance

| Join | Returns | Common trap or use |
|---|---|---|
| INNER | Only matching rows | Unmatched rows disappear silently |
| LEFT | All left rows + matches | Right-table filter in WHERE turns it into INNER |
| FULL OUTER | All rows from both sides | Reconciliation; COALESCE the keys |
| CROSS | Every row × every row | Forgotten join condition = row explosion |
| SELF | Table joined to itself | Hierarchies, duplicate detection |
| SEMI (`EXISTS`) | Left rows that have a match | No duplicate rows |
| ANTI (`NOT EXISTS`) | Left rows with no match | `NOT IN` breaks with NULL |
| Range / non-equi | Condition other than `=` | SCD2 lookups, price by date |

**Rule:** join condition goes in `ON`, filters go in `WHERE`.

## Trap 1: a LEFT JOIN that quietly becomes an INNER JOIN

```sql
-- Wrong: customers without orders vanish
SELECT c.customer_id, o.order_id
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.status = 'SHIPPED';

-- Right: filter on the right table goes in ON
SELECT c.customer_id, o.order_id
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'SHIPPED';
```

For a customer with no orders, `o.status` is NULL, `NULL = 'SHIPPED'` is not TRUE, so `WHERE` removes the row.

## Trap 2: join fan-out (numbers multiply)

One order has three payments. Join orders to payments and that order appears three times, so `SUM(order_amount)` is three times too big. No error, just a wrong number.

```mermaid
flowchart LR
    O["Order O-1<br/>amount 450"] --> P1["Payment 1"]
    O --> P2["Payment 2"]
    O --> P3["Payment 3"]
    P1 & P2 & P3 --> R["SUM = 1350 (wrong)"]
```

```sql
-- Fix: aggregate the "many" side first, then join
WITH pay AS (
  SELECT order_id, SUM(amount) AS paid FROM payments GROUP BY order_id
)
SELECT SUM(o.order_amount) AS ordered, SUM(pay.paid) AS paid
FROM orders o LEFT JOIN pay ON o.order_id = pay.order_id;
```

**Scenario: a region's revenue suddenly shows 3× after a new source.** Compare row counts at every step, check key uniqueness (`GROUP BY key HAVING COUNT(*) > 1`); usually a dimension has several "current" rows (broken SCD2). Fix with dedup / `is_current = true`, and add dbt unique and row-count tests.

## FULL JOIN and source vs target reconciliation

```sql
SELECT COALESCE(s.id, t.id) AS id,
       CASE WHEN t.id IS NULL THEN 'MISSING_IN_TARGET'
            WHEN s.id IS NULL THEN 'EXTRA_IN_TARGET'
            WHEN s.amount <> t.amount THEN 'MISMATCH'
            ELSE 'OK' END AS status
FROM source s
FULL OUTER JOIN target t ON s.id = t.id;
```

`FULL JOIN = INNER JOIN + rows unmatched on either side`. MySQL has no FULL JOIN: use `LEFT JOIN UNION ALL (RIGHT JOIN ... WHERE left.id IS NULL)`.

## Semi and anti joins

```sql
-- Customers with at least one order (each customer once)
SELECT * FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);

-- Customers who never ordered
SELECT c.* FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.customer_id IS NULL;
```

Spark has them as keywords: `LEFT SEMI JOIN`, `LEFT ANTI JOIN`. Anti joins are great for incremental loads ("which rows are not in the target yet?") and orphan checks.

## Self join

```sql
-- Employee with manager name
SELECT e.name, m.name AS manager
FROM staff e LEFT JOIN staff m ON e.manager_id = m.emp_id;

-- Who earns more than their manager?
SELECT e.name FROM staff e JOIN staff m ON e.manager_id = m.emp_id WHERE e.salary > m.salary;

-- Duplicate accounts: same email, different IDs
SELECT a.cust_id, b.cust_id, a.email
FROM customers a JOIN customers b ON a.email = b.email AND a.cust_id < b.cust_id;
```

Use `LEFT JOIN` for hierarchies, otherwise the CEO (no manager) disappears. For previous/next row use `LAG`/`LEAD`, not a self join; for deep hierarchies use a recursive CTE.

## Cross join and range join

```sql
-- Date spine: every store × every date, then LEFT JOIN sales
SELECT s.store_id, d.cal_date FROM stores s CROSS JOIN calendar d;

-- Price valid at the order date (SCD2 lookup)
SELECT o.order_id, p.price
FROM orders o
JOIN price_history p
  ON o.product_id = p.product_id
 AND o.order_date >= p.valid_from AND o.order_date < p.valid_to;
```

Range joins can be slow in Spark (no hash join): Databricks has a `RANGE_JOIN` hint, Snowflake and DuckDB have `ASOF JOIN`.

??? quote "Interview line"
    "Before joining I check the grain of each table. If a key is not unique on one side I pre-aggregate, and in production I compare row counts before and after the join. For existence checks I use semi or anti joins because they never fan out."
