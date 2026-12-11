---
tags: [PySpark, Performance]
---

# Data skew and shuffles

<span class="badge hard">Hard</span>

## What is data skew and how do you fix it?

!!! success "Short answer"
    Skew = a few keys hold most of the rows. After a shuffle one partition is far bigger, so one task runs for ages while the rest finish fast. Fix: AQE skew join first, broadcast the small side, handle NULL keys separately, and salt hot keys only if needed.

```mermaid
flowchart LR
    A["Shuffle by customer_id"] --> P1["Task 1: 10k rows<br/>1 min"]
    A --> P2["Task 2: 12k rows<br/>1 min"]
    A --> P3["Task 3: 4M rows<br/>40 min"]
```

**Spot it:** in the Spark UI the max task time is far above the median and one task has a huge shuffle read. `df.groupBy("key").count().orderBy(F.desc("count")).show()` shows the hot keys (often NULL, a default value, or one giant customer).

```python
from pyspark.sql import functions as F

# 1. AQE (on by default in Databricks)
spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")

# 2. Broadcast the small table: the big one is not shuffled
joined = big.join(F.broadcast(small), "customer_id")

# 3. Salting: spread one hot key over 10 tasks
big_s   = big.withColumn("salt", (F.rand() * 10).cast("int"))
small_s = small.crossJoin(spark.range(10).withColumnRenamed("id", "salt"))
result  = big_s.join(small_s, ["customer_id", "salt"]).drop("salt")
```

!!! tip
    Salting multiplies the small side by the salt count and adds complexity, so try AQE and broadcasting first.

## What is a shuffle and how do you reduce it?

A shuffle moves data across the network so rows with the same key end up together (for `join`, `groupBy`, `distinct`, window functions). It is the most expensive Spark operation.

- Filter and select columns **before** joins and aggregations.
- Broadcast small tables.
- Avoid repeated `repartition`; reuse existing partitioning.
- Tune `spark.sql.shuffle.partitions` or let AQE coalesce partitions.

## Is `repartition()` a fix for skew?

Not on its own. Repartitioning by the same skewed key puts the hot key in one partition again. Repartitioning by a salted key or round-robin only helps for operations that don't need the key together.

??? quote "Interview line"
    "I find skew in the Spark UI by comparing task times, then rely on AQE skew join, broadcast small tables, handle NULL keys separately and salt hot keys only when needed. To cut shuffles I filter and aggregate early and avoid unnecessary repartitions."
