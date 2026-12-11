---
tags: [Architecture]
---

# Serving vs analytics, row vs column store

| | Serving (operational) | Analytics |
|---|---|---|
| Question | "Where is van 42 right now?" | "Average deliveries per van yesterday?" |
| Rows read | One or a few | Millions |
| How often | Very often, many users | Now and then |
| Response | Milliseconds | Seconds to minutes |
| Asked by | Applications (map, website, API) | People (analysts, dashboards) |
| Tool | Postgres, MySQL, Redis, DynamoDB | Snowflake, Databricks, BigQuery |

```mermaid
flowchart LR
    subgraph Row["Row store (Postgres)"]
      R1["id | name | city | amount"]
      R2["id | name | city | amount"]
    end
    subgraph Col["Column store (Snowflake)"]
      C1["id id id"]
      C2["amount amount amount"]
    end
```

- **Row store:** a whole row sits together; an index jumps straight to it. One row fast, summing millions slow.
- **Column store:** each column stored separately and compressed. `SUM(distance)` reads one column, so aggregates are fast; fetching one full row is slow.

!!! tip "Easy way to remember"
    Shop counter (serving) vs warehouse stock count (analytics). **Concurrency is about query weight, not user count:** 200 API users doing 5 ms lookups are nothing for Postgres; 20 analysts running 2-minute scans can jam it.

## Need both?

Standard pattern: **app → operational DB (row store) → ETL/CDC → warehouse (column store)**. Sometimes the reverse too: a warehouse result (like a risk score) is copied back to Postgres/Redis so the app can read it fast (reverse ETL).
