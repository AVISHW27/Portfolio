---
tags:
  - PySpark
  - Performance
---

# What is data skew and how do you fix it?

<span class="badge hard">Hard</span>

!!! success "Short answer"
    Data skew means a few keys hold most of the rows, so after a shuffle one partition
    is far bigger than the rest. One task runs for a long time while others finish
    quickly. Fixes: let AQE split skewed partitions, broadcast the small side of a join,
    or salt the hot keys.

## Explanation

```mermaid
flowchart LR
    A[Shuffle by customer_id] --> P1[Partition 1<br/>10k rows]
    A --> P2[Partition 2<br/>12k rows]
    A --> P3[Partition 3<br/>4M rows - skewed]
    P3 --> S[Slow straggler task]
```

### How to spot it

- In the Spark UI **Stages** tab, the max task duration is much larger than the median.
- One task shows far more **shuffle read** size than the others.
- `df.groupBy("key").count().orderBy(F.desc("count")).show()` shows a few huge keys.

### Fix 1: Adaptive Query Execution (first thing to try)

```python
spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")
```

### Fix 2: Broadcast the small table

```python
from pyspark.sql import functions as F

result = big_df.join(F.broadcast(small_df), "country_code")
```

### Fix 3: Salting the hot key

```python
SALT = 10

big_salted = big_df.withColumn("salt", (F.rand() * SALT).cast("int"))
small_salted = small_df.crossJoin(
    spark.range(SALT).withColumnRenamed("id", "salt")
)

result = big_salted.join(small_salted, ["customer_id", "salt"]).drop("salt")
```

!!! tip
    Salting multiplies the small side by `SALT`, so keep the salt count small and only
    salt when AQE and broadcasting are not enough.

## From my projects

!!! example "Write your own experience here"
    Describe a real case: which job, which key was skewed, what you changed and how much
    faster it became.

## Follow-up questions

??? question "Is repartition() a fix for skew?"
    Not on its own. Repartitioning by the same skewed key puts the hot key in one
    partition again. Repartitioning by a salted key or round-robin helps only for
    operations that do not need the key co-located.
