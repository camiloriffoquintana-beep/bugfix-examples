import pytest
from src.date_parser import parse_date


class TestISOFormat:
    def test_standard_iso(self):
        assert parse_date("2024-01-15") == "2024-01-15"

    def test_single_digit_month_day(self):
        assert parse_date("2024-3-5") == "2024-03-05"


class TestUSFormat:
    def test_us_slash(self):
        assert parse_date("01/15/2024") == "2024-01-15"

    def test_us_no_leading_zero(self):
        assert parse_date("1/5/2024") == "2024-01-05"


class TestEUFormat:
    def test_eu_slash_day_above_12(self):
        """When first number > 12, must be day (EU)."""
        assert parse_date("25/01/2024") == "2024-01-25"


class TestNamedMonth:
    def test_abbreviated(self):
        assert parse_date("Jan 15, 2024") == "2024-01-15"

    def test_full_name(self):
        assert parse_date("January 15, 2024") == "2024-01-15"

    def test_no_comma(self):
        assert parse_date("Mar 5 2024") == "2024-03-05"


class TestExcelStyle:
    def test_day_month_year(self):
        assert parse_date("15-Jan-2024") == "2024-01-15"


class TestEdgeCases:
    """Edge cases that exposed the whitespace/encoding bug."""

    def test_leading_trailing_whitespace(self):
        assert parse_date("  2024-01-15  ") == "2024-01-15"

    def test_non_breaking_space(self):
        """CSV exports from Excel sometimes use \\xa0 instead of space."""
        assert parse_date("Jan\u00a015, 2024") == "2024-01-15"  # BUG: was raising ValueError

    def test_empty_string_raises(self):
        with pytest.raises(ValueError, match="Empty date string"):
            parse_date("")

    def test_garbage_raises(self):
        with pytest.raises(ValueError, match="Cannot parse date"):
            parse_date("not-a-date")

    def test_invalid_date_raises(self):
        with pytest.raises(ValueError):
            parse_date("2024-02-30")

    def test_unknown_month_raises(self):
        with pytest.raises(ValueError, match="Unknown month"):
            parse_date("Foo 15, 2024")
