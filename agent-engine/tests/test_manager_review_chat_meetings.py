"""Manager planning, reviews, grounded chat, meetings, and CEO report compilation."""
from __future__ import annotations

import json
from typing import Any

import httpx

from tests.conftest import local_candidate, ollama_json

EMPLOYEES = [
    {"id": 1, "name": "Alice Manager", "designation": "AI Manager", "department": "Management",
     "skills": ["planning", "reporting"]},
    {"id": 2, "name": "Bob Researcher", "designation": "Research Analyst", "department": "Research",
     "skills": ["research", "analysis"]},
    {"id": 3, "name": "Cara Designer", "designation": "UI Designer", "department": "Design",
     "skills": ["design", "ui"]},
    {"id": 4, "name": "Dan Developer", "designation": "Software Engineer", "department": "Development",
     "skills": ["development", "python"]},
    {"id": 5, "name": "Eve QA", "designation": "QA Engineer", "department": "Quality",
     "skills": ["testing", "quality"]},
]

PROJECT = {
    "id": 8,
    "name": "Customer Portal Modernization",
    "objective": "Redesign the customer onboarding portal to reduce drop-off and improve accessibility",
    "description": "Audit current flows, design accessible screens, implement changes and validate with QA",
    "priority": "high",
    "data_classification": "internal",
}

AGENT = {
    "id": 2,
    "name": "Bob Researcher",
    "designation": "Research Analyst",
    "department": "Research",
    "system_prompt": "You are a rigorous research analyst.",
    "skills": ["research", "analysis"],
    "allowed_tools": ["report_create"],
}


def valid_plan() -> str:
    return json.dumps(
        {
            "plan_summary": "Four-task modernization plan",
            "tasks": [
                {"title": "Audit onboarding flows", "description": "Map current steps",
                 "instructions": "Document drop-off points", "deliverable_spec": "Audit brief",
                 "priority": "high", "complexity": "medium", "required_skills": ["research"],
                 "suggested_department": "Research", "suggested_employee_id": 2,
                 "dependencies": [], "approval_required": False},
                {"title": "Design accessible wireframes", "description": "Improve flow",
                 "instructions": "Create WCAG-compliant screens", "deliverable_spec": "UI spec",
                 "priority": "high", "complexity": "high", "required_skills": ["design"],
                 "suggested_department": "Design", "suggested_employee_id": 3,
                 "dependencies": [0], "approval_required": False},
                {"title": "Implement portal updates", "description": "Build screens",
                 "instructions": "Implement the designed flow", "deliverable_spec": "Code and docs",
                 "priority": "high", "complexity": "high", "required_skills": ["development"],
                 "suggested_department": "Development", "suggested_employee_id": 4,
                 "dependencies": [1], "approval_required": False},
                {"title": "Validate with QA and report", "description": "Verify changes",
                 "instructions": "Run checks and compile findings", "deliverable_spec": "QA report",
                 "priority": "medium", "complexity": "medium", "required_skills": ["testing"],
                 "suggested_department": "Quality", "suggested_employee_id": 5,
                 "dependencies": [2], "approval_required": True},
            ],
        }
    )


def plan_body(handler):
    return {
        "project": PROJECT,
        "employees": EMPLOYEES,
        "model_candidates": [local_candidate()],
        "routing": {"strategy": "local_first"},
        "_handler": handler,
    }


def test_manager_plan_valid_json(client, auth_headers, patch_engine):
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(valid_plan())))
    body = plan_body(None)
    resp = client.post("/v1/manager/plan", headers=auth_headers, json=body)
    assert resp.status_code == 200
    data = resp.json()
    assert data["fallback_used"] is False
    assert data["project_id"] == 8
    assert len(data["tasks"]) == 4
    assert data["tasks"][1]["dependencies"] == [0]
    assert data["model_calls"][0]["status"] == "success"


def test_manager_plan_repairs_invalid_first_response(client, auth_headers, patch_engine):
    calls = {"n": 0}

    def handler(req: httpx.Request) -> httpx.Response:
        calls["n"] += 1
        if calls["n"] == 1:
            return httpx.Response(200, json=ollama_json("Here is the plan: {not valid json"))
        return httpx.Response(200, json=ollama_json(f"```json\n{valid_plan()}\n```"))

    patch_engine(handler)
    resp = client.post("/v1/manager/plan", headers=auth_headers, json=plan_body(None))
    assert resp.status_code == 200
    assert resp.json()["fallback_used"] is False
    assert len(resp.json()["tasks"]) == 4
    assert calls["n"] == 2


def test_manager_plan_fallback_tailored_to_project_subject(client, auth_headers, patch_engine):
    patch_engine(lambda req: httpx.Response(500, text="model down"))
    resp = client.post("/v1/manager/plan", headers=auth_headers, json=plan_body(None))
    assert resp.status_code == 200
    data = resp.json()
    assert data["fallback_used"] is True
    titles = " ".join(t["title"] for t in data["tasks"])
    assert "Customer Portal Modernization" in titles
    assert "onboarding" in " ".join(t["description"] for t in data["tasks"]).lower()
    assert [t["dependencies"] for t in data["tasks"]] == [[], [0], [1], [2], [3]]
    assert all(t["suggested_employee_id"] in {1, 2, 3, 4, 5} for t in data["tasks"])


def test_manager_plan_rejects_cycle_and_uses_fallback(client, auth_headers, patch_engine):
    plan = json.loads(valid_plan())
    plan["tasks"][0]["dependencies"] = [1]
    plan["tasks"][1]["dependencies"] = [0]
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(json.dumps(plan))))
    resp = client.post("/v1/manager/plan", headers=auth_headers, json=plan_body(None))
    assert resp.status_code == 200
    assert resp.json()["fallback_used"] is True


def test_manager_plan_rejects_invalid_employee_id(client, auth_headers, patch_engine):
    plan = json.loads(valid_plan())
    plan["tasks"][0]["suggested_employee_id"] = 999
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(json.dumps(plan))))
    resp = client.post("/v1/manager/plan", headers=auth_headers, json=plan_body(None))
    assert resp.json()["fallback_used"] is True


def review_body(deliverables: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    return {
        "reviewer": {**AGENT, "id": 5, "name": "Eve QA", "designation": "QA Engineer", "department": "Quality"},
        "task": {
            "id": 12, "title": "Write onboarding analysis",
            "description": "Analyze onboarding drop-off",
            "instructions": "Cite evidence",
            "deliverable_spec": "Markdown brief with findings and recommendations",
            "project_id": 8,
        },
        "project": PROJECT,
        "deliverables": deliverables if deliverables is not None else [
            {
                "name": "brief.md", "type": "markdown", "size": 320,
                "content": "# Onboarding Findings\n\nDrop-off peaks at step 3 due to confusing form validation. "
                           "Recommendations: simplify fields and add inline validation hints.",
            }
        ],
        "model_candidates": [local_candidate()],
        "routing": {"strategy": "local_first"},
    }


def test_review_model_valid_json(client, auth_headers, patch_engine):
    review = json.dumps(
        {
            "approved": True, "score": 91, "feedback": "Evidence-based and covers the spec.",
            "criteria_results": [
                {"criterion": "Evidence", "passed": True, "note": "Concrete step-3 finding"},
                {"criterion": "Spec coverage", "passed": True, "note": "Findings and recommendations present"},
            ],
        }
    )
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(review)))
    resp = client.post("/v1/reviews", headers=auth_headers, json=review_body())
    assert resp.status_code == 200
    data = resp.json()
    assert data["approved"] is True and data["score"] == 91
    assert len(data["criteria_results"]) == 2
    assert data["fallback_used"] is False


def test_review_fallback_rejects_placeholder_content(client, auth_headers, patch_engine):
    patch_engine(lambda req: httpx.Response(500, text="offline"))
    body = review_body([{"name": "brief.md", "content": "TODO: add findings later"}])
    resp = client.post("/v1/reviews", headers=auth_headers, json=body)
    data = resp.json()
    assert data["approved"] is False
    assert data["fallback_used"] is True
    assert "Heuristic fallback" in data["feedback"]


def test_review_fallback_evaluates_real_content_and_spec_keywords(client, auth_headers, patch_engine):
    patch_engine(lambda req: httpx.Response(200, json=ollama_json("not json")))
    resp = client.post("/v1/reviews", headers=auth_headers, json=review_body())
    data = resp.json()
    assert data["fallback_used"] is True
    assert "findings" in data["feedback"].lower() or "content" in data["feedback"].lower()
    assert any("specification" in c["criterion"].lower() for c in data["criteria_results"])


def test_chat_grounded_in_identity_project_and_history(client, auth_headers, patch_engine):
    seen: dict[str, Any] = {}

    def handler(req: httpx.Request) -> httpx.Response:
        body = json.loads(req.content)
        seen["messages"] = body["messages"]
        return httpx.Response(200, json=ollama_json("Based on the portal brief, the top risk is onboarding drop-off."))

    patch_engine(handler)
    resp = client.post(
        "/v1/chat",
        headers=auth_headers,
        json={
            "agent": AGENT,
            "project": PROJECT,
            "messages": [{"role": "user", "content": "What did we study yesterday?"},
                         {"role": "assistant", "content": "We reviewed onboarding metrics."}],
            "message": "What is the top risk?",
            "model_candidates": [local_candidate()],
            "routing": {"strategy": "local_first"},
        },
    )
    assert resp.status_code == 200
    assert "onboarding drop-off" in resp.json()["reply"]
    system = seen["messages"][0]["content"]
    assert "Bob Researcher" in system and "Customer Portal Modernization" in system
    assert "We reviewed onboarding metrics" in seen["messages"][2]["content"]


def test_chat_empty_model_reply_returns_502(client, auth_headers, patch_engine):
    patch_engine(lambda req: httpx.Response(200, json=ollama_json("")))
    resp = client.post(
        "/v1/chat",
        headers=auth_headers,
        json={"agent": AGENT, "message": "Hi", "model_candidates": [local_candidate()],
              "routing": {"strategy": "local_first"}},
    )
    assert resp.status_code == 502


def test_manager_report_model_references_real_files(client, auth_headers, patch_engine):
    report = json.dumps(
        {
            "summary": "Modernization delivered with verified onboarding analysis.",
            "report_markdown": "# Final Report\nCompleted onboarding analysis (`brief.md`, 320 bytes).",
            "key_achievements": ["Completed onboarding analysis brief"],
            "risks": ["QA sign-off pending"],
            "next_steps": ["Approve final delivery"],
        }
    )
    patch_engine(lambda req: httpx.Response(200, json=ollama_json(report)))
    resp = client.post(
        "/v1/manager/report",
        headers=auth_headers,
        json={
            "project": PROJECT,
            "completed_tasks": [{"id": 12, "title": "Write onboarding analysis", "status": "COMPLETED",
                                 "result_summary": "Documented step-3 drop-off"}],
            "deliverables": [{"name": "brief.md", "path": "project-files/8/task-12/brief.md", "size": 320}],
            "model_candidates": [local_candidate()],
            "routing": {"strategy": "local_first"},
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["fallback_used"] is False
    assert "brief.md" in data["report_markdown"]
    assert data["key_achievements"]


def test_manager_report_fallback_compiles_real_tasks(client, auth_headers, patch_engine):
    patch_engine(lambda req: httpx.Response(500, text="offline"))
    resp = client.post(
        "/v1/manager/report",
        headers=auth_headers,
        json={
            "project": PROJECT,
            "completed_tasks": [{"id": 12, "title": "Write onboarding analysis", "status": "COMPLETED",
                                 "result_summary": "Documented step-3 drop-off"}],
            "deliverables": [{"name": "brief.md", "path": "project-files/8/task-12/brief.md", "size": 320}],
            "model_candidates": [local_candidate()],
            "routing": {"strategy": "local_first"},
        },
    )
    data = resp.json()
    assert data["fallback_used"] is True
    assert "Heuristic fallback" in data["summary"]
    assert "Documented step-3 drop-off" in data["report_markdown"]
    assert "project-files/8/task-12/brief.md" in data["report_markdown"]


def test_meeting_runs_real_turn_by_turn_discussion(client, auth_headers, patch_engine):
    seen_prompts: list[str] = []

    def handler(req: httpx.Request) -> httpx.Response:
        body = json.loads(req.content)
        prompt = body["messages"][-1]["content"]
        seen_prompts.append(prompt)
        if '"summary"' in prompt:
            return httpx.Response(
                200,
                json=ollama_json(
                    json.dumps(
                        {
                            "summary": "Team agreed to prioritize onboarding validation.",
                            "action_items": [
                                {"title": "Prepare QA checklist", "description": "Eve QA will prepare QA checklist",
                                 "suggested_assignee_id": 5}
                            ],
                        }
                    )
                ),
            )
        return httpx.Response(200, json=ollama_json("I recommend validating the onboarding flow with real users."))

    patch_engine(handler)
    resp = client.post(
        "/v1/meetings/run",
        headers=auth_headers,
        json={
            "meeting_id": 3,
            "topic": "Prioritize onboarding portal improvements",
            "project": PROJECT,
            "participants": [
                {**AGENT, "id": 2, "name": "Bob Researcher"},
                {**AGENT, "id": 5, "name": "Eve QA", "designation": "QA Engineer", "department": "Quality"},
            ],
            "model_candidates": [local_candidate()],
            "routing": {"strategy": "local_first"},
            "max_rounds": 2,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["turns"]) == 4  # 2 participants x 2 rounds
    assert [t["agent_id"] for t in data["turns"]] == [2, 5, 2, 5]
    assert all(t["message_type"] == "meeting" and t["content"] for t in data["turns"])
    assert "Bob Researcher:" in seen_prompts[1]
    assert "Team agreed" in data["summary"]
    assert data["action_items"][0]["suggested_assignee_id"] == 5


def test_meeting_summary_fallback_extracts_real_action_statements(client, auth_headers, patch_engine):
    def handler(req: httpx.Request) -> httpx.Response:
        body = json.loads(req.content)
        prompt = body["messages"][-1]["content"]
        if '"summary"' in prompt:
            return httpx.Response(500, text="summary model failed")
        return httpx.Response(200, json=ollama_json("I will prepare the accessibility checklist by Friday."))

    patch_engine(handler)
    resp = client.post(
        "/v1/meetings/run",
        headers=auth_headers,
        json={
            "meeting_id": 4,
            "topic": "Accessibility follow-up",
            "participants": [{**AGENT, "id": 2, "name": "Bob Researcher"}],
            "model_candidates": [local_candidate()],
            "routing": {"strategy": "local_first"},
            "max_rounds": 9,  # clamped to 3
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["turns"]) == 3
    assert data["summary_fallback"] is True
    assert "accessibility checklist" in data["summary"].lower() or "Bob Researcher" in data["summary"]
    assert data["action_items"]
