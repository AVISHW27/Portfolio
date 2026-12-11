---
tags: [Databricks, Ingestion]
---

# Auto Loader

!!! success "In one line"
    Auto Loader (`cloudFiles`) watches a cloud folder and processes **every new file exactly once**.

```python
(spark.readStream.format("cloudFiles")
      .option("cloudFiles.format", "json")
      .option("cloudFiles.schemaLocation", schema_path)
      .load("s3://landing/orders/")
      .writeStream
      .option("checkpointLocation", ckpt_path)
      .trigger(availableNow=True)
      .toTable("bronze.orders"))
```

| | |
|---|---|
| Load type | Incremental + append. It doesn't MERGE; write MERGE inside `foreachBatch` |
| Works on | Files only: S3, ADLS, GCS, UC Volumes · CSV, JSON, Parquet, Avro, XML. Not for databases or Kafka |
| Stream or batch | `readStream` API; `availableNow` = batch-like, `processingTime` = continuous |
| File discovery | Directory listing (default) · file notification (SQS, Event Grid) for millions of files |
| Needs | Checkpoint location, schema location, Delta target |
| Handy options | `inferColumnTypes`, `schemaHints`, `maxFilesPerTrigger`, `_metadata.file_path` |

## What happens when the schema changes?

| Change | What happens (`addNewColumns`, the default) | Your action |
|---|---|---|
| New column | Stream fails once, schema updates, column appears after restart | Job retries + Delta `mergeSchema` |
| Type mismatch | Column becomes NULL, value goes to `_rescued_data`; stream keeps running | Data quality alert, schema hints, cast in silver |
| Column removed | Stays in the schema, new rows NULL | Alert on NULL % |
| Rename | New column appears, old one NULL | Mapping in silver config |

Modes: `addNewColumns` · `rescue` (never fails, everything to `_rescued_data`) · `failOnNewColumns` (strict) · `none` (ignore).

!!! warning "Common mistake"
    Deleting the checkpoint makes Auto Loader process **every file again**.

## Backfill (reprocessing an old period)

When: bug fix, outage gap, history for a new column or table, source correction, late data.

- Add `start_date` / `end_date` parameters to the pipeline.
- Write idempotently: gold with `replaceWhere`, entities with `MERGE`.
- Run in chunks so it doesn't clash with the normal job; reconcile; use time travel / `RESTORE` if something goes wrong.

```python
(gold_df.write.format("delta").mode("overwrite")
   .option("replaceWhere", "kpi_date >= '2026-08-01' AND kpi_date <= '2026-10-31'")
   .saveAsTable("gold.daily_kpi"))
```

With medallion you can usually replay from bronze without touching the source. Don't confuse this with `cloudFiles.backfillInterval`, which is a safety-net listing in notification mode.
