"""Role-grounded, non-fabricating employee chat service."""
from __future__ import annotations

from typing import Any

from app.memory.manager import memory_store
from app.model_router.router import ModelRouter
from app.models.json_utils import truncate
from app.models.prompts import build_agent_system_prompt, format_memory
from app.models.types import AgentContext, ModelCandidate, ProjectContext, RoutingContext


class ChatService:
    def __init__(self, router: ModelRouter, usage_list: list[dict[str, Any]] | None = None) -> None:
        self.router = router
        self.usage = usage_list if usage_list is not None else []

    async def reply(
        self,
        agent: AgentContext,
        project: ProjectContext | None,
        messages: list[dict[str, Any]],
        message: str,
        candidates: list[ModelCandidate],
        routing: RoutingContext,
    ) -> dict[str, Any]:
        memory = format_memory(agent.memory) or memory_store.get_context(int(agent.id))
        system_prompt = build_agent_system_prompt(agent, project)
        if memory:
            system_prompt += f"\nRelevant memory: {truncate(memory, 700)}"
        system_prompt += (
            "\nAnswer based only on the conversation, your role, and provided project context. "
            "Do not claim to have performed actions, created files, or sent messages; report only what you actually know."
        )
        chat: list[dict[str, Any]] = [{"role": "system", "content": truncate(system_prompt, 5200)}]
        for item in messages[-12:]:
            if not isinstance(item, dict):
                continue
            role = str(item.get("role") or "user").lower()
            if role not in {"user", "assistant", "system"}:
                role = "user"
            content = truncate(item.get("content") or "", 1500)
            if content:
                chat.append({"role": role, "content": content})
        chat.append({"role": "user", "content": truncate(message, 2500)})
        response = await self.router.chat(
            chat,
            candidates,
            routing,
            usage_list=self.usage,
            num_predict=700,
            temperature=0.4,
            employee_preference=agent.routing_policy,
            assigned_model=agent.assigned_model or agent.preferred_model,
            agent_allows_cloud=bool(routing.allow_cloud),
        )
        reply = (response.content or "").strip()
        if not reply:
            from app.model_router.router import ModelRoutingError

            raise ModelRoutingError("Model returned an empty chat reply")
        return {"reply": reply, "model_calls": list(self.usage)}
