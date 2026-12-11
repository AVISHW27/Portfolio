---
tags: [SQL, Performance]
---

# Indexes, partitioning and sharding

## Index

An index is a separate structure (usually a B-tree) that lets the database jump straight to the rows it needs, like the index at the back of a book.

```sql
CREATE INDEX idx_orders_customer ON orders (customer_id);
SELECT * FROM orders WHERE customer_id = 742;   -- index seek, no full scan
```

| | Effect |
|---|---|
| Reads (SELECT) | Much faster |
| Writes (INSERT/UPDATE/DELETE) | Slower: the index is updated too |
| Storage | Extra space |

An index is **not used** when the column is wrapped in a function, with a leading wildcard (`LIKE '%abc'`), or on a column with very few distinct values (like gender).

!!! info "In analytical engines"
    Snowflake, BigQuery and Spark/Delta have no classic indexes. The same job is done by **partition pruning**, **clustering keys** (Snowflake), **Z-ORDER / liquid clustering** (Databricks) and **min/max file statistics** (data skipping).

## Partitioning

Split a big table by a column (usually date or region) into separate parts. A filter on that column reads only the matching parts: **partition pruning**.

```sql
CREATE TABLE sales (order_id BIGINT, amount DECIMAL(10,2), region STRING)
USING DELTA PARTITIONED BY (region);

SELECT SUM(amount) FROM sales WHERE region = 'EU';   -- reads only the EU folder
```

- Partition on a **low-cardinality** column. Partitioning by `customer_id` creates millions of tiny files.
- A filter that isn't on the partition column gets no benefit.
- A function on the partition column can break pruning.

## Partitioning vs sharding

```mermaid
flowchart TB
    subgraph P["Partitioning: one server"]
      T["orders"] --> P1["2024"] & P2["2025"] & P3["2026"]
    end
    subgraph S["Sharding: many servers"]
      R["Router"] --> S1["Server 1<br/>customers 1-1M"] & S2["Server 2<br/>1M-2M"] & S3["Server 3<br/>2M-3M"]
    end
```

| | Partitioning | Sharding |
|---|---|---|
| Where | Inside one database | Across servers |
| Goal | Faster queries (pruning), easier maintenance | Scale beyond one machine |
| Key | Partition column (date, region) | Shard key (customer_id, tenant_id) |
| Hard parts | Small files, wrong column | Cross-shard joins, rebalancing, hot shards |

In data engineering (Spark, Snowflake, BigQuery) the engine spreads data across nodes itself, so we mostly design **partitioning and clustering**, not sharding.

## Window PARTITION BY vs table partitioning

| | Window `PARTITION BY` | Table partitioning |
|---|---|---|
| What | Groups for a calculation in a query | Physical folders on disk |
| Where | Inside `OVER (...)` | When creating the table |
| Benefit | A result per group | Faster queries (pruning) |
