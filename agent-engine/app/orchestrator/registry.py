"""Execution registry, agent runtime states, concurrency controls, and bounded history."""
from __future__ import annotations

import asyncio
import time
from collections import deque
from dataclasses import dataclass, field
from typing import Any

from app.config import Settings, settings as default_settings
from app.models.types import ExecutionRequest


@dataclass
class AgentState:
    agent_id: int
    runtime_state: str = "running"
    is_online: bool = True
    status: str = "IDLE"
    active_execution_id: str | None = None

    def as_dict(self) -> dict[str, Any]:
        return {
            "agent_id": self.agent_id,
            "runtime_state": self.runtime_state,
            "is_online": self.is_online,
            "status": self.status,
            "active_execution_id": self.active_execution_id,
        }


@dataclass
class ExecutionRecord:
    execution_id: str
    agent_id: int
    task_id: int
    project_id: int
    status: str = "running"
    stage: str = "queued"
    created_at: float = field(default_factory=time.time)
    pause_event: asyncio.Event = field(default_factory=asyncio.Event)
    cancel_event: asyncio.Event = field(default_factory=asyncio.Event)
    task: asyncio.Task | None = None

    def as_dict(self) -> dict[str, Any]:
        return {
            "execution_id": self.execution_id,
            "agent_id": self.agent_id,
            "task_id": self.task_id,
            "project_id": self.project_id,
            "status": self.status,
            "stage": self.stage,
        }


class ExecutionRegistry:
    """Tracks active executions, per-agent locks, pause/cancel events, and finished history."""

    def __init__(self, settings: Settings | None = None, history_limit: int = 100) -> None:
        self.settings = settings or default_settings
        self._records: dict[str, ExecutionRecord] = {}
        self._agent_states: dict[int, AgentState] = {}
        self._agent_locks: dict[int, asyncio.Lock] = {}
        self._history: deque[dict[str, Any]] = deque(maxlen=max(10, history_limit))
        self._semaphore: asyncio.Semaphore | None = None

    @property
    def semaphore(self) -> asyncio.Semaphore:
        if self._semaphore is None:
            self._semaphore = asyncio.Semaphore(max(1, int(self.settings.max_concurrent_agents)))
        return self._semaphore

    def agent_lock(self, agent_id: int) -> asyncio.Lock:
        return self._agent_locks.setdefault(int(agent_id), asyncio.Lock())

    def agent_state(self, agent_id: int) -> AgentState:
        return self._agent_states.setdefault(int(agent_id), AgentState(agent_id=int(agent_id)))

    def agent_status(self, agent_id: int) -> dict[str, Any]:
        return self.agent_state(agent_id).as_dict()

    def set_agent_state(
        self,
        agent_id: int,
        runtime_state: str,
        *,
        status: str | None = None,
    ) -> dict[str, Any]:
        state = self.agent_state(agent_id)
        state.runtime_state = runtime_state
        state.is_online = runtime_state in {"running", "paused", "working"}
        if status is not None:
            state.status = status
        elif runtime_state == "stopped":
            state.status = "OFFLINE"
        elif runtime_state == "paused":
            state.status = "PAUSED"
        elif runtime_state == "running":
            state.status = "IDLE"
        if runtime_state == "stopped" and state.active_execution_id:
            active = self._records.get(state.active_execution_id)
            if active and active.status in {"running", "paused"}:
                active.cancel_event.set()
        return state.as_dict()

    def get(self, execution_id: str) -> ExecutionRecord | None:
        return self._records.get(execution_id)

    def register(self, request: ExecutionRequest) -> tuple[ExecutionRecord, bool]:
        """Return (record, created). Duplicate execution_ids never start twice."""
        existing = self._records.get(request.execution_id)
        if existing is not None:
            return existing, False
        record = ExecutionRecord(
            execution_id=request.execution_id,
            agent_id=int(request.agent.id),
            task_id=int(request.task.id),
            project_id=int(request.project.id),
        )
        self._records[request.execution_id] = record
        state = self.agent_state(int(request.agent.id))
        state.active_execution_id = request.execution_id
        state.status = "WORKING"
        return record, True

    def finish(
        self,
        execution_id: str,
        status: str,
        *,
        summary: str = "",
        error: str | None = None,
    ) -> None:
        record = self._records.get(execution_id)
        if record is None:
            return
        record.status = status
        record.stage = "completed"
        state = self.agent_state(record.agent_id)
        if state.active_execution_id == execution_id:
            state.active_execution_id = None
            state.status = "ERROR" if status == "FAILED" else "IDLE"
        self._history.append(
            {
                "execution_id": execution_id,
                "agent_id": record.agent_id,
                "task_id": record.task_id,
                "project_id": record.project_id,
                "status": status,
                "summary": summary[:500],
                "error": error[:500] if error else None,
                "finished_at": time.time(),
                "stage": record.stage,
            }
        )

    def pause(self, execution_id: str) -> bool:
        record = self._records.get(execution_id)
        if record is None or record.status not in {"running", "paused"}:
            return False
        record.pause_event.set()
        record.status = "paused"
        return True

    def resume(self, execution_id: str) -> bool:
        record = self._records.get(execution_id)
        if record is None or record.status not in {"paused", "running"}:
            return False
        record.pause_event.clear()
        record.status = "running"
        return True

    def cancel(self, execution_id: str) -> bool:
        record = self._records.get(execution_id)
        if record is None or record.status not in {"running", "paused"}:
            return False
        record.cancel_event.set()
        record.pause_event.clear()
        record.status = "cancelling"
        return True

    @property
    def active_executions(self) -> int:
        return sum(1 for r in self._records.values() if r.status in {"running", "paused", "cancelling"})

    def history(self, limit: int = 20) -> list[dict[str, Any]]:
        return list(self._history)[-max(1, min(limit, len(self._history))) :]

    def all_status(self) -> dict[str, Any]:
        return {
            "active_executions": self.active_executions,
            "max_concurrent_agents": max(1, int(self.settings.max_concurrent_agents)),
            "agents": [state.as_dict() for state in self._agent_states.values()],
            "recent_executions": self.history(20),
        }


execution_registry = ExecutionRegistry()
