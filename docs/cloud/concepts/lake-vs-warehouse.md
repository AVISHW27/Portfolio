---
tags: [Architecture]
---

# Data lake vs warehouse, traditional vs modern

## Where should data live?

| Data lake (files) when | Warehouse when |
|---|---|
| Raw / landing data: reprocessing, debugging, audit | BI dashboards and interactive SQL |
| Unstructured: PDFs, images, logs | Many concurrent users |
| Schema changes or is unknown (schema-on-read) | One curated definition of business metrics |
| Huge volume, read rarely, archive | Strong governance: row/column security, masking |
| ML training (Spark/Python read files) | Frequent updates / MERGE, transactions |
| Many engines read it (open formats) | SQL-first team, little ops |

```mermaid
flowchart LR
    S["Sources"] --> B["Bronze<br/>raw files in the lake<br/>audit, reprocess"] --> SI["Silver<br/>clean detail data<br/>DS + DE"] --> G["Gold<br/>business-ready<br/>warehouse / lakehouse"]
```

Delta and Iceberg blurred the line: files now have transactions, MERGE and time travel. The question becomes **what consumers need**: SQL/BI users all on Snowflake → gold in Snowflake; Spark/ML users or several engines → gold in lakehouse tables.

## Traditional vs modern (cloud) warehouse

| | Traditional | Modern (cloud) |
|---|---|---|
| Examples | Oracle, SQL Server, Postgres, Teradata | Snowflake, BigQuery, Redshift, Databricks |
| Storage + compute | Tied to one server | Separate, scale independently |
| Scaling | Bigger server (vertical) | Add compute in minutes (elastic) |
| Format | Mostly row store | Columnar |
| Cost | Fixed, 24×7, licences | Pay for use |
| Data types | Structured | + semi-structured; lakehouse adds unstructured |

| Size | Usual choice |
|---|---|
| < 100 GB | Postgres / SQL Server / Oracle |
| 100 GB – ~1 TB | Traditional works; heavy analytics + many users → cloud warehouse |
| 1 TB – tens of TB | Cloud warehouse |
| Tens of TB – PB, files, ML, streaming | Lakehouse |

**Size is a signal, not the decision.** Move when you see: slow queries even after tuning, "buy a bigger server" as the only way to scale, concurrency complaints, data doubling every year, new data types.
