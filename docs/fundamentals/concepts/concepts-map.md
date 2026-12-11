---
tags: [Fundamentals]
---

# The data engineering concepts map

Every data engineering term answers one of four questions, with an **architecture style** on top.

```mermaid
flowchart TB
    AS["Architecture style<br/>Centralized · Lakehouse · Data Mesh · Data Fabric"]
    AS --> M["How is data shaped?<br/>MODELING<br/>3NF, Star, Data Vault, OBT"]
    AS --> ST["Where does it live?<br/>STORAGE<br/>OLTP, Warehouse, Lake, Lakehouse, Mart"]
    AS --> P["How does it move?<br/>PIPELINES<br/>ETL/ELT, Kafka, Airflow, dbt, CDC"]
    AS --> MG["How is it trusted?<br/>MANAGEMENT<br/>Governance, Quality, Security, Metadata, MDM"]
```

!!! warning "Three common mix-ups"
    1. **Data Vault** is a modeling method (hubs, links, satellites), not only an architecture.
    2. **Data Mesh** is about **who owns data** (domain teams), not where it's stored.
    3. **Modeling** is the blueprint; the **warehouse** is where it's built.

## Storage

| Type | When |
|---|---|
| OLTP DB (Postgres, MySQL) | Live app transactions, small fast reads/writes (row store) |
| Data warehouse (Snowflake, BigQuery, Redshift) | Analytics/BI on structured data, SQL-first (column store) |
| Data lake (S3, ADLS) | Raw, semi/unstructured, cheap, ML |
| Lakehouse (Delta, Iceberg, Hudi) | Lake cost + warehouse ACID/SQL; one copy for BI and ML |
| Data mart | Subset for one department |

Table formats (Delta, Iceberg, Hudi) add ACID, time travel and schema evolution on files. Performance and cost depend on layout: partitioning, clustering, Parquet/ORC/Avro.

## Pipelines

| Concept | When |
|---|---|
| ETL | Transform before load: legacy/on-prem, strict compliance, masking before load |
| ELT | Load first, transform in the warehouse: modern cloud (Snowflake + dbt) |
| Batch | Daily/hourly reports: cheap and simple |
| Streaming (Kafka, Flink, Spark) | Fraud, live dashboards, event-driven apps |
| Orchestration (Airflow, Dagster, ADF) | Scheduling, dependencies, retries |
| dbt | SQL transformations with tests and docs |

Also: CDC, idempotency, backfills, late data, Lambda vs Kappa, data contracts, reverse ETL.

## Architecture styles

| Style | When |
|---|---|
| Centralized (EDW) | Small/medium company, one central team, single source of truth |
| Lakehouse | BI and ML on one platform |
| Data Vault | Audit, full history, many sources |
| Data Mesh | Very large org, many domains, central team is a bottleneck |
| Data Fabric | Connect distributed data virtually through metadata and automation |

**Data Mesh principles:** domain ownership, data as a product, self-serve platform, federated computational governance. **Mesh vs Fabric:** Mesh is people and process; Fabric is technology and metadata.

## Data management

| Area | Meaning | Examples |
|---|---|---|
| Governance | Rules, ownership, lineage | Policies, stewards, OpenLineage, Collibra |
| Data quality | Correct and complete? | Great Expectations, dbt tests, Soda |
| Security & privacy | Who sees what | RBAC, encryption, masking, GDPR, HIPAA |
| Metadata | Data about data | Glossary, DataHub, Unity Catalog |
| MDM | One truth for core entities | Golden record, reference data |
| DataOps & lifecycle | Operations, retention, recovery | Archiving, backup, DR |

Roles: **Owner** (accountable), **Steward** (day-to-day rules), **Custodian** (technical safekeeping). Regulated industries add GxP, 21 CFR Part 11, ALCOA+, validation and audit trails; in the EU also GDPR, the Data Act and the AI Act.

## End-to-end flow

```mermaid
flowchart LR
    SRC[("Source apps<br/>OLTP")] -->|"CDC / Fivetran / Kafka"| B["Bronze<br/>raw"] -->|"Spark / dbt<br/>(Airflow)"| S["Silver<br/>clean: Vault or 3NF"] --> G["Gold<br/>star schema / marts"] --> C["BI, ML, APIs"]
    GOV["Across all layers: governance, quality, security, catalog, lineage, observability"] -.-> B & S & G
```
