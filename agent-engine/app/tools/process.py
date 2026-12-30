"""Safe subprocess execution: argument lists only, secret-free env, timeout + kill tree."""
from __future__ import annotations

import os
import signal
import subprocess
import sys
from pathlib import Path
from typing import Any

from app.security.redaction import redact_text, redact_secrets

OUTPUT_CAP_BYTES = 32 * 1024
SAFE_ENV_EXCLUDE = ("KEY", "TOKEN", "SECRET", "PASSWORD", "CREDENTIAL", "AUTH", "SESSION")


def sanitized_env(workspace_root: Path) -> dict[str, str]:
    """Build a minimal environment stripped of secret-like variables."""
    keep: dict[str, str] = {}
    for name in ("PATH", "SystemRoot", "WINDIR", "COMSPEC", "HOME", "USERPROFILE", "LANG", "LC_ALL"):
        value = os.environ.get(name)
        if value:
            keep[name] = value
    for name, value in os.environ.items():
        upper = name.upper()
        if any(part in upper for part in SAFE_ENV_EXCLUDE):
            continue
        if upper.startswith("OPENAI") or upper.startswith("OLLAMA"):
            continue
        if len(keep) >= 24:
            break
        if isinstance(value, str) and len(value) < 1024:
            keep.setdefault(name, value)
    keep["TEMP"] = str(workspace_root / ".tmp")
    keep["TMP"] = keep["TEMP"]
    keep["PYTHONDONTWRITEBYTECODE"] = "1"
    keep["PYTHONUNBUFFERED"] = "1"
    return keep


def _kill_process_tree(proc: subprocess.Popen, pid: int) -> None:
    try:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/T", "/F", "/PID", str(pid)],
                capture_output=True,
                timeout=5,
                check=False,
            )
        else:
            try:
                os.killpg(os.getpgid(pid), signal.SIGKILL)
            except (ProcessLookupError, PermissionError, OSError):
                proc.kill()
    except Exception:  # pragma: no cover - best effort cleanup
        try:
            proc.kill()
        except Exception:
            pass


def _cap(text: str | None, limit: int = OUTPUT_CAP_BYTES) -> str:
    if not text:
        return ""
    encoded = text.encode("utf-8", errors="replace")
    if len(encoded) <= limit:
        return text
    return encoded[:limit].decode("utf-8", errors="replace") + "\n...[output truncated]"


def run_command(
    argv: list[str],
    *,
    cwd: Path,
    timeout: float,
    log_path: Path | None = None,
) -> dict[str, Any]:
    """Run a list-arg command (never shell=True), enforcing timeout and output cap."""
    if not argv or not isinstance(argv, list) or any(not isinstance(a, str) for a in argv):
        return {"stdout": "", "stderr": "Invalid command arguments", "exit_code": -1, "timed_out": False}
    cwd = cwd.resolve()
    cwd.mkdir(parents=True, exist_ok=True)
    (cwd / ".tmp").mkdir(parents=True, exist_ok=True)
    env = sanitized_env(cwd)
    timed_out = False
    try:
        proc = subprocess.Popen(
            argv,
            cwd=str(cwd),
            env=env,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            encoding="utf-8",
            errors="replace",
            shell=False,
            start_new_session=(os.name != "nt"),
        )
        try:
            stdout, stderr = proc.communicate(timeout=max(1, min(30, float(timeout))))
            exit_code = int(proc.returncode)
        except subprocess.TimeoutExpired:
            timed_out = True
            _kill_process_tree(proc, proc.pid)
            try:
                stdout, stderr = proc.communicate(timeout=3)
            except subprocess.TimeoutExpired:
                stdout, stderr = "", ""
            exit_code = -9
    except FileNotFoundError as exc:
        return {
            "stdout": "",
            "stderr": redact_text(f"Executable not found: {exc}"),
            "exit_code": -1,
            "timed_out": False,
        }
    except OSError as exc:
        return {
            "stdout": "",
            "stderr": redact_text(f"Failed to start process: {exc}"),
            "exit_code": -1,
            "timed_out": False,
        }

    stdout = redact_text(_cap(stdout))
    stderr = redact_text(_cap(stderr))
    log_file: str | None = None
    if log_path is not None:
        try:
            log_path.parent.mkdir(parents=True, exist_ok=True)
            log_content = {
                "argv": redact_secrets(argv),
                "cwd": str(cwd),
                "exit_code": exit_code,
                "timed_out": timed_out,
                "stdout": stdout,
                "stderr": stderr,
            }
            import json

            log_path.write_text(json.dumps(log_content, indent=2), encoding="utf-8")
            log_file = str(log_path)
        except OSError:
            log_file = None
    return {
        "stdout": stdout,
        "stderr": stderr,
        "exit_code": exit_code,
        "timed_out": timed_out,
        "log_file": log_file,
    }


def python_executable() -> str:
    return sys.executable
