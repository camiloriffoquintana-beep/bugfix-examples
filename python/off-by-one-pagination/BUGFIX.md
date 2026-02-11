# Bug: Off-by-one in total page count

## Symptom

The `paginate()` function returned `total_pages = 3` for a list of 20 items
at 10 per page. The correct answer is 2.

## Root cause

The original `total_pages` formula used integer division without accounting
for exact multiples:

```python
# BUGGY
total_pages = (total_items // per_page) + 1
```

When `total_items` is an exact multiple of `per_page`, this adds an extra
empty page.

## Fix

Use ceiling division:

```python
# FIXED
total_pages = max(1, (total_items + per_page - 1) // per_page)
```

This correctly handles exact multiples and guarantees at least 1 page for
empty lists.

## Test that caught it

```python
def test_exact_multiple_total_pages(self):
    items = list(range(1, 21))  # exactly 20
    result = paginate(items, page=1, per_page=10)
    assert result["total_pages"] == 2  # was returning 3
```
