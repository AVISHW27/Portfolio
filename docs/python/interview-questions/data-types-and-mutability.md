---
tags: [Python]
---

# Data types and mutability

<span class="badge easy">Easy</span>

## Mutable vs immutable? Give a data engineering example.

!!! success "Short answer"
    **Mutable** objects (list, dict, set) can change in place. **Immutable** ones (int, str, tuple, frozenset) can't; any "change" creates a new object. A dict representing a row can be updated in place; a tuple works as a fixed schema or a dict key, because only immutable, hashable objects can be keys.

A variable is a **name pointing to an object**, not a box holding a value. Assignment never copies:

```python
a = [1, 2, 3]
b = a            # same list
b.append(4)
print(a)         # [1, 2, 3, 4]  <- a changed too
```

## What does this print, and why?

```python
def log_error(msg, errors=[]):
    errors.append(msg)
    return len(errors)

print(log_error("a"), log_error("b"))   # 1 2
```

The default list is created **once**, when the function is defined, and shared across calls.

```python
def log_error(msg, errors=None):
    if errors is None:
        errors = []
    errors.append(msg)
    return len(errors)
```

## Why not use float for money?

Floats are binary approximations: `0.1 + 0.2 == 0.3` is `False`. Errors add up in aggregations and break reconciliation.

```python
from decimal import Decimal
Decimal("0.1") + Decimal("0.2")     # Decimal('0.3')
```

Use `Decimal` **built from strings** in Python (`Decimal(0.1)` carries the float error in) and `DECIMAL(p, s)` in the warehouse.

## Shallow vs deep copy?

A shallow copy (`dict.copy()`, `list[:]`) creates a new outer container but **shares** nested objects. A deep copy copies everything.

```python
import copy
base = {"source": "s3", "options": {"header": True}}

shallow = base.copy()
shallow["options"]["header"] = False
print(base["options"]["header"])        # False <- shared!

deep = copy.deepcopy(base)              # fully independent
```

In a config-driven ingestion framework, `deepcopy` the base config before overriding per-table settings.

## `is` vs `==`?

`==` compares values, `is` compares identity (same object). Use `is` only for `None`, `True`, `False`.

```python
amount = 0
if not amount:        # WRONG: treats a real 0 as missing
    ...
if amount is None:    # RIGHT: only real NULLs
    ...
```

`0`, `""`, `[]` and `None` are all falsy.

## Every record is "active". Why?

The CSV has `is_active` = `"true"` / `"false"` and someone wrote `bool(row["is_active"])`. Any non-empty string is truthy, so `bool("false")` is `True`.

```python
row["is_active"].strip().lower() in ("true", "1", "yes")
```

Send unexpected values to a reject file instead of guessing.

## Why is `result += s` in a loop slow?

Strings are immutable, so each `+=` may copy the whole string again: O(n²). Collect parts in a list and join once: O(n).

```python
"".join(parts)
```

## Quick checklist

- Assignment never copies; variables are names for objects.
- Money = `Decimal` from strings, never float.
- No mutable default arguments; use `None`.
- `deepcopy` nested configs before changing them.
- `is None` for NULL checks, not truthiness.
- Parse booleans explicitly.
- Build big strings with `"".join()`.
