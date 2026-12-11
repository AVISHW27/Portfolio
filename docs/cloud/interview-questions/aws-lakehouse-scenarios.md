---
tags: [AWS, Lakehouse]
---

# AWS lakehouse scenarios

<span class="badge hard">Hard</span>

Typical themes for an AWS lakehouse / fintech role: S3, Athena, DMS, Glue, lakehouse modeling, streaming, security, IaC, regulatory reporting.

## Ingest backend PostgreSQL databases into an S3 lakehouse, near real time

```mermaid
flowchart LR
    PG[("PostgreSQL")] -->|"DMS full load + CDC<br/>(or Debezium → MSK)"| B["Bronze<br/>raw Parquet on S3<br/>date/hour partitions, immutable"]
    B -->|"Glue / PySpark MERGE"| S["Silver<br/>Iceberg / Delta<br/>latest state, deletes"]
    S -->|"Athena + dbt"| G["Gold<br/>reporting models"]
    AF["Airflow<br/>idempotent tasks, retries"] -.-> B & S & G
```

- **Trade-off:** DMS is simple and managed but limited for transformation; Kafka is flexible but more to operate.
- **Risks:** schema drift (contracts or schema registry), late data, DMS lag monitoring.

## Athena got slow and expensive

- Check **data scanned** per query and the plan; find the heavy queries and tables.
- Usual causes: small files, no or wrong partitioning, CSV/JSON instead of Parquet, `SELECT *`, functions on partition columns.
- Fix: Parquet with compression, compaction, partition on a low-cardinality column like date, partition projection, select only needed columns, pre-aggregated gold tables.
- Guardrails: workgroup scan limits, cost alerts, a scheduled compaction job.

## An auditor questions a number in a regulatory report

- **Lineage:** trace the number back to the source (catalog, dbt docs).
- **Reproducibility:** immutable raw data, versioned transformations in Git, time travel to recreate that day's data.
- **Reconciliation:** automated, logged source vs bronze vs gold totals.
- **Audit trail:** who changed what and when, access logs, tests in the pipeline, sign-offs.

## Duplicate and late events in a trade/order stream

- **Duplicates:** unique event ID, idempotent writes (MERGE/upsert), consumer-side dedup.
- **Late events:** event time with watermarks and allowed lateness; correct with a batch backfill.
- At-least-once delivery + idempotent sink = **effectively exactly-once**. True exactly-once is costly.
- Dead letter queue and consumer-lag monitoring. The real-time layer is approximate; the batch layer is the final truth.

## Analysts must not see PII in the lakehouse

- **Classify** PII columns (catalog, Lake Formation tags).
- **Access:** row/column-level security, least privilege, roles per team.
- **Protect:** encryption at rest (KMS) and in transit, masking or tokenization, PII in a restricted zone.
- **Network:** VPC, private endpoints, security groups, bucket policies, no public access.
- **Audit:** CloudTrail and access logs; GDPR retention and right-to-be-forgotten reach tables **and** backups.

## Someone changed S3 and IAM by hand and prod broke

- **Now:** find the change in CloudTrail; revert or re-apply Terraform.
- **Root cause:** drift. Everything in Terraform, PR reviews, `terraform plan` in CI, restricted console access in prod, scheduled drift detection.
- **Practices:** remote state with locking, modules, separate accounts for dev/staging/prod, least-privilege deploy role. Blameless post-mortem + runbook.

## New metric (customer lifetime value) from four sources

Agree the exact definition with the business first → conformed entities in silver (client, account, transaction) → gold metric table / dimensional model with SCD2 for history → dbt tests (`unique`, `not_null`, `relationships`) and docs → one definition in a semantic layer → validate against hand-calculated sample clients → sign-off.

## Design testing and monitoring for pipelines

- **Testing:** unit tests for Python/PySpark, data tests (dbt, Great Expectations), integration tests on sample data, all in CI/CD.
- **Monitoring:** freshness, volume and schema-drift checks, run duration, Airflow alerts, DMS/Kafka lag.
- **Operations:** SLOs with actionable alerts only (avoid alert fatigue), runbooks, on-call, post-mortems.
