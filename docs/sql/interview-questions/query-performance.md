---
tags: [SQL, Performance]
---

# Query performance

<span class="badge hard">Hard</span>

## A query on a 500-million-row table is slow. How do you debug it?

!!! success "Short answer"
    A method, not a guess: read the query plan, find the most expensive step, fix that first. "Use a bigger cluster" is never the first answer.

```mermaid
flowchart LR
    A["1. Read the plan"] --> B["2. Pruning OK?"] --> C["3. Read less<br/>columns + early filters"] --> D["4. Check joins<br/>dupes, skew, broadcast"] --> E["5. Fix layout<br/>partition, cluster, OPTIMIZE"]
```

```sql
-- Slow: function on the partition column, so no pruning
SELECT c.city, SUM(o.amount)
FROM orders o JOIN customers c ON o.customer_id = c.customer_id
WHERE YEAR(o.order_date) = 2026
GROUP BY c.city;

-- Fast: raw-column range filter, needed columns only, filter before the join
WITH o AS (
  SELECT customer_id, amount FROM orders
  WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'
)
SELECT c.city, SUM(o.amount)
FROM o JOIN customers c ON o.customer_id = c.customer_id
GROUP BY c.city;
```

1. **Plan:** `EXPLAIN`, Databricks Query Profile or Spark UI. Which step is slowest, how many files are read, where are the shuffles? One task much slower than the rest means skew.
2. **Pruning:** filter on the raw partition column, no functions.
3. **Read less:** no `SELECT *` (columnar formats read only selected columns); filter before joins.
4. **Joins:** duplicate keys multiply rows; skew (NULL or one huge key) → AQE skew join or salting; broadcast small tables: `/*+ BROADCAST(c) */`.
5. **Layout:** partition by date, cluster/Z-ORDER by other filter columns, `OPTIMIZE` small files, pre-aggregated gold tables.

## The plan shows a full scan even though I filter on date. Why?

| Reason | Example | Fix |
|---|---|---|
| Function on the column | `YEAR(order_date) = 2026` | Range on the raw column |
| Type mismatch | String date compared to a date (hidden CAST) | Same type on both sides |
| Wrong column | Partitioned by `ingest_date`, filter on `order_date` | Filter the partition column or change layout |
| Filter applied late | After a join, inside a UDF | Move it next to the scan |
| No layout on date | Every file has every date | Partition / cluster, then OPTIMIZE |

## What is a sargable query?

**Sargable** = the database can use an index or partition pruning. Keep the column **bare** and do the math on the value side.

| Slow (function on column) | Fast (bare column) |
|---|---|
| `YEAR(order_date) = 2026` | `order_date >= '2026-01-01' AND order_date < '2027-01-01'` |
| `DATE(created_at) = '2026-11-22'` | `created_at >= '2026-11-22' AND created_at < '2026-11-23'` |
| `salary * 1.1 > 110000` | `salary > 100000` |
| `LEFT(name, 1) = 'A'` | `name LIKE 'A%'` |
| `CAST(cust_id AS VARCHAR) = '742'` | `cust_id = 742` |

`LIKE 'A%'` is sargable, `LIKE '%mit'` is not.

## A query that was fast is suddenly slow

Something changed. Find what:

- **Data:** volume grew, a new hot key (skew), many small files, stale statistics.
- **Plan:** compare with an old run in query history. Did a broadcast join become a shuffle? Did pruning stop?
- **Code:** a new join, a function on a filter column, a removed filter.
- **Environment:** smaller cluster, busy warehouse (queuing), competing jobs.

## Joins between several large tables

- Shrink each input first: filter and aggregate to the needed grain.
- Join the most selective tables first.
- Broadcast small dimensions so the big fact isn't shuffled.
- Same key types on both sides (no hidden CAST); no joins on expressions.
- Check join keys for duplicates; handle skew with AQE or salting.
- Tables joined often on the same key: cluster or bucket them on that key.

## Tables with billions of rows

Goal: **never scan the whole table**.

- Partition by the most used filter (usually date), cluster by other frequent filters.
- Process incrementally: only new data each run.
- Pre-aggregate daily/monthly tables for dashboards.
- Use approximate functions when exact isn't needed: `approx_count_distinct`.

## Finding the database bottleneck

Measure first, then fix that resource:

| Bottleneck | Sign | Fix |
|---|---|---|
| IO | Huge bytes scanned | Pruning, clustering, compaction |
| Memory | Spill to disk | Bigger nodes, fewer columns, smaller shuffles |
| Shuffle / network | Big shuffle read/write | Broadcast joins, fewer wide transformations |
| Concurrency | Queries queuing | Multi-cluster or separate warehouses |

Often about 10 queries cause most of the cost: fix those first.

??? quote "Interview line"
    "I don't guess. I read the query plan to find the most expensive step, check partition pruning with filters on the raw column, select only needed columns and filter before joins, check joins for duplicate keys and skew, and only then fix the layout with partitioning, clustering, OPTIMIZE or a pre-aggregated table."
