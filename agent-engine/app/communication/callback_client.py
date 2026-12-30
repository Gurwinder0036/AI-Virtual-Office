"""Async Laravel internal callback client with retries and redaction."""
from __future__ import annotations

import asyncio
import logging
from typing import Any

import httpx

from app.config import Settings, settings as default_settings
from app.security.redaction import redact_secrets, redact_text

logger = logging.getLogger(__name__)


class CallbackClient:
    """Posts internal callbacks with X-Internal-Token; never leaks secrets or kills execution."""

    def __init__(self, settings: Settings | None = None, *, transport=None, sleep_func=None) -> None:
        self.settings = settings or default_settings
        self.transport = transport
        self.sleep = sleep_func or asyncio.sleep

    async def post(self, path: str, payload: dict[str, Any], *, retries: int | None = None) -> bool:
        url = f"{self.settings.backend_base_url}/{path.lstrip('/')}"
        body = redact_secrets(payload)
        headers = {"X-Internal-Token": self.settings.internal_api_token, "Content-Type": "application/json"}
        attempts = (self.settings.callback_retries if retries is None else max(0, retries)) + 1
        for attempt in range(attempts):
            try:
                async with httpx.AsyncClient(
                    timeout=self.settings.callback_timeout_seconds,
                    transport=self.transport,
                    follow_redirects=False,
                ) as client:
                    response = await client.post(url, json=body, headers=headers)
                if 200 <= response.status_code < 300:
                    return True
                logger.warning(
                    "Callback %s returned HTTP %s on attempt %s", path, response.status_code, attempt + 1
                )
                if response.status_code < 500 and response.status_code != 429:
                    return False
            except Exception as exc:
                logger.warning(
                    "Callback %s failed on attempt %s: %s", path, attempt + 1, redact_text(str(exc))
                )
            if attempt + 1 < attempts:
                await self.sleep(min(0.5, 0.1 * (2**attempt)))
        return False

    async def send_progress(
        self,
        *,
        execution_id: str,
        session_uuid: str = "",
        agent_id: int,
        task_id: int,
        project_id: int,
        progress: int,
        stage: str,
        message: str,
        animation_state: str | None = None,
        status: str | None = None,
    ) -> bool:
        payload: dict[str, Any] = {
            "execution_id": execution_id,
            "session_uuid": session_uuid,
            "agent_id": agent_id,
            "task_id": task_id,
            "project_id": project_id,
            "progress": max(0, min(100, int(progress))),
            "stage": stage,
            "message": redact_text(message),
        }
        if animation_state:
            payload["animation_state"] = animation_state
        if status:
            payload["status"] = status
        return await self.post("/api/internal/executions/progress", payload)

    async def send_tool_execution(
        self,
        *,
        agent_id: int,
        task_id: int,
        session_id: int | None,
        tool_name: str,
        arguments: dict[str, Any],
        status: str,
        result_summary: str,
        output_files: list[Any],
        exit_code: int | None,
        duration_ms: int,
        error_message: str | None,
        requires_approval: bool,
    ) -> bool:
        payload = {
            "agent_id": agent_id,
            "task_id": task_id,
            "session_id": session_id,
            "tool_name": tool_name,
            "arguments": arguments,
            "status": status,
            "result_summary": result_summary,
            "output_files": output_files,
            "exit_code": exit_code,
            "duration_ms": duration_ms,
            "error_message": error_message,
            "requires_approval": bool(requires_approval),
        }
        return await self.post("/api/internal/tool-executions", payload)

    async def send_complete(
        self,
        *,
        execution_id: str,
        session_uuid: str,
        agent_id: int,
        task_id: int,
        project_id: int,
        status: str,
        summary: str,
        deliverables: list[dict[str, Any]],
        communications_sent: list[dict[str, Any]],
        model_calls: list[dict[str, Any]],
        error: str | None = None,
    ) -> bool:
        payload = {
            "execution_id": execution_id,
            "session_uuid": session_uuid,
            "agent_id": agent_id,
            "task_id": task_id,
            "project_id": project_id,
            "status": status,
            "summary": redact_text(summary),
            "deliverables": deliverables,
            "communications_sent": communications_sent,
            "model_calls": model_calls,
            "error": redact_text(error) if error else None,
        }
        return await self.post("/api/internal/executions/complete", payload)

    async def send_message(
        self,
        *,
        sender_agent_id: int,
        receiver_agent_id: int,
        project_id: int,
        task_id: int,
        message: str,
        message_type: str = "chat",
        metadata: dict[str, Any] | None = None,
    ) -> bool:
        payload = {
            "sender_agent_id": sender_agent_id,
            "receiver_agent_id": receiver_agent_id,
            "project_id": project_id,
            "task_id": task_id,
            "message": redact_text(message),
            "message_type": message_type,
            "metadata": metadata or {},
        }
        return await self.post("/api/internal/messages", payload)

    async def send_approval(
        self,
        *,
        type: str,
        title: str,
        description: str,
        agent_id: int,
        project_id: int,
        task_id: int,
        payload: dict[str, Any] | None = None,
    ) -> bool:
        body = {
            "type": type,
            "title": redact_text(title),
            "description": redact_text(description),
            "agent_id": agent_id,
            "project_id": project_id,
            "task_id": task_id,
            "payload": payload or {},
        }
        return await self.post("/api/internal/approvals", body)
