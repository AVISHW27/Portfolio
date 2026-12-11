---
tags: [Data Modeling]
---

# Fact table grain (food delivery app)

<span class="badge medium">Medium</span>

## Design the data model for a food delivery app's orders. What is the grain?

!!! success "Short answer"
    Say the **grain** before naming any table. Grain = what one row of the fact table means. Here: **one row per order** in `fact_orders`. Dishes get their own fact, and status changes go to an order-events fact.

```mermaid
flowchart TB
    F["fact_orders<br/>1 row = 1 order<br/>amount, fee, discount, delivery_min"]
    C["dim_customer<br/>who"] --- F
    R["dim_restaurant<br/>from where"] --- F
    P["dim_delivery_partner<br/>who delivered"] --- F
    D["dim_date<br/>when"] --- F
```

| order | cust | restaurant | partner | date | amount | fee | discount | mins |
|---|---|---|---|---|---|---|---|---|
| O-1001 | 101 | R-11 | P-7 | 2026-12-08 | 450 | 30 | 50 | 32 |
| O-1002 | 104 | R-22 | P-3 | 2026-12-08 | 820 | 0 | 100 | 41 |

"Average delivery time on weekends in Pune" or "top restaurants by revenue" are now simple joins.

## Where do status changes go?

An order goes placed → accepted → picked_up → delivered (or cancelled). Updating `fact_orders` each time loses history, so keep a separate fact at the grain **one status change of one order**:

| order_id | status | event_time |
|---|---|---|
| O-1001 | placed | 20:01 |
| O-1001 | accepted | 20:03 |
| O-1001 | picked_up | 20:15 |
| O-1001 | delivered | 20:33 |

This answers: how long restaurants take to accept, which step is slowest, how many orders are cancelled.

## Product wants top-selling dishes. Do you change `fact_orders`?

No. One order has many dishes; adding them breaks the grain. Add a new fact at a new grain: **one row per dish in an order**, plus `dim_dish`.

| order_id | dish_key | quantity | item_price |
|---|---|---|---|
| O-1001 | D-5 (Biryani) | 2 | 180 |
| O-1001 | D-9 (Coke) | 1 | 40 |

!!! warning "Trap"
    Don't join `fact_orders` to `fact_order_items` and `SUM(order_amount)`: O-1001 has 2 item rows, so 450 is counted twice. Aggregate each fact at its own grain.

!!! tip "Easy way to remember"
    Grain first, then measures, then dimensions. A new question at a new grain gets a new fact table.
