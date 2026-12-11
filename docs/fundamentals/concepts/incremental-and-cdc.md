---
tags: [Pipelines, CDC]
---

# Incremental load and CDC: the map

Every pipeline makes one choice from each branch: **how much** to load, **how** to detect changes, **how** to apply them, and **guardrails**.

```mermaid
mindmap
  root((Incremental load & CDC))
    Load type
      Full load: small tables
      Incremental: only new or changed
      Initial / historical
      Backfill
    Change detection
      Watermark: updated_at
      Watermark: ID / sequence
      Log-based CDC: WAL, binlog, Debezium
      Native CDC: SQL Server CDC, Delta CDF
      Snapshot diff: row hash
      Files: Auto Loader
    Apply strategy
      Append: bronze, events
      Overwrite / replaceWhere
      MERGE upsert
      Soft vs hard delete
      SCD 0 1 2 3 4 6
      AUTO CDC
    Guardrails
      Idempotency
      Dedupe: ROW_NUMBER
      Lookback window
      Checkpoint, _rescued_data
      Reconciliation
```

## One story, three methods

Day 2: Neha is inserted · Ajay moves Pune → Berlin → Munich (2 updates) · Ravi is deleted.

| Method | Reads | Insert | Update | In-between update | Delete |
|---|---|---|---|---|---|
| Full load | Whole table | ✓ | ✓ final | ✗ | ✓ |
| Watermark | `updated_at > last` | ✓ | ✓ final | ✗ | ✗ (Ravi stays "alive") |
| Log-based CDC | Transaction log (WAL) | ✓ | ✓ every step | ✓ | ✓ |

```sql
-- Apply CDC: latest event per key (by log sequence), then MERGE
MERGE INTO silver.customers t USING latest_changes s ON t.customer_id = s.customer_id
WHEN MATCHED AND s.op = 'D' THEN DELETE
WHEN MATCHED AND s.op IN ('I','U') THEN UPDATE SET *
WHEN NOT MATCHED AND s.op IN ('I','U') THEN INSERT *;
```

| Use a watermark when | Use CDC when |
|---|---|
| `updated_at` is reliable and deletes don't matter; simple, cheap | Deletes matter (banking, GDPR), very big tables, near real-time (Debezium, DMS, Lakeflow Connect) |

!!! tip "Remember"
    **Incremental load is the goal.** Watermark and CDC are two ways to reach it.
