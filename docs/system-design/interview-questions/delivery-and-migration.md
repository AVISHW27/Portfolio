---
tags: [System Design, Delivery]
---

# Delivery, releases and migration

<span class="badge medium">Medium</span>

## How do you make sure a project is ready for production?

1. **Tests:** unit tests for transformations, data tests (dbt / Great Expectations), integration tests on sample data, all in CI.
2. **Environments:** dev → test/validation → prod with the same code; only parameters differ; infrastructure as code.
3. **Reconciliation:** row counts, aggregates and checksums vs the source or the legacy output.
4. **Volume test:** production-like volume; check runtime, cost, retries and idempotency.
5. **UAT and sign-off** from business users against agreed acceptance criteria.
6. **Release readiness:** monitoring and alerts, runbook, rollback plan, security review, documentation.
7. **Release:** controlled deploy (shadow or parallel run where possible), then hypercare.

## From source to end result: how do you deliver and split the work?

```mermaid
flowchart LR
    D["Discovery<br/>requirements, owners,<br/>volumes, SLAs"] --> DS["Design<br/>architecture, contracts,<br/>bronze/silver/gold"] --> I["Ingestion<br/>batch or CDC,<br/>idempotent"] --> T["Transform<br/>clean, model,<br/>business logic"] --> Q["Quality +<br/>governance"] --> S["Serve +<br/>monitor"]
```

**Splitting work:**

- By ownership area: ingestion, transformation/modeling, quality/testing, platform/DevOps, consumption.
- Define **interfaces first** (schemas, data contracts) so people work in parallel.
- Deliver a thin **end-to-end slice** first, then widen. Small sprint deliverables, code reviews, shared standards, documented decisions.
- Match tasks to strengths, pair juniors with seniors, track risks and dependencies openly.

## Migrate 200 legacy tables to a cloud warehouse over a weekend

1. **Plan:** inventory objects and dependencies, rank tables by criticality, agree success and go/no-go criteria with the business.
2. **Strategy:** full load + CDC/incremental sync before cutover, so the weekend only carries a small delta.
3. **Dry run:** at least one full rehearsal in non-prod to measure timing.
4. **Validate in levels:** schema checks → row counts → column aggregates (sum, min/max, nulls, distinct) → checksums or sample rows for critical tables; watch types, precision, time zones and encoding.
5. **Downstream:** test reports, jobs, views, procedures, roles and permissions.
6. **Sign-off:** UAT; parallel run for some days if possible.
7. **Rollback:** keep legacy live; if go/no-go fails, switch back, inform, plan the next window.
8. **Hypercare:** 1–2 weeks of extra monitoring and on-call.

## Retail analytics in 3 months with 4 people

Postgres holds sales for 50 stores; clickstream arrives in Kafka.

- **Clarify:** top business questions, freshness (hourly or real-time?), sizes, compliance.
- **Ingest:** sales by CDC or incremental extract (don't hammer the OLTP DB); clickstream from Kafka to object storage via a sink connector.
- **Store:** cloud warehouse or lakehouse with bronze/silver/gold; managed services keep 4 people productive.
- **Transform:** dbt for models and tests, orchestrated by Airflow or a managed scheduler.
- **Phases:** month 1 sales end to end, month 2 clickstream, month 3 combined models, dashboards and monitoring.
- **Choose managed and simple** tools; don't build custom frameworks with a small team.
