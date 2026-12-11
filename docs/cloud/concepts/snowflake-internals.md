---
tags: [Snowflake]
---

# Snowflake internals

| Concept | Meaning |
|---|---|
| Micro-partitions | The table is stored as small, columnar, compressed, **immutable** files; each keeps min/max per column. Created automatically in load order |
| Pruning | Snowflake opens only the files whose min–max range can contain the `WHERE` value |
| vs Parquet | Same idea (columnar, compressed, immutable, stats). Parquet is open; micro-partitions are Snowflake's own format. Delta = Parquet + transaction log |
| Snowpipe Streaming vs warehouse | Ingestion runs on serverless compute (pay per data); queries run on a virtual warehouse (pay while it's on) |

## Immutable files make single-row updates expensive

Updating 1 row rewrites the whole file (copy-on-write), like reprinting a whole page of a book to fix one word. So don't update row by row; batch changes into one `MERGE`. Same for Parquet and Delta.

## Data order and clustering

| Data loaded | File date ranges | `WHERE date = 12 Nov` |
|---|---|---|
| In date order | 1–5, 6–10, 11–15, 16–20 Nov | Opens 1 file |
| Randomly | Every file 1–20 Nov | Opens all files, no pruning |

```mermaid
flowchart LR
    Q["WHERE date = 12 Nov"] --> F1["File A: 1-5 Nov<br/>skip"]
    Q --> F2["File B: 6-10 Nov<br/>skip"]
    Q --> F3["File C: 11-15 Nov<br/>READ"]
    Q --> F4["File D: 16-20 Nov<br/>skip"]
```

Fix: a clustering key (`ALTER TABLE orders CLUSTER BY (order_date)`). Trade-off: re-clustering uses background compute, so use it only on big tables (100s of GB+), on the most-filtered column, and be careful with tables that change a lot. Databricks equivalent: liquid clustering / Z-ORDER.
