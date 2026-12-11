---
tags:
  - SQL
  - Data Modeling
---

# Slowly Changing Dimensions (SCD) types

<span class="badge medium">Medium</span>

!!! success "Short answer"
    SCD describes how a dimension table handles changes to an attribute.
    **Type 1** overwrites (no history), **Type 2** adds a new row with validity dates
    (full history), **Type 3** keeps the previous value in an extra column (limited history).

## Explanation

| Type | What happens on change | History | Typical use |
|---|---|---|---|
| 0 | Value never changes | n/a | Date of birth |
| 1 | Overwrite the row | None | Fixing typos |
| 2 | Close old row, insert new row | Full | Customer address, study status |
| 3 | Move old value to `previous_*` column | One step | Before/after comparisons |

### SCD Type 2 table shape

| customer_sk | customer_id | city | valid_from | valid_to | is_current |
|---|---|---|---|---|---|
| 1 | C100 | Cologne | 2024-01-01 | 2025-06-30 | false |
| 2 | C100 | Leverkusen | 2025-07-01 | 9999-12-31 | true |

### SCD Type 2 with Delta Lake MERGE

```sql
MERGE INTO dim_customer AS t
USING staged_changes AS s
  ON t.customer_id = s.customer_id AND t.is_current = true
WHEN MATCHED AND t.city <> s.city THEN
  UPDATE SET t.valid_to = current_date() - 1, t.is_current = false
WHEN NOT MATCHED THEN
  INSERT (customer_id, city, valid_from, valid_to, is_current)
  VALUES (s.customer_id, s.city, current_date(), DATE'9999-12-31', true);
```

!!! warning "Common gotcha"
    A single MERGE closes the old row but does not insert the new version for the
    changed key. The usual fix is to union the staged changes with a copy that has a
    `NULL` merge key, so the changed rows fall into `WHEN NOT MATCHED` and get inserted.

## From my projects

!!! example "dbt snapshots"
    In dbt, `snapshot` blocks with the `check` or `timestamp` strategy generate SCD Type 2
    tables automatically (`dbt_valid_from`, `dbt_valid_to`).

## Follow-up questions

??? question "Why use a surrogate key in SCD Type 2?"
    The business key repeats across versions, so facts need a key that points to the
    exact version that was valid when the event happened.
