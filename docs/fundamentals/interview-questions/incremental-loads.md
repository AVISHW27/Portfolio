---
tags: [Pipelines, CDC]
---

# Incremental loads, late data and deletes

<span class="badge hard">Hard</span>

## How do you handle late-arriving data, and how do you learn about deletes?

!!! success "Short answer"
    **Late data:** store by the real event date, re-read a small window before the last run, and load with MERGE. **Deletes:** an incremental filter can never see a row that's gone, so use CDC, ask for a soft-delete flag, or compare IDs and mark missing rows.

**Late data:**

- Partition by `event_time` (when it happened), not load date.
- **Look back** a little: read from last successful run **minus a buffer** (e.g. 1 day).
- Load with MERGE, so re-reading the overlap never duplicates.
- A late related record (customer details)? Use "Unknown" now, update later.

**Why deletes are missed:** the pipeline reads `WHERE last_updated_date > last_run`.

| Day | Source change | Filter picks |
|---|---|---|
| 1 | 5 rows inserted | All 5 |
| 2 | 104 age 31 → 32 | 104 only |
| 3 | 105 **deleted** | **0 rows** (105 has no new timestamp, stays "active" in the target) |

```mermaid
flowchart TB
    Q{"How do we catch deletes?"} --> S2["Source can add is_deleted?<br/>→ soft delete (simplest)"]
    Q --> S3["CDC tool available?<br/>→ log-based CDC (most reliable)"]
    Q --> S1["Neither?<br/>→ compare IDs, mark missing"]
```

```sql
-- Key compare: read only ids from source (cheap), soft-delete the missing ones
UPDATE target t
SET is_deleted = true, deleted_at = current_timestamp
WHERE t.is_deleted = false
  AND NOT EXISTS (SELECT 1 FROM source_ids s WHERE s.id = t.id);
```

!!! tip "Easy formula"
    Late data = real event date + look back + MERGE. Deletes = CDC; else soft-delete flag; else compare IDs.

## How do you implement incremental loading efficiently?

Load only what changed since the last **successful** run:

- **Watermark** in a control table: `WHERE last_updated > last_wm - INTERVAL 1 DAY`.
- **CDC** from the source log (Debezium, Lakeflow Connect) or Delta Change Data Feed.
- **Files:** Auto Loader tracks which files are done.
- Dedup the batch, then MERGE on the business key.

```sql
MERGE INTO silver.customers t
USING (SELECT * FROM bronze.customers
       WHERE last_updated > (SELECT last_wm FROM ctl.watermarks
                             WHERE table_name = 'customers') - INTERVAL 1 DAY) s
ON t.customer_id = s.customer_id
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *;
```

## How do you prevent duplicates during ingestion?

Make ingestion **idempotent**: loading the same data twice must not create two rows. MERGE on a business key instead of append; dedup inside the batch with ROW_NUMBER; Auto Loader / checkpoints process each file once; `foreachBatch` + MERGE in streaming; a uniqueness test after each load.

## Unexpected schema changes at the source?

- **Bronze:** land flexibly; Auto Loader schema evolution + `_rescued_data` catch unexpected fields.
- **Silver:** enforce an explicit schema (Delta schema enforcement); use `mergeSchema` only on purpose.
- Alert on every change; data contracts with source teams.
- Breaking changes (type change, rename, dropped column): fail fast or quarantine, fix the mapping, backfill.

## Ingestion vs extract?

**Extract** = reading data from the source (one step). **Ingestion** = extract + move + store it in our platform (usually bronze). Easy way: extract = pick it up; ingestion = pick it up, bring it, put it away.

| Step | Where | Part of ingestion? |
|---|---|---|
| E: Extract | Source system | Yes |
| L: Load | Landing / bronze | Yes |
| T: Transform | Silver and gold | No (only light changes like `load_time`, `source_file`) |

So in modern ELT, ingestion is mainly the **E and L**; the real transformation happens later in silver and gold.
