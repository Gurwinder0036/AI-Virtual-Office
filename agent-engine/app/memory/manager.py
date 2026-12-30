"""In-memory, bounded episodic/semantic memory store for agent context."""
from __future__ import annotations

import time
from collections import deque
from typing import Any

from app.models.json_utils import truncate
from app.security.redaction import redact_secrets


class MemoryStore:
    """Keeps a bounded per-agent memory buffer plus seeded memory from payloads."""

    def __init__(self, max_entries_per_agent: int = 40) -> None:
        self._max_entries = max(4, max_entries_per_agent)
        self._entries: dict[int, deque[dict[str, Any]]] = {}

    def seed(self, agent_id: int, memory: list[dict[str, Any]] | None) -> None:
        if not memory:
            self._entries.setdefault(agent_id, deque(maxlen=self._max_entries))
            return
        store = self._entries.setdefault(agent_id, deque(maxlen=self._max_entries))
        for item in memory[-self._max_entries :]:
            if isinstance(item, dict):
                store.append(redact_secrets(dict(item)))

    def remember(
        self,
        agent_id: int,
        content: str,
        *,
        key: str = "episode",
        memory_type: str = "episodic",
        importance: int = 1,
        metadata: dict[str, Any] | None = None,
    ) -> None:
        store = self._entries.setdefault(agent_id, deque(maxlen=self._max_entries))
        store.append(
            redact_secrets(
                {
                    "key": key,
                    "memory_type": memory_type,
                    "content": truncate(content, 1500),
                    "importance": importance,
                    "metadata": metadata or {},
                    "recorded_at": time.time(),
                }
            )
        )

    def get_context(self, agent_id: int, limit: int = 4, max_chars: int = 1200) -> str:
        store = self._entries.get(agent_id)
        if not store:
            return ""
        ranked = sorted(
            store,
            key=lambda e: (float(e.get("importance", 1)), float(e.get("recorded_at", 0))),
            reverse=True,
        )[: max(1, limit)]
        parts = [
            f"[{truncate(e.get('key', 'note'), 36)}] {truncate(e.get('content', ''), 260)}"
            for e in ranked
            if e.get("content")
        ]
        return truncate("; ".join(parts), max_chars)


memory_store = MemoryStore()
