"""Execution lifecycle: real deliverables, callbacks, tool loops, pause/cancel, and failures."""
from __future__ import annotations

import asyncio
import hashlib
import json
import re
import time
from pathlib import Path
from typing import Any

import httpx

import main
from tests.conftest import callbacks as _cb_type  # noqa: F401
from tests.conftest import local_candidate, ollama_json


def wait_execution(client, headers: dict[str, str], execution_id: str, timeout: float = 8.0) -> dict[str, Any]:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        resp = client.get(f"/v1/executions/{execution_id}", headers=headers)
        assert resp.status_code == 200
        data = resp.json()
        if data.get("status") in {"REVIEW", "FAILED", "CANCELLED"}:
            return data
        time.sleep(0.02)
    raise AssertionError(f"Execution {execution_id} did not finish in {timeout}s")


def structured_reply(summary: str, content: str, receiver: int = 4) -> str:
    return json.dumps(
        {
            "summary": summary,
            "deliverables": [{"name": "market_brief.md", "content": content, "type": "markdown"}],
            "communications": [
                {"receiver_id": receiver, "message_type": "info_request", "message": "Please review findings"}
            ],
        }
    )


def test_execution_success_creates_real_deliverable_and_callbacks(
    client, auth_headers, patch_engine, sample_execution_payload, isolated_workspace, callbacks
):
    content = "# Market Findings\nDemand in the North region grew 18% based on Q4 survey data."
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json=ollama_json(structured_reply("Analyzed Q4 market trends", content)))

    patch_engine(handler)
    resp = client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload)
    assert resp.status_code == 202
    assert resp.json()["status"] == "running"
    final = wait_execution(client, auth_headers, "exec-001")
    assert final["status"] == "REVIEW"

    complete = callbacks.of_type("/api/internal/executions/complete")[0]
    assert complete["status"] == "REVIEW"
    assert complete["summary"] == "Analyzed Q4 market trends"
    assert len(complete["deliverables"]) == 1
    d = complete["deliverables"][0]
    path = isolated_workspace / d["path"]
    assert path.is_file() and path.stat().st_size > 0
    assert d["sha256"] == hashlib.sha256(path.read_bytes()).hexdigest()
    assert d["size"] == path.stat().st_size
    assert content in path.read_text(encoding="utf-8")
    assert complete["model_calls"][0]["provider"] == "ollama"
    assert complete["model_calls"][0]["estimated_cost"] == 0

    progresses = callbacks.of_type("/api/internal/executions/progress")
    assert any(p["stage"] == "received" for p in progresses)
    assert any(p["stage"] == "deliverables_saved" for p in progresses)
    assert any(p["stage"] == "result_submitted" for p in progresses)

    messages = callbacks.of_type("/api/internal/messages")
    assert len(messages) == 1
    assert messages[0]["sender_agent_id"] == 3
    assert messages[0]["receiver_agent_id"] == 4
    assert messages[0]["message_type"] == "info_request"
    assert messages[0]["project_id"] == 5 and messages[0]["task_id"] == 12
    assert all(("X-Internal-Token" in h or "x-internal-token" in h) for _, _, h in callbacks.calls)
    assert not re.search(r"\bsk-[A-Za-z0-9_-]{8,}", json.dumps(callbacks.calls))


def test_prose_only_reply_saved_as_markdown_via_report_tool(
    client, auth_headers, patch_engine, sample_execution_payload, isolated_workspace, callbacks
):
    prose = "# Research Brief\n\nDetailed findings with concrete evidence and citations."
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(prose)))
    assert client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload).status_code == 202
    final = wait_execution(client, auth_headers, "exec-001")
    assert final["status"] == "REVIEW"
    tool_calls = callbacks.of_type("/api/internal/tool-executions")
    assert any(t["tool_name"] == "report_create" and t["status"] == "SUCCESS" for t in tool_calls)
    complete = callbacks.of_type("/api/internal/executions/complete")[0]
    saved = isolated_workspace / complete["deliverables"][0]["path"]
    assert prose in saved.read_text(encoding="utf-8")


def test_native_tool_call_loop_executes_tool_then_final_json(
    client, auth_headers, patch_engine, sample_execution_payload, callbacks
):
    calls = {"n": 0}
    tool_call = {
        "function": {"name": "report_create", "arguments": {"title": "Tool Report", "content": "Verified via tool"}}
    }

    def handler(request: httpx.Request) -> httpx.Response:
        calls["n"] += 1
        if calls["n"] == 1:
            return httpx.Response(200, json=ollama_json("", tool_calls=[tool_call]))
        return httpx.Response(
            200,
            json=ollama_json(
                json.dumps(
                    {
                        "summary": "Created report with permitted tool",
                        "deliverables": [{"name": "final.md", "content": "Final verified findings", "type": "markdown"}],
                        "communications": [],
                    }
                )
            ),
        )

    patch_engine(handler)
    assert client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload).status_code == 202
    assert wait_execution(client, auth_headers, "exec-001")["status"] == "REVIEW"
    tool_calls = callbacks.of_type("/api/internal/tool-executions")
    assert len(tool_calls) >= 1
    assert tool_calls[0]["tool_name"] == "report_create"
    assert tool_calls[0]["status"] == "SUCCESS"
    assert len(callbacks.of_type("/api/internal/executions/complete")[0]["model_calls"]) == 2


def test_provider_failure_reports_failed_without_fake_deliverables(
    client, auth_headers, patch_engine, sample_execution_payload, callbacks
):
    patch_engine(lambda req: httpx.Response(500, text="Ollama internal error"))
    assert client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload).status_code == 202
    final = wait_execution(client, auth_headers, "exec-001")
    assert final["status"] == "FAILED"
    complete = callbacks.of_type("/api/internal/executions/complete")[0]
    assert complete["status"] == "FAILED"
    assert complete["deliverables"] == []
    assert "500" in complete["error"]
    assert len(complete["model_calls"]) == 3  # 1 + 2 retries
    assert all(u["status"] == "error" for u in complete["model_calls"])


def test_duplicate_execution_id_does_not_run_twice(
    client, auth_headers, patch_engine, sample_execution_payload, callbacks
):
    count = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        count["n"] += 1
        return httpx.Response(200, json=ollama_json(structured_reply("Done", "Real content")))

    patch_engine(handler)
    first = client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload)
    second = client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload)
    assert first.status_code == 202 and second.status_code == 202
    wait_execution(client, auth_headers, "exec-001")
    time.sleep(0.1)
    assert count["n"] == 1
    assert len(callbacks.of_type("/api/internal/executions/complete")) == 1


def test_unauthorized_peer_communication_skipped(
    client, auth_headers, patch_engine, sample_execution_payload, callbacks
):
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(structured_reply("Done", "Real content", receiver=999))))
    assert client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload).status_code == 202
    assert wait_execution(client, auth_headers, "exec-001")["status"] == "REVIEW"
    assert callbacks.of_type("/api/internal/messages") == []


def test_payload_workspace_root_outside_configured_root_is_ignored(
    client, auth_headers, patch_engine, sample_execution_payload, isolated_workspace
):
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(structured_reply("Done", "Confined content"))))
    payload = dict(sample_execution_payload)
    payload["workspace_root"] = "C:/Windows/Temp/escape-root"
    assert client.post("/v1/executions", headers=auth_headers, json=payload).status_code == 202
    assert wait_execution(client, auth_headers, "exec-001")["status"] == "REVIEW"
    complete = main.engine.callback
    assert complete is not None
    files = list((isolated_workspace / "project-files" / "5" / "task-12").glob("*.md"))
    assert len(files) == 1 and "Confined content" in files[0].read_text(encoding="utf-8")
    assert not Path("C:/Windows/Temp/escape-root").exists()


def test_pause_resume_execution_controls(
    client, auth_headers, patch_engine, sample_execution_payload, callbacks
):
    async def handler(request: httpx.Request) -> httpx.Response:
        await asyncio.sleep(0.2)
        return httpx.Response(200, json=ollama_json(structured_reply("Paused then resumed", "Content after resume")))

    patch_engine(handler)
    assert client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload).status_code == 202
    assert client.post("/v1/executions/exec-001/pause", headers=auth_headers).json()["status"] == "paused"
    time.sleep(0.3)
    assert client.get("/v1/executions/exec-001", headers=auth_headers).json()["status"] == "paused"
    assert client.post("/v1/executions/exec-001/resume", headers=auth_headers).json()["status"] == "running"
    assert wait_execution(client, auth_headers, "exec-001")["status"] == "REVIEW"


def test_cancel_execution_stops_and_reports_failed(
    client, auth_headers, patch_engine, sample_execution_payload, callbacks
):
    async def handler(request: httpx.Request) -> httpx.Response:
        await asyncio.sleep(0.4)
        return httpx.Response(200, json=ollama_json(structured_reply("Should not complete", "unused")))

    patch_engine(handler)
    assert client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload).status_code == 202
    assert client.post("/v1/executions/exec-001/cancel", headers=auth_headers).json()["status"] == "cancelling"
    assert wait_execution(client, auth_headers, "exec-001")["status"] == "FAILED"
    complete = callbacks.of_type("/api/internal/executions/complete")[0]
    assert "cancelled" in complete["error"].lower()
    assert complete["deliverables"] == []


def test_execution_controls_404_for_unknown(client, auth_headers):
    for action in ("pause", "resume", "cancel"):
        assert client.post(f"/v1/executions/does-not-exist/{action}", headers=auth_headers).status_code == 404


def test_agent_runtime_controls_and_status_history(
    client, auth_headers, patch_engine, sample_execution_payload
):
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(structured_reply("Done", "Real report"))))
    assert client.get("/v1/agents/3/status", headers=auth_headers).json()["runtime_state"] == "running"
    assert client.post("/v1/agents/3/pause", headers=auth_headers).json()["runtime_state"] == "paused"
    assert client.post("/v1/agents/3/resume", headers=auth_headers).json()["runtime_state"] == "running"
    assert client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload).status_code == 202
    assert wait_execution(client, auth_headers, "exec-001")["status"] == "REVIEW"
    status = client.get("/v1/agents/3/status", headers=auth_headers).json()
    assert status["active_execution_id"] is None
    system = client.get("/v1/status", headers=auth_headers).json()
    assert system["active_executions"] == 0
    assert any(h["execution_id"] == "exec-001" for h in system["recent_executions"])
    assert client.post("/v1/agents/3/stop", headers=auth_headers).json()["is_online"] is False
    stopped = client.post("/v1/executions", headers=auth_headers, json=sample_execution_payload)
    assert stopped.status_code == 409
    assert client.post("/v1/agents/3/start", headers=auth_headers).json()["runtime_state"] == "running"


def test_callback_client_retries_failed_posts():
    from app.communication.callback_client import CallbackClient
    import main

    attempts = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        attempts["n"] += 1
        if attempts["n"] < 3:
            return httpx.Response(503, text="busy")
        return httpx.Response(200, json={"ok": True})

    cb = CallbackClient(
        main.settings,
        transport=httpx.MockTransport(handler),
        sleep_func=lambda _: asyncio.sleep(0),
    )
    ok = asyncio.run(cb.send_progress(
        execution_id="e", agent_id=1, task_id=2, project_id=3, progress=5, stage="received", message="ok"
    ))
    assert ok is True and attempts["n"] == 3

