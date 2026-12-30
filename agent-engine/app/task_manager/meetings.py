"""Real turn-by-turn multi-agent meetings with grounded summaries and action items."""
from __future__ import annotations

import re
from typing import Any

from app.model_router.router import ModelRouter
from app.models.json_utils import extract_json, truncate
from app.models.prompts import build_agent_system_prompt
from app.models.types import (
    AgentContext,
    ModelCandidate,
    ProjectContext,
    RoutingContext,
)

ACTION_CUE_RE = re.compile(
    r"(?i)\b(will|should|need to|needs to|action|assign|follow[- ]?up|deliver|prepare|draft|complete|own)\b"
)


def _heuristic_summary(
    topic: str,
    turns: list[dict[str, Any]],
    participants: list[AgentContext],
) -> tuple[str, list[dict[str, Any]]]:
    statements = [
        f"{t['speaker_name']} ({t['role']}): {truncate(t['content'].splitlines()[0], 240)}"
        for t in turns
        if t.get("content")
    ]
    summary = (
        f"Structured fallback summary (no model summary available) of meeting on '{topic}': "
        + (" | ".join(statements[:8]) if statements else "No substantive statements recorded.")
    )
    action_items: list[dict[str, Any]] = []
    for turn in turns:
        content = str(turn.get("content") or "")
        for sentence in re.split(r"(?<=[.!?])\s+|\n", content):
            sentence = sentence.strip(" -*•\t")
            if len(sentence) < 20 or not ACTION_CUE_RE.search(sentence):
                continue
            assignee = next(
                (
                    p.id
                    for p in participants
                    if p.name and p.name.lower() in sentence.lower()
                ),
                turn.get("agent_id"),
            )
            action_items.append(
                {
                    "title": truncate(sentence, 140),
                    "description": truncate(sentence, 500),
                    "suggested_assignee_id": assignee,
                }
            )
            if len(action_items) >= 8:
                break
        if len(action_items) >= 8:
            break
    if not action_items:
        action_items.append(
            {
                "title": "Review meeting statements and decide follow-up owners",
                "description": "No explicit action statements were detected in the transcript.",
                "suggested_assignee_id": participants[0].id if participants else None,
            }
        )
    return summary, action_items


class MeetingRunner:
    def __init__(self, router: ModelRouter, usage_list: list[dict[str, Any]] | None = None) -> None:
        self.router = router
        self.usage = usage_list if usage_list is not None else []

    async def run(
        self,
        meeting_id: int,
        topic: str,
        project: ProjectContext | None,
        participants: list[AgentContext],
        candidates: list[ModelCandidate],
        routing: RoutingContext,
        max_rounds: int = 1,
    ) -> dict[str, Any]:
        rounds = max(1, min(3, int(max_rounds or 1)))
        turns: list[dict[str, Any]] = []
        if not participants:
            return {
                "turns": [],
                "summary": f"Meeting {meeting_id} had no participants; no discussion occurred.",
                "action_items": [],
            }
        for rnd in range(rounds):
            for participant in participants:
                system_prompt = build_agent_system_prompt(participant, project)
                prior = "\n".join(
                    f"{t['speaker_name']}: {truncate(t['content'], 450)}" for t in turns[-10:]
                )
                user_prompt = truncate(
                    "\n".join(
                        [
                            f"Meeting #{meeting_id}, round {rnd + 1}/{rounds}. Topic: {truncate(topic, 600)}",
                            f"Project context: {project.name if project else 'General office discussion'}",
                            "Prior statements:" if prior else "You are the first speaker.",
                            prior,
                            "Contribute your role-specific perspective concisely (2-5 sentences), "
                            "respond to the previous speaker where relevant, and state concrete next actions if any. "
                            "Do not claim actions you have not performed.",
                        ]
                    ),
                    4200,
                )
                response = await self.router.chat(
                    [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    candidates,
                    routing,
                    usage_list=self.usage,
                    num_predict=550,
                    temperature=0.5,
                    employee_preference=participant.routing_policy,
                    assigned_model=participant.assigned_model or participant.preferred_model,
                    agent_allows_cloud=bool(routing.allow_cloud),
                )
                content = (response.content or "").strip()
                if not content:
                    from app.model_router.router import ModelRoutingError

                    raise ModelRoutingError(
                        f"Participant {participant.name} returned empty meeting content"
                    )
                turns.append(
                    {
                        "agent_id": participant.id,
                        "speaker_name": participant.name or f"Agent {participant.id}",
                        "role": participant.designation or participant.department or "Participant",
                        "content": content,
                        "message_type": "meeting",
                    }
                )

        transcript = "\n".join(
            f"{t['speaker_name']} ({t['role']}): {truncate(t['content'], 600)}" for t in turns
        )
        summary_ok = False
        try:
            response = await self.router.chat(
                [
                    {
                        "role": "system",
                        "content": "Summarize meeting transcripts factually. Return compact JSON only.",
                    },
                    {
                        "role": "user",
                        "content": truncate(
                            "Return ONLY JSON: "
                            '{"summary":"...","action_items":[{"title":"...","description":"...",'
                            '"suggested_assignee_id":null|int}]}. '
                            f"Meeting #{meeting_id} topic: {truncate(topic, 400)}\n"
                            f"Transcript:\n{transcript}",
                            9000,
                        ),
                    },
                ],
                candidates,
                routing,
                usage_list=self.usage,
                num_predict=700,
                temperature=0.2,
            )
            parsed = extract_json(response.content, dict)
            if not isinstance(parsed, dict) or not str(parsed.get("summary") or "").strip():
                raise ValueError("Meeting summary JSON invalid")
            valid_ids = {p.id for p in participants}
            items: list[dict[str, Any]] = []
            for item in (parsed.get("action_items") or [])[:12]:
                if not isinstance(item, dict):
                    continue
                assignee = item.get("suggested_assignee_id")
                try:
                    assignee = int(assignee) if assignee is not None else None
                except (TypeError, ValueError):
                    assignee = None
                items.append(
                    {
                        "title": truncate(item.get("title") or "Follow-up action", 160),
                        "description": truncate(item.get("description") or "", 500),
                        "suggested_assignee_id": assignee if assignee in valid_ids else None,
                    }
                )
            summary_ok = True
            summary = str(parsed["summary"]).strip()
            action_items = items
        except Exception:
            summary, action_items = _heuristic_summary(topic, turns, participants)
        return {
            "turns": turns,
            "summary": summary,
            "action_items": action_items,
            "summary_fallback": not summary_ok,
        }
