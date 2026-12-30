"""Tool catalog, OpenAI/Ollama-compatible schemas, and high-risk action set."""
from __future__ import annotations

from typing import Any

ALLOWED_SLUGS: tuple[str, ...] = (
    "web_research",
    "document_read",
    "extract_information",
    "report_create",
    "file_read",
    "file_write",
    "file_edit",
    "code_execute",
    "test_execute",
    "git_operations",
    "design_brief",
    "asset_organize",
    "ui_specification",
    "csv_excel_process",
    "documentation",
    "reporting",
)

HIGH_RISK_TOOLS: frozenset[str] = frozenset(
    {
        "external_publish",
        "production_deploy",
        "destructive_action",
        "git_push",
        "file_delete",
    }
)


def _schema(
    name: str,
    description: str,
    properties: dict[str, Any],
    required: list[str] | None = None,
) -> dict[str, Any]:
    return {
        "type": "function",
        "function": {
            "name": name,
            "description": description,
            "parameters": {
                "type": "object",
                "properties": properties,
                "required": required or [],
            },
        },
    }


TOOL_SCHEMAS: dict[str, dict[str, Any]] = {
    "web_research": _schema(
        "web_research",
        "Fetch a public http(s) URL or search the web for a query and extract readable text.",
        {"url": {"type": "string"}, "query": {"type": "string"}},
    ),
    "document_read": _schema(
        "document_read",
        "Read a text, Markdown, CSV, JSON, HTML, code, YAML, XML, or PDF file inside the workspace.",
        {"path": {"type": "string"}},
        ["path"],
    ),
    "extract_information": _schema(
        "extract_information",
        "Extract headings, bullets, URLs, emails, numbers, or a regex pattern from text or a workspace document.",
        {
            "text": {"type": "string"},
            "path": {"type": "string"},
            "pattern": {"type": "string"},
            "output": {"type": "string"},
        },
    ),
    "report_create": _schema(
        "report_create",
        "Write a real Markdown/HTML/JSON/TXT report file into the task deliverables folder.",
        {
            "title": {"type": "string"},
            "content": {"type": "string"},
            "sections": {"type": "array", "items": {"type": "object"}},
            "filename": {"type": "string"},
            "format": {"type": "string", "enum": ["md", "html", "json", "txt"]},
        },
        ["title"],
    ),
    "file_read": _schema(
        "file_read",
        "Read an allowed text file inside the workspace.",
        {"path": {"type": "string"}},
        ["path"],
    ),
    "file_write": _schema(
        "file_write",
        "Create or overwrite an allowed text file inside the workspace atomically.",
        {"path": {"type": "string"}, "content": {"type": "string"}},
        ["path", "content"],
    ),
    "file_edit": _schema(
        "file_edit",
        "Replace an exact old_text substring with new_text in an allowed workspace file.",
        {
            "path": {"type": "string"},
            "old_text": {"type": "string"},
            "new_text": {"type": "string"},
        },
        ["path", "old_text", "new_text"],
    ),
    "code_execute": _schema(
        "code_execute",
        "Run a Python, Node.js, or PHP script from the workspace with a strict timeout.",
        {
            "language": {"type": "string", "enum": ["python", "node", "php"]},
            "code": {"type": "string"},
            "script": {"type": "string"},
            "args": {"type": "array", "items": {"type": "string"}},
        },
        ["language"],
    ),
    "test_execute": _schema(
        "test_execute",
        "Run pytest or unittest on a workspace test path.",
        {
            "framework": {"type": "string", "enum": ["pytest", "unittest"]},
            "path": {"type": "string"},
        },
        ["framework"],
    ),
    "git_operations": _schema(
        "git_operations",
        "Run allowlisted local git operations (status, diff, log, init, add, commit).",
        {
            "operation": {
                "type": "string",
                "enum": ["status", "diff", "log", "init", "add", "commit"],
            },
            "message": {"type": "string"},
            "paths": {"type": "array", "items": {"type": "string"}},
        },
        ["operation"],
    ),
    "design_brief": _schema(
        "design_brief",
        "Create a structured design brief Markdown/JSON file from brand and requirement arguments.",
        {
            "title": {"type": "string"},
            "brand": {"type": "string"},
            "requirements": {"type": "string"},
            "content": {"type": "string"},
            "filename": {"type": "string"},
        },
    ),
    "asset_organize": _schema(
        "asset_organize",
        "Copy (never delete) workspace assets into organized folders and write a manifest.",
        {"source_dir": {"type": "string"}, "target_dir": {"type": "string"}},
    ),
    "ui_specification": _schema(
        "ui_specification",
        "Create a structured UI specification file covering pages, components, and design tokens.",
        {
            "title": {"type": "string"},
            "pages": {"type": "array", "items": {"type": "object"}},
            "components": {"type": "array", "items": {"type": "string"}},
            "tokens": {"type": "object"},
            "content": {"type": "string"},
            "filename": {"type": "string"},
        },
    ),
    "csv_excel_process": _schema(
        "csv_excel_process",
        "Read a CSV or XLSX file and summarize, filter, aggregate, or convert it to a report file.",
        {
            "path": {"type": "string"},
            "operation": {
                "type": "string",
                "enum": ["summarize", "filter", "aggregate", "convert"],
            },
            "column": {"type": "string"},
            "value": {"type": "string"},
            "aggregation": {"type": "string", "enum": ["sum", "avg", "count", "min", "max"]},
            "output": {"type": "string"},
        },
        ["path", "operation"],
    ),
    "documentation": _schema(
        "documentation",
        "Create structured documentation in the task deliverables folder.",
        {
            "title": {"type": "string"},
            "content": {"type": "string"},
            "sections": {"type": "array", "items": {"type": "object"}},
            "filename": {"type": "string"},
        },
        ["title"],
    ),
    "reporting": _schema(
        "reporting",
        "Create a final summary or analytical report file in the task deliverables folder.",
        {
            "title": {"type": "string"},
            "content": {"type": "string"},
            "sections": {"type": "array", "items": {"type": "object"}},
            "filename": {"type": "string"},
        },
        ["title"],
    ),
}


def tool_schemas_for(allowed_tools: list[str] | set[str]) -> list[dict[str, Any]]:
    """Return schemas only for permitted tool slugs."""
    allowed = set(allowed_tools or [])
    return [dict(TOOL_SCHEMAS[slug]) for slug in ALLOWED_SLUGS if slug in allowed and slug in TOOL_SCHEMAS]
