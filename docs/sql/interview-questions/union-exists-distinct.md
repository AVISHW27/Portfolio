---
tags: [SQL]
---

# UNION, EXISTS and DISTINCT

<span class="badge easy">Easy</span>

## UNION vs UNION ALL

| | UNION | UNION ALL |
|---|---|---|
| Duplicates | Removed | Kept |
| Extra work | Sort or hash to dedup | None, just appends |
| Speed | Slower | Faster |

**Rule:** default to `UNION ALL`. Use `UNION` only when you really need dedup; on big data it means an extra shuffle.

!!! warning "Trap"
    Columns are matched by **position**, not by name. `SELECT id, amount ... UNION ALL SELECT amount, id ...` runs without error and mixes the data.

## IN vs EXISTS

Both check "is there a match in the other table?". Modern optimizers usually turn both into the same semi-join, so speed is similar. The real difference is `NOT IN` vs `NOT EXISTS` with NULLs (see [NULL traps](null-traps.md)).

If you only need to know **whether** a customer ordered, don't JOIN: a JOIN repeats the customer once per order.

## DISTINCT is often a smell

```sql
-- Someone joined, saw duplicates, added DISTINCT
SELECT DISTINCT p.product_id, p.product_name
FROM products p
JOIN order_items oi ON p.product_id = oi.product_id
WHERE oi.order_date >= DATE '2026-01-01';
```

The duplicates come from the join (one row per sale). `DISTINCT` hides the bug and adds a full sort or hash. Better:

```sql
SELECT p.product_id, p.product_name
FROM products p
WHERE EXISTS (
  SELECT 1 FROM order_items oi
  WHERE oi.product_id = p.product_id
    AND oi.order_date >= DATE '2026-01-01'   -- keep the filter inside
);
```

| | JOIN + DISTINCT | EXISTS |
|---|---|---|
| Intermediate rows | One per sale (can be millions) | At most one per product |
| Dedup step | Full sort/hash | Not needed |
| Intent | Hidden | Clear: "was it sold?" |

`DISTINCT` is fine when you really want unique values: `SELECT DISTINCT country FROM customers`.

??? quote "Interview line"
    "I default to UNION ALL because UNION adds a sort or shuffle. For existence checks I use EXISTS, and in code reviews I treat DISTINCT after a JOIN as a smell, because it usually hides a wrong join grain."
