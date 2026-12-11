---
tags:
  - SQL
  - Window Functions
---

# Window functions: ROW_NUMBER vs RANK vs DENSE_RANK

<span class="badge easy">Easy</span>

!!! success "Short answer"
    All three number rows inside a window. **ROW_NUMBER** always gives unique numbers.
    **RANK** gives ties the same number and then skips (1, 1, 3). **DENSE_RANK** gives
    ties the same number without skipping (1, 1, 2).

## Explanation

A window function calculates a value for each row using a group of related rows,
**without collapsing them** like `GROUP BY` does.

```sql
SELECT
    employee_name,
    department,
    salary,
    ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC) AS row_num,
    RANK()       OVER (PARTITION BY department ORDER BY salary DESC) AS rnk,
    DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dense_rnk
FROM employees;
```

| salary | ROW_NUMBER | RANK | DENSE_RANK |
|---:|:-:|:-:|:-:|
| 9000 | 1 | 1 | 1 |
| 9000 | 2 | 1 | 1 |
| 7000 | 3 | 3 | 2 |

## Same thing in PySpark

=== "SQL"

    ```sql
    SELECT *,
           DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dense_rnk
    FROM employees;
    ```

=== "PySpark"

    ```python
    from pyspark.sql import Window
    from pyspark.sql import functions as F

    w = Window.partitionBy("department").orderBy(F.col("salary").desc())
    df = df.withColumn("dense_rnk", F.dense_rank().over(w))
    ```

## From my projects

!!! example "Deduplication"
    In the CTMS pipelines I used `ROW_NUMBER()` partitioned by the business key and
    ordered by `updated_at DESC`, then kept `row_num = 1` to pick the latest record.

## Follow-up questions

??? question "How do you get the 2nd highest salary per department?"
    Use `DENSE_RANK()` and filter `dense_rnk = 2`. DENSE_RANK is the safe choice
    because ties at the top would otherwise push the 2nd value to rank 3.

??? question "What is the difference between ROWS and RANGE in a window frame?"
    `ROWS` counts physical rows; `RANGE` groups rows with the same ORDER BY value
    together. A running total with duplicate dates behaves differently under each.
