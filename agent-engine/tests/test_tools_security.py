"""Tool permissions, workspace confinement, SSRF, command allowlist, and real tool operations."""
from __future__ import annotations

import asyncio
import json
import os
import shutil
from pathlib import Path

import httpx
import pytest

from app.tools.executor import ToolContext, ToolExecutor

ALLOWED = [
    "web_research", "document_read", "extract_information", "report_create", "file_read",
    "file_write", "file_edit", "code_execute", "test_execute", "git_operations",
    "design_brief", "asset_organize", "ui_specification", "csv_excel_process",
    "documentation", "reporting",
]


@pytest.fixture
def tool_env(isolated_workspace, callbacks):
    cb = __import__("app.communication.callback_client", fromlist=["CallbackClient"]).CallbackClient(
        __import__("main").settings,
        transport=httpx.MockTransport(callbacks.handler),
        sleep_func=lambda _: asyncio.sleep(0),
    )
    executor = ToolExecutor(__import__("main").settings, callback_client=cb)
    ctx = ToolContext(
        agent_id=3, project_id=5, task_id=12, session_id=7,
        allowed_tools=list(ALLOWED), workspace_root=str(isolated_workspace),
    )
    deliver = isolated_workspace / "project-files" / "5" / "task-12"
    deliver.mkdir(parents=True, exist_ok=True)
    return executor, ctx, deliver, isolated_workspace, callbacks


def test_all_16_slugs_registered():
    from app.tools.registry import ALLOWED_SLUGS, tool_schemas_for

    assert len(ALLOWED_SLUGS) == 16
    assert len(tool_schemas_for(ALLOWED)) == 16
    assert len(tool_schemas_for(["report_create", "unknown"])) == 1


def test_permission_denial_returns_blocked(tool_env):
    executor, ctx, _, _, _ = tool_env
    ctx.allowed_tools = ["report_create"]
    result = executor.execute("file_write", {"path": "x.md", "content": "hi"}, ctx)
    assert result["status"] == "BLOCKED"
    assert "not permitted" in result["result_summary"]


@pytest.mark.parametrize(
    "tool,args",
    [
        ("external_publish", {"url": "https://example.com"}),
        ("production_deploy", {"target": "prod"}),
        ("destructive_action", {"target": "*"}),
        ("git_push", {"remote": "origin"}),
        ("file_delete", {"path": "report.md"}),
        ("git_operations", {"operation": "push"}),
    ],
)
def test_high_risk_actions_always_blocked_with_approval(tool_env, tool, args):
    executor, ctx, _, _, _ = tool_env
    result = executor.execute(tool, args, ctx)
    assert result["status"] == "BLOCKED"
    assert result["requires_approval"] is True


@pytest.mark.parametrize("bad_path", ["../escape.md", "../../.env", "sub/../../secret.txt"])
def test_path_traversal_blocked(tool_env, bad_path):
    executor, ctx, _, _, _ = tool_env
    result = executor.execute("file_write", {"path": bad_path, "content": "data"}, ctx)
    assert result["status"] == "BLOCKED"
    assert "traversal" in result["error"].lower() or "security" in result["error"].lower()


@pytest.mark.parametrize(
    "bad_path",
    [".env", ".env.local", "config.secret.json", "credentials.txt", "id_rsa", "server.key", "cert.pem", "key.pfx"],
)
def test_env_and_secret_files_blocked(tool_env, bad_path):
    executor, ctx, _, _, _ = tool_env
    result = executor.execute("file_read", {"path": bad_path}, ctx)
    assert result["status"] == "BLOCKED"


def test_absolute_path_outside_roots_blocked(tool_env, tmp_path):
    executor, ctx, _, _, _ = tool_env
    outside = tmp_path.parent / "outside-secret.md"
    result = executor.execute("file_write", {"path": str(outside), "content": "bad"}, ctx)
    assert result["status"] == "BLOCKED"


def test_symlink_escape_blocked(tool_env, tmp_path):
    executor, ctx, deliver, _, _ = tool_env
    outside = tmp_path.parent / f"outside_target_{os.getpid()}.md"
    outside.write_text("outside", encoding="utf-8")
    link = deliver / "link.md"
    try:
        os.symlink(str(outside), str(link))
    except OSError:
        pytest.skip("OS does not permit creating symlinks")
    try:
        result = executor.execute("file_read", {"path": "link.md"}, ctx)
        assert result["status"] == "BLOCKED"
    finally:
        link.unlink(missing_ok=True)
        outside.unlink(missing_ok=True)


def test_report_create_writes_real_file_with_hash(tool_env):
    executor, ctx, deliver, root, _ = tool_env
    result = executor.execute(
        "report_create",
        {"title": "Market Brief", "content": "## Findings\nDemand is strong.", "filename": "brief.md"},
        ctx,
    )
    assert result["status"] == "SUCCESS"
    file_info = result["output_files"][0]
    path = root / file_info["path"]
    assert path.is_file() and path.parent == deliver
    assert "Demand is strong" in path.read_text(encoding="utf-8")
    assert len(file_info["sha256"]) == 64
    assert file_info["size"] == path.stat().st_size


def test_report_sections_html_and_json_formats(tool_env):
    executor, ctx, _, root, _ = tool_env
    html = executor.execute(
        "documentation",
        {"title": "Docs", "sections": [{"heading": "Setup", "content": "Install deps"}],
         "filename": "docs.html", "format": "html"},
        ctx,
    )
    assert html["status"] == "SUCCESS"
    assert "<h1>Docs</h1>" in (root / html["output_files"][0]["path"]).read_text(encoding="utf-8")
    js = executor.execute(
        "reporting", {"title": "Data", "content": '{"k": 1}', "filename": "data.json", "format": "json"}, ctx
    )
    assert js["status"] == "SUCCESS"
    assert json.loads((root / js["output_files"][0]["path"]).read_text(encoding="utf-8"))["k"] == 1


def test_file_write_read_edit_roundtrip(tool_env):
    executor, ctx, _, root, _ = tool_env
    assert executor.execute("file_write", {"path": "notes.md", "content": "Hello old"}, ctx)["status"] == "SUCCESS"
    read = executor.execute("file_read", {"path": "notes.md"}, ctx)
    assert read["status"] == "SUCCESS" and "Hello old" in read["output"]["text"]
    edited = executor.execute("file_edit", {"path": "notes.md", "old_text": "old", "new_text": "new"}, ctx)
    assert edited["status"] == "SUCCESS"
    assert "Hello new" in (root / "project-files/5/task-12/notes.md").read_text(encoding="utf-8")
    failed = executor.execute("file_edit", {"path": "notes.md", "old_text": "missing", "new_text": "x"}, ctx)
    assert failed["status"] == "FAILED"


def test_document_read_pdf_real_file(tool_env):
    executor, ctx, deliver, _, _ = tool_env
    from pypdf import PdfWriter

    pdf = deliver / "spec.pdf"
    writer = PdfWriter()
    writer.add_blank_page(width=200, height=200)
    with pdf.open("wb") as fh:
        writer.write(fh)
    result = executor.execute("document_read", {"path": "spec.pdf"}, ctx)
    assert result["status"] == "SUCCESS"
    assert result["output"]["pages"] == 1


def test_extract_information_and_save_json(tool_env):
    executor, ctx, _, root, _ = tool_env
    text = "# Heading One\n- bullet A\nContact ops@example.com https://example.org\nValue 42"
    result = executor.execute(
        "extract_information", {"text": text, "output": "extracted.json", "pattern": r"\d+"}, ctx
    )
    assert result["status"] == "SUCCESS"
    data = result["output"]["extracted"]
    assert data["headings"] == ["Heading One"]
    assert data["bullets"] == ["bullet A"]
    assert data["emails"] == ["ops@example.com"]
    assert "https://example.org" in data["urls"]
    assert "42" in data["numbers"]
    saved = root / "project-files/5/task-12/extracted.json"
    assert saved.is_file() and len(json.loads(saved.read_text(encoding="utf-8"))["emails"]) == 1


def test_design_brief_and_ui_specification(tool_env):
    executor, ctx, _, root, _ = tool_env
    brief = executor.execute(
        "design_brief", {"title": "Brand System", "brand": "Slate & Indigo", "requirements": "Accessible UI"},
        ctx,
    )
    assert brief["status"] == "SUCCESS"
    assert "Slate & Indigo" in (root / brief["output_files"][0]["path"]).read_text(encoding="utf-8")
    spec = executor.execute(
        "ui_specification",
        {"title": "Dashboard", "pages": [{"name": "Home", "description": "Metrics"}],
         "components": ["Navbar", "Card"], "tokens": {"primary": "#4f46e5"}},
        ctx,
    )
    assert spec["status"] == "SUCCESS"
    content = (root / spec["output_files"][0]["path"]).read_text(encoding="utf-8")
    assert "Navbar" in content and "#4f46e5" in content


def test_csv_excel_process_summarize_filter_aggregate_convert(tool_env):
    executor, ctx, deliver, root, _ = tool_env
    (deliver / "sales.csv").write_text("region,amount\nEast,10\nWest,20\nEast,30\n", encoding="utf-8")
    summary = executor.execute("csv_excel_process", {"path": "sales.csv", "operation": "summarize"}, ctx)
    assert summary["status"] == "SUCCESS"
    assert summary["output"]["stats"]["summary"]["rows"] == 3
    filtered = executor.execute(
        "csv_excel_process", {"path": "sales.csv", "operation": "filter", "column": "region", "value": "East"}, ctx
    )
    assert filtered["output"]["rows"] == 2
    agg = executor.execute(
        "csv_excel_process",
        {"path": "sales.csv", "operation": "aggregate", "column": "amount", "aggregation": "sum"},
        ctx,
    )
    assert agg["output"]["stats"]["aggregate"]["value"] == 60.0
    converted = executor.execute(
        "csv_excel_process", {"path": "sales.csv", "operation": "convert", "output": "out.xlsx"}, ctx
    )
    assert converted["status"] == "SUCCESS"
    assert (root / converted["output_files"][0]["path"]).is_file()


def test_asset_organize_copies_without_deleting(tool_env):
    executor, ctx, deliver, root, _ = tool_env
    (deliver / "logo.svg").write_text("<svg></svg>", encoding="utf-8")
    result = executor.execute("asset_organize", {}, ctx)
    assert result["status"] == "SUCCESS"
    assert (deliver / "logo.svg").is_file()
    assert (deliver / "organized-assets" / "SVG" / "logo.svg").is_file()
    assert (deliver / "organized-assets" / "asset-manifest.json").is_file()


@pytest.mark.parametrize("ip", ["127.0.0.1", "10.0.0.5", "169.254.169.254", "::1", "192.168.1.1"])
def test_web_research_ssrf_private_ip_rejected(tool_env, ip):
    executor, ctx, _, _, _ = tool_env
    # Use injected DNS resolver on executor to avoid real DNS
    executor.dns_resolver = lambda host, port: [ip]
    result = executor.execute("web_research", {"url": "https://example.com/data"}, ctx)
    assert result["status"] == "BLOCKED"
    assert "SSRF" in result["error"]


def test_web_research_fetches_public_page_with_mock_transport(tool_env):
    executor, ctx, _, _, _ = tool_env

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.host == "example.com"
        return httpx.Response(200, text="<html><title>Public Report</title><body>Market grew 12%</body></html>")

    executor.transport = httpx.MockTransport(handler)
    executor.dns_resolver = lambda host, port: ["93.184.216.34"]
    result = executor.execute("web_research", {"url": "https://example.com/report"}, ctx)
    assert result["status"] == "SUCCESS"
    assert "Public Report" in result["output"]["title"]
    assert "Market grew 12%" in result["output"]["text"]


def test_web_research_query_uses_ddg_html(tool_env):
    executor, ctx, _, _, _ = tool_env

    def handler(request: httpx.Request) -> httpx.Response:
        assert "duckduckgo.com" in request.url.host
        return httpx.Response(
            200,
            text='<html><div class="result"><a class="result__a" href="https://site.test/a">Result Title</a>'
                 '<div class="result__snippet">Useful snippet</div></div></html>',
        )

    executor.transport = httpx.MockTransport(handler)
    executor.dns_resolver = lambda host, port: ["93.184.216.34"]
    result = executor.execute("web_research", {"query": "office AI trends"}, ctx)
    assert result["status"] == "SUCCESS"
    assert result["output"]["results"][0]["title"] == "Result Title"


def test_code_execute_python_real_execution(tool_env):
    executor, ctx, _, root, _ = tool_env
    result = executor.execute(
        "code_execute",
        {"language": "python", "code": "print(6 * 7)\n"},
        ctx,
    )
    assert result["status"] == "SUCCESS"
    assert "42" in result["output"]["stdout"]
    assert result["exit_code"] == 0
    assert result["output_files"]


def test_code_execute_rejects_flags_and_unknown_interpreter(tool_env):
    executor, ctx, _, _, _ = tool_env
    bad = executor.execute(
        "code_execute", {"language": "python", "code": "print(1)", "args": ["-c", "evil"]}, ctx
    )
    assert bad["status"] == "BLOCKED"
    unknown = executor.execute("code_execute", {"language": "powershell", "code": "Write-Host x"}, ctx)
    assert unknown["status"] == "BLOCKED"


def test_code_execute_timeout_kills_process(tool_env):
    executor, ctx, _, _, _ = tool_env
    result = executor.execute(
        "code_execute",
        {"language": "python", "code": "import time\ntime.sleep(10)\n", "timeout_seconds": 1},
        ctx,
    )
    assert result["status"] == "FAILED"
    assert "timed out" in result["error"].lower()


def test_test_execute_pytest_on_workspace_file(tool_env):
    executor, ctx, deliver, _, _ = tool_env
    (deliver / "test_calc.py").write_text("def test_add():\n    assert 1 + 1 == 2\n", encoding="utf-8")
    result = executor.execute("test_execute", {"framework": "pytest", "path": "test_calc.py"}, ctx)
    assert result["status"] == "SUCCESS"
    assert "1 passed" in result["output"]["stdout"]
    assert executor.execute("test_execute", {"framework": "sh"}, ctx)["status"] == "BLOCKED"


def test_git_operations_allowlist(tool_env):
    executor, ctx, _, _, _ = tool_env
    init = executor.execute("git_operations", {"operation": "init"}, ctx)
    assert init["status"] == "SUCCESS"
    status = executor.execute("git_operations", {"operation": "status"}, ctx)
    assert status["status"] == "SUCCESS"
    assert executor.execute("git_operations", {"operation": "reset"}, ctx)["status"] == "BLOCKED"


async def test_execute_async_reports_callback_and_approval(tool_env):
    executor, ctx, _, _, callbacks = tool_env
    ok = await executor.execute_async("report_create", {"title": "Async", "content": "Real async report"}, ctx)
    assert ok["status"] == "SUCCESS"
    blocked = await executor.execute_async("external_publish", {"target": "prod"}, ctx)
    assert blocked["status"] == "BLOCKED" and blocked["requires_approval"] is True
    tool_calls = callbacks.of_type("/api/internal/tool-executions")
    approvals = callbacks.of_type("/api/internal/approvals")
    assert len(tool_calls) == 2
    assert tool_calls[0]["status"] == "SUCCESS"
    assert tool_calls[1]["status"] == "BLOCKED"
    assert len(approvals) == 1
    assert all("x-internal-token" in hdr for _, _, hdr in callbacks.calls)


async def test_web_research_async_uses_async_httpx(tool_env):
    executor, ctx, _, _, _ = tool_env

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, text="<html><title>Async Web</title><body>Verified</body></html>")

    executor.transport = httpx.MockTransport(handler)
    executor.dns_resolver = lambda host, port: ["93.184.216.34"]
    ctx.transport = executor.transport
    ctx.dns_resolver = executor.dns_resolver
    result = await executor.execute_async("web_research", {"url": "https://example.com"}, ctx)
    assert result["status"] == "SUCCESS"
    assert "Verified" in result["output"]["text"]
