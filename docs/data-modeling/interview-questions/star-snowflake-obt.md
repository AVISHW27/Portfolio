---
tags: [Data Modeling]
---

# Star schema, snowflake schema or one big table?

<span class="badge medium">Medium</span>

!!! success "Short answer"
    It depends on who queries, cost, and how often data changes. **Star** is the default core. **Snowflake** only when duplication or deep hierarchies really hurt. **One big table (OBT)** for speed on specific dashboards, always rebuilt from the star.

```mermaid
flowchart LR
    subgraph Star
      F1["fact_orders"] --- P1["dim_product<br/>incl. category_name"]
    end
    subgraph Snowflake
      F2["fact_orders"] --- P2["dim_product"] --- C2["dim_category"]
    end
    subgraph OBT
      O["orders_wide<br/>everything pre-joined"]
    end
```

| | Star | Snowflake | One big table |
|---|---|---|---|
| Joins | Few | More | None |
| Duplication | Some | Least | Most |
| Query speed | Good | Slower | Fastest |
| Cost of change | Low | Lowest | High |
| Best for | BI tools, general analytics | Big, deep hierarchies | One fixed dashboard, ML features |

- **Star:** fact + flat dimensions. BI tools are built for it. "Electronics" repeats on every product row, which is fine.
- **Snowflake:** split dimensions further (product → category → department). Rename a category in one place, but more joins. Less common now because storage is cheap. (Nothing to do with the Snowflake database.)
- **OBT:** no joins; columnar storage reads only needed columns so wide tables are cheap to query, but expensive to change.

**In practice:** star schema core in silver/gold (single source of truth, SCD2 handled properly) + an OBT per important dashboard, built with a dbt model or materialized view.

## A customer's segment changed and your OBT has 300 columns. What breaks?

- **Many rows to rewrite:** in a star, one `dim_customer` row changes; in the OBT, every one of that customer's order rows (maybe millions).
- **Hidden history choice:** should old orders show the old segment or the new one? In a star, SCD1 vs SCD2 makes this explicit.
- **Inconsistency:** if only some rows get updated, reports disagree.
- **Fix:** keep the truth in the star and rebuild the OBT from it (fully or only affected partitions).

??? quote "Interview line"
    "I use a star schema as the core because it's simple for BI and easy to maintain, snowflake a dimension only when duplication or deep hierarchies are a real problem, and build one big tables on top for specific dashboards, always rebuilt from the star."
