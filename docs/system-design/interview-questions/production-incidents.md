---
tags: [System Design, Operations]
---

# Production incidents

<span class="badge hard">Hard</span>

## Something broke in production. How do you find and fix it?

```mermaid
flowchart LR
    D["1. Detect"] --> S["2. Scope + triage"] --> C["3. Communicate"] --> CT["4. Contain"] --> RC["5. Root cause"] --> F["6. Fix + backfill"] --> P["7. Prevent"]
```

1. **Detect:** alerts, freshness/volume/schema checks, or a user report. Better: monitoring finds it before the business does.
2. **Scope:** which pipeline, tables, consumers and time range? Severity and business impact.
3. **Communicate:** tell stakeholders early what's affected, what not to use, when the next update comes.
4. **Contain:** pause downstream jobs if bad data is spreading; keep the last good data available.
5. **Root cause:** logs, recent deployments and config changes, source schema or volume changes, upstream delays. Use lineage and compare counts layer by layer.
6. **Fix:** hotfix, then idempotent rerun or backfill; validate with reconciliation.
7. **Prevent:** add the missing test or alert, update the runbook, blameless post-mortem.

## Dashboard revenue is 15% lower, but the pipeline is green

- **Scope first:** which metric, segment, region, since when? Tell the business not to rely on it yet.
- **Reconcile layer by layer:** source → bronze → silver → gold → dashboard (row counts and revenue sums) to find where the gap starts.
- **Usual culprits:** a join or filter dropping rows, dedup logic, a schema or type change, time zone, late data, currency conversion, a partial load that still showed green, a dashboard filter or cache, a changed metric definition.
- **Fix and prevent:** backfill, then automated volume and revenue reconciliation with alerts. A green pipeline with wrong data means monitoring was missing; say so honestly.

```sql
-- Compare per day, layer by layer
SELECT order_date, COUNT(*), SUM(amount) FROM bronze.orders GROUP BY 1
EXCEPT
SELECT order_date, COUNT(*), SUM(amount) FROM silver.orders GROUP BY 1;
```

## A job failed halfway at 3 AM; the dashboard opens at 8 AM

**Problems:** half the data is in the table (no error, just wrong numbers, the most dangerous kind); a rerun inserts duplicates; nobody was alerted.

**Design: write → audit → publish**

```mermaid
flowchart LR
    SRC["Source"] --> J["Job: extract"] --> ST["STAGING<br/>write here first"] --> CHK{"Checks<br/>row count, nulls,<br/>business rules"}
    CHK -->|pass| PUB["MERGE into final table<br/>in ONE transaction<br/>+ move watermark"]
    CHK -->|fail| AL["Retry + alert<br/>final table untouched"]
```

- **Staging, then one transaction:** users see either all old data or all new data, never half.
- **Idempotent load:** MERGE on a key, not INSERT. Run it five times, same result.
- **Watermark moves only on success**, so the next run starts from the right place.
- **Retry + alert + checks:** 2–3 retries with backoff, then on-call; dashboards show "last updated at".
- **Regulated (GxP):** log every run and rerun (when, how many rows, pass/fail, who) as an audit trail.

## How do you handle failures in general?

Design so a failure is **detected fast, does no damage, and can be safely re-run**: idempotent jobs, retries with backoff for transient errors, atomic writes (Delta transactions), alerts on failure / long runtime / odd row counts, checkpoints in streaming, a quarantine table for bad records, and a runbook. After an incident: fix the root cause, backfill, add the check.

??? quote "Interview line"
    "A half-loaded table is dangerous because nothing errors, the numbers are just wrong. My jobs write to staging, run row-count and null checks, and only then merge into the final table in one transaction. The merge is keyed so reruns are safe, the watermark moves only on success, the orchestrator retries and then alerts, and dashboards show the last successful load time."
