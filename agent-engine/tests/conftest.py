"""Shared deterministic fixtures for the agent engine test suite."""
from __future__ import annotations

import asyncio
import json
from pathlib import Path
from typing import Any, Callable

import httpx
import pytest
from fastapi.testclient import TestClient

import main
from app.communication.callback_client import CallbackClient
from app.config import Settings
from app.model_router.router import ModelRouter
from app.orchestrator.registry import ExecutionRegistry
from app.orchestrator.executor import ExecutionEngine
from app.tools.executor import ToolContext, ToolExecutor


@pytest.fixture
def client() -> TestClient:
    with TestClient(main.app) as test_client:
        yield test_client


@pytest.fixture
def auth_headers() -> dict[str, str]:
    return {"X-Internal-Token": main.settings.internal_api_token}


@pytest.fixture
def isolated_workspace(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    monkeypatch.setattr(main.settings, "workspace_root", str(tmp_path))
    return tmp_path


def ollama_json(
    content: str = "",
    tool_calls: list[dict[str, Any]] | None = None,
    prompt_tokens: int = 42,
    eval_count: int = 24,
) -> dict[str, Any]:
    message: dict[str, Any] = {"role": "assistant", "content": content}
    if tool_calls:
        message["tool_calls"] = tool_calls
    return {
        "model": "llama3.2:3b",
        "message": message,
        "done": True,
        "prompt_eval_count": prompt_tokens,
        "eval_count": eval_count,
        "total_duration": 123_000_000,
    }


def openai_json(
    content: str = "",
    tool_calls: list[dict[str, Any]] | None = None,
    prompt_tokens: int = 50,
    completion_tokens: int = 30,
) -> dict[str, Any]:
    message: dict[str, Any] = {"role": "assistant", "content": content}
    if tool_calls:
        message["tool_calls"] = tool_calls
    return {
        "choices": [{"index": 0, "message": message, "finish_reason": "stop"}],
        "usage": {
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens,
        },
    }


def local_candidate(**overrides: Any) -> dict[str, Any]:
    data = {
        "id": 1,
        "provider": "ollama",
        "model_name": "llama3.2:3b",
        "is_local": True,
        "supports_tools": True,
        "input_cost_per_1m": 0,
        "output_cost_per_1m": 0,
        "timeout_seconds": 10,
    }
    data.update(overrides)
    return data


def cloud_candidate(**overrides: Any) -> dict[str, Any]:
    data = {
        "id": 2,
        "provider": "openai",
        "model_name": "gpt-4o-mini",
        "base_url": "https://api.openai.com/v1",
        "api_key": "sk-super-secret-UNITTEST-KEY",
        "is_local": False,
        "supports_tools": True,
        "input_cost_per_1m": 0.15,
        "output_cost_per_1m": 0.6,
        "timeout_seconds": 10,
    }
    data.update(overrides)
    return data


class CallbackRecorder:
    def __init__(self) -> None:
        self.calls: list[tuple[str, dict[str, Any], dict[str, str]]] = []

    def handler(self, request: httpx.Request) -> httpx.Response:
        try:
            body = json.loads(request.content.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            body = {}
        self.calls.append(
            (request.url.path, body, {k.lower(): v for k, v in request.headers.items()})
        )
        return httpx.Response(200, json={"ok": True})

    def paths(self) -> list[str]:
        return [path for path, _, _ in self.calls]

    def of_type(self, suffix: str) -> list[dict[str, Any]]:
        return [body for path, body, _ in self.calls if path.endswith(suffix)]


@pytest.fixture
def callbacks() -> CallbackRecorder:
    return CallbackRecorder()


@pytest.fixture
def patch_engine(
    monkeypatch: pytest.MonkeyPatch, isolated_workspace: Path, callbacks: CallbackRecorder
) -> Callable[..., CallbackRecorder]:
    """Inject deterministic MockTransport for provider and callback calls."""

    def _patch(provider_handler: Callable[[httpx.Request], httpx.Response], *, max_concurrent: int = 2) -> CallbackRecorder:
        cb_client = CallbackClient(
            main.settings,
            transport=httpx.MockTransport(callbacks.handler),
            sleep_func=lambda _: asyncio.sleep(0),
        )
        model_router = ModelRouter(
            main.settings,
            transport=httpx.MockTransport(provider_handler),
            sleep_func=lambda _: asyncio.sleep(0),
        )
        exec_registry = ExecutionRegistry(main.settings)
        exec_registry._semaphore = asyncio.Semaphore(max_concurrent)
        tool_exec = ToolExecutor(main.settings, callback_client=cb_client)
        exec_engine = ExecutionEngine(
            main.settings,
            registry=exec_registry,
            router=model_router,
            callback_client=cb_client,
            tool_executor=tool_exec,
        )
        monkeypatch.setattr(main, "router", model_router)
        monkeypatch.setattr(main, "callback_client", cb_client)
        monkeypatch.setattr(main, "tool_executor", tool_exec)
        monkeypatch.setattr(main, "engine", exec_engine)
        monkeypatch.setattr(main.agent_runtime, "registry", exec_registry)
        return callbacks

    return _patch


@pytest.fixture
def sample_execution_payload() -> dict[str, Any]:
    return {
        "execution_id": "exec-001",
        "session_uuid": "sess-001",
        "session_id": 7,
        "agent": {
            "id": 3,
            "employee_code": "EMP-0003",
            "name": "Dana Researcher",
            "designation": "Research Analyst",
            "department": "Research",
            "system_prompt": "You are a meticulous research analyst.",
            "skills": [{"name": "research", "level": 9}, "analysis"],
            "allowed_tools": ["report_create", "file_write", "file_read", "web_research"],
            "allowed_cloud": False,
        },
        "task": {
            "id": 12,
            "title": "Analyze Q4 market trends",
            "description": "Summarize observed trends and opportunities.",
            "instructions": "Use concrete evidence and avoid speculation.",
            "deliverable_spec": "Markdown brief with findings and sources.",
            "project_id": 5,
        },
        "project": {
            "id": 5,
            "name": "Market Expansion Plan",
            "objective": "Enter two new regional markets with evidence-based positioning",
            "description": "Research customer demand and competitor offerings",
            "priority": "high",
            "data_classification": "internal",
        },
        "peers": [
            {"id": 4, "name": "Maya Manager", "designation": "AI Manager", "department": "Management"},
            {"id": 9, "name": "Leo QA", "designation": "QA Lead", "department": "Quality"},
        ],
        "model_candidates": [local_candidate()],
        "routing": {"strategy": "local_first"},
    }
