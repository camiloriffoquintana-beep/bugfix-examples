"""Simple paginator for splitting items into pages."""


def paginate(items: list, page: int, per_page: int = 10) -> dict:
    """Return a page of items with metadata.

    Args:
        items: The full list of items.
        page: Page number (1-indexed).
        per_page: Number of items per page.

    Returns:
        Dict with 'items', 'page', 'per_page', 'total_pages', 'total_items'.

    Raises:
        ValueError: If page < 1 or per_page < 1.
    """
    if page < 1:
        raise ValueError("page must be >= 1")
    if per_page < 1:
        raise ValueError("per_page must be >= 1")

    total_items = len(items)
    total_pages = max(1, (total_items // per_page) + 1)  # BUG: off-by-one for exact multiples

    start = (page - 1) * per_page
    end = start + per_page

    return {
        "items": items[start:end],
        "page": page,
        "per_page": per_page,
        "total_pages": total_pages,
        "total_items": total_items,
    }
