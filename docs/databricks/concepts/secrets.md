---
tags: [Databricks, Security]
---

# Secret scopes

!!! success "In one line"
    A secret scope is a named, safe container in the Databricks workspace for passwords, tokens and keys. It's a Databricks feature, not an Airflow one.

```python
pwd = dbutils.secrets.get(scope="snowflake-scope", key="password")
```

**Used for:** connecting to Snowflake, Redshift, Postgres/JDBC, Kafka and APIs; storage keys or service-principal secrets (Unity Catalog storage credentials are the better option now); jobs and Asset Bundles, so no password sits in code.

| Point | Detail |
|---|---|
| Databricks-backed | Secrets stored in Databricks; the option on AWS and GCP |
| Azure Key Vault-backed | Scope points to Key Vault; Azure Databricks only |
| Printing a secret | Shows `[REDACTED]` in notebook output |
| Access | ACLs per scope: READ / WRITE / MANAGE |
| CLI | `databricks secrets create-scope`, then `put-secret` |

```mermaid
flowchart LR
    AF["Airflow"] -->|"Databricks connection<br/>from Airflow secrets backend<br/>(AWS Secrets Manager)"| J["Databricks job"]
    J -->|"dbutils.secrets.get<br/>(secret scope)"| EXT["Snowflake / Kafka / API"]
```

Two layers, two places: Airflow's Databricks connection lives in Airflow's secrets backend; credentials used **inside** the job come from a secret scope.
