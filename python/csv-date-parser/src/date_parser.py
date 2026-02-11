"""Parse messy date strings from CSV exports into ISO 8601 format."""

import re
from datetime import datetime


MONTH_NAMES = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "september": 9, "sept": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}


def parse_date(raw: str) -> str:
    """Parse a date string into ISO 8601 (YYYY-MM-DD).

    Handles common CSV export formats:
      - "2024-01-15" (ISO)
      - "01/15/2024" (US)
      - "15/01/2024" (EU — day > 12)
      - "Jan 15, 2024" / "January 15, 2024" (named month)
      - "15-Jan-2024" (Excel-style)

    Args:
        raw: A date string.

    Returns:
        ISO 8601 date string.

    Raises:
        ValueError: If the string cannot be parsed.
    """
    text = raw.strip()
    if not text:
        raise ValueError("Empty date string")

    # Normalize Unicode whitespace (e.g., \xa0 from Excel CSV exports)
    text = re.sub(r"\s+", " ", text).strip()

    # ISO: 2024-01-15
    m = re.match(r"^(\d{4})-(\d{1,2})-(\d{1,2})$", text)
    if m:
        return _build(int(m.group(1)), int(m.group(2)), int(m.group(3)))

    # Named month: "Jan 15, 2024" or "January 15, 2024"
    m = re.match(r"^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$", text)
    if m:
        month = _month_number(m.group(1))
        return _build(int(m.group(3)), month, int(m.group(2)))

    # Excel-style: "15-Jan-2024"
    m = re.match(r"^(\d{1,2})-([A-Za-z]+)-(\d{4})$", text)
    if m:
        month = _month_number(m.group(2))
        return _build(int(m.group(3)), month, int(m.group(1)))

    # Slash format: MM/DD/YYYY or DD/MM/YYYY
    m = re.match(r"^(\d{1,2})/(\d{1,2})/(\d{4})$", text)
    if m:
        a, b, year = int(m.group(1)), int(m.group(2)), int(m.group(3))
        # If first number > 12, it must be day (EU format)
        if a > 12:
            return _build(year, b, a)
        # Otherwise assume US format (MM/DD/YYYY)
        return _build(year, a, b)

    raise ValueError(f"Cannot parse date: {raw!r}")


def _month_number(name: str) -> int:
    key = name.lower()
    if key not in MONTH_NAMES:
        raise ValueError(f"Unknown month: {name!r}")
    return MONTH_NAMES[key]


def _build(year: int, month: int, day: int) -> str:
    # Validates the date is real (e.g., no Feb 30)
    dt = datetime(year, month, day)
    return dt.strftime("%Y-%m-%d")
