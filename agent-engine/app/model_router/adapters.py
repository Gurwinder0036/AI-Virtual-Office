"""Async HTTP adapters for Ollama native and OpenAI-compatible chat APIs."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

import httpx

from app.models.types import ChatMessage, ModelCandidate
from app.security.redaction import redact_text


class ProviderError(RuntimeError):
    """Transport/provider error with retry classification and no secret leakage."""

    def __init__(self, message: str, *, status_code: int | None = None, transient: bool = False) -> None:
        super().__init__(redact_text(message))
        self.status_code = status_code
        self.transient = transient


@dataclass
class AdapterResponse:
    content: str
    tool_calls: list[dict[str, Any]] = field(default_factory=list)
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0
    duration_ms: int | None = None


@dataclass
class ProbeResponse:
    available: bool
    models: list[str] = field(default_factory=list)
    message: str = ""
    latency_ms: int | None = None


def _messages_payload(messages: list[ChatMessage | dict[str, Any]]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for item in messages:
        if isinstance(item, ChatMessage):
            out.append(item.to_provider_dict())
        elif isinstance(item, dict):
            out.append(item)
    return out


def _normalize_ollama_tools(tools: list[dict[str, Any]] | None) -> list[dict[str, Any]] | None:
    if not tools:
        return None
    normalized: list[dict[str, Any]] = []
    for tool in tools:
        if tool.get("type") == "function" and "function" in tool:
            fn = tool["function"]
            normalized.append(
                {
                    "type": "function",
                    "function": {
                        "name": fn.get("name", ""),
                        "description": fn.get("description", ""),
                        "parameters": fn.get("parameters", {"type": "object", "properties": {}}),
                    },
                }
            )
        elif "name" in tool:
            normalized.append(
                {
                    "type": "function",
                    "function": {
                        "name": tool.get("name", ""),
                        "description": tool.get("description", ""),
                        "parameters": tool.get("parameters", {"type": "object", "properties": {}}),
                    },
                }
            )
    return normalized or None


class OllamaAdapter:
    """Native Ollama /api/chat and /api/tags adapter."""

    def __init__(self, default_base_url: str = "http://127.0.0.1:11434", transport=None) -> None:
        self.default_base_url = default_base_url.rstrip("/")
        self.transport = transport

    def _base_url(self, candidate: ModelCandidate) -> str:
        return (candidate.base_url or self.default_base_url).rstrip("/")

    async def chat(
        self,
        candidate: ModelCandidate,
        messages: list[ChatMessage | dict[str, Any]],
        *,
        num_predict: int = 1000,
        temperature: float = 0.3,
        tools: list[dict[str, Any]] | None = None,
        timeout: float = 120,
    ) -> AdapterResponse:
        body: dict[str, Any] = {
            "model": candidate.model_name,
            "messages": _messages_payload(messages),
            "stream": False,
            "options": {"temperature": temperature, "num_predict": max(16, int(num_predict))},
        }
        norm_tools = _normalize_ollama_tools(tools) if candidate.supports_tools else None
        if norm_tools:
            body["tools"] = norm_tools
        url = f"{self._base_url(candidate)}/api/chat"
        try:
            async with httpx.AsyncClient(
                timeout=timeout, transport=self.transport, follow_redirects=False
            ) as client:
                response = await client.post(url, json=body)
        except (httpx.TimeoutException, httpx.TransportError) as exc:
            raise ProviderError(f"Ollama request failed: {type(exc).__name__}", transient=True) from None
        if response.status_code >= 400:
            transient = response.status_code == 429 or response.status_code >= 500
            raise ProviderError(
                f"Ollama HTTP {response.status_code}: {redact_text(response.text[:400])}",
                status_code=response.status_code,
                transient=transient,
            )
        try:
            data = response.json()
        except ValueError:
            raise ProviderError("Ollama returned invalid JSON", transient=True) from None
        message = data.get("message") or {}
        tool_calls: list[dict[str, Any]] = []
        for idx, call in enumerate(message.get("tool_calls") or []):
            fn = call.get("function") or {}
            args = fn.get("arguments") or {}
            if isinstance(args, str):
                import json

                try:
                    args = json.loads(args)
                except ValueError:
                    args = {}
            tool_calls.append(
                {
                    "id": call.get("id") or f"ollama_call_{idx}",
                    "type": "function",
                    "function": {
                        "name": fn.get("name") or call.get("name") or "",
                        "arguments": args if isinstance(args, dict) else {},
                    },
                }
            )
        duration_ms = None
        if data.get("total_duration") is not None:
            try:
                duration_ms = int(data["total_duration"]) // 1_000_000
            except (TypeError, ValueError):
                duration_ms = None
        return AdapterResponse(
            content=str(message.get("content") or ""),
            tool_calls=tool_calls,
            prompt_tokens=int(data.get("prompt_eval_count") or 0),
            completion_tokens=int(data.get("eval_count") or 0),
            total_tokens=int(data.get("prompt_eval_count") or 0) + int(data.get("eval_count") or 0),
            duration_ms=duration_ms,
        )

    async def probe(
        self,
        candidate: ModelCandidate | None,
        *,
        timeout: float = 10,
        probe_generation: bool = False,
    ) -> ProbeResponse:
        import time

        base = (candidate.base_url if candidate and candidate.base_url else self.default_base_url).rstrip("/")
        start = time.perf_counter()
        try:
            async with httpx.AsyncClient(
                timeout=timeout, transport=self.transport, follow_redirects=False
            ) as client:
                resp = await client.get(f"{base}/api/tags")
                if resp.status_code >= 400:
                    return ProbeResponse(
                        available=False,
                        message=f"Ollama /api/tags returned HTTP {resp.status_code}",
                        latency_ms=int((time.perf_counter() - start) * 1000),
                    )
                data = resp.json()
                models = [
                    str(m.get("name") or m.get("model"))
                    for m in (data.get("models") or [])
                    if isinstance(m, dict) and (m.get("name") or m.get("model"))
                ]
                if probe_generation and candidate and candidate.model_name:
                    await self.chat(candidate, [ChatMessage(role="user", content="Reply OK")], num_predict=8, timeout=timeout)
                return ProbeResponse(
                    available=True,
                    models=models,
                    message="Ollama reachable" if models else "Ollama reachable (no models listed)",
                    latency_ms=int((time.perf_counter() - start) * 1000),
                )
        except (httpx.HTTPError, ValueError, ProviderError) as exc:
            return ProbeResponse(
                available=False,
                message=redact_text(f"Ollama probe failed: {type(exc).__name__}: {exc}")[:300],
                latency_ms=int((time.perf_counter() - start) * 1000),
            )


class OpenAICompatibleAdapter:
    """Adapter for OpenAI, Groq, Together, Mistral, OpenRouter, and custom endpoints."""

    def __init__(self, default_base_url: str = "", transport=None) -> None:
        self.default_base_url = default_base_url.rstrip("/")
        self.transport = transport

    @staticmethod
    def _chat_url(candidate: ModelCandidate) -> str:
        base = (candidate.base_url or "").rstrip("/")
        if not base:
            return ""
        if base.endswith("/chat/completions"):
            return base
        return f"{base}/chat/completions"

    @staticmethod
    def _root_url(candidate: ModelCandidate) -> str:
        base = (candidate.base_url or "").rstrip("/")
        if base.endswith("/chat/completions"):
            return base[: -len("/chat/completions")].rstrip("/")
        return base

    def _headers(self, candidate: ModelCandidate) -> dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if candidate.api_key:
            headers["Authorization"] = f"Bearer {candidate.api_key}"
        return headers

    async def chat(
        self,
        candidate: ModelCandidate,
        messages: list[ChatMessage | dict[str, Any]],
        *,
        num_predict: int = 1000,
        temperature: float = 0.3,
        tools: list[dict[str, Any]] | None = None,
        timeout: float = 120,
    ) -> AdapterResponse:
        url = self._chat_url(candidate)
        if not url:
            raise ProviderError("OpenAI-compatible candidate has no base_url", transient=False)
        body: dict[str, Any] = {
            "model": candidate.model_name,
            "messages": _messages_payload(messages),
            "temperature": temperature,
            "max_tokens": max(16, int(num_predict)),
        }
        norm_tools = tools if candidate.supports_tools else None
        if norm_tools:
            body["tools"] = norm_tools
            body["tool_choice"] = "auto"
        try:
            async with httpx.AsyncClient(
                timeout=timeout, transport=self.transport, follow_redirects=False
            ) as client:
                response = await client.post(url, json=body, headers=self._headers(candidate))
        except (httpx.TimeoutException, httpx.TransportError) as exc:
            raise ProviderError(f"Provider request failed: {type(exc).__name__}", transient=True) from None
        if response.status_code >= 400:
            transient = response.status_code == 429 or response.status_code >= 500
            raise ProviderError(
                f"{candidate.provider} HTTP {response.status_code}: {redact_text(response.text[:400])}",
                status_code=response.status_code,
                transient=transient,
            )
        try:
            data = response.json()
        except ValueError:
            raise ProviderError("Provider returned invalid JSON", transient=True) from None
        choices = data.get("choices") or []
        if not choices:
            raise ProviderError("Provider returned no choices", transient=True)
        msg = (choices[0] or {}).get("message") or {}
        tool_calls: list[dict[str, Any]] = []
        import json

        for call in msg.get("tool_calls") or []:
            fn = call.get("function") or {}
            args = fn.get("arguments") or {}
            if isinstance(args, str):
                try:
                    args = json.loads(args)
                except ValueError:
                    args = {}
            tool_calls.append(
                {
                    "id": call.get("id") or "",
                    "type": "function",
                    "function": {
                        "name": fn.get("name") or "",
                        "arguments": args if isinstance(args, dict) else {},
                    },
                }
            )
        usage = data.get("usage") or {}
        prompt_tokens = int(usage.get("prompt_tokens") or 0)
        completion_tokens = int(usage.get("completion_tokens") or 0)
        total_tokens = int(usage.get("total_tokens") or (prompt_tokens + completion_tokens))
        return AdapterResponse(
            content=str(msg.get("content") or ""),
            tool_calls=tool_calls,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
        )

    async def probe(
        self,
        candidate: ModelCandidate | None,
        *,
        timeout: float = 10,
        probe_generation: bool = False,
    ) -> ProbeResponse:
        import time

        if candidate is None or not candidate.base_url:
            return ProbeResponse(available=False, message="Missing base_url for provider probe")
        root = self._root_url(candidate)
        start = time.perf_counter()
        headers = self._headers(candidate)
        try:
            async with httpx.AsyncClient(
                timeout=timeout, transport=self.transport, follow_redirects=False
            ) as client:
                resp = await client.get(f"{root}/models", headers=headers)
                models: list[str] = []
                if resp.status_code < 400:
                    try:
                        data = resp.json()
                        models = [
                            str(m.get("id") or m.get("name"))
                            for m in (data.get("data") or data.get("models") or [])
                            if isinstance(m, dict) and (m.get("id") or m.get("name"))
                        ]
                    except ValueError:
                        models = []
                else:
                    # Some OpenAI-compatible gateways lack /models: try minimal chat.
                    chat = await self.chat(
                        candidate,
                        [{"role": "user", "content": "Reply OK"}],
                        num_predict=8,
                        timeout=timeout,
                    )
                    if not chat.content:
                        return ProbeResponse(
                            available=False,
                            message=f"Provider returned HTTP {resp.status_code} and empty chat probe",
                            latency_ms=int((time.perf_counter() - start) * 1000),
                        )
                    models = [candidate.model_name]
                if probe_generation and candidate.model_name:
                    chat = await self.chat(
                        candidate,
                        [{"role": "user", "content": "Reply OK"}],
                        num_predict=8,
                        timeout=timeout,
                    )
                    if not chat.content:
                        return ProbeResponse(
                            available=False,
                            message="Generation probe returned empty content",
                            latency_ms=int((time.perf_counter() - start) * 1000),
                        )
                return ProbeResponse(
                    available=True,
                    models=models,
                    message="Provider reachable",
                    latency_ms=int((time.perf_counter() - start) * 1000),
                )
        except (httpx.HTTPError, ValueError, ProviderError) as exc:
            return ProbeResponse(
                available=False,
                message=redact_text(f"Provider probe failed: {type(exc).__name__}: {exc}")[:300],
                latency_ms=int((time.perf_counter() - start) * 1000),
            )
