"""Robust JSON extraction for small local language models."""
from __future__ import annotations

import json
import re
from typing import Any

_FENCE_RE = re.compile(r"```(?:json|JSON)?\s*(.*?)```", re.DOTALL)


def balance_json_objects(text: str) -> list[str]:
    """Find balanced {...} substrings, honoring strings and escapes."""
    candidates: list[str] = []
    start: int | None = None
    depth = 0
    in_string = False
    escape = False
    for idx, ch in enumerate(text):
        if start is None:
            if ch == "{":
                start = idx
                depth = 1
                in_string = False
                escape = False
            continue
        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_string = False
            continue
        if ch == '"':
            in_string = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0 and start is not None:
                candidates.append(text[start : idx + 1])
                start = None
    return candidates


def extract_json(text: str, expected_type: type = dict) -> Any | None:
    """Extract a JSON object/array from raw, fenced, or prose-wrapped model output."""
    if not isinstance(text, str) or not text.strip():
        return None
    raw = text.strip()
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, expected_type):
            return parsed
    except (ValueError, TypeError):
        pass

    for match in _FENCE_RE.finditer(raw):
        block = match.group(1).strip()
        try:
            parsed = json.loads(block)
            if isinstance(parsed, expected_type):
                return parsed
        except (ValueError, TypeError):
            for candidate in balance_json_objects(block):
                try:
                    parsed = json.loads(candidate)
                    if isinstance(parsed, expected_type):
                        return parsed
                except (ValueError, TypeError):
                    continue

    for candidate in balance_json_objects(raw):
        try:
            parsed = json.loads(candidate)
            if isinstance(parsed, expected_type):
                return parsed
        except (ValueError, TypeError):
            continue
    return None


def truncate(text: Any, limit: int) -> str:
    """Safe bounded truncation preserving text type."""
    if text is None:
        return ""
    value = str(text)
    if len(value) <= limit:
        return value
    return value[: max(0, limit - 3)].rstrip() + "..."
