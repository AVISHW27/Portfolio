---
tags: [Airflow]
---

# Airflow scenarios

<span class="badge medium">Medium</span>

## A DAG doesn't trigger on schedule. How do you debug?

Check: is the DAG **paused**? Is `start_date` in the future or dynamic (`datetime.now()`)? Any **import error** (UI banner or `airflow dags list-import-errors`)? Is the scheduler healthy? Are `max_active_runs` or pools full?

## Tasks are stuck in "queued"

Usually orchestration limits, not the work itself: workers down, pool slots full, `parallelism` limit hit, Celery broker issue, or Kubernetes pods pending for resources. Also check scheduler lag and DAG parse time.

Fix: raise parallelism/concurrency, use pools, keep DAG files light, avoid thousands of tiny tasks, use deferrable operators or reschedule-mode sensors, and move heavy processing out of Airflow.

## How do you manage secrets?

Never hard-code them. Connections and Variables come from a **secrets backend** such as AWS Secrets Manager or HashiCorp Vault.

## How do you test DAGs in CI/CD?

- DagBag import test (no import errors).
- Unit tests for callables; lint (ruff).
- Policy checks: owner, retries and tags are set.
- Deploy: S3 sync (MWAA), git-sync, or bake into a Docker image.

## A task failed. How do you handle downstream?

`retries` + `retry_exponential_backoff`; `on_failure_callback` sends a Slack/SNS alert; SLA/deadline alerts. After the fix, **clear** only the failed task and its downstream to rerun them.

!!! tip
    Add a real example from your own projects (Airflow + Lambda orchestration, a Redshift pool, Secrets Manager for credentials). It lands better than a textbook answer.
