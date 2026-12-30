# Database notes (relationships, casts, seed data)

Authoritative schema: `docs/implementation-contract.md` → "Database schema".
All 24 specified domain tables exist plus the preserved Laravel defaults (`users`, `cache`, `jobs`, `personal_access_tokens`, `password_reset_tokens`, `sessions`). `users` was edited in its original migration to add `role` (`string`, default `ceo`, indexed). No duplicate users migration; no default Laravel tables were overwritten.

## Migration order
`2026_12_29_150001` … `2026_12_29_150024`: `ai_models` → `departments` → `office_locations` → `agents` → `agent_skills`, `agent_tools`, `agent_models`, `projects`, `tasks`, `task_dependencies`, `task_transitions`, `meetings`, `meeting_participants`, `agent_messages`, `agent_sessions`, `agent_memories`, `office_events`, `approvals`, `tool_executions`, `model_usage`, `notifications`, `activity_logs`, `system_settings`, `project_attachments`. All FK and index names are explicit and <= 64 chars; JSON columns are nullable with no defaults.

## Model relationship names (standard camelCase)

| Model | Table | Relationships | Snake aliases |
|---|---|---|---|
| `User` | `users` | (maintained by backend agent) | — |
| `Department` | `departments` | `agents()` HasMany, `officeLocations()` HasMany | — |
| `OfficeLocation` | `office_locations` | `department()` BelongsTo, `parent()` BelongsTo, `children()` HasMany, `agents()` HasMany, `meetings()` HasMany, `meetingParticipants()` HasMany | — |
| `AiModel` | `ai_models` | `agentModels()` HasMany, `agents()` BelongsToMany (`agent_models`) | — |
| `Agent` | `agents` | `department()`, `officeLocation()`, `skills()` HasMany `AgentSkill`, `tools()` HasMany `AgentTool`, `agentModels()` HasMany, `aiModels()` / `models()` BelongsToMany, `assignedTasks()`, `reviewedTasks()`, `managedProjects()`, `sentMessages()`, `receivedMessages()`, `sessions()`, `memories()`, `events()`, `meetingParticipants()`, `meetings()` BelongsToMany, `approvalsRequested()`, `toolExecutions()`, `modelUsages()`, `activityLogs()`, `taskTransitions()`; helpers `skillNames()`, `allowedToolNames()`; accessors `$agent->skill_names`, `$agent->allowed_tools` (arrays of names) | `office_location()`, `assigned_tasks()` |
| `AgentSkill` | `agent_skills` | `agent()` | — |
| `AgentTool` | `agent_tools` | `agent()` | — |
| `AgentModel` | `agent_models` | `agent()`, `aiModel()` | — |
| `Project` | `projects` | `assignedManager()` / `manager()`, `creator()` (`User`), `tasks()`, `meetings()`, `messages()`, `memories()`, `approvals()`, `modelUsages()`, `activityLogs()`, `attachments()`, `officeEvents()` | `assigned_manager()` |
| `Task` | `tasks` | `project()`, `parent()`, `children()`, `assignedAgent()`, `createdByUser()`, `reviewedByAgent()`, `dependencies()` BelongsToMany **prerequisite tasks** via `task_dependencies(task_id → depends_on_task_id)`, `dependencyRecords()` HasMany `TaskDependency`, `dependents()` BelongsToMany reverse, `dependentRecords()`, `dependencyIds()` helper / `$task->dependency_ids` accessor (int array), `transitions()`, `messages()`, `sessions()`, `memories()`, `events()`, `approvals()`, `toolExecutions()`, `modelUsages()`, `activityLogs()`, `attachments()` | `assigned_agent()` |
| `TaskDependency` | `task_dependencies` | `task()`, `dependsOnTask()` / `dependency()` | — |
| `TaskTransition` | `task_transitions` | `task()`, `actorUser()`, `actorAgent()` | — |
| `Meeting` | `meetings` | `roomLocation()`, `project()`, `creator()`, `participants()` BelongsToMany `Agent` via `meeting_participants` with pivot `seat_location_id`, `role`, `status`, `position`, `participantRecords()`, `messages()` | — |
| `MeetingParticipant` | `meeting_participants` | `meeting()`, `agent()`, `seatLocation()` | — |
| `AgentMessage` | `agent_messages` | `senderAgent()`, `senderUser()`, `receiverAgent()`, `project()`, `task()`, `meeting()` | — |
| `AgentSession` | `agent_sessions` | `agent()`, `task()`, `toolExecutions()`, `modelUsages()`; auto-generates `session_uuid` | — |
| `AgentMemory` | `agent_memories` | `agent()`, `project()`, `task()` | — |
| `OfficeEvent` | `office_events` | `agent()`, `project()`, `task()` | — |
| `Approval` | `approvals` | `requestedByAgent()`, `reviewedByUser()`, `project()`, `task()`; auto-generates `approval_uuid` | — |
| `ToolExecution` | `tool_executions` | `agent()`, `task()`, `session()` (`AgentSession`), `approvedByUser()` | — |
| `ModelUsage` | **`model_usage`** (singular table, override `$table`) | `agent()`, `task()`, `session()`, `project()` | — |
| `Notification` | `notifications` (uuid string PK) | `notifiable()` MorphTo; `$incrementing=false`, `$keyType='string'`. Laravel's `Notifiable` trait still uses `Illuminate\Notifications\DatabaseNotification` by default; this model is a non-conflicting query wrapper. | — |
| `ActivityLog` | `activity_logs` | `user()`, `agent()`, `project()`, `task()` | — |
| `SystemSetting` | `system_settings` | `updatedByUser()`; helper `decodedValue()` decodes `json`/`boolean` | — |
| `ProjectAttachment` | `project_attachments` | `project()`, `task()`, `uploadedByUser()` | — |

### Casts summary
- `array` (JSON): `AiModel.metadata`, `Agent.personality|memory_config|work_schedule|performance_metrics`, `AgentTool.config`, `Project.plan|deliverables|settings`, `Task.output|deliverables|metadata`, `TaskTransition.metadata`, `Meeting.transcript|action_items|settings`, `MeetingParticipant.position`, `AgentMessage.metadata`, `AgentSession.metadata`, `AgentMemory.metadata`, `OfficeEvent.position|payload`, `Approval.payload`, `ToolExecution.arguments|output_files`, `AgentMessage.metadata`, `Notification.data`, `ActivityLog.properties`, `OfficeLocation.metadata`, `AgentSkill` none.
- `boolean`: `Department.is_active`, `OfficeLocation.is_obstacle|is_active`, `AiModel.is_local|is_enabled|is_available|supports_tools`, `Agent.allowed_cloud|is_online`, `AgentTool.is_allowed`, `AgentModel.is_primary`, `Project.requires_approval|allow_cloud|allow_confidential_cloud`, `Task.approval_required`, `AgentMessage.is_read`, `ToolExecution.requires_approval`, `ModelUsage.is_local`, `SystemSetting.is_public`.
- `datetime`: `AiModel.last_tested_at`, `Agent.last_seen_at|hired_at`, `Project.deadline|start_date|completion_date`, `Task.deadline|started_at|completed_at`, `Meeting.started_at|ended_at`, `AgentMessage.read_at`, `AgentSession.started_at|ended_at|last_heartbeat_at`, `AgentMemory.expires_at`, `Approval.decided_at|expires_at`, `ToolExecution.started_at|completed_at`, `Notification.read_at`.
- `decimal`: `AiModel.input_cost_per_1m|output_cost_per_1m` (`decimal:6`), `ModelUsage.estimated_cost` (`decimal:6`).
- `float`: `OfficeLocation.x|z|rotation|width|depth`, `Agent.position_x|position_z|destination_x|destination_z`, `OfficeEvent.from_x|from_z|to_x|to_z`.
- `integer`: `Department.sort_order`, `Agent.max_concurrent_tasks`, `AgentSkill.level`, `AgentModel.priority`, `Task.progress|retry_count|max_retries`, `AgentMemory.importance`, `ToolExecution.exit_code|duration_ms`, `ModelUsage.prompt_tokens|completion_tokens|total_tokens|latency_ms`, `OfficeLocation.capacity`, `ProjectAttachment.size`, `Notification` none.
- `AiModel::$hidden = ['api_key_encrypted']` (never serialized to browser responses).

## Seeders (`DatabaseSeeder` FK-safe order)
`DepartmentSeeder` → `AiModelSeeder` → `SystemSettingSeeder` → `UserSeeder` → `OfficeLocationSeeder` → `AgentSeeder`. Every seeder uses `updateOrCreate`/`firstOrCreate` so `php artisan db:seed` is idempotent.

- 8 departments: Management, Research, Development, Design, Quality (`code=QUALITY`, `zone_code=qa`), Marketing, Operations, Infrastructure (`zone_code=operations`).
- 20 employees in order (`EMP-0001` … `EMP-0020`, `avatar-1` … `avatar-20`, `name == designation`): AI Manager, Project Manager, Research Analyst, Data Scientist, Business Analyst, Lead Developer, Backend Developer, Frontend Developer, Full Stack Developer, UI/UX Designer, Visual Designer, QA Lead, Test Engineer, Content Strategist, Marketing Specialist, Operations Coordinator, Documentation Specialist, System Architect, DevOps Engineer, Security Analyst. Each has a unique role-specific `system_prompt`, `personality` (`traits`, `tone`, `communication_style`, `work_style`), 4–6 skills, 6–8 allowed tools (always including `report_create`), `memory_config`, `work_schedule`, `preferred_model='llama3.2:3b'`, `routing_policy='local_first'`, `allowed_cloud=false`, zeroed `performance_metrics`, and an `AgentModel` link to the Ollama row.
- Default `ai_models`: Ollama `llama3.2:3b`, display `Llama 3.2 3B (Local)`, local/enabled/available, timeout 180, zero costs.
- `system_settings` (6): `ai.routing_strategy`, `ai.fallback_enabled`, `ai.allow_cloud`, `ai.allow_confidential_cloud`, `ai.ollama_base_url`, `office.bounds` (`{"min_x":-26,"max_x":26,"min_z":-20,"max_z":20}`).
- Users: CEO from `CEO_DEFAULT_EMAIL`/`CEO_DEFAULT_PASSWORD` (defaults `ceo@example.com` / `CeoLocal!2026`, role `ceo`), Administrator from `ADMIN_DEFAULT_EMAIL`/`ADMIN_DEFAULT_PASSWORD` (defaults `admin@example.com` / `AdminLocal!2026`, role `administrator`). `UserSeeder` assigns `role` by direct attribute set so it works before/after the main agent adds `role` to `User::$fillable`.
- Office layout (`Database\Seeders\Support\OfficeLayout` shared by seeders/tests): 10 zones (`reception`, `management`, `research`, `development`, `design`, `marketing`, `qa`, `operations`, `meeting`, `break`) with `metadata.bounds`, `metadata.color`, `metadata.obstacles` (walls + furniture + desk footprints) and `operations` subzones (`operations` wing, `infrastructure` technical wing); 20 non-overlapping workstation desks (`metadata.desk_x/desk_z/desk_width/desk_depth/chair_x/chair_z`, `x`/`z` = avatar standing point outside desk rectangle), 12 meeting seats, 6 break seats, 2 reception points, and 8 static wall rows (`type=obstacle`, `is_obstacle=true`, codes `wall-*`). All geometry within `[-26,26] x [-20,20]` with >=2.5 unit corridors.

## Verification
- `php artisan test --filter=SeedersTest` — 7 passed (1590 assertions), SQLite `:memory:`, `RefreshDatabase`.
- `php artisan test --filter=ModelsTest` — 4 passed (45 assertions).
- `php artisan migrate:fresh --seed --force` on configured MariaDB/MySQL — all 28 migrations + 6 seeders succeeded; second `db:seed` verified counts unchanged (8 departments, 20 agents, 10 zones, 20 workstations, 58 total locations, 114 skills, 146 tools, 20 agent_models, 1 ai_model, 6 settings, 2 users). Database left migrated and seeded.
