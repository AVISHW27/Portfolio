---
tags: [Databricks, Delta Lake]
---

# MERGE and Delta Lake tables

<span class="badge medium">Medium</span>

## MERGE vs UPSERT?

!!! success "Short answer"
    **UPSERT** is an idea: update if the row exists, insert if not. **MERGE** is the SQL command that does it, and it can also delete. Databricks has no UPSERT command; you use `MERGE INTO` on Delta tables.

```sql
MERGE INTO silver.customers t
USING customers_snapshot s
ON t.id = s.id
WHEN MATCHED AND s.is_deleted = true THEN DELETE
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *
WHEN NOT MATCHED BY SOURCE THEN UPDATE SET t.is_deleted = true;   -- row missing from source
```

- `WHEN NOT MATCHED BY SOURCE` acts on target rows missing from the source. Use it **only with a full snapshot**; with an incremental source it would wrongly flag every unchanged row.
- If the same id appears twice in the source, MERGE **fails**. Dedup first.
- PySpark: `DeltaTable.forName(spark, "silver.customers").alias("t").merge(src.alias("s"), "t.id = s.id").whenMatchedUpdateAll().whenNotMatchedInsertAll().execute()`

## How do you optimize Delta tables for large-scale processing?

!!! success "Short answer"
    Keep files the right size, keep data organised for skipping, and clean up old files.

```sql
ALTER TABLE silver.orders CLUSTER BY (customer_id, order_date);   -- liquid clustering
OPTIMIZE silver.orders;                                           -- compact small files
VACUUM silver.orders;                                             -- remove old files (7 days default)
```

- **OPTIMIZE** compacts small files (optimized writes / auto compaction help too). Aim for roughly 128 MB–1 GB files.
- **Liquid clustering** (`CLUSTER BY`) or **Z-ORDER** on frequent filter and join columns → data skipping.
- **Partition** only big tables, only by low-cardinality columns like date.
- **Statistics** are collected on the first 32 columns by default: keep filter columns early.
- **Deletion vectors** make DELETE / UPDATE / MERGE faster.

## Millions of small files in the lakehouse

Cause: frequent small writes (streaming, micro-batches, over-partitioning). Every file adds metadata and open overhead.

Fix: scheduled compaction (`OPTIMIZE` or a Glue job), bigger batch intervals, target file sizes of ~128 MB–1 GB, fewer partitions, clean up old snapshots (`VACUUM` / expire snapshots). Prevent it by controlling file size on write.

??? quote "Interview line"
    "Upsert is the concept, MERGE INTO is how Databricks does it, and it can also delete. For big Delta tables I compact with OPTIMIZE, use liquid clustering on filter and join columns, partition only by low-cardinality columns, run VACUUM regularly and use deletion vectors to speed up merges."
