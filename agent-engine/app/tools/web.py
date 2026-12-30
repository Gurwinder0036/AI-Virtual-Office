"""SSRF-safe public web research helpers (sync and async)."""
from __future__ import annotations

import asyncio
import ipaddress
import socket
from typing import Any, Callable
from urllib.parse import urljoin, urlparse

import httpx
from bs4 import BeautifulSoup

from app.models.json_utils import truncate
from app.security.redaction import redact_text

MAX_RESPONSE_BYTES = 1024 * 1024
MAX_REDIRECTS = 3
FETCH_TIMEOUT = 12.0


class WebSecurityError(ValueError):
    """Raised when a target URL fails SSRF checks."""


def default_dns_resolver(hostname: str, port: int) -> list[str]:
    infos = socket.getaddrinfo(hostname, port, type=socket.SOCK_STREAM)
    return [str(info[4][0]) for info in infos]


def validate_public_url(url: str, dns_resolver: Callable[[str, int], list[str]] | None = None) -> str:
    """Validate http(s) URL and reject non-global/private DNS resolutions."""
    if not isinstance(url, str) or not url.strip():
        raise WebSecurityError("URL is required")
    parsed = urlparse(url.strip())
    if parsed.scheme.lower() not in {"http", "https"} or not parsed.hostname:
        raise WebSecurityError("Only http/https URLs with a hostname are permitted")
    if parsed.username or parsed.password:
        raise WebSecurityError("Credentials in URL are not permitted")
    host = parsed.hostname.lower()
    port = parsed.port or (443 if parsed.scheme.lower() == "https" else 80)
    resolver = dns_resolver or default_dns_resolver
    try:
        addresses = resolver(host, port)
    except (socket.gaierror, OSError) as exc:
        raise WebSecurityError(f"DNS resolution failed for {host}") from None
    if not addresses:
        raise WebSecurityError(f"No DNS addresses for {host}")
    for raw in addresses:
        try:
            ip = ipaddress.ip_address(raw.split("%")[0])
        except ValueError:
            raise WebSecurityError("Invalid resolved IP address") from None
        if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped is not None:
            ip = ip.ipv4_mapped
        if (
            not ip.is_global
            or ip.is_private
            or ip.is_loopback
            or ip.is_link_local
            or ip.is_reserved
            or ip.is_multicast
            or ip.is_unspecified
        ):
            raise WebSecurityError("Private, loopback, or reserved IP address rejected (SSRF)")
    return url.strip()


def _extract_html(html: str, source_url: str) -> dict[str, Any]:
    soup = BeautifulSoup(html[:MAX_RESPONSE_BYTES], "html.parser")
    title = soup.title.get_text(" ", strip=True) if soup.title else ""
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()
    text = soup.get_text(" ", strip=True)
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    body = truncate(" ".join(lines) if lines else text, 8000)
    return {
        "url": source_url,
        "title": truncate(title, 300),
        "text": body,
        "raw_html": html[:MAX_RESPONSE_BYTES],
        "characters": len(body),
    }


def _extract_ddg(html: str) -> dict[str, Any]:
    soup = BeautifulSoup(html[:MAX_RESPONSE_BYTES], "html.parser")
    results: list[dict[str, str]] = []
    for item in soup.select(".result")[:10]:
        title_el = item.select_one(".result__a")
        snippet_el = item.select_one(".result__snippet")
        if title_el:
            results.append(
                {
                    "title": truncate(title_el.get_text(" ", strip=True), 200),
                    "snippet": truncate(
                        snippet_el.get_text(" ", strip=True) if snippet_el else "", 400
                    ),
                    "url": str(title_el.get("href") or "")[:500],
                }
            )
    text = truncate(" ".join(f"{r['title']}: {r['snippet']}" for r in results), 6000)
    return {"results": results, "text": text, "characters": len(text)}


async def _stream_bytes(response: httpx.Response, max_bytes: int = MAX_RESPONSE_BYTES) -> bytes:
    chunks: list[bytes] = []
    total = 0
    async for chunk in response.aiter_bytes():
        total += len(chunk)
        if total > max_bytes:
            chunks.append(chunk[: max(0, max_bytes - (total - len(chunk)))])
            break
        chunks.append(chunk)
    return b"".join(chunks)


def _stream_bytes_sync(response: httpx.Response, max_bytes: int = MAX_RESPONSE_BYTES) -> bytes:
    chunks: list[bytes] = []
    total = 0
    for chunk in response.iter_bytes():
        total += len(chunk)
        if total > max_bytes:
            chunks.append(chunk[: max(0, max_bytes - (total - len(chunk)))])
            break
        chunks.append(chunk)
    return b"".join(chunks)


async def fetch_public_url_async(
    url: str,
    *,
    transport=None,
    dns_resolver: Callable[[str, int], list[str]] | None = None,
    timeout: float = FETCH_TIMEOUT,
) -> dict[str, Any]:
    current = validate_public_url(url, dns_resolver)
    async with httpx.AsyncClient(
        timeout=timeout, transport=transport, follow_redirects=False
    ) as client:
        for _ in range(MAX_REDIRECTS + 1):
            response = await client.get(current)
            if response.status_code in {301, 302, 303, 307, 308} and response.headers.get("location"):
                current = validate_public_url(
                    urljoin(current, response.headers["location"]), dns_resolver
                )
                continue
            if response.status_code >= 400:
                raise WebSecurityError(f"HTTP {response.status_code} fetching {current}")
            raw = await _stream_bytes(response)
            content_type = response.headers.get("content-type", "")
            if "html" in content_type.lower() or raw.lstrip()[:1] == b"<":
                return _extract_html(raw.decode("utf-8", errors="replace"), current)
            return {
                "url": current,
                "title": "",
                "text": truncate(raw.decode("utf-8", errors="replace"), 8000),
                "characters": min(len(raw), MAX_RESPONSE_BYTES),
            }
    raise WebSecurityError("Too many redirects")


def fetch_public_url_sync(
    url: str,
    *,
    transport=None,
    dns_resolver: Callable[[str, int], list[str]] | None = None,
    timeout: float = FETCH_TIMEOUT,
) -> dict[str, Any]:
    current = validate_public_url(url, dns_resolver)
    with httpx.Client(timeout=timeout, transport=transport, follow_redirects=False) as client:
        for _ in range(MAX_REDIRECTS + 1):
            response = client.get(current)
            if response.status_code in {301, 302, 303, 307, 308} and response.headers.get("location"):
                current = validate_public_url(
                    urljoin(current, response.headers["location"]), dns_resolver
                )
                continue
            if response.status_code >= 400:
                raise WebSecurityError(f"HTTP {response.status_code} fetching {current}")
            raw = _stream_bytes_sync(response)
            if "html" in response.headers.get("content-type", "").lower() or raw.lstrip()[:1] == b"<":
                return _extract_html(raw.decode("utf-8", errors="replace"), current)
            return {
                "url": current,
                "title": "",
                "text": truncate(raw.decode("utf-8", errors="replace"), 8000),
                "characters": min(len(raw), MAX_RESPONSE_BYTES),
            }
    raise WebSecurityError("Too many redirects")


async def search_web_async(
    query: str,
    *,
    transport=None,
    dns_resolver: Callable[[str, int], list[str]] | None = None,
) -> dict[str, Any]:
    from urllib.parse import quote_plus

    url = f"https://html.duckduckgo.com/html/?q={quote_plus(query[:300])}"
    result = await fetch_public_url_async(
        url, transport=transport, dns_resolver=dns_resolver, timeout=FETCH_TIMEOUT
    )
    parsed = _extract_ddg(result.get("raw_html") or result.get("text") or "")
    return {"query": query, **parsed}


def search_web_sync(
    query: str,
    *,
    transport=None,
    dns_resolver: Callable[[str, int], list[str]] | None = None,
) -> dict[str, Any]:
    from urllib.parse import quote_plus

    url = f"https://html.duckduckgo.com/html/?q={quote_plus(query[:300])}"
    result = fetch_public_url_sync(
        url, transport=transport, dns_resolver=dns_resolver, timeout=FETCH_TIMEOUT
    )
    parsed = _extract_ddg(result.get("raw_html") or result.get("text") or "")
    return {"query": query, **parsed}
