---
tags: [System Design]
---

# How to answer system design questions

!!! success "The one rule"
    Derive the tool **from the requirement**, never the requirement from the tool. Every answer: requirement → choice → why → rejected alternative → trade-off → when I'd change it.

## Six mental models

- **Data is the product:** freshness, correctness, completeness, accessibility.
- **Start from the source, not the user:** source → ingest → store → process → model → serve.
- **Scale = volume**, not requests per second: GB/TB per day, events/sec, number of tables and schemas.
- **The worst failures are silent:** wrong numbers, stale data, quietly dropped records.
- **Every component needs a requirement.** "Kafka is popular" is not a reason.
- **Tell one record's story** from source to dashboard.

## DE vs software system design

| | Software engineering | Data engineering |
|---|---|---|
| Core question | How do we serve requests? | How do we move, transform and serve data? |
| Start with | API endpoints, user flows | Data sources, ingestion patterns |
| Scale | Requests per second | GB/TB per day, events/sec |
| Failure | Outage, latency | Data loss, stale data, wrong numbers |
| Hardest part | Concurrent users | Schema changes, data quality, reliability |

Starting a DE interview with "let's define the API endpoints" is the biggest mistake.

## The steps (45–60 minutes)

```mermaid
flowchart LR
    R["1. Requirements<br/>5-7 min"] --> N["2. Numbers<br/>2 min"] --> H["3. High-level flow<br/>~15 min"] --> NF["4. Failure modes<br/>DQ, retries, idempotency"] --> D["5. Deep dives<br/>15-20 min"] --> E["6. Evolution<br/>10x, tighter SLA"]
```

| Step | What to do |
|---|---|
| Requirements | Volume, freshness SLA, sources, consumers, correctness (duplicates, late data?), retention/compliance |
| Numbers | Events/sec, GB/day, peak factor, storage per year |
| High-level flow | Ingest → raw (immutable) → cleaned → modeled → serve; trace one record |
| Non-functionals | "Now the failure modes": DQ checks, retries, idempotency, monitoring |
| Deep dives | Whatever the interviewer picks; this is where points are won |
| Evolution | 10× volume, tighter SLA, a new source or region |
| Staff layer | Ownership, platform vs product, cost, governance, build vs buy |

## Back-of-envelope math

| Input | Calculation | Result |
|---|---|---|
| 50M daily users × 100 events | 50M × 100 | 5B events/day |
| Average rate | 5B ÷ 86,400 | ~58K events/sec |
| Peak (3×) | 58K × 3 | ~175K events/sec |
| Size (1 KB/event) | 5B × 1 KB | ~5 TB/day JSON, ~0.5–1 TB Parquet |
| Kafka partitions | 175 MB/s ÷ 5–10 MB/s per partition | ~20–35 → choose 64 for headroom |
| One year | 0.5–1 TB × 365 | ~200–350 TB → lifecycle policy |

## What interviewers score

| Signal | Meaning |
|---|---|
| Requirements thinking | Turn a vague prompt into constraints |
| Architecture reasoning | A coherent end-to-end system, each part justified |
| Trade-off awareness | What you gained, what you gave up, why it's fine here |
| Depth in 2–3 areas | Real depth, not a bit of everything |
| Practical knowledge | DLQ, idempotent writes, ingestion-date partitions |

**Senior** = non-functionals unprompted (DQ, SLA, failures), justified choices, serving data model. **Staff+** = business context, ownership, evolution over 1–2 years, governance, cost, what **not** to build.

## Expert topics to have ready

| Topic | Say this |
|---|---|
| Delivery semantics | At-least-once + idempotent sink = effectively exactly-once |
| Late data | Event vs processing time, watermarks, allowed lateness, correction job |
| Idempotency | MERGE on a natural key, partition overwrite, deterministic run date |
| Schema evolution | Schema registry, data contracts, DLQ / quarantine |
| Backfill | Immutable raw layer so you can replay; backfill separate from the daily run |
| Cost | Partitioning/clustering, hot → cold lifecycle, right-sizing |
| Governance | PII masking, lineage, access control |

## Scenario questions: Context → Options → Decision → Risk → Result

Senior interviews test **decisions and trade-offs**, not tool names. Don't say "I used Airflow"; say what you needed (dependencies, retries), which options you compared, why you picked one, its downside, and the outcome.

- Say "I decided X because..." and back it with a real example.
- Scope the impact first and inform the business early.
- Think in layers (source, ingestion, storage, transformation, serving) and in prevention.
- Mention testing, monitoring, rollback, cost and security without being asked.
- Be honest about gaps and offer transferable experience.
- Keep answers to about two minutes, then ask whether to go deeper.
