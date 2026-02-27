"""Simple in-memory TTL cache to avoid hammering yfinance on every request."""

import time
from typing import Any

_store: dict[str, tuple[float, Any]] = {}

DEFAULT_TTL = 30  # seconds


def get(key: str) -> Any | None:
    """Return cached value if it exists and hasn't expired, else None."""
    if key in _store:
        expires_at, value = _store[key]
        if time.time() < expires_at:
            return value
        del _store[key]
    return None


def put(key: str, value: Any, ttl: int = DEFAULT_TTL) -> None:
    """Store a value with a TTL (seconds)."""
    _store[key] = (time.time() + ttl, value)


def invalidate(key: str) -> None:
    """Remove a specific key from the cache."""
    _store.pop(key, None)


def clear() -> None:
    """Flush the entire cache."""
    _store.clear()
