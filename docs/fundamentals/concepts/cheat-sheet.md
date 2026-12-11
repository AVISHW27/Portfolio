---
tags: [Fundamentals, Revision]
---

# Revision cheat sheet

## Quick decisions

| Situation | Answer |
|---|---|
| What shape should the data have? | Modeling: star / 3NF / Vault |
| Where do we store it? | Warehouse / lake / lakehouse |
| Need real time? | Streaming (Kafka/Flink), otherwise batch |
| Need history and audit? | Data Vault or SCD Type 2 |
| Central team is a bottleneck? | Data Mesh |
| Don't trust the data? | Quality checks, observability, lineage |
| One customer has five versions? | MDM (golden record) |
| Changes without loading the source DB? | CDC |
| Rerun creates duplicates? | Idempotent loads, MERGE/upsert |
| Who can see what? | RBAC, row/column security, masking |
| Where did this column come from? | Lineage and catalog |

## SQL golden rules

1. `WHERE → GROUP BY → HAVING → SELECT`: aliases and window functions can't be used in WHERE.
2. Non-aggregate filters always in WHERE (less shuffle).
3. `= / <>` with NULL is UNKNOWN; use `IS NULL`.
4. `NOT IN` + NULL = 0 rows; use `NOT EXISTS`.
5. `AVG` drops NULLs from the denominator; confirm the business meaning.
6. LEFT JOIN + right-table filter in WHERE = INNER JOIN.
7. Check grain before joining; fan-out → pre-aggregate or EXISTS.
8. Default UNION ALL; DISTINCT after JOIN is a smell.
9. Nth highest = DENSE_RANK + DESC; dedup = ROW_NUMBER + tie-breaker.
10. CTEs are for readability, not caching.
11. Keep columns bare (sargable); dates as ranges, not `YEAR()`.
12. Partition on low-cardinality columns; warehouses don't enforce PK/UNIQUE.
13. Streaks = date − ROW_NUMBER; window frames written explicitly.

## System design: 13 things to remember

- Operational DB (row store) for apps, warehouse (column store) for analytics; ETL/CDC in between.
- Concurrency = query weight, not user count.
- Warehouse size and per-run volume are different things.
- Kafka is only a queue; CDC brings DB changes into it.
- Real-time only on the path that needs it.
- Stateful doesn't mean Flink: ask where the state can live.
- Add a platform next to the old one; change only the path whose requirement changed.
- When both tools can do it, choose on fit: hardest requirement, team skills, what's already running.
- Math first, then tools.
- Every load idempotent: staging → checks → publish in one transaction.
- Config for patterns, code for business logic.
- Size is a signal, not the decision.
- Secrets never in code.

## Before the interview

1. Prepare 3 real STAR stories: an incident, a migration or release, a design decision with trade-offs.
2. Practise: Context → Options → Decision and why → Risk → Result.
3. Always mention testing, monitoring, rollback, security and cost.
4. Have a "why" and an alternative for every tool you name.
5. Be honest about gaps; link them to transferable experience.
6. Clear structure (first, then, finally), about two minutes, then ask whether to go deeper.
