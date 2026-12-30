"""Asynchronous agent task execution lifecycle."""
from __future__ import annotations

import asyncio
import json
import logging
import re
from pathlib import Path
from typing import Any

from app.communication.callback_client import CallbackClient
from app.config import Settings, settings as default_settings
from app.memory.manager import memory_store
from app.model_router.router import ModelRouter
from app.models.json_utils import extract_json, truncate
from app.models.prompts import (
    build_agent_system_prompt,
    build_execution_user_prompt,
    format_memory,
    format_peer_roster,
)
from app.models.types import ChatMessage, ExecutionRequest
from app.orchestrator.registry import ExecutionRecord, ExecutionRegistry, execution_registry
from app.security.paths import REPORT_EXTENSIONS, relative_to_workspace, sanitize_filename
from app.security.redaction import redact_text
from app.tools.executor import ToolContext, ToolExecutor
from app.tools.registry import tool_schemas_for

logger = logging.getLogger(__name__)

MAX_TOOL_TURNS = 4
MAX_TOOL_CALLS_PER_TURN = 8
VALID_MESSAGE_TYPES = frozenset(
    {
        "chat", "info_request", "review_request", "ownership_transfer",
        "error_report", "resource_request", "ceo_chat", "meeting", "system",
    }
)


class ExecutionCancelled(RuntimeError):
    """Raised between turns when cancellation or agent stop is requested."""


class ExecutionEngine:
    """Runs the 10-step execution lifecycle with real model/tool calls and callbacks."""

    def __init__(
        self,
        settings: Settings | None = None,
        *,
        registry: ExecutionRegistry | None = None,
        router: ModelRouter | None = None,
        callback_client: CallbackClient | None = None,
        tool_executor: ToolExecutor | None = None,
        transport: Any = None,
        dns_resolver: Any = None,
    ) -> None:
        self.settings = settings or default_settings
        self.registry = registry or execution_registry
        self.router = router or ModelRouter(self.settings, transport=transport)
        self.callback = callback_client or CallbackClient(self.settings, transport=transport)
        self.tool_executor = tool_executor or ToolExecutor(
            self.settings,
            callback_client=self.callback,
            transport=transport,
            dns_resolver=dns_resolver,
        )
        self.transport = transport
        self.dns_resolver = dns_resolver

    async def start(self, request: ExecutionRequest) -> tuple[int, dict[str, Any]]:
        state = self.registry.agent_state(int(request.agent.id))
        if state.runtime_state == "stopped":
            return 409, {
                "detail": f"Agent {request.agent.id} runtime_state is stopped",
                "execution_id": request.execution_id,
                "status": "stopped",
            }
        if request.agent.runtime_state == "stopped":
            return 409, {
                "detail": f"Agent {request.agent.id} runtime_state is stopped",
                "execution_id": request.execution_id,
                "status": "stopped",
            }
        record, created = self.registry.register(request)
        if not created:
            return 202, {"execution_id": record.execution_id, "status": record.status}
        record.task = asyncio.create_task(self._run(record, request))
        return 202, {"execution_id": record.execution_id, "status": "running"}

    async def _progress(self, record: ExecutionRecord, request: ExecutionRequest, progress: int, stage: str, message: str, status: str | None = None) -> None:
        record.stage = stage
        await self.callback.send_progress(
            execution_id=record.execution_id,
            session_uuid=request.session_uuid,
            agent_id=int(request.agent.id),
            task_id=int(request.task.id),
            project_id=int(request.project.id),
            progress=progress,
            stage=stage,
            message=message,
            status=status,
        )

    async def _check_controls(self, record: ExecutionRecord) -> None:
        state = self.registry.agent_state(record.agent_id)
        if state.runtime_state == "stopped":
            record.cancel_event.set()
        while record.pause_event.is_set():
            if record.cancel_event.is_set():
                raise ExecutionCancelled("Execution cancelled while paused")
            await asyncio.sleep(0.05)
        if record.cancel_event.is_set():
            raise ExecutionCancelled("Execution cancelled")

    async def _complete(
        self,
        record: ExecutionRecord,
        request: ExecutionRequest,
        *,
        status: str,
        summary: str,
        deliverables: list[dict[str, Any]],
        communications_sent: list[dict[str, Any]],
        model_calls: list[dict[str, Any]],
        error: str | None = None,
    ) -> None:
        self.registry.finish(record.execution_id, status, summary=summary, error=error)
        await self.callback.send_complete(
            execution_id=record.execution_id,
            session_uuid=request.session_uuid,
            agent_id=int(request.agent.id),
            task_id=int(request.task.id),
            project_id=int(request.project.id),
            status=status,
            summary=summary,
            deliverables=deliverables,
            communications_sent=communications_sent,
            model_calls=model_calls,
            error=error,
        )

    async def _run(self, record: ExecutionRecord, request: ExecutionRequest) -> None:
        agent = request.agent
        task = request.task
        project = request.project
        model_calls: list[dict[str, Any]] = []
        deliverables: list[dict[str, Any]] = []
        communications_sent: list[dict[str, Any]] = []
        summary = ""
        final_status = "FAILED"
        error: str | None = None

        try:
            async with self.registry.semaphore:
                async with self.registry.agent_lock(record.agent_id):
                    # Step 1: receive
                    await self._progress(record, request, 5, "received", "Execution received")
                    await self._check_controls(record)

                    # Step 2: validate permissions
                    allowed_tools = sorted(set(agent.allowed_tools or []))
                    tool_context = ToolContext(
                        agent_id=int(agent.id),
                        project_id=int(project.id),
                        task_id=int(task.id),
                        session_id=request.session_id,
                        allowed_tools=allowed_tools,
                        workspace_root=request.workspace_root,
                        dns_resolver=self.dns_resolver,
                        transport=self.transport,
                    )
                    await self._progress(
                        record, request, 10, "validated_permissions",
                        f"Validated {len(allowed_tools)} permitted tools",
                    )
                    await self._check_controls(record)

                    # Step 3-4: load context and instructions
                    memory_store.seed(int(agent.id), agent.memory)
                    memory_context = format_memory(agent.memory) or memory_store.get_context(int(agent.id))
                    peer_roster = format_peer_roster(request.peers)
                    system_prompt = build_agent_system_prompt(agent, project, peer_roster)
                    user_prompt = build_execution_user_prompt(agent, task, project, memory_context)
                    messages: list[dict[str, Any]] = [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ]
                    tool_specs = tool_schemas_for(allowed_tools)
                    await self._progress(
                        record, request, 15, "context_loaded",
                        "Loaded role prompt, memory, project constraints, and peer roster",
                    )
                    await self._check_controls(record)
                    await self._progress(
                        record, request, 20, "instructions_prepared",
                        f"Prepared {len(tool_specs)} tool schemas and deliverable contract",
                    )

                    # Step 5: select model (pure decision; actual call handles retries/fallback)
                    decision = self.router.select(
                        request.model_candidates,
                        request.routing,
                        employee_preference=agent.routing_policy,
                        assigned_model=agent.assigned_model or agent.preferred_model,
                        complexity=task.complexity,
                        agent_allows_cloud=bool(request.routing.allow_cloud),
                    )
                    model_label = (
                        f"{decision.selected.provider}/{decision.selected.model_name}"
                        if decision.selected else "none"
                    )
                    await self._progress(
                        record, request, 25, "model_selected",
                        f"Selected model {model_label} ({decision.policy})",
                    )
                    await self._check_controls(record)

                    # Step 6: execute model + permitted tool loop
                    final_content, tool_turns = await self._model_tool_loop(
                        messages, tool_specs, request, agent, task, model_calls, record
                    )
                    await self._progress(
                        record, request, 40, "model_and_tools_executed",
                        f"Model response received after {tool_turns} tool turn(s)",
                    )
                    await self._check_controls(record)

                    # Step 7: save real deliverables
                    summary, deliverables = await self._save_deliverables(
                        final_content, tool_context, request, agent, task
                    )
                    if summary and deliverables:
                        await self._progress(
                            record, request, 75, "deliverables_saved",
                            f"Saved {len(deliverables)} deliverable file(s)",
                        )
                    else:
                        error = "Model produced no usable summary or non-empty deliverable file"
                        await self._progress(record, request, 75, "deliverables_failed", error)
                        raise RuntimeError(error)
                    await self._check_controls(record)

                    # Step 8: communicate with permitted peers/manager
                    communications_sent = await self._send_communications(
                        final_content, request
                    )
                    await self._progress(
                        record, request, 85, "communications_sent",
                        f"Sent {len(communications_sent)} peer message(s)",
                    )
                    await self._check_controls(record)

                    # Step 9: submit result
                    await self._progress(record, request, 95, "result_submitted", "Submitting result")
                    final_status = "REVIEW"
                    memory_store.remember(
                        int(agent.id),
                        f"Task {task.id} ({truncate(task.title, 80)}): {truncate(summary, 260)}",
                        key=f"task_{task.id}",
                    )

        except ExecutionCancelled as exc:
            error = redact_text(str(exc))
            final_status = "FAILED"
            logger.info("Execution %s cancelled", record.execution_id)
        except Exception as exc:
            error = redact_text(str(exc))[:600] or type(exc).__name__
            final_status = "FAILED"
            logger.warning("Execution %s failed: %s", record.execution_id, error)
        finally:
            if final_status != "REVIEW":
                deliverables = []
                communications_sent = []
            await self._complete(
                record,
                request,
                status=final_status,
                summary=summary if final_status == "REVIEW" else "",
                deliverables=deliverables,
                communications_sent=communications_sent,
                model_calls=model_calls,
                error=error,
            )
            await self._progress(
                record, request, 100, "completed",
                "Execution finished", status=final_status,
            )

    async def _model_tool_loop(
        self,
        messages: list[dict[str, Any]],
        tool_specs: list[dict[str, Any]],
        request: ExecutionRequest,
        agent: Any,
        task: Any,
        model_calls: list[dict[str, Any]],
        record: ExecutionRecord,
    ) -> tuple[str, int]:
        tool_context = ToolContext(
            agent_id=int(agent.id),
            project_id=int(request.project.id),
            task_id=int(task.id),
            session_id=request.session_id,
            allowed_tools=list(agent.allowed_tools or []),
            workspace_root=request.workspace_root,
            dns_resolver=self.dns_resolver,
            transport=self.transport,
        )
        num_predict = 900 if task.complexity == "low" else 1100
        tool_turns = 0
        final_content = ""
        tools = tool_specs or None
        for _ in range(MAX_TOOL_TURNS + 1):
            await self._check_controls(record)
            response = await self.router.chat(
                messages,
                request.model_candidates,
                request.routing,
                tools=tools if tool_turns < MAX_TOOL_TURNS else None,
                usage_list=model_calls,
                num_predict=num_predict,
                temperature=0.3,
                employee_preference=agent.routing_policy,
                assigned_model=agent.assigned_model or agent.preferred_model,
                complexity=task.complexity,
                agent_allows_cloud=bool(request.routing.allow_cloud),
            )
            content = (response.content or "").strip()
            if response.tool_calls and tool_turns < MAX_TOOL_TURNS:
                tool_turns += 1
                messages.append(
                    {
                        "role": "assistant",
                        "content": content,
                        "tool_calls": response.tool_calls,
                    }
                )
                for call in response.tool_calls[:MAX_TOOL_CALLS_PER_TURN]:
                    await self._check_controls(record)
                    fn = call.get("function") or {}
                    tool_name = str(fn.get("name") or "")
                    tool_args = fn.get("arguments") or {}
                    tool_result = await self.tool_executor.execute_async(
                        tool_name, tool_args, tool_context
                    )
                    payload = {
                        "tool": tool_name,
                        "status": tool_result["status"],
                        "summary": tool_result["result_summary"],
                        "output": tool_result.get("output") or {},
                    }
                    messages.append(
                        {
                            "role": "tool",
                            "tool_call_id": call.get("id") or f"call_{tool_turns}",
                            "content": truncate(json.dumps(payload, default=str), 6000),
                        }
                    )
                final_content = content
                continue
            if content:
                final_content = content
                break
            final_content = ""
        if not final_content and tool_turns > 0:
            await self._check_controls(record)
            messages.append(
                {
                    "role": "user",
                    "content": "Using the tool results above, produce the final JSON object or Markdown report now.",
                }
            )
            response = await self.router.chat(
                messages,
                request.model_candidates,
                request.routing,
                usage_list=model_calls,
                num_predict=num_predict,
                temperature=0.2,
                employee_preference=agent.routing_policy,
                assigned_model=agent.assigned_model or agent.preferred_model,
                complexity=task.complexity,
                agent_allows_cloud=bool(request.routing.allow_cloud),
            )
            final_content = (response.content or "").strip()
        return final_content, tool_turns

    async def _save_deliverables(
        self,
        final_content: str,
        tool_context: ToolContext,
        request: ExecutionRequest,
        agent: Any,
        task: Any,
    ) -> tuple[str, list[dict[str, Any]]]:
        if not final_content.strip():
            return "", []
        allowed = set(agent.allowed_tools or [])
        report_tool = next(
            (name for name in ("report_create", "reporting", "documentation") if name in allowed),
            None,
        )
        write_tool = "file_write" if "file_write" in allowed else None
        if not report_tool and not write_tool:
            raise RuntimeError("No permitted deliverable writing tool (report_create/file_write)")

        parsed = extract_json(final_content, dict)
        structured = parsed if isinstance(parsed, dict) and (
            parsed.get("summary") or parsed.get("deliverables")
        ) else None
        summary = ""
        specs: list[dict[str, Any]] = []
        if structured:
            summary = str(structured.get("summary") or "").strip()
            raw_specs = structured.get("deliverables")
            if isinstance(raw_specs, list):
                specs = [s for s in raw_specs if isinstance(s, dict)][:10]
        else:
            summary = truncate(re.sub(r"[#*`]+", " ", final_content).strip(), 320)
            slug = sanitize_filename(task.title or f"task_{task.id}", "report").replace(".", "_")
            specs = [
                {
                    "name": f"{slug}.md",
                    "content": final_content,
                    "type": "markdown",
                }
            ]

        deliverables: list[dict[str, Any]] = []
        for idx, spec in enumerate(specs, start=1):
            content = spec.get("content")
            if content is None or not str(content).strip():
                continue
            name = sanitize_filename(
                spec.get("name") or f"deliverable_{idx}.md", f"deliverable_{idx}.md"
            )
            ext = Path(name).suffix.lower()
            if ext in REPORT_EXTENSIONS and report_tool:
                args: dict[str, Any] = {
                    "title": task.title or request.project.name or "Deliverable",
                    "content": str(content),
                    "filename": name,
                    "format": ext.lstrip("."),
                }
                chosen = report_tool
            elif write_tool:
                args = {"path": name, "content": str(content)}
                chosen = write_tool
            elif report_tool:
                args = {
                    "title": task.title or "Deliverable",
                    "content": str(content),
                    "filename": name.rsplit(".", 1)[0] + ".md",
                    "format": "md",
                }
                chosen = report_tool
            else:
                continue
            result = await self.tool_executor.execute_async(chosen, args, tool_context)
            if result["status"] != "SUCCESS" or not result.get("output_files"):
                logger.warning(
                    "Could not save deliverable %s via %s: %s",
                    name, chosen, result.get("error"),
                )
                continue
            info = result["output_files"][0]
            file_path = self.tool_executor.settings.workspace_path / info["path"]
            if not file_path.is_file() or file_path.stat().st_size == 0:
                continue
            deliverables.append(
                {
                    "name": info.get("name") or name,
                    "type": str(spec.get("type") or ext.lstrip(".") or "markdown"),
                    "content": str(content)[:200000],
                    "path": info["path"],
                    "size": int(info.get("size") or file_path.stat().st_size),
                    "sha256": info.get("sha256") or "",
                }
            )
        return summary, deliverables

    async def _send_communications(
        self, final_content: str, request: ExecutionRequest
    ) -> list[dict[str, Any]]:
        parsed = extract_json(final_content, dict)
        comms = (parsed or {}).get("communications")
        if not isinstance(comms, list):
            return []
        allowed_receivers = {
            int(p["id"]) for p in request.peers
            if isinstance(p, dict) and p.get("id") is not None
        }
        if request.manager_agent_id is not None:
            allowed_receivers.add(int(request.manager_agent_id))
        sent: list[dict[str, Any]] = []
        for item in comms[:8]:
            if not isinstance(item, dict):
                continue
            try:
                receiver_id = int(item.get("receiver_id"))
            except (TypeError, ValueError):
                continue
            if receiver_id not in allowed_receivers:
                logger.info("Skipping unauthorized communication to receiver %s", receiver_id)
                continue
            message_text = str(item.get("message") or "").strip()
            if not message_text:
                continue
            message_type = str(item.get("message_type") or "chat").lower()
            if message_type not in VALID_MESSAGE_TYPES:
                message_type = "chat"
            ok = await self.callback.send_message(
                sender_agent_id=int(request.agent.id),
                receiver_agent_id=receiver_id,
                project_id=int(request.project.id),
                task_id=int(request.task.id),
                message=message_text,
                message_type=message_type,
                metadata={"execution_id": request.execution_id},
            )
            sent.append(
                {
                    "receiver_id": receiver_id,
                    "message_type": message_type,
                    "message": message_text[:1000],
                    "delivered": ok,
                }
            )
        return sent
