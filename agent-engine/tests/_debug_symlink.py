import os
from tests.test_tools_security import tool_env  # noqa: F401
from app.tools.executor import ToolContext
from app.security.paths import confined_path, DOCUMENT_EXTENSIONS


def test_debug(tool_env, tmp_path):
    executor, ctx, deliver, root, _ = tool_env
    outside = tmp_path.parent / f"outside_target_{os.getpid()}.md"
    outside.write_text("outside", encoding="utf-8")
    link = deliver / "link.md"
    os.symlink(str(outside), str(link))
    r, roots, d, agent_dir = executor._paths(ctx)
    print("TMP_PATH", repr(tmp_path), "RESOLVED", repr(tmp_path.resolve()))
    print("ROOT", repr(root), "EFF", repr(r), "DELIVER", repr(d), "FIXTURE_DELIVER", repr(deliver))
    print("ROOTS", roots)
    print("LINK", repr(link), "SYMLINK", link.is_symlink(), "RESOLVED", repr(link.resolve()))
    try:
        print("CONFINED", confined_path("link.md", roots, base_dir=d, allowed_extensions=DOCUMENT_EXTENSIONS))
    except Exception as exc:
        print("CONFINED_ERR", type(exc).__name__, exc)
    res = executor.execute("file_read", {"path": "link.md"}, ctx)
    print("RESULT", res["status"], res["error"])
    outside.unlink(missing_ok=True)
