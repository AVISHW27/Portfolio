---
tags: [SQL]
---

# Classic SQL problems

<span class="badge hard">Hard</span>

## Month-over-month revenue growth per category

!!! success "Short answer"
    Aggregate to month **first**, then `LAG` for last month's revenue, then `(revenue - prev) / NULLIF(prev, 0) * 100`. If months can be missing, fill them with a calendar first.

```sql
WITH monthly AS (
  SELECT category, DATE_TRUNC('month', order_date) AS month, SUM(amount) AS revenue
  FROM orders GROUP BY 1, 2
),
with_prev AS (
  SELECT *, LAG(revenue) OVER (PARTITION BY category ORDER BY month) AS prev_rev
  FROM monthly
)
SELECT category, month, revenue,
       ROUND(100.0 * (revenue - prev_rev) / NULLIF(prev_rev, 0), 1) AS growth_pct
FROM with_prev;
```

- `100.0`, not `100`: integer division would give 0.
- `NULLIF(prev, 0)`: dividing by NULL gives NULL instead of an error.
- `LAG` on raw orders would compare with the previous **order**, not month.

!!! warning "Follow-up: no sales in March"
    `LAG` gives the previous **row**, so April compares with February. Build every category × month with a calendar (`CROSS JOIN`), `LEFT JOIN` the sales and put 0 for missing months.

```sql
WITH months AS (
  SELECT explode(sequence(DATE'2026-01-01', DATE'2026-04-01', INTERVAL 1 MONTH)) AS month
),
grid AS (SELECT c.category, m.month FROM (SELECT DISTINCT category FROM orders) c CROSS JOIN months m)
SELECT g.category, g.month, COALESCE(SUM(o.amount), 0) AS revenue
FROM grid g
LEFT JOIN orders o ON o.category = g.category AND DATE_TRUNC('month', o.order_date) = g.month
GROUP BY g.category, g.month;
-- then the same LAG + growth steps
```

## Longest streak of consecutive login days (gaps and islands)

**Trick:** on consecutive days the date goes up by 1 and `ROW_NUMBER` goes up by 1, so `date - row_number` stays the same. A gap changes it. Same value = one streak.

| user | login_date | rn | date − rn |
|---|---|---|---|
| 1 | 11-01 | 1 | 10-31 |
| 1 | 11-02 | 2 | 10-31 |
| 1 | 11-03 | 3 | 10-31 |
| 1 | 11-05 | 4 | 11-01 ← new streak |
| 1 | 11-06 | 5 | 11-01 |

```sql
WITH d AS (SELECT DISTINCT user_id, login_date FROM logins),   -- 2 logins/day = 1 day
g AS (
  SELECT user_id, login_date,
         date_sub(login_date, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date)) AS grp
  FROM d
)
SELECT user_id, MAX(streak_days) AS longest_streak
FROM (SELECT user_id, grp, COUNT(*) AS streak_days FROM g GROUP BY user_id, grp) s
GROUP BY user_id;      -- user 1 → 3
```

- Forgetting `DISTINCT` is the most common mistake: two logins on one day break the streak.
- Timestamps: `CAST(login_ts AS DATE)` first, and watch the time zone.
- "One missing day allowed"? Use `LAG` to flag a new streak when the gap is too big, then a running `SUM` of the flag as the group id.

## Running total and 3-day moving average

```sql
SELECT sale_date, amount,
       SUM(amount) OVER (ORDER BY sale_date
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total,
       AVG(amount) OVER (ORDER BY sale_date
                         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg_3
FROM daily_sales;
```

| Frame word | Meaning |
|---|---|
| `UNBOUNDED PRECEDING` | First row of the partition |
| `N PRECEDING` / `N FOLLOWING` | N rows before / after |
| `CURRENT ROW` | This row |

!!! warning "Three traps"
    1. **ROWS vs RANGE:** `ROWS` counts rows, not days. With 11-04 missing, the "3-day" average for 11-05 includes 11-02. Use `RANGE BETWEEN INTERVAL '2' DAY PRECEDING AND CURRENT ROW`, or fill missing days with a calendar.
    2. **Default frame:** with only `ORDER BY`, the frame is `RANGE ... CURRENT ROW`, so rows with the same date are summed together. Write `ROWS` explicitly and add a tie-breaker.
    3. **LAST_VALUE** returns the current row unless the frame goes to `UNBOUNDED FOLLOWING`.

Per group (each store has its own running total): add `PARTITION BY store`.

??? quote "Interview line"
    "I solve streaks with gaps-and-islands: date minus ROW_NUMBER is constant for consecutive dates, so it becomes the group key, after deduplicating to one row per day. For moving averages I always write the frame explicitly and use RANGE or a calendar table when dates can be missing."
