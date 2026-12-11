---
tags: [Snowflake, Databricks]
---

# Snowflake performance and platform choice

<span class="badge medium">Medium</span>

## How do you optimize a slow query in Snowflake?

!!! success "Short answer"
    Open the **Query Profile**, find the costly step, help Snowflake **prune micro-partitions**, and size the warehouse correctly. Fix the query before scaling up.

| Symptom in Query Profile | Fix |
|---|---|
| Many partitions scanned vs total (poor pruning) | Filter on columns the data is ordered by; clustering key on big tables |
| Spilling to disk | Reduce data earlier, or scale the warehouse **up** |
| Queuing | Multi-cluster warehouse (scale **out**), or separate ETL and BI warehouses |
| Same heavy query again and again | Result cache, materialized views, aggregate tables |
| Exploding joins, `SELECT *` | Fix the SQL |

Also useful: search optimization service for point lookups, query acceleration service.

## Snowflake or Databricks?

!!! success "Short answer"
    Choose on **fit**, not capability: both can do most things today. Snowflake is SQL-first and easy to run; Databricks is Spark-first and stronger for heavy engineering, streaming, ML and unstructured data.

| Question | Leans Snowflake | Leans Databricks |
|---|---|---|
| Main workload? | SQL analytics / BI, some ML | Heavy ML, Spark, unstructured data, streaming |
| Team skills? | SQL / dbt | Python / PySpark |
| Already running? | Snowflake | Databricks |

**20 data scientists + 20 analysts and nothing else known?** Headcount doesn't decide. Ask what's already in place and what kind of work the data scientists do. If forced to choose: Databricks, because SQL analytics runs fine on both but ML is more native there. Optimise for the team whose needs are **harder** to serve. Running both means two bills, two governance models and syncing; if you must, keep data in an open format (Iceberg) so both engines can read it.

??? quote "Interview line"
    "Headcount alone doesn't decide it. If the company already ran Snowflake, or the data science work were mostly SQL, I'd choose Snowflake and avoid a second platform. With no other information I'd pick Databricks, because SQL works well on both but ML and unstructured workloads are more native there."
