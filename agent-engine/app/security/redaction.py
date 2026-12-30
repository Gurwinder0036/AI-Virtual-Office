"""Recursive secret redaction for responses, callbacks, and logs."""
from __future__ import annotations

import logging
import re
from typing import Any

SENSITIVE_KEY_PARTS = ("api_key", "authorization", "password", "token", "secret")
SAFE_KEY_NAMES = frozenset({"has_api_key", "api_key_present", "token_present", "has_token"})
REDACTED = "[REDACTED]"

_BEARER_RE = re.compile(r"(?i)(bearer\s+)[A-Za-z0-9._\-+/=]+")
_INLINE_KEY_RE = re.compile(
    r"(?i)(\"(?:api_key|authorization|password|token|secret)\"\s*:\s*\")([^\"]*)(\")"
)
_KV_RE = re.compile(
    r"(?i)((?:api_key|authorization|password|token|secret)\s*[=:]\s*)(?!bearer\s+)([^\s,;&\"']+)"
)


def redact_text(text: str) -> str:
    """Scrub obvious secret material from free-form strings/error messages."""
    if not isinstance(text, str) or not text:
        return text
    out = _BEARER_RE.sub(r"\1" + REDACTED, text)
    out = _INLINE_KEY_RE.sub(lambda m: m.group(1) + REDACTED + m.group(3), out)
    out = _KV_RE.sub(lambda m: m.group(1) + REDACTED, out)
    return out


def _is_sensitive_key(key: Any) -> bool:
    if not isinstance(key, str):
        return False
    normalized = key.strip().lower()
    if normalized in SAFE_KEY_NAMES:
        return False
    return any(part in normalized for part in SENSITIVE_KEY_PARTS)


def redact_secrets(obj: Any, _depth: int = 0) -> Any:
    """Recursively replace values of sensitive keys with '[REDACTED]'."""
    if _depth > 12:
        return REDACTED
    if isinstance(obj, dict):
        result: dict[Any, Any] = {}
        for key, value in obj.items():
            if _is_sensitive_key(key):
                result[key] = REDACTED
            else:
                result[key] = redact_secrets(value, _depth + 1)
        return result
    if isinstance(obj, (list, tuple)):
        return [redact_secrets(item, _depth + 1) for item in obj]
    if isinstance(obj, str):
        return redact_text(obj)
    return obj


class RedactingFilter(logging.Filter):
    """Logging filter ensuring secrets never reach log handlers."""

    def filter(self, record: logging.LogRecord) -> bool:
        try:
            # Format first so redaction applies to the fully rendered message without
            # breaking '%' placeholders still expected by downstream handlers.
            try:
                message = record.getMessage()
            except Exception:
                message = str(record.msg)
            record.msg = redact_text(message)
            record.args = ()
            if record.exc_text:
                record.exc_text = redact_text(record.exc_text)
            if record.exc_info and len(record.exc_info) > 1 and record.exc_info[1] is not None:
                exc = record.exc_info[1]
                try:
                    exc.args = tuple(
                        redact_text(a) if isinstance(a, str) else a for a in exc.args
                    )
                except Exception:  # pragma: no cover - some exception types are immutable
                    pass
        except Exception:  # pragma: no cover - never break logging
            record.msg = REDACTED
            record.args = ()
        return True


def configure_logging(level: str = "INFO") -> None:
    root = logging.getLogger()
    if not any(isinstance(f, RedactingFilter) for f in root.filters):
        root.addFilter(RedactingFilter())
    if not root.handlers:
        logging.basicConfig(
            level=getattr(logging, level.upper(), logging.INFO),
            format="%(asctime)s %(levelname)s %(name)s: %(message)s",
        )
    else:
        root.setLevel(getattr(logging, level.upper(), logging.INFO))
    for handler in root.handlers:
        if not any(isinstance(f, RedactingFilter) for f in handler.filters):
            handler.addFilter(RedactingFilter())
