---
tags: [Data Quality, Governance]
---

# Data quality and governance

<span class="badge medium">Medium</span>

## How do you ensure quality and consistency across many sources?

Define rules, **test automatically at every layer**, standardise in silver, and reconcile between sources.

- **Checks:** not null, unique keys, valid ranges, referential integrity, freshness, row-count changes.
- **Tools:** Lakeflow/DLT expectations, dbt tests, Great Expectations, Soda.
- **Standardise:** same types, formats, codes and time zones (conformed dimensions).
- **Master data:** one golden record per customer when sources disagree, with source-priority rules.
- **Reconcile:** counts and totals, source vs target.
- **Fail or quarantine** on critical rules; alert on warnings.

```sql
CREATE OR REFRESH STREAMING TABLE silver_orders (
  CONSTRAINT valid_id     EXPECT (order_id IS NOT NULL) ON VIOLATION DROP ROW,
  CONSTRAINT valid_amount EXPECT (amount >= 0)
) AS SELECT * FROM STREAM(bronze_orders);
```

## Missing, duplicate or corrupted data?

Detect each with checks, apply a clear rule, **never silently drop**:

| Problem | Rule |
|---|---|
| Missing mandatory field (id) | Quarantine |
| Missing optional field | Default or "Unknown" |
| Late dimension | Placeholder row (inferred member) |
| Duplicates | ROW_NUMBER keep latest + MERGE |
| Corrupted | `badRecordsPath` / `_rescued_data`, `try_cast`, quarantine table with a reason |

Keep raw data in bronze so you can always reprocess.

## How do you implement lineage?

Use tools that capture it automatically: **Unity Catalog** (table and column lineage for queries, notebooks and jobs), **dbt** (graph from `ref()`), **OpenLineage** or catalogs like Purview / DataHub / Collibra across tools. Use it for impact analysis ("what breaks if I change this column?"), debugging bad numbers, and GDPR ("where does PII flow?").

## Security and compliance on a cloud platform?

Layers: **who** can access (Unity Catalog / RBAC, groups, least privilege, SSO) → **what they see** (column masks, row filters, PII tags) → **protection** (encryption at rest with customer-managed keys, in transit, secrets in a vault, private networking) → **proof** (audit logs, lineage) → **compliance** (GDPR deletion pipelines, retention, EU data residency).

## Numbers in the dashboard don't match the source

```mermaid
flowchart RL
    DB["Dashboard"] --> G["Gold"] --> S["Silver"] --> B["Bronze"] --> SRC["Source"]
```

Work **backwards layer by layer**, comparing counts and totals until the numbers split. First check both sides use the **same definition** (filters, date range, time zone, currency, cancelled orders?). Usual causes: join duplicates, inner joins dropping rows, late data, time zones, deleted records, BI caching or filters. After fixing, add an automated reconciliation check.

## Quality vs observability

**Quality checks** test rules on the data (is it correct?). **Observability** watches pipeline health (freshness, volume, schema drift, anomalies). You need both.
