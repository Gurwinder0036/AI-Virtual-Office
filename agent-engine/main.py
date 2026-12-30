"""FastAPI entrypoint for the AI Virtual Office Python agent engine."""
from __future__ import annotations

import asyncio
import secrets
import sys
import time
from pathlib import Path
from typing import Any

# Support `from main import app` with cwd=agent-engine and `import main` from parent.
_ENGINE_DIR = Path(__file__).resolve().parent
if str(_ENGINE_DIR) not in sys.path:
    sys.path.insert(0, str(_ENGINE_DIR))

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, status

from app.agents.runtime import agent_runtime
from app.communication.callback_client import CallbackClient
from app.config import settings
from app.model_router.router import ModelRouter, ModelRoutingError
from app.models.types import (
    ChatRequest,
    ExecutionRequest,
    ManagerReportRequest,
    MeetingRunRequest,
    PlanRequest,
    ProviderTestRequest,
    ReviewRequest,
    RoutePreviewRequest,
)
from app.orchestrator.executor import ExecutionEngine
from app.security.redaction import configure_logging, redact_secrets, redact_text
from app.task_manager.chat import ChatService
from app.task_manager.meetings import MeetingRunner
from app.task_manager.planner import ManagerPlanner
from app.task_manager.report import ManagerReporter
from app.task_manager.reviewer import DeliverableReviewer
from app.tools.executor import ToolExecutor

configure_logging(settings.log_level)

app = FastAPI(title="AI Virtual Office Agent Engine", version="1.0.0")

router = ModelRouter(settings)
callback_client = CallbackClient(settings)
tool_executor = ToolExecutor(settings, callback_client=callback_client)
engine = ExecutionEngine(
    settings,
    router=router,
    callback_client=callback_client,
    tool_executor=tool_executor,
)

_ollama_cache: dict[str, Any] | None = None
_ollama_cache_at: float = 0.0
_health_lock = asyncio.Lock()


def require_internal_token(x_internal_token: str | None = Header(default=None, alias="X-Internal-Token")) -> str:
    expected = settings.internal_api_token or "local-internal-token"
    provided = x_internal_token or ""
    if not secrets.compare_digest(provided, expected):
        raise HTTPException(status_code=401, detail="Unauthorized")
    return provided


async def probe_ollama() -> dict[str, Any]:
    """Cache Ollama reachability/models up to health_cache_seconds with short timeout."""
    global _ollama_cache, _ollama_cache_at
    now = time.monotonic()
    if _ollama_cache is not None and now - _ollama_cache_at < settings.health_cache_seconds:
        return dict(_ollama_cache)
    async with _health_lock:
        now = time.monotonic()
        if _ollama_cache is not None and now - _ollama_cache_at < settings.health_cache_seconds:
            return dict(_ollama_cache)
        result: dict[str, Any] = {"reachable": False, "models": []}
        try:
            async with httpx.AsyncClient(timeout=settings.health_probe_timeout) as client:
                resp = await client.get(f"{settings.ollama_base}/api/tags")
                if resp.status_code >= 400:
                    raise RuntimeError(f"Ollama HTTP {resp.status_code}")
                data = resp.json()
                models = [
                    str(m.get("name") or m.get("model"))
                    for m in (data.get("models") or [])
                    if isinstance(m, dict) and (m.get("name") or m.get("model"))
                ]
                result = {"reachable": True, "models": models}
        except Exception:
            result = {"reachable": False, "models": []}
        _ollama_cache = result
        _ollama_cache_at = time.monotonic()
        return dict(result)


@app.get("/health")
async def health() -> dict[str, Any]:
    ollama = await probe_ollama()
    return {
        "status": "ok",
        "service": "agent-engine",
        "version": "1.0.0",
        "active_executions": agent_runtime.registry.active_executions,
        "ollama": ollama,
    }


@app.post("/v1/executions", status_code=status.HTTP_202_ACCEPTED)
async def create_execution(
    request: ExecutionRequest,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    code, body = await engine.start(request)
    if code != 202:
        raise HTTPException(status_code=code, detail=body.get("detail"))
    return body


@app.get("/v1/executions/{execution_id}")
async def get_execution(
    execution_id: str,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    record = agent_runtime.registry.get(execution_id)
    if record is None:
        history = next(
            (h for h in agent_runtime.registry.history(100) if h["execution_id"] == execution_id),
            None,
        )
        if history is None:
            raise HTTPException(status_code=404, detail="Execution not found")
        return history
    return record.as_dict()


@app.post("/v1/executions/{execution_id}/pause")
async def pause_execution(
    execution_id: str,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    if not agent_runtime.registry.pause(execution_id):
        raise HTTPException(status_code=404, detail="Active execution not found")
    return {"execution_id": execution_id, "status": "paused"}


@app.post("/v1/executions/{execution_id}/resume")
async def resume_execution(
    execution_id: str,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    if not agent_runtime.registry.resume(execution_id):
        raise HTTPException(status_code=404, detail="Active execution not found")
    return {"execution_id": execution_id, "status": "running"}


@app.post("/v1/executions/{execution_id}/cancel")
async def cancel_execution(
    execution_id: str,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    if not agent_runtime.registry.cancel(execution_id):
        raise HTTPException(status_code=404, detail="Active execution not found")
    return {"execution_id": execution_id, "status": "cancelling"}


@app.post("/v1/agents/{agent_id}/start")
async def start_agent(agent_id: int, _: str = Depends(require_internal_token)) -> dict[str, Any]:
    return agent_runtime.start(agent_id)


@app.post("/v1/agents/{agent_id}/stop")
async def stop_agent(agent_id: int, _: str = Depends(require_internal_token)) -> dict[str, Any]:
    return agent_runtime.stop(agent_id)


@app.post("/v1/agents/{agent_id}/pause")
async def pause_agent(agent_id: int, _: str = Depends(require_internal_token)) -> dict[str, Any]:
    return agent_runtime.pause(agent_id)


@app.post("/v1/agents/{agent_id}/resume")
async def resume_agent(agent_id: int, _: str = Depends(require_internal_token)) -> dict[str, Any]:
    return agent_runtime.resume(agent_id)


@app.get("/v1/agents/{agent_id}/status")
async def agent_status(agent_id: int, _: str = Depends(require_internal_token)) -> dict[str, Any]:
    return agent_runtime.status(agent_id)


@app.get("/v1/status")
async def system_status(_: str = Depends(require_internal_token)) -> dict[str, Any]:
    return agent_runtime.system_status()


@app.post("/v1/manager/plan")
async def manager_plan(
    request: PlanRequest,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    planner = ManagerPlanner(router)
    return await planner.plan(
        request.project,
        request.employees,
        request.model_candidates,
        request.routing,
        request.constraints,
    )


@app.post("/v1/reviews")
async def review_deliverables(
    request: ReviewRequest,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    reviewer = DeliverableReviewer(router)
    return await reviewer.review(
        request.reviewer,
        request.task,
        request.project,
        request.deliverables,
        request.model_candidates,
        request.routing,
    )


@app.post("/v1/chat")
async def chat_with_agent(
    request: ChatRequest,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    service = ChatService(router)
    try:
        return await service.reply(
            request.agent,
            request.project,
            request.messages,
            request.message,
            request.model_candidates,
            request.routing,
        )
    except ModelRoutingError as exc:
        raise HTTPException(status_code=502, detail=redact_text(str(exc))) from None


@app.post("/v1/manager/report")
async def manager_report(
    request: ManagerReportRequest,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    reporter = ManagerReporter(router)
    return await reporter.compile(
        request.project,
        request.completed_tasks,
        request.deliverables,
        request.model_candidates,
        request.routing,
    )


@app.post("/v1/meetings/run")
async def run_meeting(
    request: MeetingRunRequest,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    runner = MeetingRunner(router)
    try:
        return await runner.run(
            request.meeting_id,
            request.topic,
            request.project,
            request.participants,
            request.model_candidates,
            request.routing,
            request.max_rounds,
        )
    except ModelRoutingError as exc:
        raise HTTPException(status_code=502, detail=redact_text(str(exc))) from None


@app.post("/v1/providers/test")
async def test_provider(
    request: ProviderTestRequest,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    result = await router.test_provider(request)
    redacted = redact_secrets(result)
    # Never echo the supplied secret even if upstream/provider included it in a message.
    if request.api_key:
        for k, v in list(redacted.items()):
            if isinstance(v, str) and request.api_key in v:
                redacted[k] = v.replace(request.api_key, "[REDACTED]")
    return redacted


@app.post("/v1/model-router/route")
async def model_router_route(
    request: RoutePreviewRequest,
    _: str = Depends(require_internal_token),
) -> dict[str, Any]:
    decision = router.select(
        request.model_candidates,
        request.routing,
        employee_preference=request.employee_preference,
        complexity=request.complexity,
    )
    return {
        "selected": decision.selected.safe_dict() if decision.selected else None,
        "fallback_chain": [c.safe_dict() for c in decision.fallback_chain],
        "reason": decision.reason,
        "policy": decision.policy,
        "cloud_permitted": decision.cloud_permitted,
    }

