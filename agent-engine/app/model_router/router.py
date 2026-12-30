"""Deterministic model selection, retries, provider fallback, and usage accounting."""
from __future__ import annotations

import asyncio
import time
from typing import Any, Sequence

from app.config import Settings, settings as default_settings
from app.model_router.adapters import (
    AdapterResponse,
    OpenAICompatibleAdapter,
    OllamaAdapter,
    ProviderError,
)
from app.model_router.circuit_breaker import CircuitBreaker
from app.models.types import (
    ChatMessage,
    ChatResponse,
    ModelCallUsage,
    ModelCandidate,
    ProviderTestRequest,
    RoutingContext,
    RoutingDecision,
)
from app.security.redaction import redact_text

STRATEGIES = frozenset(
    {"local_first", "cloud_first", "cost_optimized", "performance_optimized", "manual"}
)


class ModelRoutingError(RuntimeError):
    """Raised honestly when no permitted provider can satisfy a request."""


def estimate_cost(candidate: ModelCandidate, prompt_tokens: int, completion_tokens: int) -> float:
    if candidate.is_local or candidate.provider.lower() == "ollama":
        return 0.0
    cost = (prompt_tokens * candidate.input_cost_per_1m) / 1_000_000.0
    cost += (completion_tokens * candidate.output_cost_per_1m) / 1_000_000.0
    return round(cost, 8)


class ModelRouter:
    """Routes chat requests across local and cloud model providers."""

    def __init__(
        self,
        settings: Settings | None = None,
        *,
        transport=None,
        sleep_func=None,
        circuit_breaker: CircuitBreaker | None = None,
        ollama_adapter=None,
        openai_adapter=None,
    ) -> None:
        self.settings = settings or default_settings
        self.transport = transport
        self.sleep = sleep_func or asyncio.sleep
        self.circuit_breaker = circuit_breaker or CircuitBreaker(
            failure_threshold=self.settings.circuit_breaker_failures,
            cooldown_seconds=self.settings.circuit_breaker_cooldown,
        )
        self.ollama_adapter = ollama_adapter or OllamaAdapter(
            default_base_url=self.settings.ollama_base, transport=transport
        )
        self.openai_adapter = openai_adapter or OpenAICompatibleAdapter(transport=transport)

    def cloud_permitted(
        self,
        routing: RoutingContext,
        *,
        agent_allows_cloud: bool = False,
    ) -> bool:
        if routing.data_classification == "confidential":
            return bool(routing.allow_cloud and routing.allow_confidential_cloud)
        return bool(routing.allow_cloud or agent_allows_cloud or self.settings.allow_cloud)

    def adapter_for(self, candidate: ModelCandidate):
        if candidate.provider.lower() == "ollama" or candidate.is_local and not candidate.base_url:
            return self.ollama_adapter
        return self.openai_adapter

    def select(
        self,
        candidates: Sequence[ModelCandidate],
        routing: RoutingContext,
        *,
        employee_preference: str | None = None,
        assigned_model: str | None = None,
        complexity: str = "medium",
        agent_allows_cloud: bool = False,
    ) -> RoutingDecision:
        """Pure deterministic selection (no external calls)."""
        cloud_ok = self.cloud_permitted(routing, agent_allows_cloud=agent_allows_cloud)
        pref_strategy = employee_preference if employee_preference in STRATEGIES else None
        policy = pref_strategy or routing.strategy
        preferred_names: set[str] = set()
        if employee_preference and not pref_strategy:
            preferred_names.add(str(employee_preference).strip().lower())
        if assigned_model:
            preferred_names.add(str(assigned_model).strip().lower())
        preferred_names.discard("")

        eligible = [
            c
            for c in candidates
            if c.is_enabled
            and c.model_name
            and (c.is_local or c.provider.lower() == "ollama" or cloud_ok)
        ]

        def avg_cost(c: ModelCandidate) -> float:
            return float(c.input_cost_per_1m + c.output_cost_per_1m)

        if policy == "manual":
            manual_id = routing.manual_model_id
            eligible.sort(
                key=lambda c: (
                    0 if manual_id is not None and c.id == manual_id else 1,
                    0 if c.model_name.lower() in preferred_names else 1,
                    0 if (c.is_local or c.provider.lower() == "ollama") else 1,
                    avg_cost(c),
                    c.id or 0,
                )
            )
            reason = "manual selection by model id or assigned model"
        elif policy == "cloud_first":
            eligible.sort(
                key=lambda c: (
                    0 if (cloud_ok and not (c.is_local or c.provider.lower() == "ollama")) else 1,
                    0 if c.model_name.lower() in preferred_names else 1,
                    avg_cost(c),
                    c.id or 0,
                )
            )
            reason = "cloud-first preference" if cloud_ok else "cloud-first requested but cloud disallowed; using local"
        elif policy == "cost_optimized":
            eligible.sort(
                key=lambda c: (
                    avg_cost(c),
                    0 if (c.is_local or c.provider.lower() == "ollama") else 1,
                    int(c.timeout_seconds),
                    c.id or 0,
                )
            )
            reason = "lowest estimated per-1M token cost"
        elif policy == "performance_optimized":
            eligible.sort(
                key=lambda c: (
                    0 if (cloud_ok and not (c.is_local or c.provider.lower() == "ollama")) else 1,
                    0 if c.model_name.lower() in preferred_names else 1,
                    -int(c.timeout_seconds),
                    avg_cost(c),
                    c.id or 0,
                )
            )
            reason = "performance preference (capability/cloud first when permitted)"
        else:
            eligible.sort(
                key=lambda c: (
                    0 if (c.is_local or c.provider.lower() == "ollama") else 1,
                    0 if c.model_name.lower() in preferred_names else 1,
                    avg_cost(c),
                    c.id or 0,
                )
            )
            reason = "local-first preference"

        # Respect an employee's preferred/assigned model within any non-manual strategy
        # when it does not conflict with an explicit ordering constraint.
        if policy != "manual" and preferred_names:
            matches = [c for c in eligible if c.model_name.lower() in preferred_names]
            if matches and policy in {"local_first", "cost_optimized", "performance_optimized"}:
                first = matches[0]
                if first in eligible:
                    eligible.remove(first)
                    eligible.insert(0, first)
                    reason += "; employee preferred/assigned model prioritized"

        healthy = [c for c in eligible if not self.circuit_breaker.is_open(c.provider)]
        cooling = [c for c in eligible if self.circuit_breaker.is_open(c.provider)]
        ordered = healthy + cooling
        if cooling:
            reason += f"; {len(cooling)} provider(s) in circuit-breaker cooldown"
        if routing.data_classification == "confidential" and not cloud_ok:
            reason += "; confidential data blocks cloud providers"
        elif not cloud_ok:
            reason += "; cloud providers disabled"

        return RoutingDecision(
            selected=ordered[0] if ordered else None,
            fallback_chain=ordered[1:],
            reason=reason,
            policy=policy,
            cloud_permitted=cloud_ok,
        )

    async def chat(
        self,
        messages: Sequence[ChatMessage | dict[str, Any]],
        candidates: Sequence[ModelCandidate],
        routing: RoutingContext,
        *,
        tools: list[dict[str, Any]] | None = None,
        usage_list: list[dict[str, Any]] | None = None,
        num_predict: int = 1000,
        temperature: float = 0.3,
        employee_preference: str | None = None,
        assigned_model: str | None = None,
        complexity: str = "medium",
        agent_allows_cloud: bool = False,
        max_retries: int | None = None,
    ) -> ChatResponse:
        """Execute a chat with transient retries and provider fallback; never fabricate text."""
        decision = self.select(
            candidates,
            routing,
            employee_preference=employee_preference,
            assigned_model=assigned_model,
            complexity=complexity,
            agent_allows_cloud=agent_allows_cloud,
        )
        if decision.selected is None:
            raise ModelRoutingError(
                "No enabled model candidates are available for the routing policy and data classification"
            )
        chain = [decision.selected] + (
            list(decision.fallback_chain) if routing.fallback_enabled else []
        )
        retries = self.settings.router_max_retries if max_retries is None else max(0, max_retries)
        errors: list[str] = []

        for candidate in chain:
            if self.circuit_breaker.is_open(candidate.provider):
                errors.append(f"{candidate.provider}/{candidate.model_name}: circuit open")
                continue
            adapter = self.adapter_for(candidate)
            for attempt in range(retries + 1):
                started = time.perf_counter()
                try:
                    result: AdapterResponse = await adapter.chat(
                        candidate,
                        list(messages),
                        num_predict=num_predict,
                        temperature=temperature,
                        tools=tools,
                        timeout=max(1, int(candidate.timeout_seconds)),
                    )
                except (ProviderError, Exception) as exc:
                    latency_ms = int((time.perf_counter() - started) * 1000)
                    transient = isinstance(exc, ProviderError) and exc.transient
                    if not isinstance(exc, ProviderError):
                        transient = True
                    msg = redact_text(str(exc))[:400]
                    errors.append(f"{candidate.provider}/{candidate.model_name}: {msg}")
                    if usage_list is not None:
                        usage_list.append(
                            ModelCallUsage(
                                provider=candidate.provider,
                                model_name=candidate.model_name,
                                is_local=bool(candidate.is_local or candidate.provider.lower() == "ollama"),
                                status="error",
                                latency_ms=latency_ms,
                                error_message=msg,
                            ).model_dump()
                        )
                    self.circuit_breaker.record_failure(candidate.provider)
                    if transient and attempt < retries:
                        await self.sleep(
                            min(2.0, self.settings.router_retry_backoff * (2**attempt))
                        )
                        continue
                    break
                latency_ms = int((time.perf_counter() - started) * 1000)
                is_local = bool(candidate.is_local or candidate.provider.lower() == "ollama")
                usage = ModelCallUsage(
                    provider=candidate.provider,
                    model_name=candidate.model_name,
                    is_local=is_local,
                    prompt_tokens=result.prompt_tokens,
                    completion_tokens=result.completion_tokens,
                    total_tokens=result.total_tokens or (result.prompt_tokens + result.completion_tokens),
                    estimated_cost=estimate_cost(
                        candidate, result.prompt_tokens, result.completion_tokens
                    ),
                    latency_ms=result.duration_ms if result.duration_ms is not None else latency_ms,
                    status="success",
                )
                if usage_list is not None:
                    usage_list.append(usage.model_dump())
                self.circuit_breaker.record_success(candidate.provider)
                return ChatResponse(
                    content=result.content,
                    tool_calls=result.tool_calls,
                    usage=usage,
                    provider=candidate.provider,
                    model_name=candidate.model_name,
                )

        raise ModelRoutingError(
            "All model providers failed: " + " | ".join(errors[-8:])
        )

    async def test_provider(self, request: ProviderTestRequest) -> dict[str, Any]:
        timeout = max(1, min(120, int(request.timeout_seconds)))
        candidate = ModelCandidate(
            provider=request.provider,
            model_name=request.model_name or "",
            base_url=request.base_url,
            api_key=request.api_key,
            is_local=request.provider.lower() == "ollama",
        )
        adapter = self.adapter_for(candidate)
        probe = await adapter.probe(
            candidate, timeout=timeout, probe_generation=request.probe_generation
        )
        return {
            "available": probe.available,
            "provider": request.provider,
            "model_name": request.model_name,
            "base_url": request.base_url or (
                self.settings.ollama_base if request.provider.lower() == "ollama" else None
            ),
            "latency_ms": probe.latency_ms,
            "models": probe.models[:100],
            "message": redact_text(probe.message),
        }
