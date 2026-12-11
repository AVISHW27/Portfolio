---
tags: [Data Modeling]
---

# Late-arriving dimension

<span class="badge hard">Hard</span>

## An order arrives before its customer exists in the dimension

!!! success "Short answer"
    Never drop the order or load a NULL key. Insert a **placeholder row (inferred member)** with the customer_id and "Unknown" values, give the fact its surrogate key, and **update that same row** when the real customer arrives. Monitor how many unknowns exist.

- Dropping the order → revenue too low.
- NULL key → inner joins silently drop the order; totals don't match.

```mermaid
flowchart LR
    O["Order O-501<br/>customer C9 unknown"] --> P["Insert placeholder<br/>sk 1002, C9, 'Unknown',<br/>is_inferred = TRUE"]
    P --> F["Fact gets sk 1002"]
    R["Real C9 arrives<br/>Neha, Delhi"] --> U["UPDATE same row<br/>is_inferred = FALSE"]
    U --> F2["O-501 now shows Neha, Delhi<br/>fact untouched"]
```

```sql
-- Placeholder for unknown customers
INSERT INTO dim_customer (customer_id, name, city, is_inferred)
SELECT DISTINCT o.customer_id, 'Unknown', 'Unknown', TRUE
FROM stg_orders o LEFT JOIN dim_customer d ON o.customer_id = d.customer_id
WHERE d.customer_id IS NULL;

-- Real customer arrives: fill the same row
MERGE INTO dim_customer d
USING stg_customer s ON d.customer_id = s.customer_id
WHEN MATCHED AND d.is_inferred = TRUE THEN
  UPDATE SET name = s.name, city = s.city, is_inferred = FALSE;
```

**Other option:** park orders in an `orders_pending` table and retry every run. No "Unknown" rows, but those orders are missing from reports until then. The inferred member is usually better.

**Monitor:** alert if unknowns keep growing or one stays "Unknown" for more than ~7 days; the CRM feed may be broken.

## The dimension is SCD Type 2. How should the first real update behave?

- The first fill **overwrites** the inferred row; it doesn't create a version. "Unknown" was never a real old city.
- Give the inferred row an early `valid_from` (order date or 1900-01-01) so date-range joins find it.
- Later changes are normal SCD2: expire and insert.

??? quote "Interview line"
    "I never drop the order or load a NULL key. I insert an inferred member with the natural key and 'Unknown' attributes, the fact gets its surrogate key, and when the real customer arrives I update that same row. In SCD2 the first fill is an overwrite, not a new version. I also monitor how many inferred members exist and how old they are."
