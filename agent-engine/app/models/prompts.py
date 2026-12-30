"""Bounded prompt builders for role-specific agent execution and collaboration."""
from __future__ import annotations

from typing import Any

from app.models.json_utils import truncate
from app.models.types import AgentContext, ProjectContext, TaskContext


def _personality_line(personality: dict[str, Any]) -> str:
    if not isinstance(personality, dict) or not personality:
        return ""
    parts: list[str] = []
    for key in ("traits", "tone", "communication_style", "work_style"):
        value = personality.get(key)
        if isinstance(value, (list, tuple)):
            value = ", ".join(str(v) for v in value[:6])
        if value:
            parts.append(f"{key}: {truncate(value, 160)}")
    return "; ".join(parts)


def build_agent_system_prompt(
    agent: AgentContext,
    project: ProjectContext | None = None,
    peer_roster: list[dict[str, Any]] | None = None,
) -> str:
    """Compose a bounded identity + context system prompt."""
    lines: list[str] = [
        "You are an employee in an AI Virtual Office. Be truthful, concrete, and concise.",
        f"Identity: {agent.name or 'Agent'} | {agent.designation or 'Employee'} | "
        f"Department: {agent.department or 'General'} | Employee code: {agent.employee_code or 'n/a'}",
    ]
    if agent.description:
        lines.append(f"Role description: {truncate(agent.description, 500)}")
    if agent.system_prompt:
        lines.append(f"Role instructions: {truncate(agent.system_prompt, 1800)}")
    personality = _personality_line(agent.personality)
    if personality:
        lines.append(f"Personality: {personality}")
    skills = agent.skill_names()
    if skills:
        lines.append(f"Skills: {truncate(', '.join(skills[:12]), 350)}")
    if agent.allowed_tools:
        lines.append(f"Permitted tools: {truncate(', '.join(agent.allowed_tools[:20]), 400)}")
    if project is not None:
        lines.append(
            f"Project: {truncate(project.name, 160)} (id={project.id}, "
            f"priority={project.priority}, classification={project.data_classification}, "
            f"allow_cloud={project.allow_cloud})"
        )
        if project.objective:
            lines.append(f"Objective: {truncate(project.objective, 600)}")
        if project.description:
            lines.append(f"Description: {truncate(project.description, 600)}")
        if project.deadline:
            lines.append(f"Deadline: {truncate(project.deadline, 60)}")
    if peer_roster:
        peers = []
        for peer in peer_roster[:20]:
            if not isinstance(peer, dict):
                continue
            peers.append(
                f"id={peer.get('id')}: {truncate(peer.get('name', ''), 60)} "
                f"({truncate(peer.get('designation', ''), 60)}, "
                f"{truncate(peer.get('department', ''), 60)})"
            )
        if peers:
            lines.append("Colleagues: " + " | ".join(peers))
    text = "\n".join(lines)
    return truncate(text, 4800)


def build_execution_user_prompt(
    agent: AgentContext,
    task: TaskContext,
    project: ProjectContext | None,
    memory_context: str = "",
    constraints: dict[str, Any] | None = None,
) -> str:
    lines: list[str] = [
        "Complete the following task honestly using permitted tools when they help.",
        f"Task #{task.id}: {truncate(task.title, 240)}",
        f"Task description: {truncate(task.description, 1000)}",
    ]
    if task.instructions:
        lines.append(f"Instructions: {truncate(task.instructions, 1200)}")
    if task.deliverable_spec:
        lines.append(f"Deliverable specification: {truncate(task.deliverable_spec, 800)}")
    lines.append(
        f"Priority: {task.priority}; Complexity: {task.complexity}; Status: {task.status}"
    )
    if task.metadata:
        lines.append(f"Task metadata: {truncate(task.metadata, 600)}")
    if project is not None:
        lines.append(
            f"Project constraints: classification={project.data_classification}; "
            f"cloud_allowed={project.allow_cloud}; requires_approval={project.requires_approval}"
        )
    if constraints:
        lines.append(f"Additional constraints: {truncate(constraints, 600)}")
    if memory_context:
        lines.append(f"Relevant memory: {truncate(memory_context, 900)}")
    lines.append("")
    lines.append(
        "You may call permitted tools to research or write real files. "
        "When finished, respond with a single JSON object (no extra commentary) shaped as: "
        '{"summary":"...","deliverables":[{"name":"report.md","content":"full Markdown content","type":"markdown"}],'
        '"communications":[{"receiver_id":123,"message_type":"info_request","message":"..."}]}. '
        "If you cannot emit valid JSON, write substantial Markdown prose instead. "
        "Never fabricate results, tool outputs, or finished work."
    )
    return truncate("\n".join(lines), 5800)


def format_memory(memory: list[dict[str, Any]], limit: int = 4, max_chars: int = 1200) -> str:
    if not memory:
        return ""
    entries: list[str] = []
    for item in memory[-limit:]:
        if not isinstance(item, dict):
            continue
        content = item.get("content") or item.get("summary") or item.get("value") or ""
        if content:
            label = item.get("key") or item.get("type") or "note"
            entries.append(f"[{truncate(label, 40)}] {truncate(content, 260)}")
    return truncate("; ".join(entries), max_chars)


def format_peer_roster(peers: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Expose only safe identity fields for peer context."""
    safe: list[dict[str, Any]] = []
    for peer in peers:
        if not isinstance(peer, dict):
            continue
        safe.append(
            {
                "id": peer.get("id"),
                "name": peer.get("name", ""),
                "designation": peer.get("designation", ""),
                "department": peer.get("department", ""),
            }
        )
    return safe
