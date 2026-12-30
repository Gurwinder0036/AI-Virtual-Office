"""Auth, health caching, redaction, and packaging/import checks."""
from __future__ import annotations

import logging
import subprocess
import sys
from pathlib import Path

import httpx
import pytest

import main
from app.security.redaction import RedactingFilter, redact_secrets, redact_text
from tests.conftest import cloud_candidate, local_candidate


@pytest.mark.parametrize(
    "method,path,body",
    [
        ("POST", "/v1/executions", {}),
        ("GET", "/v1/status", None),
        ("GET", "/v1/agents/1/status", None),
        ("POST", "/v1/agents/1/start", None),
        ("POST", "/v1/manager/plan", {}),
        ("POST", "/v1/reviews", {}),
        ("POST", "/v1/chat", {}),
        ("POST", "/v1/manager/report", {}),
        ("POST", "/v1/meetings/run", {}),
        ("POST", "/v1/providers/test", {}),
        ("POST", "/v1/model-router/route", {}),
    ],
)
def test_v1_endpoints_require_internal_token(client, method, path, body):
    response = client.request(method, path, json=body)
    assert response.status_code == 401
    assert response.json()["detail"] == "Unauthorized"


def test_wrong_token_rejected(client):
    assert client.get("/v1/status", headers={"X-Internal-Token": "wrong"}).status_code == 401


def test_valid_token_allows_status(client, auth_headers):
    resp = client.get("/v1/status", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.json()["active_executions"] == 0


def test_health_public_shape(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["service"] == "agent-engine"
    assert data["version"] == "1.0.0"
    assert isinstance(data["active_executions"], int)
    assert set(data["ollama"]) == {"reachable", "models"}


def test_health_caches_ollama_probe(client, monkeypatch):
    calls = {"count": 0}

    class FakeAsyncClient:
        def __init__(self, timeout=None, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url):
            calls["count"] += 1
            return httpx.Response(200, json={"models": [{"name": "llama3.2:3b"}]})

    monkeypatch.setattr(main, "_ollama_cache", None)
    monkeypatch.setattr(main, "_ollama_cache_at", 0.0)
    monkeypatch.setattr(main.httpx, "AsyncClient", FakeAsyncClient)
    assert client.get("/health").json()["ollama"] == {"reachable": True, "models": ["llama3.2:3b"]}
    assert client.get("/health").json()["ollama"]["reachable"] is True
    assert calls["count"] == 1


def test_health_handles_ollama_unreachable(client, monkeypatch):
    calls = {"count": 0}

    class FailingAsyncClient:
        def __init__(self, timeout=None, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url):
            calls["count"] += 1
            raise httpx.ConnectError("offline")

    monkeypatch.setattr(main, "_ollama_cache", None)
    monkeypatch.setattr(main, "_ollama_cache_at", 0.0)
    monkeypatch.setattr(main.httpx, "AsyncClient", FailingAsyncClient)
    data = client.get("/health").json()
    assert data["ollama"] == {"reachable": False, "models": []}
    assert data["status"] == "ok"


def test_redact_secrets_recursive_and_safe_flags():
    payload = {
        "api_key": "sk-secret-value",
        "authorization": "Bearer abc.def",
        "password": "hunter2",
        "db_token": "tok-123",
        "client_secret": "shh",
        "has_api_key": True,
        "nested": [{"model_name": "gpt", "api_key": "another-secret"}],
    }
    safe = redact_secrets(payload)
    assert safe["api_key"] == "[REDACTED]"
    assert safe["authorization"] == "[REDACTED]"
    assert safe["password"] == "[REDACTED]"
    assert safe["db_token"] == "[REDACTED]"
    assert safe["client_secret"] == "[REDACTED]"
    assert safe["has_api_key"] is True
    assert safe["nested"][0]["api_key"] == "[REDACTED]"
    assert safe["nested"][0]["model_name"] == "gpt"


def test_redact_text_scrubs_bearer_and_inline_keys():
    text = 'Authorization: Bearer sk-abc123 {"api_key": "supersecret"}'
    safe = redact_text(text)
    assert "sk-abc123" not in safe
    assert "supersecret" not in safe
    assert "Bearer" in safe


def test_logging_filter_redacts_messages():
    record = logging.LogRecord("test", logging.INFO, __file__, 1, "Using api_key=%s", ("sk-live-key",), None)
    assert RedactingFilter().filter(record) is True
    assert "sk-live-key" not in record.getMessage()


def test_route_preview_never_includes_api_key(client, auth_headers):
    resp = client.post(
        "/v1/model-router/route",
        headers=auth_headers,
        json={
            "complexity": "medium",
            "model_candidates": [cloud_candidate(id=2, base_url="https://api.openai.com/v1/chat/completions")],
            "routing": {"strategy": "cloud_first", "allow_cloud": True},
        },
    )
    assert resp.status_code == 200
    text = resp.text
    assert "sk-super-secret-UNITTEST-KEY" not in text
    data = resp.json()
    assert data["selected"]["has_api_key"] is True
    assert "api_key" not in data["selected"]


def test_provider_test_response_never_includes_api_key(client, auth_headers, monkeypatch):
    async def fake_probe(request):
        assert request.api_key == "sk-probe-secret"
        from app.model_router.adapters import ProbeResponse

        return {"available": False, "provider": request.provider, "model_name": request.model_name,
                "base_url": request.base_url, "latency_ms": 5, "models": [],
                "message": "Auth failed with sk-probe-secret"}

    monkeypatch.setattr(main.router, "test_provider", fake_probe)
    resp = client.post(
        "/v1/providers/test",
        headers=auth_headers,
        json={"provider": "openai", "model_name": "gpt-4o-mini", "base_url": "https://api.openai.com/v1",
              "api_key": "sk-probe-secret"},
    )
    assert resp.status_code == 200
    assert "sk-probe-secret" not in resp.text
    assert resp.json()["available"] is False


def test_app_importable_from_parent_directory():
    engine_dir = str(Path(main.__file__).resolve().parent)
    code = f"import sys; sys.path.insert(0, {engine_dir!r}); import main; print(main.app.title)"
    result = subprocess.run(
        [sys.executable, "-c", code], capture_output=True, text=True, timeout=30, check=True
    )
    assert "AI Virtual Office Agent Engine" in result.stdout
