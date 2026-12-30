"""Per-provider circuit breaker with cool-down window."""
from __future__ import annotations

import time


class CircuitBreaker:
    """Opens a provider after N consecutive failures for a bounded cooldown."""

    def __init__(self, failure_threshold: int = 3, cooldown_seconds: float = 60.0) -> None:
        self.failure_threshold = max(1, failure_threshold)
        self.cooldown_seconds = max(0.0, cooldown_seconds)
        self._failures: dict[str, int] = {}
        self._opened_at: dict[str, float] = {}

    def is_open(self, provider: str) -> bool:
        key = (provider or "").lower()
        opened_at = self._opened_at.get(key)
        if opened_at is None:
            return False
        if time.monotonic() - opened_at >= self.cooldown_seconds:
            self._opened_at.pop(key, None)
            self._failures[key] = 0
            return False
        return True

    def record_failure(self, provider: str) -> None:
        key = (provider or "").lower()
        count = self._failures.get(key, 0) + 1
        self._failures[key] = count
        if count >= self.failure_threshold:
            self._opened_at[key] = time.monotonic()

    def record_success(self, provider: str) -> None:
        key = (provider or "").lower()
        self._failures[key] = 0
        self._opened_at.pop(key, None)

    def reset(self) -> None:
        self._failures.clear()
        self._opened_at.clear()
