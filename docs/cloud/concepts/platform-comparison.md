---
tags: [Snowflake, Databricks]
---

# Snowflake vs Databricks: same job, different name

Product names change often; check the current docs before an interview. The concept stays: "Databricks has Auto Loader; Snowflake's equivalent is Snowpipe."

| Job | Snowflake | Databricks |
|---|---|---|
| Storage format | Micro-partitions; Iceberg tables | Delta Lake (Parquet + log); Iceberg |
| Compute | Virtual warehouse | SQL warehouse, clusters / job compute |
| Fast engine | Built in | Photon |
| File ingestion | Stages + `COPY INTO`, Snowpipe | Auto Loader, `COPY INTO` |
| Streaming ingestion | Snowpipe Streaming, Kafka connector | Structured Streaming |
| SaaS / DB ingestion | Openflow, partner tools | Lakeflow Connect, partner tools |
| Raw files (PDF, images) | Stages, directory tables | Volumes |
| Change tracking | Streams | Change Data Feed |
| Orchestration | Tasks | Lakeflow Jobs |
| Declarative pipelines | Dynamic Tables | Lakeflow Declarative Pipelines (ex-DLT) |
| Python / DataFrames | Snowpark | PySpark |
| Governance | Horizon, RBAC, masking/row policies | Unity Catalog |
| Old data | Time Travel (+ Fail-safe) | Delta Time Travel |
| Clone | Zero-copy cloning | Shallow / deep clone |
| Data layout | Clustering keys, search optimization | Liquid clustering, Z-ORDER, OPTIMIZE |
| Sharing | Secure Data Sharing, Marketplace | Delta Sharing, Marketplace |
| ML | Snowflake ML, Model Registry, Feature Store | MLflow, ML runtime, GPU, Feature Store |
| GenAI | Cortex AI | Mosaic AI, AI functions |
| Row-store DB | Hybrid Tables, Snowflake Postgres | Lakebase (managed Postgres) |
| Apps / dashboards | Snowsight, Streamlit in Snowflake | AI/BI dashboards, Genie, Databricks Apps |
| CI/CD | Snowflake CLI, Git integration, Terraform | Asset Bundles, Git folders, Terraform |
