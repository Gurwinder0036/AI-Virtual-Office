"""Final CEO report compilation grounded in real task summaries and deliverables."""
from __future__ import annotations

import logging
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.model_router.router import ModelRouter
from app.models.json_utils import extract_json, truncate
from app.models.types import ModelCandidate, ProjectContext, RoutingContext

logger = logging.getLogger(__name__)


class ReportResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    summary: str = ""
    report_markdown: str = ""
    key_achievements: list[str] = Field(default_factory=list)
    risks: list[str] = Field(default_factory=list)
    next_steps: list[str] = Field(default_factory=list)


def compiled_report(
    project: ProjectContext,
    completed_tasks: list[dict[str, Any]],
    deliverables: list[dict[str, Any]],
) -> dict[str, Any]:
    """Transparent heuristic compilation from actual completed work (never fabricated)."""
    task_lines = []
    achievements = []
    for item in completed_tasks[:30]:
        if not isinstance(item, dict):
            continue
        title = str(item.get("title") or f"Task {item.get('id', '?')}")
        summary = truncate(item.get("result_summary") or item.get("summary") or "", 400)
        task_lines.append(f"- **{title}**: {summary or 'No summary provided.'}")
        achievements.append(f"{title}: {summary[:180]}" if summary else title)
    file_lines = []
    for item in deliverables[:40]:
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "deliverable")
        path = str(item.get("path") or name)
        size = item.get("size")
        file_lines.append(f"- `{path}` ({name}, {size if size is not None else 'unknown'} bytes)")
    risks = []
    failed = [
        t for t in completed_tasks
        if isinstance(t, dict) and str(t.get("status") or "").upper() in {"FAILED", "BLOCKED", "CANCELLED"}
    ]
    for item in failed[:8]:
        risks.append(
            f"{item.get('title') or 'Task'} ended with status {item.get('status')}: "
            f"{truncate(item.get('error_message') or item.get('review_notes') or 'no details', 180)}"
        )
    if not risks:
        risks.append("No failed tasks recorded in the provided completion list.")
    next_steps = [
        "Review the listed deliverable files and approve or request rework as needed.",
        "Address any residual risks recorded above before final sign-off.",
    ]
    summary = (
        f"Compiled report (Heuristic fallback; AI Manager report model unavailable): "
        f"{len(task_lines)} completed task(s) and {len(file_lines)} deliverable file(s) "
        f"for project {project.name or project.id}."
    )
    markdown = "\n".join(
        [
            f"# Final Report: {project.name or f'Project {project.id}'}",
            "",
            summary,
            "",
            "## Completed Tasks",
            *(task_lines or ["- No completed tasks provided."]),
            "",
            "## Deliverable Manifest",
            *(file_lines or ["- No deliverable files provided."]),
            "",
            "## Risks",
            *(f"- {r}" for r in risks),
            "",
            "## Next Steps",
            *(f"- {s}" for s in next_steps),
            "",
        ]
    )
    return {
        "summary": summary,
        "report_markdown": markdown,
        "key_achievements": achievements,
        "risks": risks,
        "next_steps": next_steps,
    }


class ManagerReporter:
    def __init__(self, router: ModelRouter, usage_list: list[dict[str, Any]] | None = None) -> None:
        self.router = router
        self.usage = usage_list if usage_list is not None else []

    async def compile(
        self,
        project: ProjectContext,
        completed_tasks: list[dict[str, Any]],
        deliverables: list[dict[str, Any]],
        candidates: list[ModelCandidate],
        routing: RoutingContext,
    ) -> dict[str, Any]:
        if not completed_tasks and not deliverables:
            report = compiled_report(project, completed_tasks, deliverables)
            report["model_calls"] = list(self.usage)
            report["fallback_used"] = True
            return report
        task_digest = [
            {
                "id": t.get("id"),
                "title": truncate(t.get("title"), 160),
                "status": t.get("status"),
                "result_summary": truncate(t.get("result_summary") or t.get("summary"), 350),
            }
            for t in completed_tasks[:20]
            if isinstance(t, dict)
        ]
        file_digest = [
            {
                "name": truncate(d.get("name"), 120),
                "path": truncate(d.get("path"), 200),
                "size": d.get("size"),
            }
            for d in deliverables[:30]
            if isinstance(d, dict)
        ]
        prompt = truncate(
            "\n".join(
                [
                    "Write a factual final CEO report from the real completed tasks and deliverable files below.",
                    "Return ONLY compact JSON: "
                    '{"summary":"...","report_markdown":"...","key_achievements":["..."],'
                    '"risks":["..."],"next_steps":["..."]}.',
                    f"Project #{project.id}: {project.name} | objective: {truncate(project.objective, 400)}",
                    f"Completed tasks: {task_digest}",
                    f"Deliverable files: {file_digest}",
                    "Reference actual titles and file paths; do not invent work or files.",
                ]
            ),
            9000,
        )
        messages = [
            {"role": "system", "content": "You are an AI Manager compiling a truthful executive report."},
            {"role": "user", "content": prompt},
        ]
        try:
            response = await self.router.chat(
                messages, candidates, routing, usage_list=self.usage, num_predict=1100, temperature=0.2
            )
            parsed = extract_json(response.content, dict)
            if parsed is None:
                raise ValueError("Manager report response is not valid JSON")
            result = ReportResult.model_validate(parsed)
            if not result.report_markdown.strip() and not result.summary.strip():
                raise ValueError("Manager report is empty")
            return {
                "summary": truncate(result.summary or "Final report compiled.", 1000),
                "report_markdown": result.report_markdown or result.summary,
                "key_achievements": [truncate(x, 300) for x in result.key_achievements[:12]],
                "risks": [truncate(x, 300) for x in result.risks[:10]],
                "next_steps": [truncate(x, 300) for x in result.next_steps[:10]],
                "model_calls": list(self.usage),
                "fallback_used": False,
            }
        except Exception as exc:
            logger.info("Manager report model failed, compiling fallback: %s", truncate(str(exc), 200))
            report = compiled_report(project, completed_tasks, deliverables)
            report["model_calls"] = list(self.usage)
            report["fallback_used"] = True
            return report
