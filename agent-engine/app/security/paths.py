"""Workspace path confinement and filename sanitization."""
from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any, Iterable

SAFE_TEXT_EXTENSIONS = frozenset(
    {
        ".md", ".txt", ".py", ".js", ".ts", ".php", ".json",
        ".css", ".html", ".csv", ".yaml", ".yml", ".xml", ".sql",
    }
)
DOCUMENT_EXTENSIONS = SAFE_TEXT_EXTENSIONS | frozenset({".pdf", ".log", ".rst"})
REPORT_EXTENSIONS = frozenset({".md", ".html", ".json", ".txt"})
FORBIDDEN_NAME_PARTS = (".env", "secret", "credential", "id_rsa", "id_ed25519")
FORBIDDEN_EXTENSIONS = frozenset({".key", ".pem", ".pfx", ".p12", ".env"})
_SAFE_FILENAME_RE = re.compile(r"[^A-Za-z0-9._-]+")


class PathSecurityError(ValueError):
    """Raised when a path violates workspace confinement or secret-file rules."""


def _commonpath(root: Path, candidate: Path) -> bool:
    try:
        return os.path.commonpath([str(root), str(candidate)]) == str(root)
    except ValueError:
        return False


def is_within(root: Path, candidate: Path) -> bool:
    return _commonpath(root.resolve(), candidate.resolve())


def effective_workspace_root(payload_root: Any, configured_root: Any) -> Path:
    """Never allow a remote payload to redefine or escape WORKSPACE_ROOT."""
    configured = Path(str(configured_root)).expanduser().resolve()
    if payload_root:
        try:
            supplied = Path(str(payload_root)).expanduser().resolve()
        except (OSError, ValueError):
            return configured
        # Only accept a path that resolves to the configured root or inside it;
        # in every case deliverables still live under the configured root.
        if _commonpath(configured, supplied):
            return configured
    return configured


def allowed_roots(
    workspace_root: Path, project_id: int | str, agent_id: int | str
) -> list[Path]:
    root = workspace_root.resolve()
    proj = (root / "project-files" / str(int(project_id or 0))).resolve()
    agent = (root / "agent-workspaces" / str(int(agent_id or 0))).resolve()
    for candidate in (proj, agent):
        if not is_within(root, candidate):
            raise PathSecurityError("Workspace root confinement failed")
    return [proj, agent]


def task_deliverable_dir(workspace_root: Path, project_id: int | str, task_id: int | str) -> Path:
    root = workspace_root.resolve()
    directory = (root / "project-files" / str(int(project_id or 0)) / f"task-{int(task_id or 0)}").resolve()
    if not is_within(root, directory):
        raise PathSecurityError("Deliverable path escapes workspace root")
    return directory


def sanitize_filename(name: Any, default: str = "deliverable.md") -> str:
    """Sanitize a filename: no path separators, no traversal, safe characters only."""
    raw = str(name or "").replace("\\", "/").split("/")[-1].strip()
    cleaned = _SAFE_FILENAME_RE.sub("_", raw).strip("._")
    if not cleaned or cleaned.lower() in {"con", "prn", "aux", "nul"}:
        cleaned = default
    if len(cleaned) > 120:
        stem, _, ext = cleaned.rpartition(".")
        cleaned = (stem[: 120 - len(ext) - 1] + "." + ext) if ext else stem[:120]
    return cleaned


def _check_components(path: Path) -> None:
    for part in path.parts:
        low = part.lower()
        if low == "..":
            raise PathSecurityError("Path traversal is not permitted")
        if any(marker in low for marker in FORBIDDEN_NAME_PARTS):
            raise PathSecurityError("Access to sensitive filenames is not permitted")
        if low.startswith(".env.") and low != ".env":
            raise PathSecurityError("Access to .env files is not permitted")
        if Path(part).suffix.lower() in FORBIDDEN_EXTENSIONS:
            raise PathSecurityError("Access to key/secret files is not permitted")


def confined_path(
    raw_path: Any,
    roots: Iterable[Path],
    *,
    base_dir: Path | None = None,
    allowed_extensions: frozenset[str] | set[str] | None = None,
) -> Path:
    """Resolve a user/model path and enforce confinement, safe names, and symlink checks."""
    if raw_path is None or str(raw_path).strip() == "":
        raise PathSecurityError("Empty path")
    raw = str(raw_path).replace("\\", "/").strip()
    if "\x00" in raw:
        raise PathSecurityError("Invalid path")
    if ".." in raw.split("/"):
        raise PathSecurityError("Path traversal is not permitted")
    candidate = Path(raw)
    _check_components(candidate)
    if not candidate.is_absolute():
        if base_dir is None:
            raise PathSecurityError("Relative path requires a base directory")
        candidate = base_dir / candidate
    resolved = candidate.resolve(strict=False)
    _check_components(resolved)
    root_list = [Path(r).resolve() for r in roots]
    if not any(is_within(root, resolved) for root in root_list):
        raise PathSecurityError("Path escapes allowed workspace roots")
    if allowed_extensions is not None and resolved.suffix.lower() not in allowed_extensions:
        raise PathSecurityError(
            f"Extension '{resolved.suffix.lower()}' is not permitted"
        )
    return resolved


def relative_to_workspace(path: Path, workspace_root: Path) -> str:
    """Return a workspace-relative POSIX path for callbacks/deliverables."""
    try:
        return path.resolve().relative_to(workspace_root.resolve()).as_posix()
    except ValueError:
        raise PathSecurityError("Path is outside workspace root")
