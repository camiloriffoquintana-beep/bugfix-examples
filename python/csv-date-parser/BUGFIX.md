# Bug: Non-breaking spaces in CSV date fields

## Symptom

Dates exported from Excel like `"Jan 15, 2024"` failed to parse with
`ValueError: Cannot parse date`. The string *looked* correct but contained
a non-breaking space (`\xa0`) instead of a regular space.

## Root cause

The regex patterns used `\s+` which matches `\xa0`, but the `strip()` call
at the top only removed ASCII whitespace. The non-breaking space stayed as
a leading/trailing character, breaking the match.

Additionally, named-month patterns expected a regular space between the
month name and day number.

## Fix

Normalize whitespace before parsing:

```python
text = raw.strip()
# Replace non-breaking spaces and other Unicode whitespace
text = re.sub(r"\s+", " ", text).strip()
```

This ensures any whitespace variant (tab, NBSP, etc.) becomes a single
regular space before the regexes run.

## Test that caught it

```python
def test_non_breaking_space(self):
    # CSV exports from Excel sometimes use \xa0 instead of space
    assert parse_date("Jan\u00a015, 2024") == "2024-01-15"
```
