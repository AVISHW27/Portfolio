---
tags: [System Design, Case Study]
---

# Case study: evolving a clinical trial data warehouse

<span class="badge hard">Hard</span>

A practice exercise on my own CTMS project: start from the real pipeline, change one requirement at a time, and see which box breaks.

!!! success "Thinking frame: 5 boxes, 3 questions"
    Every data system = **Source → Ingest → Store → Process → Serve**. Each box's tool depends on: **How much data? How fresh? Who uses it, with what queries?** When one requirement changes, usually only one box changes. Don't redesign everything.

## The actual pipeline

```mermaid
flowchart LR
    APP[("CTMS application DB")] --> T["Talend ETL<br/>hourly batch<br/>500 MB - 2 GB / run"]
    VV["Veeva Vault"] --> T
    OT["Other sources<br/>files / APIs"] --> T
    T --> DWH[("Oracle DWH<br/>~1 TB, one server")]
    DWH --> API["REST APIs<br/>100+ users"]
    DWH --> BI["SQL / BI<br/>5-6 teams"]
    DWH --> PL["Downstream pipelines"]
```

**Why it was right:** hourly freshness → scheduled batch was enough; 1 TB fits one good DB server; the application had its own DB, so reporting never slowed it; in GxP every system must be validated, so fewer systems = less validation. **Weakness:** API users and BI teams share one server, and Oracle only scales by buying a bigger server.

## Change 1: 50 TB and 200 analysts

Sources and ingestion stay. The **store** breaks: 50 TB and 200 analysts on one Oracle server struggle with scans and concurrency.

```mermaid
flowchart LR
    T["Talend hourly<br/>(unchanged)"] --> SF[("Snowflake<br/>50 TB, columnar")]
    SF --> BI["200 analysts<br/>own warehouse per team"]
    SF --> SV[("Small serving DB<br/>only API data")] --> API["REST APIs<br/>ms lookups"]
```

- Columnar = fast big scans; separate storage/compute keeps 50 TB affordable; one virtual warehouse per team so one heavy query doesn't slow others.
- **Don't put API lookups on the warehouse.** First ask: bulk pulls or single-record lookups? Lookups → keep a small row-store serving DB.
- Talend stays while incoming volume is the same; only jobs that depend on target size (MERGE, full-refresh aggregates, lookups that load the target) need to become incremental.
- **Concurrency = query weight, not user count:** a 5 ms API lookup vs a 2-minute analyst scan.

## Change 2: changes must reach other apps within 1 minute

Running the hourly job every minute is wrong: constant query load on the source, deletes and intermediate changes missed, runs overlap.

```mermaid
flowchart LR
    APP[("App DB<br/>transaction log")] --> CDC["Log-based CDC<br/>Debezium / GoldenGate"] --> K["Kafka<br/>change events"] --> APPS["Other apps<br/>consume in seconds"]
    APP --> T["Talend hourly<br/>(unchanged)"] --> DWH[("Oracle DWH<br/>unchanged")] --> BI["BI"]
```

- Kafka doesn't pull from a database: **CDC** reads the log and publishes to Kafka.
- Only the apps that need 1-minute freshness use the new path; the warehouse stays hourly because BI's needs didn't change.
- Trade-off: a streaming system to run (monitoring, on-call) and, in GxP, to validate. For one or two tables, a lighter option is the app publishing events itself (e.g. real-time outbound APIs).

## Change 3: a data science team arrives

10 people, PySpark, want: raw data with 5 years of history, Veeva documents (PDFs, visit reports), heavy weekly training.

Why Oracle can't do it: ETL transforms before loading, so raw data was never kept; documents don't belong in relational tables; heavy training on the warehouse server would hurt BI and APIs.

```mermaid
flowchart LR
    T["Talend hourly<br/>+ raw copy"] --> DWH[("Oracle DWH<br/>unchanged")] --> BI["BI + APIs<br/>unchanged"]
    T -->|"raw, before transform"| S3[("S3 raw<br/>immutable, cheap")]
    DOC["Veeva documents<br/>PDFs"] --> S3
    S3 --> LH["Databricks lakehouse<br/>bronze → silver → features<br/>job clusters, Unity Catalog"] --> DS["Data science team"]
```

- **Add next to, don't replace.** Replacing Talend, the DWH, BI and APIs for 10 data scientists means re-validating everything.
- Don't give BI bronze data; don't put API lookups on the lakehouse.
- Open question: raw history was never stored. Can sources be re-extracted, or does history start today?
- Governance: clinical data is sensitive; keep exploratory ML separate from the validated zone.
- Long term: moving BI to the gold layer in phases is a valid roadmap.

## Cheat sheet

| What changed | Question | Box that changed | What was added |
|---|---|---|---|
| 1 TB → 50 TB, 200 analysts | How much? Who? | Store (+ separate serving) | Snowflake + small serving DB |
| Hourly → 1 minute | How fresh? | Ingest (only the app DB path) | CDC + Kafka |
| Data science team | Who? | New store + process alongside | S3 raw + Databricks lakehouse |
| Job failed halfway | Reliability | Load pattern | Staging + checks + MERGE, watermark, retry/alert |
| 100 → 150 files, different schemas | Sources | Ingest + silver | Metadata-driven framework |

??? quote "Interview line"
    "Sources and ingestion stay the same; the bottleneck is the store. I'd move analytics to Snowflake for columnar scans and per-team compute, and for the REST APIs I'd first ask whether they do bulk pulls or single-record lookups; for lookups I'd keep a small serving database. Databricks was the alternative, but this is SQL analytics without ML or streaming, so Snowflake is simpler. In a regulated environment I'd also plan the validation effort."
