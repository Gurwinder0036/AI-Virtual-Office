"""AI Manager project planning with strict validation, repair, and honest fallback."""
from __future__ import annotations

import logging
import re
from collections import deque
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.model_router.router import ModelRouter
from app.models.json_utils import extract_json, truncate
from app.models.types import ChatMessage, ModelCandidate, ProjectContext, RoutingContext

logger = logging.getLogger(__name__)

STOP_WORDS = frozenset(
    {
        "about", "after", "again", "against", "also", "because", "before", "being",
        "between", "could", "during", "each", "either", "from", "have", "into",
        "its", "more", "most", "must", "only", "other", "over", "some", "such",
        "than", "that", "their", "them", "then", "there", "these", "they",
        "this", "those", "through", "under", "using", "very", "what", "when",
        "where", "which", "while", "with", "would", "your", "will", "need",
    }
)
VALID_PRIORITIES = {"low", "medium", "high", "urgent"}
VALID_COMPLEXITIES = {"low", "medium", "high"}


class PlanTask(BaseModel):
    model_config = ConfigDict(extra="ignore")

    title: str = ""
    description: str = ""
    instructions: str = ""
    deliverable_spec: str = ""
    priority: str = "medium"
    complexity: str = "medium"
    required_skills: list[str] = Field(default_factory=list)
    suggested_department: str = ""
    suggested_employee_id: int | None = None
    dependencies: list[int] = Field(default_factory=list)
    approval_required: bool = False


def _is_dag(tasks: list[PlanTask]) -> bool:
    n = len(tasks)
    graph: list[list[int]] = [[] for _ in range(n)]
    indegree = [0] * n
    for idx, task in enumerate(tasks):
        for dep in task.dependencies:
            if not isinstance(dep, int) or isinstance(dep, bool) or dep < 0 or dep >= n or dep == idx:
                return False
            graph[dep].append(idx)
            indegree[idx] += 1
    queue = deque(i for i, d in enumerate(indegree) if d == 0)
    visited = 0
    while queue:
        node = queue.popleft()
        visited += 1
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return visited == n


def validate_plan(raw: Any, employee_ids: set[int]) -> list[dict[str, Any]]:
    if not isinstance(raw, dict):
        raise ValueError("Plan is not a JSON object")
    items = raw.get("tasks")
    if not isinstance(items, list) or not (2 <= len(items) <= 8):
        raise ValueError("Plan must contain between 2 and 8 tasks")
    tasks: list[PlanTask] = []
    for item in items:
        if not isinstance(item, dict):
            raise ValueError("Each task must be a JSON object")
        task = PlanTask.model_validate(item)
        title = task.title.strip()
        if not title or title.lower() in {"todo", "tbd", "task", "placeholder"}:
            raise ValueError("Task title is empty or placeholder")
        task.title = title
        if task.priority.lower() not in VALID_PRIORITIES:
            task.priority = "medium"
        if task.complexity.lower() not in VALID_COMPLEXITIES:
            task.complexity = "medium"
        if task.suggested_employee_id is not None and task.suggested_employee_id not in employee_ids:
            raise ValueError(f"Invalid suggested_employee_id {task.suggested_employee_id}")
        if not isinstance(task.dependencies, list) or any(
            not isinstance(d, int) or isinstance(d, bool) for d in task.dependencies
        ):
            raise ValueError("Task dependencies must be integer indices")
        tasks.append(task)
    if not _is_dag(tasks):
        raise ValueError("Task dependencies contain an invalid index or a cycle")
    return [t.model_dump() for t in tasks]


def _subject_terms(project: ProjectContext) -> list[str]:
    source = " ".join([project.name, project.objective, project.description])
    words = re.findall(r"[A-Za-z][A-Za-z0-9-]{3,}", source.lower())
    counted: dict[str, int] = {}
    for word in words:
        if word in STOP_WORDS:
            continue
        counted[word] = counted.get(word, 0) + 1
    ranked = sorted(counted, key=lambda w: (-counted[w], -len(w), w))
    return ranked[:6]


def _pick_employee(employees: list[dict[str, Any]], department: str, skills: list[str]) -> int | None:
    for emp in employees:
        emp_dept = str(emp.get("department") or "").lower()
        emp_skills = " ".join(
            str(s.get("name") or s.get("skill") or s) if isinstance(s, dict) else str(s)
            for s in (emp.get("skills") or [])
        ).lower()
        if department.lower() in emp_dept and any(s.lower() in emp_skills for s in skills if s):
            return int(emp["id"])
    for emp in employees:
        if department.lower() in str(emp.get("department") or "").lower():
            return int(emp["id"])
    return None


def heuristic_plan(project: ProjectContext, employees: list[dict[str, Any]]) -> tuple[str, list[dict[str, Any]]]:
    """Concrete dependency-aware fallback tailored to the actual project subject."""
    terms = _subject_terms(project)
    subject = ", ".join(terms) if terms else (project.name or "the project")
    headline = truncate(project.objective or project.description or project.name or "project delivery", 220)
    valid_ids = {int(e["id"]) for e in employees if isinstance(e, dict) and e.get("id") is not None}

    templates = [
        {
            "title": f"Requirements and scope analysis: {project.name or subject}",
            "description": f"Analyze the objective ({headline}) and define concrete requirements, constraints, and success criteria for {subject}.",
            "instructions": f"Review the project brief, identify stakeholders and scope for {subject}, and document assumptions and risks. Ground every point in the project description.",
            "deliverable_spec": f"Markdown requirements brief covering objectives, {subject} scope, constraints, and measurable acceptance criteria.",
            "priority": "high",
            "complexity": "medium",
            "required_skills": ["research", "analysis"],
            "suggested_department": "Research",
            "approval_required": False,
        },
        {
            "title": f"Solution design and work breakdown: {project.name or subject}",
            "description": f"Translate the requirements for {subject} into a concrete design, structure, and implementation approach.",
            "instructions": f"Produce a step-by-step design for {subject} consistent with the objective ({headline}) and explicitly note trade-offs.",
            "deliverable_spec": f"Markdown design specification with sections, components, data/flow outline, and implementation sequence for {subject}.",
            "priority": "high",
            "complexity": "high",
            "required_skills": ["design", "architecture", "planning"],
            "suggested_department": "Design",
            "approval_required": False,
        },
        {
            "title": f"Build core deliverables for {project.name or subject}",
            "description": f"Produce the primary work product addressing {subject} according to the approved design and project brief.",
            "instructions": f"Implement the core content or solution for {subject}; use permitted workspace tools to write real files and substantiate claims.",
            "deliverable_spec": f"Substantive Markdown or code/text deliverable implementing {subject} with concrete examples and no placeholders.",
            "priority": "high",
            "complexity": "high",
            "required_skills": ["development", "implementation", "writing"],
            "suggested_department": "Development",
            "approval_required": False,
        },
        {
            "title": f"Quality review and validation of {project.name or subject}",
            "description": f"Independently verify deliverables against the requirements, design, and deliverable specifications for {subject}.",
            "instructions": f"Check completeness, consistency, and evidence in the produced {subject} deliverables and record concrete findings.",
            "deliverable_spec": "Markdown QA report with checklist results, identified gaps, and verification evidence.",
            "priority": "medium",
            "complexity": "medium",
            "required_skills": ["testing", "quality", "review"],
            "suggested_department": "Quality",
            "approval_required": False,
        },
        {
            "title": f"Final consolidation and executive report: {project.name or subject}",
            "description": f"Consolidate verified outputs for {project.name or 'the project'} into an executive-ready delivery package.",
            "instructions": f"Summarize actual completed work on {subject}, reference real output files, and state residual risks and next steps truthfully.",
            "deliverable_spec": "Markdown final delivery report with achievement summary, file manifest, risks, and recommended next steps.",
            "priority": "medium",
            "complexity": "medium",
            "required_skills": ["reporting", "management", "communication"],
            "suggested_department": "Management",
            "approval_required": bool(project.requires_approval),
        },
    ]

    tasks: list[dict[str, Any]] = []
    for idx, template in enumerate(templates):
        emp_id = _pick_employee(
            employees, template["suggested_department"], template["required_skills"]
        )
        task = dict(template)
        task["dependencies"] = [idx - 1] if idx > 0 else []
        task["suggested_employee_id"] = emp_id if emp_id in valid_ids else None
        tasks.append(task)
    summary = (
        "Heuristic fallback plan (AI Manager model unavailable or returned invalid JSON): "
        f"5 dependency-ordered tasks derived from the project objective for {subject}."
    )
    return summary, tasks


class ManagerPlanner:
    """Uses the configured model for compact JSON planning with one repair attempt."""

    def __init__(self, router: ModelRouter, usage_list: list[dict[str, Any]] | None = None) -> None:
        self.router = router
        self.usage = usage_list if usage_list is not None else []

    @staticmethod
    def _build_prompt(
        project: ProjectContext,
        employees: list[dict[str, Any]],
        constraints: dict[str, Any],
    ) -> str:
        roster = []
        for emp in employees[:16]:
            if not isinstance(emp, dict):
                continue
            skills = emp.get("skills") or []
            skill_names = [
                str(s.get("name") or s.get("skill") or s) if isinstance(s, dict) else str(s)
                for s in skills
            ][:6]
            roster.append(
                f"{emp.get('id')}:{truncate(emp.get('name', ''), 30)}/"
                f"{truncate(emp.get('designation', ''), 30)}/"
                f"{truncate(emp.get('department', ''), 24)}/"
                f"skills={truncate(','.join(skill_names), 90)}"
            )
        return truncate(
            "\n".join(
                [
                    "You are the AI Manager. Return ONLY compact valid JSON: "
                    '{"plan_summary":"...","tasks":[{'
                    '"title","description","instructions","deliverable_spec",'
                    '"priority","complexity","required_skills":[],"suggested_department",'
                    '"suggested_employee_id":null|int,"dependencies":[int],"approval_required":bool}]}',
                    "Create 3 to 7 concrete, dependency-ordered tasks (zero-based dependency indices, no cycles). "
                    "Suggested employee ids must come from the roster or be null.",
                    f"Project #{project.id}: {truncate(project.name, 140)} | priority={project.priority} | classification={project.data_classification}",
                    f"Objective: {truncate(project.objective, 450)}",
                    f"Description: {truncate(project.description, 450)}",
                    f"Constraints: {truncate(constraints, 300)}",
                    "Employee roster (id:name/designation/department/skills):",
                    "\n".join(roster),
                ]
            ),
            6000,
        )

    async def plan(
        self,
        project: ProjectContext,
        employees: list[dict[str, Any]],
        candidates: list[ModelCandidate],
        routing: RoutingContext,
        constraints: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        employee_ids = {
            int(e["id"]) for e in employees if isinstance(e, dict) and e.get("id") is not None
        }
        prompt = self._build_prompt(project, employees, constraints or {})
        messages: list[dict[str, Any]] = [
            {
                "role": "system",
                "content": "You are an AI Manager producing compact valid JSON plans only. No commentary outside JSON.",
            },
            {"role": "user", "content": prompt},
        ]
        last_error = ""
        last_output = ""
        for attempt in range(2):
            try:
                response = await self.router.chat(
                    messages,
                    candidates,
                    routing,
                    usage_list=self.usage,
                    num_predict=1000,
                    temperature=0.2,
                )
                last_output = response.content or ""
                parsed = extract_json(last_output, dict)
                if parsed is None:
                    raise ValueError("Model output did not contain a valid JSON object")
                tasks = validate_plan(parsed, employee_ids)
                plan_summary = str(parsed.get("plan_summary") or "").strip() or (
                    f"AI Manager plan with {len(tasks)} dependency-ordered tasks for {project.name}"
                )
                return {
                    "project_id": project.id,
                    "plan_summary": plan_summary,
                    "tasks": tasks,
                    "fallback_used": False,
                    "model_calls": list(self.usage),
                }
            except Exception as exc:
                last_error = str(exc)
                logger.info("Manager plan attempt %s failed: %s", attempt + 1, truncate(last_error, 200))
                if attempt == 0:
                    messages.append({"role": "assistant", "content": truncate(last_output, 700)})
                    messages.append(
                        {
                            "role": "user",
                            "content": truncate(
                                "Your previous output failed validation: "
                                f"{last_error}. Return ONLY a corrected compact JSON object with 3-7 tasks, "
                                "zero-based acyclic dependencies, and valid employee ids or null.",
                                1400,
                            ),
                        }
                    )
        summary, tasks = heuristic_plan(project, employees)
        return {
            "project_id": project.id,
            "plan_summary": summary,
            "tasks": tasks,
            "fallback_used": True,
            "model_calls": list(self.usage),
        }
