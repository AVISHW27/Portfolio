---
tags: [Airflow, System Design]
---

# Airflow system design

<span class="badge hard">Hard</span>

## Design an Airflow platform for 500+ DAGs and many teams

```mermaid
flowchart TB
    G["Git repos per team"] -->|"PR → tests → image"| CI["CI/CD"]
    CI --> AF["Airflow on Kubernetes<br/>or MWAA / Astronomer / Composer"]
    AF --> SCH["2+ schedulers (HA)"]
    AF --> DB[("Managed Postgres<br/>+ backups")]
    AF --> EX["CeleryKubernetes / multiple executors"]
    EX --> C["Celery: small fast tasks"]
    EX --> K["K8s pods: heavy, isolated tasks"]
    AF -->|"trigger only"| COMP["Databricks / Glue / Snowflake<br/>do the real work"]
    AF --> OBS["StatsD / OTel → Prometheus / Grafana<br/>logs in S3"]
```

- **Deployment:** Helm chart on Kubernetes, or managed (MWAA, Astronomer, Cloud Composer). Managed = less ops, self-hosted = more control.
- **Executors:** small tasks on Celery (fast), heavy/isolated ones on K8s pods.
- **High availability:** multiple schedulers (active-active since 2.0), managed Postgres with backups, Redis HA.
- **Multi-tenancy:** separate DAG folder/repo per team, naming rules, pools per team, RBAC.
- **Keep compute outside:** Airflow only orchestrates.
- **Observability:** alerts on scheduler heartbeat and queue depth.
- **DB hygiene:** `airflow db clean` purges old metadata.
- **CI/CD:** PR → tests → image build → deploy, with dev / val / prod.

## Daily ingestion: S3 → transform → warehouse, with late data

```mermaid
flowchart LR
    S3["S3 landing"] -->|"deferrable S3KeySensor<br/>or S3 event → SQS → asset"| V["Validate<br/>schema, row count"]
    V --> T["Transform<br/>Databricks / Glue"]
    T --> M["MERGE into warehouse<br/>partitioned by ds"]
    M --> Q{"DQ checks<br/>dbt / GE"}
    Q -->|pass| P["Publish → downstream DAGs<br/>via assets"]
    Q -->|fail| A["Block + SNS / Slack alert"]
```

Late data: idempotent partition overwrite, so rerunning any date is safe. Add SLA-miss alerts.

## When should you NOT use Airflow?

Real-time streaming (use Kafka/Flink), sub-minute latency, or passing big data between tasks. Interviewers want to see that you know a tool's limits.
