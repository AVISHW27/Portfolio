---
tags: [Databricks, CDC]
---

# CDC in Databricks

<span class="badge hard">Hard</span>

## Can Databricks read changes from the source database log?

!!! success "Short answer"
    **Delta Change Data Feed (CDF)** only sees changes **inside Delta tables** (bronze → silver → gold). It can't read a source database log. For source changes, including deletes, you need log-based CDC: Debezium, Fivetran, AWS DMS, or Databricks **Lakeflow Connect**.

| Piece | Job | Reads the source DB log? |
|---|---|---|
| Delta Change Data Feed | Records row changes made to a Delta table | No, only Delta changes |
| `MERGE` / `APPLY CHANGES` (AUTO CDC) | Applies a feed of change events to a target | No, someone must hand it the feed |
| Lakeflow Connect | Managed ingestion from databases | Yes, for supported databases |

!!! tip "Easy way to remember"
    CDF = a **diary** of what changed inside Databricks. APPLY CHANGES = a **worker** that applies changes handed to it. Debezium / DMS / Lakeflow Connect = the **reader** that goes to the source log. If a delete never reaches bronze, CDF can't know about it either.

```mermaid
flowchart LR
    DB[("Source DB<br/>transaction log")] -->|"1. read log<br/>Debezium, DMS, Lakeflow Connect"| B["Bronze<br/>CDC events"]
    B -->|"2. MERGE / APPLY CHANGES<br/>apply_as_deletes"| S["Silver"]
    S -->|"3. Change Data Feed"| G["Gold"]
```

## How does Change Data Feed work?

```sql
ALTER TABLE customers SET TBLPROPERTIES (delta.enableChangeDataFeed = true);

SELECT * FROM table_changes('customers', 3);   -- changes since version 3
```

Each change row gets `_change_type`, `_commit_version`, `_commit_timestamp`. `_change_type` is `insert`, `update_preimage` (before), `update_postimage` (after) or `delete`.

| Day | Event | Rows in the feed |
|---|---|---|
| 1 | 5 customers inserted (v1) | 5 × `insert` |
| 2 | 104 age 31 → 32 (v2) | `update_preimage` 31, `update_postimage` 32 |
| 3 | 105 deleted (v3) | `delete` ← what a plain incremental filter misses |

Use `update_postimage` and ignore `update_preimage`.

## How do you apply the changes?

=== "MERGE"

    ```sql
    MERGE INTO silver_customers t
    USING latest_changes s           -- latest change per id, preimages removed
    ON t.id = s.id
    WHEN MATCHED AND s._change_type = 'delete' THEN UPDATE SET t.is_deleted = true
    WHEN MATCHED THEN UPDATE SET t.name = s.name, t.age = s.age
    WHEN NOT MATCHED AND s._change_type != 'delete'
      THEN INSERT (id, name, age, is_deleted) VALUES (s.id, s.name, s.age, false);
    ```

=== "APPLY CHANGES (AUTO CDC)"

    ```python
    import dlt
    from pyspark.sql.functions import col, expr

    dlt.create_streaming_table("silver_customers")
    dlt.apply_changes(
        target="silver_customers",
        source="customers_cdc",
        keys=["id"],
        sequence_by=col("_commit_version"),          # late events never overwrite newer ones
        apply_as_deletes=expr("_change_type = 'delete'"),
        except_column_list=["_change_type", "_commit_version", "_commit_timestamp"],
        stored_as_scd_type=1,                        # 2 = keep full history
    )
    ```

With `stored_as_scd_type = 2`, deleted 105 is closed with `__END_AT`, not lost.

??? quote "Interview line"
    "Delta Change Data Feed captures changes between Delta tables, not in the source database. For source changes, including deletes, I use log-based CDC like Debezium or Lakeflow Connect, land the events in bronze, apply them to silver with MERGE or APPLY CHANGES, and use CDF to pass changes on to gold."
