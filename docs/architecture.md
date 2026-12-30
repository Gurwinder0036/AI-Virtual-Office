# AI Virtual Office — Architecture

## System overview

AI Virtual Office is a modular monorepo with three independently deployable application tiers and shared persistent infrastructure.

- **Laravel 12 control plane (`backend/`)** — source of truth for authentication, RBAC, employees, departments, projects, persistent task state machine, approvals, meetings, office positions, communication records, audit logs, provider secrets, queue dispatch, and Reverb broadcasts. MySQL/MariaDB is the authoritative store. Laravel Queue workers execute orchestration jobs without an open browser. Laravel Reverb provides WebSockets on a private `office` channel.
- **Python 3 / FastAPI agent runtime (`agent-engine/`)** — stateless-HTTP / stateful-execution AI runtime. Runs isolated agent execution lifecycles, AI Manager planning, QA/Manager reviews, CEO/agent chat, multi-agent meetings, AI-to-AI communication actions, permission-checked tools, memory context, and hybrid model routing. It never writes Laravel tables directly; it uses authenticated server-to-server callbacks.
- **Three.js frontend (`frontend/`)** — Bootstrap 5 SaaS SPA and interactive isometric 3D office. Uses Laravel Sanctum bearer authentication, Laravel Echo / Pusher protocol against Reverb, A* obstacle-aware movement, procedural articulated avatars with optional GLB loading, and REST state reconciliation after reconnects. Source stays in `frontend/`; esbuild outputs static assets into `backend/public/assets/office/`, which Laravel serves.

## Background execution and lifecycle

1. CEO authenticates (`POST /api/auth/login`, rate-limited, returns a Sanctum token) and creates a project. Project creation optionally dispatches `PlanProjectJob` onto Redis-backed Laravel Queue.
2. `PlanProjectJob` calls Python `POST /v1/manager/plan` with project details and candidate employee summaries. AI Manager produces a validated structured DAG of subtasks, dependencies, role/skills, priorities, complexity, and deliverable specifications. Laravel validates cycles and persists tasks transactionally, then assigns suitable available employees.
3. `TaskDispatcher` schedules ready `ASSIGNED` tasks only when dependencies are `COMPLETED` and target agents are available. Per-agent locks and a database state transition service prevent conflicting assignments and illegal transitions.
4. `ExecuteTaskJob` records an `agent_sessions` row, moves task through `ACCEPTED` to `IN_PROGRESS`, emits movement and status events, and calls Python `POST /v1/executions`.
5. Python validates permissions, builds agent context/memory and allowed tools, selects a provider through the Model Router, and runs the agent lifecycle with an `asyncio` semaphore and per-agent lock. Every model call and tool call has a timeout. Workspace paths are confined to project/agent workspace directories; `.env`, secrets, path traversal, private-network SSRF, shell execution, and unapproved destructive actions are blocked.
6. Python reports progress, messages, tool executions, usage, and final output through HMAC-like shared-token protected internal endpoints (`X-Internal-Token`). API keys and secrets are redacted from logs and never returned by browser APIs.
7. Validated, non-empty deliverables are saved on disk under `storage/project-files/{project_id}/task-{task_id}/` and metadata/results in MySQL. Completion from execution transitions a task to `REVIEW`, not directly to `COMPLETED`.
8. A queued review job asks an independent QA/Reviewer or Manager agent (Python `POST /v1/reviews`) to assess concrete deliverables against instructions. Approval transitions to `COMPLETED`; rejection transitions to `REWORK` (retry within `max_retries`) or `FAILED`. Tasks flagged `approval_required` or high-risk actions also create an `approvals` record requiring CEO decision.
9. When all project tasks are `COMPLETED`, Laravel compiles verified deliverables into a project report and creates a `project_delivery` approval. The project is `REVIEW` until the CEO approves (`COMPLETED`) or rejects (`REWORK`/feedback). Downstream tasks only start after prerequisites complete.

## Persistent task state machine

`CREATED`, `ASSIGNED`, `ACCEPTED`, `IN_PROGRESS`, `BLOCKED`, `REVIEW`, `REWORK`, `COMPLETED`, `FAILED`, `CANCELLED`.

Allowed transitions are enforced centrally and logged in `task_transitions` and `activity_logs`. Transitions into `IN_PROGRESS` require dependencies completed; transitions into `REVIEW` require non-empty validated deliverables/summary; transitions into `COMPLETED` require a successful review or CEO approval. Retries increment `retry_count` and only occur within policy.

## Model routing and confidentiality

Providers:

- Ollama native `/api/chat` and `/api/tags` (default `http://127.0.0.1:11434`, local default model `llama3.2:3b`).
- OpenAI-compatible `/chat/completions` adapters for OpenAI, Groq, Together, Mistral, OpenRouter, and custom compatible base URLs.

Routing strategies: `local_first`, `cloud_first`, `cost_optimized`, `performance_optimized`, `manual`. Router evaluates complexity, employee preferred model/policy, provider health, timeout/retry, fallback policy, and cost. Every call records prompt/completion tokens, latency, local flag, and estimated cost in `model_usage`.

API keys are encrypted at rest with Laravel `Crypt` in `ai_models.api_key_encrypted`, hidden from serialization, decrypted only for loopback server-to-server execution payloads, and never sent to browser responses or logs. Cloud use requires project/agent permission. Confidential files (`data_classification = confidential`) are never sent to cloud unless CEO explicitly enables `allow_confidential_cloud`; otherwise local providers only. Provider errors trigger retries and permitted fallbacks; if no provider succeeds, execution fails honestly with the error.

## Tools and security

Tools are granted per agent in `agent_tools`. Every invocation is checked in Python and logged in `tool_executions` (arguments redacted). Workspaces are confined under `storage/agent-workspaces` and `storage/project-files`. Command tools execute fixed allowlisted executables and argument schemas without `shell=True`, with small timeouts and output caps. Web fetch blocks non-HTTP schemes and private/loopback/link-local resolved addresses (SSRF). High-risk actions (`external_publish`, `production_deploy`, `destructive_action`, `git_push`) create an approval request instead of executing directly.

Laravel uses Sanctum bearer tokens, role middleware (`ceo`, `administrator`), Form Request validation, model policies/ownership checks, throttling (`api`, strict login), CSRF on web routes, private Reverb channel authorization, secure MIME/extension/size-checked uploads outside public root, DB transactions and row locks, failed job handling and retry policies, and audit activity logs. Administrator can manage departments/agents/settings and view logs, but CEO-only functions include projects, task approvals, AI provider configuration, execution control, analytics/reports, and final project approval.

## Real-time office and movement

All required WebSocket event names are broadcast on private channel `office` (`Echo.private('office').listen('.agent.status_changed', ...)` etc.). `OfficeEventService` persists each event in `office_events` and updates `agents` position/status/animation fields before dispatching `OfficeBroadcast` (`ShouldBroadcast`). Broadcast event names are exact (`agent.online`, `agent.offline`, `agent.status_changed`, `agent.movement_started`, `agent.movement_completed`, `agent.task_assigned`, `agent.task_started`, `agent.task_progress`, `agent.task_completed`, `agent.task_failed`, `agent.message_received`, `meeting.started`, `meeting.ended`, `approval.required`). On reconnect Echo triggers a full REST snapshot sync (`/api/office/positions`, `/api/tasks`, `/api/dashboard`, `/api/projects`).

Positions come from backend `office_locations` and `agents`. Workstation records hold the avatar standing/seated point and a `desk_offset` / obstacle footprint for rendering. A* grid navigation uses `office_locations` obstacles and layout bounds to avoid desks, tables, and walls. Backend events specify destinations and target activity; frontend never randomly walks idle employees. Movement interpolation and position reconciliation use server timestamps and `/api/office/movement-completed` confirmations. Meetings move selected employees to `meeting_seat` locations and run real turn-by-turn model discussions in Python.

## Ten office zones

1. Reception
2. Management department
3. Research department
4. Development department
5. Design department
6. Marketing department
7. QA department (Quality)
8. Operations department (includes an infrastructure technical wing for Infrastructure department desks)
9. Meeting room
10. Break room

Optional GLTF/GLB assets are supported in avatar loader; default avatars are stylized articulated procedural 3D humans with department colors, name/status sprites, desks, monitors, props, lighting, raycast selection, and camera orbit/pan/zoom.

## Monorepo layout

- `backend/` Laravel application (`app/`, `bootstrap/`, `config/`, `database/`, `routes/`, `tests/`).
- `agent-engine/` Python app (`agents/`, `orchestrator/`, `models/`, `tools/`, `memory/`, `communication/`, `task_manager/`, `model_router/`, `security/`), `tests/`, `requirements.txt`, `main.py`.
- `frontend/` `assets/` (`css/`, `js/`, `images/`, `models/`, `animations/`), `office/` (`scenes/`, `avatars/`, `components/`, `navigation/`), `views/`, package/build scripts.
- `infrastructure/` Redis portable runtime/config, deployment configs, PowerShell startup/stop/install scripts.
- `storage/` `agent-workspaces/`, `project-files/`, `logs/`.
- `docs/` architecture, installation, API docs, agent development, phases and progress reports.
