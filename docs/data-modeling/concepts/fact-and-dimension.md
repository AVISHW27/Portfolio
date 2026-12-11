---
tags: [Data Modeling]
---

# Fact vs dimension, normalized vs dimensional

## Fact vs dimension

Example: on 14 July 2026 Amit (Delhi) ordered a ₹400 Cheese Pizza with a ₹50 discount.

| | Fact table | Dimension table |
|---|---|---|
| Answers | How much? How many? | Who? What? Where? When? |
| Holds | Numbers (measures) + keys to dimensions | Descriptive text and categories |
| Example | quantity 1, base 400, discount 50, net 350 | Amit / Delhi, Cheese Pizza / Italian, 2026-07-14 |
| Size | Huge, grows daily | Small to medium |
| Key | Foreign keys to dimensions | Surrogate key |

```sql
SELECT SUM(f.net_paid) AS revenue                       -- number from the fact
FROM fact_orders f
JOIN dim_customer c ON f.customer_key = c.customer_key
JOIN dim_date d     ON f.date_key = d.date_key
WHERE c.city = 'Delhi' AND d.month = 'July';            -- filters from dimensions
```

Why separate? Text is stored once in the dimension (facts keep small integer keys), the same fact can be sliced by any dimension, and `SUM`/`COUNT` stay fast.

## Normalization vs dimensional modeling

| | Normalization (3NF) | Dimensional (star) |
|---|---|---|
| System | OLTP app backend | OLAP warehouse |
| Goal | Fast writes, no duplicates | Fast reads, analytics |
| Shape | Many small tables | Fact + dimensions |
| Trade-off | Many joins for reports | Some duplicate text in dims |

!!! tip "Wardrobe analogy"
    **3NF:** socks in one drawer, shirts in another, trousers in a third. Tidy, but one outfit means opening many drawers (many joins). **Star:** the whole outfit on one hanger. A bit more space, ready in one go. **Snowflake schema:** split a big dimension further (`dim_customer → dim_city → dim_state`).

??? quote "Interview line"
    "In OLTP I keep 3NF so writes are fast and consistent. In the warehouse I build a star schema: a fact table with a clearly defined grain and denormalized dimensions, with critical attributes tracked as SCD Type 2. The first design step is always the grain, like 'one row = one order line'."
