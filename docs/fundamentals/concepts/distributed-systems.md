---
tags: [Fundamentals]
---

# Distributed systems and streaming basics

| Concept | Meaning | Matters when |
|---|---|---|
| ACID vs BASE | Strict vs eventual consistency | Choosing a database |
| CAP theorem | During a network partition, pick Consistency or Availability | Distributed DB design |
| Sharding / replication | Split data across nodes / keep copies | Scale, high availability, DR |
| Data skew | Some partitions far bigger than others | Slow Spark jobs |
| Shuffle | Moving data between nodes; the costliest operation | Spark tuning |
| Small files problem | Many tiny files hurt metadata and reads | Lakehouse performance |

## Time and windows

- **Event time** (when it happened) vs **processing time** (when we saw it).
- **Windows:** tumbling (fixed, no overlap), sliding (overlapping), session (gap-based).
- **Watermark:** how long to wait for late events before closing a window.

```mermaid
flowchart LR
    subgraph Tumbling
      T1["00-05"] --> T2["05-10"] --> T3["10-15"]
    end
    subgraph Session
      S1["clicks..."] -.->|"gap > 30 min"| S2["new session"]
    end
```

## Delivery guarantees

| Guarantee | Meaning |
|---|---|
| At-most-once | May lose messages, never duplicates |
| At-least-once | Never loses, may duplicate |
| Exactly-once | Needs idempotent writes or transactions |

**At-least-once + idempotent sink = effectively exactly-once.** Add a **dead letter queue** for failed messages and a **schema registry** for Avro/Protobuf compatibility.

## AI / ML side

MLOps, feature pipelines, RAG pipelines (chunk → embed → vector DB), training data quality and lineage.
