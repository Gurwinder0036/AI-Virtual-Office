"""Independent deliverable review with strict content checks and honest fallback."""
from __future__ import annotations

import logging
import re
from pathlib import Path
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.config import Settings, settings as default_settings
from app.model_router.router import ModelRouter
from app.models.json_utils import extract_json, truncate
from app.models.types import (
    AgentContext,
    ModelCandidate,
    ProjectContext,
    RoutingContext,
    TaskContext,
)
from app.security.paths import allowed_roots, confined_path, PathSecurityError

logger = logging.getLogger(__name__)

PLACEHOLDER_RE = re.compile(
    r"(?i)\b(todo|tbd|placeholder|lorem ipsum|coming soon|fill in|xxx+)\b"
)


class CriterionResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    criterion: str = ""
    passed: bool = False
    note: str = ""


class ReviewResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    approved: bool = False
    score: int = 0
    feedback: str = ""
    criteria_results: list[CriterionResult] = Field(default_factory=list)


def _deliverable_texts(deliverables: list[dict[str, Any]], settings: Settings) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    total = 0
    for item in deliverables[:12]:
        if not isinstance(item, dict):
            continue
        content = item.get("content") or item.get("preview") or ""
        if not content and item.get("path"):
            try:
                root = settings.workspace_path
                roots = allowed_roots(root, item.get("project_id") or 0, item.get("agent_id") or 0)
                path = confined_path(item["path"], roots, base_dir=root)
                if path.is_file() and path.stat().st_size <= 2 * 1024 * 1024:
                    content = path.read_text(encoding="utf-8", errors="replace")
            except (PathSecurityError, OSError, ValueError):
                content = ""
        remaining = max(0, 12000 - total)
        if remaining == 0:
            break
        preview = truncate(str(content), min(6000, remaining))
        total += len(preview)
        out.append(
            {
                "name": str(item.get("name") or "deliverable"),
                "type": str(item.get("type") or "text"),
                "size": item.get("size"),
                "sha256": item.get("sha256"),
                "preview": preview,
            }
        )
    return out


def _is_substantive(text: str) -> bool:
    stripped = text.strip()
    if len(stripped) < 40:
        return False
    if len(PLACEHOLDER_RE.findall(stripped)) > max(1, len(stripped) // 400):
        return False
    alpha = len(re.findall(r"[A-Za-z]{3,}", stripped))
    return alpha >= 15


def heuristic_review(
    task: TaskContext,
    previews: list[dict[str, Any]],
) -> dict[str, Any]:
    combined = "\n".join(p["preview"] for p in previews)
    substantive = sum(1 for p in previews if _is_substantive(p["preview"]))
    has_content = bool(previews) and substantive > 0
    headings = len(re.findall(r"^\s{0,3}#{1,6}\s+\S+", combined, re.MULTILINE))
    spec = f"{task.deliverable_spec} {task.instructions}".lower()
    words = [
        w for w in re.findall(r"[a-z][a-z0-9-]{3,}", spec)
        if w not in {"with", "that", "from", "this", "into", "should", "must", "have", "will"}
    ]
    unique_words = list(dict.fromkeys(words))[:12]
    hits = [w for w in unique_words if w in combined.lower()]
    coverage = (len(hits) / len(unique_words)) if unique_words else (0.5 if has_content else 0.0)

    criteria = [
        {
            "criterion": "Substantive non-placeholder content",
            "passed": has_content,
            "note": f"{substantive}/{len(previews)} deliverable(s) contain substantial original content",
        },
        {
            "criterion": "Structured organization",
            "passed": headings >= 1 or len(combined) >= 400,
            "note": f"{headings} Markdown heading(s); {len(combined)} characters reviewed",
        },
        {
            "criterion": "Deliverable specification coverage",
            "passed": has_content and coverage >= 0.3,
            "note": f"Matched {len(hits)}/{len(unique_words)} specification keyword(s): {', '.join(hits[:6]) or 'none'}",
        },
    ]
    score = int(
        (45 if has_content else 0)
        + (20 if criteria[1]["passed"] else 0)
        + (35 * coverage)
    )
    score = max(0, min(100, score))
    approved = has_content and score >= 60 and all(c["passed"] for c in criteria)
    feedback = (
        "Heuristic fallback review (reviewer model unavailable or returned invalid JSON): "
        + (
            f"Reviewed {len(previews)} real deliverable(s) with {len(combined)} characters; "
            f"{'meets' if approved else 'does not meet'} content and specification checks."
        )
    )
    return {
        "approved": approved,
        "score": score,
        "feedback": feedback,
        "criteria_results": criteria,
    }


class DeliverableReviewer:
    def __init__(
        self,
        router: ModelRouter,
        usage_list: list[dict[str, Any]] | None = None,
        settings: Settings | None = None,
    ) -> None:
        self.router = router
        self.usage = usage_list if usage_list is not None else []
        self.settings = settings or default_settings

    async def review(
        self,
        reviewer: AgentContext,
        task: TaskContext,
        project: ProjectContext,
        deliverables: list[dict[str, Any]],
        candidates: list[ModelCandidate],
        routing: RoutingContext,
    ) -> dict[str, Any]:
        previews = _deliverable_texts(deliverables, self.settings)
        if not previews or all(not _is_substantive(p["preview"]) for p in previews):
            result = heuristic_review(task, previews)
            result["model_calls"] = list(self.usage)
            result["fallback_used"] = True
            return result

        prompt = truncate(
            "\n".join(
                [
                    "Independently review the real deliverable content below. Be objective and strict.",
                    "Return ONLY a JSON object: "
                    '{"approved":bool,"score":int 0-100,"feedback":"...","criteria_results":'
                    '[{"criterion":"...","passed":bool,"note":"..."}]}.',
                    f"Reviewer: {reviewer.name} ({reviewer.designation}, {reviewer.department})",
                    f"Project: {project.name} | Objective: {truncate(project.objective, 300)}",
                    f"Task: {truncate(task.title, 200)}",
                    f"Description: {truncate(task.description, 500)}",
                    f"Instructions: {truncate(task.instructions, 500)}",
                    f"Deliverable spec: {truncate(task.deliverable_spec, 500)}",
                    "Deliverable previews:",
                    *[
                        f"--- {p['name']} ({p['type']}, size={p['size']}) ---\n{p['preview']}"
                        for p in previews
                    ],
                ]
            ),
            14000,
        )
        messages = [
            {
                "role": "system",
                "content": "You are an independent QA reviewer. Evaluate only actual provided content; never assume missing work exists.",
            },
            {"role": "user", "content": prompt},
        ]
        try:
            response = await self.router.chat(
                messages,
                candidates,
                routing,
                usage_list=self.usage,
                num_predict=800,
                temperature=0.1,
                employee_preference=reviewer.routing_policy,
                assigned_model=reviewer.assigned_model or reviewer.preferred_model,
                agent_allows_cloud=bool(routing.allow_cloud),
            )
            parsed = extract_json(response.content, dict)
            if parsed is None:
                raise ValueError("Review response is not valid JSON")
            result = ReviewResult.model_validate(parsed)
            if not result.feedback.strip():
                raise ValueError("Review feedback is empty")
            return {
                "approved": bool(result.approved),
                "score": max(0, min(100, int(result.score))),
                "feedback": truncate(result.feedback, 3000),
                "criteria_results": [c.model_dump() for c in result.criteria_results],
                "model_calls": list(self.usage),
                "fallback_used": False,
            }
        except Exception as exc:
            logger.info("Review model failed, using transparent fallback: %s", truncate(str(exc), 200))
            result = heuristic_review(task, previews)
            result["model_calls"] = list(self.usage)
            result["fallback_used"] = True
            return result
