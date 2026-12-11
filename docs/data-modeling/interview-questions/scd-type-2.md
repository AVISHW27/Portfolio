---
tags: [Data Modeling, SCD]
---

# Implement SCD Type 2

<span class="badge hard">Hard</span>

## A customer moves to a new city and the business wants history

!!! success "Short answer"
    Don't overwrite. **Expire** the current row and **insert** a new version. Each version has `valid_from`, `valid_to` (NULL for current) and `is_current`. Two steps: expire changed rows, then insert a current row for new and changed customers.

Example: customer 101 moves Pune → Mumbai on 2026-12-08; 107 is new; 104 is unchanged.

```sql
-- Step 1: expire the current row if the city changed
MERGE INTO dim_customer d
USING stg_customer s
  ON d.customer_id = s.customer_id AND d.is_current = TRUE
WHEN MATCHED AND d.city <> s.city THEN
  UPDATE SET is_current = FALSE, valid_to = CURRENT_DATE;

-- Step 2: insert a current row for everyone who has none (changed + new)
INSERT INTO dim_customer (customer_id, city, valid_from, valid_to, is_current)
SELECT s.customer_id, s.city, CURRENT_DATE, NULL, TRUE
FROM stg_customer s
LEFT JOIN dim_customer d ON d.customer_id = s.customer_id AND d.is_current = TRUE
WHERE d.customer_id IS NULL;
```

| customer_id | city | valid_from | valid_to | is_current |
|---|---|---|---|---|
| 101 | Pune | 2025-01-10 | 2026-12-08 | FALSE |
| 101 | Mumbai | 2026-12-08 | NULL | TRUE |
| 104 | Kochi | 2025-03-05 | NULL | TRUE |
| 107 | Delhi | 2026-12-08 | NULL | TRUE |

```mermaid
flowchart LR
    S["Staged rows"] --> E{"City changed?"}
    E -->|yes| X["Step 1: close old row<br/>valid_to = today"]
    X --> I["Step 2: insert new current row"]
    S --> N{"No current row?<br/>(new customer)"}
    N -->|yes| I
```

- Order matters: step 1 first, then step 2.
- Track history only for columns that matter (city); typo fixes just overwrite (Type 1).
- Many columns? Compare a row hash. NULL-able columns: `NOT (d.city <=> s.city)`.
- One-statement version: the "MERGE trick" sends changed rows twice (once with `merge_key = id` to close, once with `merge_key = NULL` to insert).

## How do you join a 2023 sale to the city at that time?

```sql
SELECT s.sale_id, s.amount, d.city
FROM fact_sales s
JOIN dim_customer d
  ON s.customer_id = d.customer_id
 AND s.sale_date >= d.valid_from
 AND s.sale_date <  COALESCE(d.valid_to, DATE '9999-12-31');
```

- `COALESCE` because the current row has `valid_to = NULL` (a plain `BETWEEN` never matches it).
- `>=` and `<`, not `BETWEEN`, so a sale on the change day doesn't match two versions.
- Better: store the version's **surrogate key** in the fact at load time; then it's a simple join.

**Databricks shortcut:** `APPLY CHANGES ... STORED AS SCD TYPE 2` does all this with `__START_AT` / `__END_AT`. In dbt, **snapshots** do it.

??? quote "Interview line"
    "I MERGE to expire the current row when a tracked column changes, then insert a current row for every staged customer without one, which covers new and changed customers. I track history only for columns that matter, and store the surrogate key in the fact so reporting is a simple join."
