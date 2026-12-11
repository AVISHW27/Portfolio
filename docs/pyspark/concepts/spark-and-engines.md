---
tags: [PySpark]
---

# Apache Spark and other engines

Spark is a **distributed data processing engine**. Structured Streaming is a module of the same engine, not a separate one.

```mermaid
flowchart TB
    S["Apache Spark"] --> SQL["Spark SQL / DataFrames<br/>Catalyst optimizer: batch"]
    S --> SS["Structured Streaming<br/>same engine: streaming"]
    S --> ML["MLlib, pandas API on Spark"]
    S --> C["Spark Core<br/>scheduling, memory, fault tolerance"]
```

In Databricks, **Photon** is a C++ vectorized engine: same code, more speed.

## Which engine for which job?

| Engine type | Job | Examples |
|---|---|---|
| Distributed batch + stream | Big data, ETL, ML | Spark, (old) MapReduce |
| Streaming-first | Per event, millisecond latency | Flink, Kafka Streams |
| MPP / SQL | Analytics SQL | Snowflake, BigQuery, Redshift, Trino, Databricks SQL |
| Single node | Small to medium data | DuckDB, Polars, pandas |
| OLTP database | App transactions | PostgreSQL, MySQL, SQL Server |
