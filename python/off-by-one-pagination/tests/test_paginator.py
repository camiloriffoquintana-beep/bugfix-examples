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
