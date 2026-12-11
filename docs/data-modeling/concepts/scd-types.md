---
tags: [Data Modeling, SCD]
---

# Slowly Changing Dimensions (SCD)

!!! success "In one line"
    SCD = how a dimension table handles changes to an attribute over time, so that old reports still show what was true **back then**.

Example: customer 101 moves Pune → Berlin. How do we keep this in the warehouse?

| Type | What it does | Example / when |
|---|---|---|
| 0 | Never change | Date of birth |
| 1 | Overwrite, no history | Fixing a phone number or spelling |
| **2** ⭐ | New row + `valid_from`, `valid_to`, `is_current`, surrogate key | Address, credit score: point-in-time reporting |
| 3 | Previous value in an extra column | `current_city`, `previous_city` |
| 4 | Current table + separate history table | Big, fast-changing dimension |
| 6 | Mix of 1 + 2 + 3 | "Then" and "now" from one table |

```mermaid
flowchart LR
    subgraph T1["Type 1"]
      A1["101 | Berlin"]
    end
    subgraph T2["Type 2"]
      B1["101 | Pune | 2024 to 2026 | N"]
      B2["101 | Berlin | 2026 to NULL | Y"]
    end
    subgraph T3["Type 3"]
      C1["101 | Berlin | prev: Pune"]
    end
```

| | Type 1 | Type 2 | Type 3 |
|---|---|---|---|
| How | Overwrite | New row | New column |
| History | None | Full | Only the previous value |
| Table growth | None | One row per change | Wider, not longer |
| Complexity | Low | High | Medium |

## Type 2 columns

- **Surrogate key** (`customer_key`): unique per version. The business key (`customer_id`) stays the same.
- **`valid_from` / `valid_to`:** when this version was true.
- **`is_current`:** the latest version.

## Senior points

- **Hybrid is normal:** some columns Type 1 (phone, spelling), others Type 2 (city, segment).
- **In production Type 2 = MERGE** (Snowflake, Databricks); in dbt use **snapshots**; in Databricks `APPLY CHANGES ... STORED AS SCD TYPE 2`.
- **NULL-safe change detection:** `old.city IS DISTINCT FROM new.city`.
- **Late changes** (an older change arriving later) need date ranges re-adjusted; keep the pipeline idempotent.
- See [Implement SCD Type 2](../interview-questions/scd-type-2.md) for the full SQL.

## Normalization vs SCD

| | Normalization | SCD Type 2 |
|---|---|---|
| Goal | Remove redundancy, keep current data consistent | Keep history of every change |
| How | Split data into small tables | Deliberately add duplicate rows (versions) |
| Where | OLTP source systems | Warehouse dimensions |
| Focus | Today's value is right | The value **at that time** is right |

You need both: normalization keeps the source clean, SCD keeps warehouse history right.
