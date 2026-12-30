"""Model Router: strategies, security rules, retries, fallback, adapters, and circuit breaker."""
from __future__ import annotations

import asyncio
import json
from typing import Any

import httpx
import pytest

import main
from app.model_router.adapters import OpenAICompatibleAdapter, OllamaAdapter
from app.model_router.circuit_breaker import CircuitBreaker
from app.model_router.router import ModelRoutingError, ModelRouter
from app.models.types import ChatMessage, ModelCandidate, ProviderTestRequest, RoutingContext
from tests.conftest import cloud_candidate, local_candidate, ollama_json, openai_json


def _candidates(*items: dict[str, Any]) -> list[ModelCandidate]:
    return [ModelCandidate.model_validate(i) for i in items]


def test_select_local_first_prefers_local():
    router = ModelRouter(main.settings)
    decision = router.select(
        _candidates(cloud_candidate(), local_candidate()),
        RoutingContext(strategy="local_first", allow_cloud=True),
    )
    assert decision.selected.provider == "ollama"
    assert [c.provider for c in decision.fallback_chain] == ["openai"]
    assert decision.policy == "local_first"


def test_select_cloud_first_uses_cloud_when_allowed():
    router = ModelRouter(main.settings)
    decision = router.select(
        _candidates(local_candidate(), cloud_candidate()),
        RoutingContext(strategy="cloud_first", allow_cloud=True),
    )
    assert decision.selected.provider == "openai"
    assert decision.cloud_permitted is True


def test_select_cloud_first_blocked_when_cloud_disallowed():
    router = ModelRouter(main.settings)
    decision = router.select(
        _candidates(local_candidate(), cloud_candidate()),
        RoutingContext(strategy="cloud_first", allow_cloud=False),
    )
    assert decision.selected.provider == "ollama"
    assert all(c.is_local for c in [decision.selected, *decision.fallback_chain])


def test_confidential_cloud_requires_both_flags():
    router = ModelRouter(main.settings)
    base = _candidates(local_candidate(), cloud_candidate())
    allowed_only = router.select(
        base,
        RoutingContext(
            strategy="cloud_first", allow_cloud=True, allow_confidential_cloud=False,
            data_classification="confidential",
        ),
    )
    assert allowed_only.selected.is_local is True
    assert allowed_only.cloud_permitted is False
    both = router.select(
        base,
        RoutingContext(
            strategy="cloud_first", allow_cloud=True, allow_confidential_cloud=True,
            data_classification="confidential",
        ),
    )
    assert both.selected.provider == "openai"
    assert both.cloud_permitted is True


def test_agent_allowed_cloud_enables_cloud_for_non_confidential():
    router = ModelRouter(main.settings)
    decision = router.select(
        _candidates(local_candidate(), cloud_candidate()),
        RoutingContext(strategy="local_first", allow_cloud=False),
        agent_allows_cloud=True,
    )
    assert [c.provider for c in [decision.selected, *decision.fallback_chain]] == ["ollama", "openai"]


def test_manual_strategy_selects_manual_model_id():
    router = ModelRouter(main.settings)
    decision = router.select(
        _candidates(local_candidate(id=1), cloud_candidate(id=2)),
        RoutingContext(
            strategy="manual", manual_model_id=2, allow_cloud=True, allow_confidential_cloud=True,
            data_classification="confidential",
        ),
    )
    assert decision.selected.id == 2
    assert decision.policy == "manual"


def test_employee_assigned_model_prioritized():
    router = ModelRouter(main.settings)
    candidates = _candidates(local_candidate(id=1), local_candidate(id=3, model_name="qwen2.5:7b"))
    decision = router.select(
        candidates, RoutingContext(strategy="local_first"), assigned_model="qwen2.5:7b"
    )
    assert decision.selected.model_name == "qwen2.5:7b"


def test_cost_optimized_orders_by_estimated_cost():
    router = ModelRouter(main.settings)
    candidates = _candidates(
        cloud_candidate(id=2, input_cost_per_1m=3.0, output_cost_per_1m=6.0),
        cloud_candidate(id=3, model_name="cheap-cloud", input_cost_per_1m=0.1, output_cost_per_1m=0.2),
        local_candidate(id=1),
    )
    decision = router.select(
        candidates, RoutingContext(strategy="cost_optimized", allow_cloud=True)
    )
    assert decision.selected.id == 1
    assert decision.fallback_chain[0].id == 3
    assert decision.fallback_chain[1].id == 2


def test_performance_optimized_prefers_cloud_when_permitted():
    router = ModelRouter(main.settings)
    decision = router.select(
        _candidates(local_candidate(), cloud_candidate()),
        RoutingContext(strategy="performance_optimized", allow_cloud=True),
    )
    assert decision.selected.provider == "openai"


async def test_retry_on_429_records_error_and_success_usage():
    attempts = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        attempts["n"] += 1
        if attempts["n"] == 1:
            return httpx.Response(429, text="rate limited")
        return httpx.Response(200, json=ollama_json("Recovered answer"))

    router = ModelRouter(main.settings, transport=httpx.MockTransport(handler), sleep_func=lambda _: asyncio.sleep(0))
    usage: list[dict[str, Any]] = []
    resp = await router.chat(
        [ChatMessage(role="user", content="Hi")],
        _candidates(local_candidate()),
        RoutingContext(),
        usage_list=usage,
    )
    assert resp.content == "Recovered answer"
    assert len(usage) == 2
    assert usage[0]["status"] == "error" and "429" in usage[0]["error_message"]
    assert usage[1]["status"] == "success"
    assert usage[1]["estimated_cost"] == 0.0


async def test_provider_fallback_when_primary_exhausts_retries():
    calls: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(request.url.path)
        if "openai" in request.url.host:
            return httpx.Response(503, text="upstream down")
        return httpx.Response(200, json=ollama_json("Local fallback answer"))

    router = ModelRouter(main.settings, transport=httpx.MockTransport(handler), sleep_func=lambda _: asyncio.sleep(0))
    usage: list[dict[str, Any]] = []
    resp = await router.chat(
        [ChatMessage(role="user", content="Hi")],
        _candidates(cloud_candidate(), local_candidate()),
        RoutingContext(strategy="cloud_first", allow_cloud=True, fallback_enabled=True),
        usage_list=usage,
    )
    assert resp.content == "Local fallback answer"
    assert sum(1 for p in calls if p.endswith("/chat/completions")) == 3  # 1 + 2 retries
    assert any(u["provider"] == "openai" and u["status"] == "error" for u in usage)
    assert any(u["provider"] == "ollama" and u["status"] == "success" for u in usage)


async def test_all_providers_fail_raises_honest_error_without_key():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(500, text="server failure with api_key=sk-leaked-candidate")

    router = ModelRouter(main.settings, transport=httpx.MockTransport(handler), sleep_func=lambda _: asyncio.sleep(0))
    with pytest.raises(ModelRoutingError) as exc:
        await router.chat(
            [ChatMessage(role="user", content="Hi")],
            _candidates(cloud_candidate(), local_candidate()),
            RoutingContext(strategy="local_first", allow_cloud=True, fallback_enabled=True),
        )
    assert "All model providers failed" in str(exc.value)
    assert "sk-leaked-candidate" not in str(exc.value)
    assert "sk-super-secret-UNITTEST-KEY" not in str(exc.value)


async def test_ollama_adapter_parses_tools_and_usage():
    tool_call = {
        "function": {"name": "report_create", "arguments": {"title": "T", "content": "Body"}}
    }

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.path == "/api/chat"
        body = json.loads(request.content)
        assert body["stream"] is False
        assert body["options"]["num_predict"] == 512
        return httpx.Response(200, json=ollama_json("done", tool_calls=[tool_call], prompt_tokens=11, eval_count=7))

    adapter = OllamaAdapter(transport=httpx.MockTransport(handler))
    result = await adapter.chat(
        ModelCandidate.model_validate(local_candidate()),
        [ChatMessage(role="user", content="Write report")],
        num_predict=512,
    )
    assert result.content == "done"
    assert result.tool_calls[0]["function"]["name"] == "report_create"
    assert result.tool_calls[0]["function"]["arguments"]["title"] == "T"
    assert result.prompt_tokens == 11 and result.completion_tokens == 7
    assert result.total_tokens == 18


async def test_openai_adapter_url_bearer_and_cost():
    seen: dict[str, Any] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["auth"] = request.headers.get("authorization")
        seen["body"] = json.loads(request.content)
        return httpx.Response(200, json=openai_json("Cloud reply", prompt_tokens=1000, completion_tokens=500))

    router = ModelRouter(main.settings, transport=httpx.MockTransport(handler))
    usage: list[dict[str, Any]] = []
    candidate = cloud_candidate(base_url="https://api.openai.com/v1/chat/completions/")
    resp = await router.chat(
        [ChatMessage(role="user", content="Hello")],
        _candidates(candidate),
        RoutingContext(strategy="cloud_first", allow_cloud=True),
        usage_list=usage,
    )
    assert resp.content == "Cloud reply"
    assert seen["url"] == "https://api.openai.com/v1/chat/completions"
    assert seen["auth"] == "Bearer sk-super-secret-UNITTEST-KEY"
    assert usage[0]["estimated_cost"] == pytest.approx((1000 * 0.15 + 500 * 0.6) / 1_000_000)


def test_circuit_breaker_opens_after_three_failures():
    breaker = CircuitBreaker(failure_threshold=3, cooldown_seconds=30)
    for _ in range(3):
        breaker.record_failure("openai")
    assert breaker.is_open("openai") is True
    router = ModelRouter(main.settings, circuit_breaker=breaker)
    decision = router.select(
        _candidates(cloud_candidate(), local_candidate()),
        RoutingContext(strategy="cloud_first", allow_cloud=True),
    )
    assert decision.selected.provider == "ollama"
    assert decision.fallback_chain[0].provider == "openai"
    breaker.record_success("openai")
    assert breaker.is_open("openai") is False


async def test_provider_test_ollama_tags_and_openai_models():
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": [{"name": "llama3.2:3b"}]})
        if request.url.path == "/v1/models":
            return httpx.Response(200, json={"data": [{"id": "gpt-4o-mini"}]})
        return httpx.Response(404)

    router = ModelRouter(main.settings, transport=httpx.MockTransport(handler))
    ollama = await router.test_provider(ProviderTestRequest(provider="ollama", timeout_seconds=5))
    assert ollama["available"] is True and "llama3.2:3b" in ollama["models"]
    cloud = await router.test_provider(
        ProviderTestRequest(provider="openai", base_url="https://api.openai.com/v1",
                            model_name="gpt-4o-mini", api_key="sk-test", timeout_seconds=5)
    )
    assert cloud["available"] is True and cloud["models"] == ["gpt-4o-mini"]


async def test_openai_probe_falls_back_to_chat_when_models_missing():
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.path == "/v1/models":
            return httpx.Response(404)
        return httpx.Response(200, json=openai_json("OK"))

    adapter = OpenAICompatibleAdapter(transport=httpx.MockTransport(handler))
    probe = await adapter.probe(
        ModelCandidate.model_validate(
            cloud_candidate(base_url="https://api.openai.com/v1", model_name="custom-model")
        ),
        timeout=5,
    )
    assert probe.available is True
    assert probe.models == ["custom-model"]


def test_route_endpoint_reports_policy_and_reason(client, auth_headers):
    resp = client.post(
        "/v1/model-router/route",
        headers=auth_headers,
        json={
            "complexity": "high",
            "employee_preference": "cloud_first",
            "model_candidates": [local_candidate(), cloud_candidate()],
            "routing": {"strategy": "local_first", "allow_cloud": True},
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["policy"] == "cloud_first"
    assert data["selected"]["provider"] == "openai"
    assert data["cloud_permitted"] is True
    assert data["reason"]

