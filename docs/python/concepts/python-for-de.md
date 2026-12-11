---
tags: [Python]
---

# Python for data engineering

## Built-in types and where they show up

| Type | Example | Mutable? | DE use |
|---|---|---|---|
| int | `row_count = 1000` | No | Counters, offsets |
| float | `amount = 99.95` | No | Metrics (watch precision) |
| Decimal | `Decimal("99.95")` | No | Money, financial data |
| str | `"s3://bucket/key"` | No | Paths, column names |
| bool | `is_valid = True` | No | Flags |
| None | `value = None` | No | SQL NULL |
| list | `[1, 2, 3]` | Yes | Batches of records |
| tuple | `("id", "int")` | No | Fixed schemas, dict keys |
| dict | `{"id": 1}` | Yes | A row, a config |
| set | `{"a", "b"}` | Yes | Dedup, schema comparison |
| bytes | `b"\x00"` | No | Raw files from S3 |

## Learning roadmap

```mermaid
flowchart LR
    B["Beginner<br/>types, strings, collections,<br/>comprehensions, functions, files"] --> I["Intermediate<br/>errors, packages, generators,<br/>decorators, context managers,<br/>OOP, logging, config"] --> A["Advanced<br/>timezones, pandas, APIs,<br/>SQLAlchemy, concurrency,<br/>testing, boto3, PySpark UDFs"]
```

| Level | Topics |
|---|---|
| Beginner | Data types and mutability · strings for cleaning · lists, tuples, sets, dicts · comprehensions · `*args/**kwargs`, lambdas · CSV, JSON, Parquet |
| Intermediate | Custom exceptions · virtual environments · iterators and generators · decorators (retry, timing) · context managers · dataclasses and ABCs · logging, YAML, env vars |
| Advanced | datetime and timezones · pandas chunking · API pagination and rate limits · bulk loads · threading / multiprocessing / asyncio · GIL and profiling · pytest and mocking · boto3 · Pandas UDFs · framework design patterns |
