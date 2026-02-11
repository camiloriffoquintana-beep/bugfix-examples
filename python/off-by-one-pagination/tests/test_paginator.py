import pytest
from src.paginator import paginate


class TestPaginateBasic:
    """Basic pagination tests — happy path."""

    def test_first_page(self):
        items = list(range(1, 26))  # 25 items
        result = paginate(items, page=1, per_page=10)

        assert result["items"] == list(range(1, 11))
        assert result["page"] == 1
        assert result["total_pages"] == 3
        assert result["total_items"] == 25

    def test_middle_page(self):
        items = list(range(1, 26))
        result = paginate(items, page=2, per_page=10)

        assert result["items"] == list(range(11, 21))

    def test_last_page_partial(self):
        items = list(range(1, 26))
        result = paginate(items, page=3, per_page=10)

        assert result["items"] == [21, 22, 23, 24, 25]

    def test_empty_list(self):
        result = paginate([], page=1, per_page=10)

        assert result["items"] == []
        assert result["total_pages"] == 1
        assert result["total_items"] == 0


class TestPaginateValidation:
    """Input validation."""

    def test_page_zero_raises(self):
        with pytest.raises(ValueError, match="page must be >= 1"):
            paginate([1, 2, 3], page=0)

    def test_negative_per_page_raises(self):
        with pytest.raises(ValueError, match="per_page must be >= 1"):
            paginate([1, 2, 3], page=1, per_page=-1)


class TestPaginateEdgeCases:
    """Edge cases that exposed the off-by-one bug."""

    def test_exact_multiple_total_pages(self):
        """20 items / 10 per page = exactly 2 pages, not 3."""
        items = list(range(1, 21))  # exactly 20
        result = paginate(items, page=1, per_page=10)

        assert result["total_pages"] == 2  # BUG: was returning 3

    def test_single_item_is_one_page(self):
        result = paginate(["only"], page=1, per_page=10)

        assert result["total_pages"] == 1

    def test_page_beyond_last_returns_empty(self):
        """Requesting page 4 of a 3-page set returns empty items."""
        items = list(range(1, 26))
        result = paginate(items, page=4, per_page=10)

        assert result["items"] == []
        assert result["total_pages"] == 3

    def test_per_page_equals_total(self):
        items = list(range(1, 11))  # 10 items
        result = paginate(items, page=1, per_page=10)

        assert result["total_pages"] == 1
        assert result["items"] == list(range(1, 11))
