"""In-memory agent runtime controls (start/stop/pause/resume/status)."""
from __future__ import annotations

from typing import Any

from app.orchestrator.registry import ExecutionRegistry, execution_registry


class AgentRuntime:
    def __init__(self, registry: ExecutionRegistry | None = None) -> None:
        self.registry = registry or execution_registry

    def start(self, agent_id: int) -> dict[str, Any]:
        return self.registry.set_agent_state(agent_id, "running", status="IDLE")

    def stop(self, agent_id: int) -> dict[str, Any]:
        return self.registry.set_agent_state(agent_id, "stopped", status="OFFLINE")

    def pause(self, agent_id: int) -> dict[str, Any]:
        return self.registry.set_agent_state(agent_id, "paused", status="PAUSED")

    def resume(self, agent_id: int) -> dict[str, Any]:
        return self.registry.set_agent_state(agent_id, "running", status="IDLE")

    def status(self, agent_id: int) -> dict[str, Any]:
        return self.registry.agent_status(agent_id)

    def system_status(self) -> dict[str, Any]:
        return self.registry.all_status()


agent_runtime = AgentRuntime()
