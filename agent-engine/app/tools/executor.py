"""Permission-checked tool executor with real file, web, data, and command handlers."""
from __future__ import annotations

import asyncio
import csv
import hashlib
import io
import json
import os
import re
import shutil
import sys
import time
import uuid
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

from app.config import Settings, settings as default_settings
from app.models.json_utils import truncate
from app.security.paths import (
    DOCUMENT_EXTENSIONS,
    REPORT_EXTENSIONS,
    SAFE_TEXT_EXTENSIONS,
    PathSecurityError,
    allowed_roots,
    confined_path,
    effective_workspace_root,
    is_within,
    relative_to_workspace,
    sanitize_filename,
    task_deliverable_dir,
)
from app.security.redaction import redact_secrets, redact_text
from app.tools.process import run_command
from app.tools.registry import ALLOWED_SLUGS, HIGH_RISK_TOOLS
from app.tools.web import (
    WebSecurityError,
    fetch_public_url_async,
    fetch_public_url_sync,
    search_web_async,
    search_web_sync,
)

ASSET_EXTENSIONS = SAFE_TEXT_EXTENSIONS | frozenset(
    {".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".ico"}
)
MAX_DOCUMENT_BYTES = 5 * 1024 * 1024
MAX_OUTPUT_CHARS = 20000


@dataclass
class ToolContext:
    agent_id: int = 0
    project_id: int = 0
    task_id: int = 0
    session_id: int | None = None
    allowed_tools: list[str] = field(default_factory=list)
    workspace_root: str | Path | None = None
    dns_resolver: Callable[[str, int], list[str]] | None = None
    transport: Any = None
    approval_required: bool = False


class ToolExecutor:
    """Synchronous core with an async wrapper that reports every execution."""

    def __init__(
        self,
        settings: Settings | None = None,
        *,
        callback_client: Any = None,
        on_execution: Callable[[dict[str, Any]], Any] | None = None,
        transport: Any = None,
        dns_resolver: Callable[[str, int], list[str]] | None = None,
        runner: Callable[..., dict[str, Any]] | None = None,
    ) -> None:
        self.settings = settings or default_settings
        self.callback_client = callback_client
        self.on_execution = on_execution
        self.transport = transport
        self.dns_resolver = dns_resolver
        self.runner = runner or run_command

    # ------------------------------------------------------------------ helpers
    def _paths(self, context: ToolContext) -> tuple[Path, list[Path], Path, Path]:
        root = effective_workspace_root(context.workspace_root, self.settings.workspace_root)
        roots = allowed_roots(root, context.project_id, context.agent_id)
        deliver = task_deliverable_dir(root, context.project_id, context.task_id)
        agent_dir = root / "agent-workspaces" / str(int(context.agent_id or 0))
        deliver.mkdir(parents=True, exist_ok=True)
        agent_dir.mkdir(parents=True, exist_ok=True)
        return root, roots, deliver, agent_dir

    @staticmethod
    def _atomic_write(path: Path, content: str) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.parent / f".{path.name}.{uuid.uuid4().hex}.tmp"
        try:
            tmp.write_text(content, encoding="utf-8")
            os.replace(tmp, path)
        finally:
            if tmp.exists():
                try:
                    tmp.unlink()
                except OSError:
                    pass

    def _file_info(self, path: Path, root: Path, name: str | None = None) -> dict[str, Any]:
        data = path.read_bytes()
        return {
            "name": name or path.name,
            "path": relative_to_workspace(path, root),
            "size": len(data),
            "sha256": hashlib.sha256(data).hexdigest(),
        }

    @staticmethod
    def _base_result(tool_name: str) -> dict[str, Any]:
        return {
            "tool_name": tool_name,
            "status": "FAILED",
            "result_summary": "",
            "output": {},
            "output_files": [],
            "exit_code": None,
            "duration_ms": 0,
            "error": None,
            "requires_approval": False,
        }

    @staticmethod
    def _success(result: dict[str, Any], summary: str, output: Any = None) -> dict[str, Any]:
        result["status"] = "SUCCESS"
        result["result_summary"] = truncate(summary, 1000)
        result["output"] = redact_secrets(output if output is not None else {})
        return result

    @staticmethod
    def _fail(result: dict[str, Any], error: str) -> dict[str, Any]:
        result["status"] = "FAILED"
        result["error"] = redact_text(truncate(error, 600))
        result["result_summary"] = result["error"]
        return result

    @staticmethod
    def _block(result: dict[str, Any], error: str, *, requires_approval: bool = False) -> dict[str, Any]:
        result["status"] = "BLOCKED"
        result["error"] = redact_text(truncate(error, 600))
        result["result_summary"] = result["error"]
        result["requires_approval"] = requires_approval
        return result

    @staticmethod
    def _render_report(args: dict[str, Any], default_ext: str = ".md") -> tuple[str, str]:
        title = str(args.get("title") or "Report").strip()
        fmt = str(args.get("format") or args.get("file_type") or default_ext.lstrip(".")).lower()
        ext_map = {
            "md": ".md", "markdown": ".md", "html": ".html", "htm": ".html",
            "json": ".json", "txt": ".txt", "text": ".txt",
        }
        ext = ext_map.get(fmt, default_ext)
        content = args.get("content")
        sections = args.get("sections")
        if content is None and sections:
            rendered: list[str] = []
            if isinstance(sections, list):
                for section in sections:
                    if isinstance(section, dict):
                        heading = section.get("heading") or section.get("title") or ""
                        body = section.get("content") or section.get("body") or ""
                        rendered.append(f"## {heading}\n\n{body}" if heading else str(body))
                    else:
                        rendered.append(str(section))
            elif isinstance(sections, dict):
                for heading, body in sections.items():
                    rendered.append(f"## {heading}\n\n{body}")
            content = "\n\n".join(rendered)
        if content is None or not str(content).strip():
            return "", ext
        text = str(content)
        if ext == ".md":
            rendered_text = f"# {title}\n\n{text.strip()}\n" if not text.lstrip().startswith("#") else text.strip() + "\n"
        elif ext == ".html":
            safe_title = title.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            body_html = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\n", "<br>")
            rendered_text = f"<!doctype html>\n<html><head><meta charset='utf-8'><title>{safe_title}</title></head><body><h1>{safe_title}</h1><div>{body_html}</div></body></html>\n"
        elif ext == ".json":
            try:
                payload = json.loads(text)
            except ValueError:
                payload = {"title": title, "content": text}
            rendered_text = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
        else:
            rendered_text = f"{title}\n{'=' * len(title)}\n\n{text.strip()}\n"
        return rendered_text, ext

    def _write_report(self, args: dict[str, Any], context: ToolContext, result: dict[str, Any], default_name: str) -> dict[str, Any]:
        root, roots, deliver, _ = self._paths(context)
        rendered, ext = self._render_report(args, ".md")
        if not rendered:
            return self._fail(result, "No report content or sections provided")
        title = str(args.get("title") or "Report")
        filename = sanitize_filename(args.get("filename") or f"{default_name}{ext}", default=f"report{ext}")
        if Path(filename).suffix.lower() not in REPORT_EXTENSIONS:
            filename = sanitize_filename(filename.rsplit(".", 1)[0] + ext, default=f"report{ext}")
        path = confined_path(filename, roots, base_dir=deliver, allowed_extensions=REPORT_EXTENSIONS)
        self._atomic_write(path, rendered)
        info = self._file_info(path, root, path.name)
        info["type"] = ext.lstrip(".")
        result["output_files"] = [info]
        return self._success(
            result,
            f"Created report {info['path']} ({info['size']} bytes)",
            {"title": title, "file": info, "characters": len(rendered)},
        )

    def _read_document(self, args: dict[str, Any], context: ToolContext, result: dict[str, Any]) -> dict[str, Any]:
        root, roots, deliver, _ = self._paths(context)
        raw_path = args.get("path") or args.get("file_path")
        path = confined_path(raw_path, roots, base_dir=deliver, allowed_extensions=DOCUMENT_EXTENSIONS)
        if not path.is_file():
            return self._fail(result, f"Document not found: {path.name}")
        size = path.stat().st_size
        if size > MAX_DOCUMENT_BYTES:
            return self._fail(result, "Document exceeds 5MB limit")
        if path.suffix.lower() == ".pdf":
            from pypdf import PdfReader

            reader = PdfReader(str(path))
            pages = [page.extract_text() or "" for page in reader.pages[:50]]
            text = "\n\n".join(pages)
            page_count = len(reader.pages)
        else:
            text = path.read_text(encoding="utf-8", errors="replace")
            page_count = None
        text = redact_text(truncate(text, MAX_OUTPUT_CHARS))
        return self._success(
            result,
            f"Read {path.name} ({len(text)} characters)",
            {"path": relative_to_workspace(path, root), "text": text, "pages": page_count, "size": size},
        )

    def _run_subprocess(self, argv: list[str], context: ToolContext, result: dict[str, Any], cwd: Path, timeout: float):
        log_path = cwd / f".exec-{uuid.uuid4().hex[:8]}.log"
        outcome = self.runner(argv, cwd=cwd, timeout=timeout, log_path=log_path)
        result["exit_code"] = outcome.get("exit_code")
        if outcome.get("timed_out"):
            return self._fail(result, f"Command timed out after {timeout}s")
        if outcome.get("stderr") and outcome.get("exit_code") not in (0, None):
            return self._fail(
                result,
                truncate(outcome["stderr"], 600),
                {"stdout": outcome.get("stdout", ""), "stderr": outcome.get("stderr", "")},
            )
        files = []
        if outcome.get("log_file") and Path(outcome["log_file"]).is_file():
            root = effective_workspace_root(context.workspace_root, self.settings.workspace_root)
            try:
                files.append(self._file_info(Path(outcome["log_file"]), root))
            except (OSError, PathSecurityError):
                pass
        result["output_files"] = files
        return self._success(
            result,
            f"Command {' '.join(redact_secrets(argv))} exited with code {outcome.get('exit_code')}",
            {
                "stdout": outcome.get("stdout", ""),
                "stderr": outcome.get("stderr", ""),
                "exit_code": outcome.get("exit_code"),
                "command": redact_secrets(argv),
            },
        )

    # -------------------------------------------------------------- tool handlers
    @staticmethod
    def _web_result(result: dict[str, Any], data: dict[str, Any], *, is_fetch: bool, query: Any = None) -> dict[str, Any]:
        if is_fetch:
            return ToolExecutor._success(
                result,
                f"Fetched {data.get('title') or data.get('url')} ({data.get('characters', 0)} chars)",
                data,
            )
        return ToolExecutor._success(
            result,
            f"Web search for '{truncate(query, 80)}' returned {len(data.get('results', []))} results",
            data,
        )

    def _tool_web_research(self, args: dict[str, Any], context: ToolContext, result: dict[str, Any]):
        url = args.get("url")
        query = args.get("query")
        if not url and not query:
            return self._fail(result, "web_research requires 'url' or 'query'")
        dns = context.dns_resolver or self.dns_resolver
        transport = context.transport if context.transport is not None else self.transport
        try:
            if url:
                data = fetch_public_url_sync(url, transport=transport, dns_resolver=dns)
                return self._web_result(result, data, is_fetch=True)
            data = search_web_sync(str(query), transport=transport, dns_resolver=dns)
            return self._web_result(result, data, is_fetch=False, query=query)
        except WebSecurityError as exc:
            return self._block(result, str(exc))
        except Exception as exc:
            return self._fail(result, f"Web request failed: {type(exc).__name__}: {exc}")

    async def _web_research_async(
        self, args: dict[str, Any], context: ToolContext, result: dict[str, Any]
    ) -> dict[str, Any]:
        url = args.get("url")
        query = args.get("query")
        if not url and not query:
            return self._fail(result, "web_research requires 'url' or 'query'")
        dns = context.dns_resolver or self.dns_resolver
        transport = context.transport if context.transport is not None else self.transport
        try:
            if url:
                data = await fetch_public_url_async(url, transport=transport, dns_resolver=dns)
                return self._web_result(result, data, is_fetch=True)
            data = await search_web_async(str(query), transport=transport, dns_resolver=dns)
            return self._web_result(result, data, is_fetch=False, query=query)
        except WebSecurityError as exc:
            return self._block(result, str(exc))
        except Exception as exc:
            return self._fail(result, f"Web request failed: {type(exc).__name__}: {exc}")

    def _tool_document_read(self, args, context, result):
        return self._read_document(args, context, result)

    def _tool_file_read(self, args, context, result):
        return self._read_document(args, context, result)

    def _tool_file_write(self, args, context, result):
        root, roots, deliver, _ = self._paths(context)
        content = args.get("content")
        if content is None or not str(content).strip():
            return self._fail(result, "file_write requires non-empty 'content'")
        raw = args.get("path") or args.get("filename")
        path = confined_path(raw, roots, base_dir=deliver, allowed_extensions=SAFE_TEXT_EXTENSIONS)
        existed = path.exists()
        self._atomic_write(path, str(content))
        info = self._file_info(path, root)
        return self._success(
            result,
            f"{'Updated' if existed else 'Created'} {info['path']} ({info['size']} bytes)",
            {"file": info, "overwrote": existed, "characters": len(str(content))},
        )

    def _tool_file_edit(self, args, context, result):
        root, roots, deliver, _ = self._paths(context)
        old_text = args.get("old_text")
        new_text = args.get("new_text")
        if not isinstance(old_text, str) or not old_text:
            return self._fail(result, "file_edit requires non-empty 'old_text'")
        if not isinstance(new_text, str):
            return self._fail(result, "file_edit requires 'new_text'")
        path = confined_path(args.get("path"), roots, base_dir=deliver, allowed_extensions=SAFE_TEXT_EXTENSIONS)
        if not path.is_file():
            return self._fail(result, f"File not found: {path.name}")
        content = path.read_text(encoding="utf-8", errors="replace")
        if old_text not in content:
            return self._fail(result, "Exact old_text not found in file; no changes made")
        updated = content.replace(old_text, new_text, 1)
        self._atomic_write(path, updated)
        info = self._file_info(path, root)
        return self._success(
            result,
            f"Edited {info['path']} ({len(old_text)} -> {len(new_text)} chars)",
            {
                "file": info,
                "replacements": 1,
                "previous_length": len(content),
                "new_length": len(updated),
                "diff_preview": truncate(new_text, 300),
            },
        )

    def _tool_report_create(self, args, context, result):
        return self._write_report(args, context, result, "report")

    def _tool_reporting(self, args, context, result):
        return self._write_report(args, context, result, "summary_report")

    def _tool_documentation(self, args, context, result):
        return self._write_report(args, context, result, "documentation")

    def _tool_extract_information(self, args, context, result):
        root, roots, deliver, _ = self._paths(context)
        text = args.get("text")
        if not text and args.get("path"):
            read_res = self._read_document({"path": args["path"]}, context, self._base_result("document_read"))
            if read_res["status"] != "SUCCESS":
                return self._fail(result, read_res["error"] or "Could not read document")
            text = read_res["output"].get("text", "")
        if not text:
            return self._fail(result, "extract_information requires 'text' or 'path'")
        text = str(text)
        extracted: dict[str, Any] = {}
        headings = re.findall(r"^\s{0,3}#{1,6}\s+(.+)$", text, re.MULTILINE)
        bullets = re.findall(r"^\s*[-*•]\s+(.+)$", text, re.MULTILINE)
        urls = re.findall(r"https?://[^\s<>\)\]\"']+", text)
        emails = re.findall(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
        numbers = re.findall(r"(?<!\w)-?\d+(?:\.\d+)?%?", text)
        extracted = {
            "headings": [truncate(h, 200) for h in headings[:50]],
            "bullets": [truncate(b, 300) for b in bullets[:80]],
            "urls": urls[:50],
            "emails": emails[:50],
            "numbers": numbers[:100],
        }
        pattern = args.get("pattern")
        if pattern:
            try:
                matches = re.findall(str(pattern), text, re.MULTILINE)
                extracted["pattern_matches"] = [truncate(str(m), 300) for m in matches[:100]]
            except re.error as exc:
                return self._fail(result, f"Invalid regex pattern: {exc}")
        files = []
        if args.get("output") or args.get("save_as"):
            out_name = sanitize_filename(args.get("output") or args.get("save_as"), "extracted.json")
            if not out_name.lower().endswith(".json"):
                out_name += ".json"
            path = confined_path(out_name, roots, base_dir=deliver, allowed_extensions=SAFE_TEXT_EXTENSIONS)
            self._atomic_write(path, json.dumps(extracted, indent=2, ensure_ascii=False))
            files.append(self._file_info(path, root))
        result["output_files"] = files
        return self._success(
            result,
            f"Extracted {len(headings)} headings, {len(bullets)} bullets, {len(urls)} URLs, {len(emails)} emails",
            {"extracted": extracted, "characters": len(text)},
        )

    def _tool_code_execute(self, args, context, result):
        root, roots, deliver, _ = self._paths(context)
        language = str(args.get("language") or args.get("interpreter") or "").lower()
        mapping = {
            "python": (".py", sys.executable),
            "node": (".js", shutil.which("node") or "node"),
            "php": (".php", self.settings.php_binary if Path(self.settings.php_binary).is_file() else "php"),
        }
        if language not in mapping:
            return self._block(result, f"Unsupported interpreter '{language}'; only python, node, php are allowed")
        ext, executable = mapping[language]
        extra_args = args.get("args") or []
        if not isinstance(extra_args, list) or any(
            not isinstance(a, str) or a.startswith("-") for a in extra_args
        ):
            return self._block(result, "Command-line flags in code_execute args are not permitted")
        code = args.get("code")
        if code is not None:
            filename = sanitize_filename(f"script_{uuid.uuid4().hex[:8]}{ext}", default=f"script{ext}")
            path = confined_path(filename, roots, base_dir=deliver, allowed_extensions=SAFE_TEXT_EXTENSIONS)
            self._atomic_write(path, str(code))
        elif args.get("script"):
            path = confined_path(args["script"], roots, base_dir=deliver, allowed_extensions=SAFE_TEXT_EXTENSIONS)
            if path.suffix.lower() != ext:
                return self._block(result, f"Script extension must be {ext} for {language}")
            if not path.is_file():
                return self._fail(result, f"Script not found: {path.name}")
        else:
            return self._fail(result, "code_execute requires 'code' or 'script'")
        argv = [executable, str(path)] + list(extra_args)
        timeout = max(1, min(20, float(args.get("timeout_seconds") or 20)))
        out = self._run_subprocess(argv, context, result, deliver, timeout)
        out["output"]["script_path"] = relative_to_workspace(path, root)
        return out

    def _tool_test_execute(self, args, context, result):
        root, roots, deliver, _ = self._paths(context)
        framework = str(args.get("framework") or "").lower()
        if framework not in {"pytest", "unittest"}:
            return self._block(result, "test_execute allows only 'pytest' or 'unittest'")
        target = None
        if args.get("path"):
            target = confined_path(args["path"], roots, base_dir=deliver)
            if not target.exists():
                return self._fail(result, f"Test path not found: {target.name}")
        else:
            target = deliver
        if framework == "pytest":
            argv = [sys.executable, "-m", "pytest", "-q", str(target)]
        else:
            argv = [sys.executable, "-m", "unittest", "discover", "-s", str(target)]
        timeout = max(1, min(30, float(args.get("timeout_seconds") or 30)))
        return self._run_subprocess(argv, context, result, deliver, timeout)

    def _tool_git_operations(self, args, context, result):
        root, roots, deliver, _ = self._paths(context)
        operation = str(args.get("operation") or args.get("subcommand") or "").lower()
        if operation in {"push", "git_push"}:
            return self._block(
                result, "git push is a high-risk action requiring CEO approval", requires_approval=True
            )
        allowed = {"status", "diff", "log", "init", "add", "commit"}
        if operation not in allowed:
            return self._block(result, f"git operation '{operation}' is not in the allowlist")
        cwd = deliver
        cwd.mkdir(parents=True, exist_ok=True)
        argv = ["git", operation]
        if operation == "add":
            paths = args.get("paths") or []
            if not isinstance(paths, list) or not paths:
                return self._fail(result, "git add requires a non-empty 'paths' list")
            for item in paths[:20]:
                resolved = confined_path(item, roots, base_dir=deliver)
                if not is_within(cwd, resolved):
                    return self._block(result, "git add path is outside the task workspace")
                argv.append(os.path.relpath(resolved, cwd).replace("\\", "/"))
        elif operation == "commit":
            message = str(args.get("message") or "").strip()
            if not message:
                return self._fail(result, "git commit requires a non-empty 'message'")
            argv.extend(["-m", message[:500]])
        elif operation == "log":
            argv.extend(["-n", "10"])
        return self._run_subprocess(argv, context, result, cwd, 20)

    def _tool_design_brief(self, args, context, result):
        return self._write_design_or_ui(args, context, result, "design_brief", "design_brief.md")

    def _tool_ui_specification(self, args, context, result):
        return self._write_design_or_ui(args, context, result, "ui_specification", "ui_specification.md")

    def _write_design_or_ui(self, args, context, result, default_name: str, default_filename: str):
        if args.get("content"):
            payload = dict(args)
            payload.setdefault("title", default_name.replace("_", " ").title())
            payload.setdefault("filename", default_filename)
            return self._write_report(payload, context, result, default_name)
        title = str(args.get("title") or default_name.replace("_", " ").title())
        sections: list[dict[str, str]] = []
        if args.get("brand"):
            sections.append({"heading": "Brand & Identity", "content": str(args["brand"])})
        if args.get("requirements"):
            sections.append({"heading": "Requirements & Scope", "content": str(args["requirements"])})
        pages = args.get("pages") or []
        if pages:
            lines = []
            for page in pages[:30]:
                if isinstance(page, dict):
                    lines.append(
                        f"- **{page.get('name') or page.get('title') or 'Page'}**: "
                        f"{page.get('description') or page.get('purpose') or ''}"
                    )
                else:
                    lines.append(f"- {page}")
            sections.append({"heading": "Pages / Screens", "content": "\n".join(lines)})
        components = args.get("components") or []
        if components:
            sections.append({"heading": "Components", "content": "\n".join(f"- {c}" for c in components[:40])})
        tokens = args.get("tokens") or {}
        if isinstance(tokens, dict) and tokens:
            sections.append(
                {"heading": "Design Tokens", "content": json.dumps(tokens, indent=2, ensure_ascii=False)}
            )
        if not sections:
            return self._fail(result, f"{default_name} requires content, brand, requirements, pages, or tokens")
        payload = {
            "title": title,
            "sections": sections,
            "filename": sanitize_filename(args.get("filename") or default_filename, default_filename),
        }
        return self._write_report(payload, context, result, default_name)

    def _tool_asset_organize(self, args, context, result):
        root, roots, deliver, _ = self._paths(context)
        source_arg = args.get("source_dir") or str(deliver)
        source_dir = confined_path(source_arg, roots, base_dir=deliver)
        if not source_dir.is_dir():
            return self._fail(result, "source_dir is not an existing directory")
        target_arg = args.get("target_dir") or str(deliver / "organized-assets")
        target_dir = confined_path(target_arg, roots, base_dir=deliver)
        target_dir.mkdir(parents=True, exist_ok=True)
        manifest: list[dict[str, Any]] = []
        for item in sorted(source_dir.rglob("*")):
            if len(manifest) >= 200:
                break
            if not item.is_file() or item.is_symlink():
                continue
            if Path(item.name).suffix.lower() not in ASSET_EXTENSIONS:
                continue
            if item.resolve() == target_dir.resolve() or target_dir in item.resolve().parents:
                continue
            group = (Path(item.name).suffix.lower().lstrip(".") or "misc").upper()
            dest_dir = target_dir / group
            dest_dir.mkdir(parents=True, exist_ok=True)
            dest = dest_dir / sanitize_filename(item.name, "asset.bin")
            if dest.exists():
                dest = dest_dir / f"{uuid.uuid4().hex[:6]}_{dest.name}"
            shutil.copy2(item, dest)
            manifest.append(
                {
                    "source": relative_to_workspace(item, root),
                    "destination": relative_to_workspace(dest, root),
                    "size": dest.stat().st_size,
                }
            )
        manifest_path = target_dir / "asset-manifest.json"
        self._atomic_write(manifest_path, json.dumps({"assets": manifest}, indent=2))
        files = [self._file_info(manifest_path, root)]
        result["output_files"] = files
        return self._success(
            result,
            f"Organized {len(manifest)} asset(s) into {relative_to_workspace(target_dir, root)}",
            {"manifest": manifest, "count": len(manifest)},
        )

    def _tool_csv_excel_process(self, args, context, result):
        root, roots, deliver, _ = self._paths(context)
        raw_path = args.get("path")
        if not raw_path:
            return self._fail(result, "csv_excel_process requires 'path'")
        path = confined_path(raw_path, roots, base_dir=deliver, allowed_extensions=frozenset({".csv", ".xlsx"}))
        if not path.is_file():
            return self._fail(result, f"Data file not found: {path.name}")
        operation = str(args.get("operation") or "summarize").lower()
        if operation not in {"summarize", "filter", "aggregate", "convert"}:
            return self._block(result, f"Unsupported csv_excel_process operation '{operation}'")
        try:
            if path.suffix.lower() == ".csv":
                text = path.read_text(encoding="utf-8-sig", errors="replace")
                reader = csv.DictReader(io.StringIO(text))
                rows = [dict(r) for r in reader]
                columns = list(reader.fieldnames or [])
            else:
                from openpyxl import load_workbook

                wb = load_workbook(str(path), data_only=True, read_only=True)
                ws = wb.active
                iterator = ws.iter_rows(values_only=True)
                header = next(iterator, None)
                columns = [str(c) if c is not None else f"col_{i}" for i, c in enumerate(header or [])]
                rows = [
                    {columns[i]: ("" if v is None else v) for i, v in enumerate(row)}
                    for row in iterator
                    if any(v is not None for v in row)
                ]
                wb.close()
        except Exception as exc:
            return self._fail(result, f"Could not parse data file: {type(exc).__name__}: {exc}")

        column = args.get("column")
        working = list(rows)
        stats: dict[str, Any] = {}
        if operation == "filter" and column:
            value = str(args.get("value") or "").lower()
            working = [r for r in working if value in str(r.get(column, "")).lower()]
            stats["filter"] = {"column": column, "value": value, "matched": len(working)}
        elif operation == "aggregate" and column:
            agg = str(args.get("aggregation") or "count").lower()
            nums = []
            for r in working:
                try:
                    nums.append(float(r.get(column)))
                except (TypeError, ValueError):
                    continue
            if agg == "count":
                stats["aggregate"] = {"column": column, "operation": agg, "value": len(nums)}
            elif nums and agg in {"sum", "avg", "min", "max"}:
                value = {
                    "sum": sum(nums),
                    "avg": sum(nums) / len(nums),
                    "min": min(nums),
                    "max": max(nums),
                }[agg]
                stats["aggregate"] = {"column": column, "operation": agg, "value": value}
            else:
                return self._fail(result, "No numeric values found for aggregation")
        else:
            numeric_summary: dict[str, Any] = {}
            for col in columns[:25]:
                vals = []
                for r in working:
                    try:
                        vals.append(float(r.get(col)))
                    except (TypeError, ValueError):
                        continue
                if vals:
                    numeric_summary[col] = {
                        "count": len(vals),
                        "sum": sum(vals),
                        "min": min(vals),
                        "max": max(vals),
                        "avg": sum(vals) / len(vals),
                    }
            stats["summary"] = {
                "rows": len(working),
                "columns": columns,
                "numeric_columns": numeric_summary,
            }

        out_name = sanitize_filename(args.get("output") or f"{operation}_{path.stem}.json", "processed.json")
        ext = Path(out_name).suffix.lower()
        output_extensions = SAFE_TEXT_EXTENSIONS | frozenset({".xlsx"})
        if ext not in {".csv", ".xlsx", ".json"}:
            out_name = Path(out_name).stem + ".json"
            ext = ".json"
        out_path = confined_path(out_name, roots, base_dir=deliver, allowed_extensions=output_extensions)
        if ext == ".json":
            payload = {"operation": operation, "source": path.name, "stats": stats, "rows": working[:500]}
            self._atomic_write(out_path, json.dumps(payload, indent=2, default=str))
        elif ext == ".csv":
            buf = io.StringIO()
            cols = list(columns or (working[0].keys() if working else []))
            writer = csv.DictWriter(buf, fieldnames=cols)
            writer.writeheader()
            for row in working[:5000]:
                writer.writerow({c: row.get(c, "") for c in cols})
            self._atomic_write(out_path, buf.getvalue())
        else:
            from openpyxl import Workbook

            wb = Workbook()
            ws = wb.active
            cols = list(columns or (working[0].keys() if working else []))
            ws.append(cols)
            for row in working[:5000]:
                ws.append([row.get(c, "") for c in cols])
            wb.save(str(out_path))
        info = self._file_info(out_path, root)
        result["output_files"] = [info]
        return self._success(
            result,
            f"Processed {len(rows)} rows from {path.name}; wrote {info['path']}",
            {"operation": operation, "stats": stats, "rows": len(working), "output_file": info},
        )

    HANDLERS: dict[str, str] = {
        "web_research": "_tool_web_research",
        "document_read": "_tool_document_read",
        "extract_information": "_tool_extract_information",
        "report_create": "_tool_report_create",
        "file_read": "_tool_file_read",
        "file_write": "_tool_file_write",
        "file_edit": "_tool_file_edit",
        "code_execute": "_tool_code_execute",
        "test_execute": "_tool_test_execute",
        "git_operations": "_tool_git_operations",
        "design_brief": "_tool_design_brief",
        "asset_organize": "_tool_asset_organize",
        "ui_specification": "_tool_ui_specification",
        "csv_excel_process": "_tool_csv_excel_process",
        "documentation": "_tool_documentation",
        "reporting": "_tool_reporting",
    }

    def execute(self, tool_name: str, arguments: dict[str, Any] | None, context: ToolContext) -> dict[str, Any]:
        """Execute a tool synchronously; returns a structured result (never raises)."""
        started = time.perf_counter()
        result = self._base_result(str(tool_name))
        args = arguments if isinstance(arguments, dict) else {}
        try:
            if tool_name in HIGH_RISK_TOOLS or (
                tool_name == "git_operations" and str(args.get("operation") or "").lower() == "push"
            ):
                return self._block(
                    result,
                    f"High-risk action '{tool_name}' requires CEO approval and was not executed",
                    requires_approval=True,
                )
            if tool_name not in ALLOWED_SLUGS:
                return self._block(result, f"Tool '{tool_name}' is not in the allowed tool catalog")
            if tool_name not in (context.allowed_tools or []):
                return self._block(result, f"Tool '{tool_name}' is not permitted for this agent")
            handler = getattr(self, self.HANDLERS[tool_name])
            result = handler(args, context, result)
        except PathSecurityError as exc:
            result = self._block(result, f"Path security violation: {exc}")
        except WebSecurityError as exc:
            result = self._block(result, f"Web security violation: {exc}")
        except Exception as exc:
            result = self._fail(result, f"Tool execution error ({type(exc).__name__}): {exc}")
        finally:
            result["duration_ms"] = int((time.perf_counter() - started) * 1000)
            result["arguments"] = redact_secrets(args)
        return result

    async def execute_async(
        self, tool_name: str, arguments: dict[str, Any] | None, context: ToolContext
    ) -> dict[str, Any]:
        """Async wrapper: web uses async httpx, other tools run in a worker thread."""
        args = arguments if isinstance(arguments, dict) else {}
        permitted = (
            tool_name in ALLOWED_SLUGS
            and tool_name not in HIGH_RISK_TOOLS
            and tool_name in (context.allowed_tools or [])
        )
        if tool_name == "web_research" and permitted and (args.get("url") or args.get("query")):
            started = time.perf_counter()
            result = self._base_result(tool_name)
            try:
                result = await self._web_research_async(args, context, result)
            except PathSecurityError as exc:
                result = self._block(result, f"Path security violation: {exc}")
            except Exception as exc:
                result = self._fail(result, f"Tool execution error ({type(exc).__name__}): {exc}")
            result["duration_ms"] = int((time.perf_counter() - started) * 1000)
            result["arguments"] = redact_secrets(args)
        else:
            result = await asyncio.to_thread(self.execute, tool_name, args, context)

        await self._report_execution(result, context)
        return result

    async def _report_execution(self, result: dict[str, Any], context: ToolContext) -> None:
        if self.on_execution is not None:
            try:
                outcome = self.on_execution(result, context)
                if asyncio.iscoroutine(outcome):
                    await outcome
            except Exception:
                pass
        if self.callback_client is not None:
            await self.callback_client.send_tool_execution(
                agent_id=context.agent_id,
                task_id=context.task_id,
                session_id=context.session_id,
                tool_name=result["tool_name"],
                arguments=result.get("arguments") or {},
                status=result["status"],
                result_summary=result["result_summary"],
                output_files=result.get("output_files") or [],
                exit_code=result.get("exit_code"),
                duration_ms=result.get("duration_ms", 0),
                error_message=result.get("error"),
                requires_approval=bool(result.get("requires_approval")),
            )
            if result.get("requires_approval"):
                await self.callback_client.send_approval(
                    type="tool_action",
                    title=f"Approval required for {result['tool_name']}",
                    description=result.get("error") or "High-risk tool action blocked pending approval",
                    agent_id=context.agent_id,
                    project_id=context.project_id,
                    task_id=context.task_id,
                    payload={"tool_name": result["tool_name"], "arguments": result.get("arguments") or {}},
                )
