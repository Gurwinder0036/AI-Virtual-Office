<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Jobs\CompileProjectReportJob;
use App\Jobs\PlanProjectJob;
use App\Jobs\ReviewTaskJob;
use App\Models\Agent;
use App\Models\Approval;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class ProjectOrchestrator
{
    public function __construct(
        private readonly AiEngineClient $engine,
        private readonly ModelConfigService $models,
        private readonly AgentContextBuilder $contexts,
        private readonly TaskStateMachine $stateMachine,
        private readonly TaskDependencyService $dependencies,
        private readonly TaskDispatcher $dispatcher,
        private readonly OfficeEventService $events,
    ) {}

    public function create(array $data, User $creator, bool $autoPlan = true): Project
    {
        $managerId = $data['assigned_manager_id'] ?? null;
        if (! $managerId) {
            $managerId = Agent::query()->where('designation', 'AI Manager')->value('id')
                ?? Agent::query()->whereHas('department', fn ($q) => $q->where('name', 'Management'))->value('id');
        }

        $project = DB::transaction(function () use ($data, $creator, $managerId, $autoPlan) {
            do {
                $code = 'PRJ-'.strtoupper(Str::random(6));
            } while (DB::table('projects')->where('project_code', $code)->exists());

            $project = Project::query()->create([
                'project_code' => $code,
                'name' => $data['name'],
                'description' => $data['description'],
                'objective' => $data['objective'] ?? $data['description'],
                'priority' => $data['priority'] ?? 'medium',
                'deadline' => $data['deadline'] ?? null,
                'status' => $autoPlan ? 'PLANNING' : 'DRAFT',
                'assigned_manager_id' => $managerId,
                'created_by' => $creator->id,
                'start_date' => $autoPlan ? now() : null,
                'requires_approval' => array_key_exists('requires_approval', $data) ? (bool) $data['requires_approval'] : true,
                'allow_cloud' => (bool) ($data['allow_cloud'] ?? false),
                'allow_confidential_cloud' => (bool) ($data['allow_confidential_cloud'] ?? false),
                'data_classification' => $data['data_classification'] ?? 'internal',
                'settings' => ['plan_summary' => null, 'auto_plan' => $autoPlan],
            ]);

            $this->logActivity($creator->id, $project->id, null, 'project.created', "Project {$project->name} created", ['auto_plan' => $autoPlan]);
            return $project;
        });

        if ($autoPlan) {
            PlanProjectJob::dispatch($project->id)->onQueue('orchestration');
        }

        return $project->fresh();
    }

    public function requestPlanning(Project $project, bool $resetPlan = false): Project
    {
        if (in_array($project->status, ['CANCELLED', 'COMPLETED'], true)) {
            throw new DomainException("Cannot plan a project in status {$project->status}.");
        }
        if ($project->status === 'PLANNING') {
            return $project;
        }
        $project->forceFill(['status' => 'PLANNING'])->save();
        PlanProjectJob::dispatch($project->id, $resetPlan)->onQueue('orchestration');
        return $project->fresh();
    }

    public function executePlanning(int $projectId, bool $resetPlan = false): array
    {
        $project = Project::findOrFail($projectId);
        if ($resetPlan) {
            $existing = $project->tasks()->whereIn('status', ['ACCEPTED', 'IN_PROGRESS', 'REVIEW'])->exists();
            if ($existing) {
                throw new DomainException('Cannot replace a plan while tasks are actively executing.');
            }
            $project->tasks()->delete();
        } elseif ($project->tasks()->count() > 0 && $project->status !== 'PLANNING') {
            return ['project_id' => $project->id, 'skipped' => true, 'reason' => 'Project already has tasks.'];
        }

        $project->forceFill(['status' => 'PLANNING'])->save();
        $manager = $project->assigned_manager_id ? Agent::find($project->assigned_manager_id) : Agent::where('designation', 'AI Manager')->first();
        if (! $manager) {
            throw new DomainException('No AI Manager employee is configured. Seed employees or assign a manager first.');
        }
        if (! $project->assigned_manager_id) {
            $project->forceFill(['assigned_manager_id' => $manager->id])->save();
        }

        $employees = Agent::query()->with('department:id,name')->orderBy('id')->get()->map(function (Agent $agent) {
            $skills = DB::table('agent_skills')->where('agent_id', $agent->id)->pluck('skill')->all();
            $tools = DB::table('agent_tools')->where('agent_id', $agent->id)->where('is_allowed', true)->pluck('tool_name')->all();
            return [
                'id' => $agent->id, 'name' => $agent->name, 'designation' => $agent->designation,
                'department' => $agent->department?->name ?? '', 'skills' => $skills, 'allowed_tools' => $tools,
            ];
        })->all();

        $plan = $this->engine->planProject([
            'project' => $this->contexts->forProject($project),
            'employees' => $employees,
            'model_candidates' => $this->models->candidatesFor($manager, $project, ['force_global' => true]),
            'routing' => $this->models->routingFor($manager, $project, ['force_global' => true]),
            'constraints' => ['deadline' => $project->deadline?->toIso8601String(), 'priority' => $project->priority],
        ]);

        $this->models->recordModelCalls($plan['model_calls'] ?? [], [
            'agent_id' => $manager->id, 'project_id' => $project->id, 'routing_policy' => 'manager_planning',
        ]);

        $plannedTasks = $plan['tasks'] ?? [];
        if (! is_array($plannedTasks) || count($plannedTasks) < 1) {
            $this->failPlanning($project, 'AI Manager returned an empty task plan.');
        }
        $plannedTasks = array_slice($plannedTasks, 0, 30);
        $this->validatePlanGraph($plannedTasks);

        $createdTasks = DB::transaction(function () use ($project, $plannedTasks, $plan, $manager) {
            $created = [];
            foreach (array_values($plannedTasks) as $index => $item) {
                $code = sprintf('TSK-%d-%02d-%s', $project->id, $index + 1, strtoupper(Str::random(3)));
                $priority = in_array($item['priority'] ?? 'medium', ['low', 'medium', 'high', 'urgent'], true) ? $item['priority'] : 'medium';
                $complexity = in_array($item['complexity'] ?? 'medium', ['low', 'medium', 'high'], true) ? $item['complexity'] : 'medium';
                $task = Task::query()->create([
                    'task_code' => $code,
                    'project_id' => $project->id,
                    'title' => mb_substr(trim($item['title'] ?? "Project task ".($index + 1)), 0, 240),
                    'description' => $item['description'] ?? '',
                    'instructions' => $item['instructions'] ?? $item['description'] ?? '',
                    'deliverable_spec' => $item['deliverable_spec'] ?? 'A verified, complete deliverable addressing the task requirements.',
                    'priority' => $priority,
                    'complexity' => $complexity,
                    'status' => 'CREATED',
                    'created_by_user_id' => $project->created_by,
                    'progress' => 0,
                    'max_retries' => (int) ($item['max_retries'] ?? 2),
                    'approval_required' => (bool) ($item['approval_required'] ?? false),
                    'metadata' => [
                        'plan_index' => $index,
                        'required_skills' => array_values($item['required_skills'] ?? []),
                        'suggested_department' => $item['suggested_department'] ?? null,
                        'suggested_employee_id' => $item['suggested_employee_id'] ?? null,
                        'fallback_plan' => (bool) ($plan['fallback_used'] ?? false),
                    ],
                ]);
                $created[] = $task;
            }

            foreach ($created as $index => $task) {
                $depIndices = array_values(array_unique(array_map('intval', $plannedTasks[$index]['dependencies'] ?? [])));
                $depIds = [];
                foreach ($depIndices as $depIndex) {
                    if (isset($created[$depIndex]) && $depIndex !== $index) {
                        $depIds[] = $created[$depIndex]->id;
                    }
                }
                if ($depIds) $this->dependencies->sync($task, $depIds);
            }
            $this->dependencies->assertAcyclic();

            $settings = $project->settings ?? [];
            $settings['plan_summary'] = $plan['plan_summary'] ?? null;
            $settings['fallback_plan'] = (bool) ($plan['fallback_used'] ?? false);
            $project->forceFill([
                'plan' => $plan,
                'settings' => $settings,
                'status' => 'ACTIVE',
                'start_date' => $project->start_date ?? now(),
                'completion_date' => null,
            ])->save();

            return $created;
        });

        foreach ($createdTasks as $task) {
            $meta = $task->metadata ?? [];
            $preferredId = $meta['suggested_employee_id'] ?? null;
            $preferred = $preferredId ? Agent::find($preferredId) : null;
            if ($preferred && ! $preferred->is_online) $preferredId = null;
            $this->dispatcher->autoAssign($task, $meta['suggested_department'] ?? null, $meta['required_skills'] ?? [], $preferredId);
        }

        $this->logActivity(null, $project->id, null, 'project.planned', "AI Manager created ".count($createdTasks)." tasks for {$project->name}", ['task_count' => count($createdTasks), 'fallback' => $plan['fallback_used'] ?? false], $manager?->id);
        $this->events->emit('project.planned', ['project_id' => $project->id, 'task_count' => count($createdTasks), 'status' => 'ACTIVE']);
        $this->dispatcher->dispatchReady($project->id);

        return ['project' => $project->fresh(), 'tasks' => collect($createdTasks)->map->fresh()->all(), 'fallback_used' => (bool) ($plan['fallback_used'] ?? false)];
    }

    public function start(Project $project, ?User $user = null): Project
    {
        if (in_array($project->status, ['COMPLETED', 'CANCELLED'], true)) {
            throw new DomainException("Cannot start project in status {$project->status}.");
        }
        if (! $project->tasks()->exists()) {
            $project->forceFill(['status' => 'PLANNING'])->save();
            PlanProjectJob::dispatch($project->id)->onQueue('orchestration');
            return $project->fresh();
        }
        $project->forceFill([
            'status' => 'ACTIVE',
            'start_date' => $project->start_date ?? now(),
            'completion_date' => null,
        ])->save();
        $this->logActivity($user?->id, $project->id, null, 'project.started', "Project {$project->name} started/resumed", []);
        $this->events->emit('project.status_changed', ['project_id' => $project->id, 'status' => 'ACTIVE']);
        $this->dispatcher->dispatchReady($project->id);
        return $project->fresh();
    }

    public function beginTaskExecution(int $taskId): ?array
    {
        $result = DB::transaction(function () use ($taskId) {
            $task = Task::query()->lockForUpdate()->findOrFail($taskId);
            if ($task->status === 'ASSIGNED') {
                $task = $this->stateMachine->transition($task, 'ACCEPTED', ['actor_agent_id' => $task->assigned_agent_id, 'note' => 'Worker accepted assignment']);
            }
            if ($task->status !== 'ACCEPTED' && $task->status !== 'IN_PROGRESS') {
                return null;
            }
            $agent = $task->assigned_agent_id ? Agent::find($task->assigned_agent_id) : null;
            if (! $agent || ! $agent->is_online || $agent->runtime_state !== 'running') {
                if ($task->status === 'ACCEPTED') {
                    // Move back to ASSIGNED without violating state machine by recording wait and failing honest retry.
                    $this->stateMachine->transition($task, 'FAILED', ['error' => 'Assigned employee became unavailable.']);
                    $task->refresh();
                    $this->stateMachine->transition($task, 'ASSIGNED', ['note' => 'Waiting for employee availability', 'reset_progress' => true]);
                }
                return null;
            }
            $this->dependencies->assertReady($task);

            if ($task->status === 'ACCEPTED') {
                $task = $this->stateMachine->transition($task, 'IN_PROGRESS', ['actor_agent_id' => $agent->id, 'note' => 'Agent execution lifecycle started']);
            }

            $executionId = (string) Str::uuid();
            $workspaceRelative = "agent-workspaces/{$agent->id}/task-{$task->id}";
            $fullWorkspace = rtrim((string) config('aioffice.workspace_root'), '/').'/'.$workspaceRelative;
            if (! is_dir($fullWorkspace)) {
                @mkdir($fullWorkspace, 0775, true);
            }

            $session = DB::table('agent_sessions')->insertGetId([
                'session_uuid' => $executionId,
                'agent_id' => $agent->id,
                'task_id' => $task->id,
                'status' => 'running',
                'workspace_path' => $workspaceRelative,
                'started_at' => now(),
                'last_heartbeat_at' => now(),
                'metadata' => json_encode(['task_title' => $task->title]),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return ['task' => $task->fresh(), 'agent' => $agent->fresh(), 'session_id' => $session, 'execution_id' => $executionId, 'workspace' => $fullWorkspace];
        });

        if (! $result) return null;

        $task = $result['task'];
        $project = Project::findOrFail($task->project_id);
        $agent = $result['agent'];
        $managerId = $project->assigned_manager_id
            ? (int) $project->assigned_manager_id
            : (Agent::where('designation', 'AI Manager')->value('id') ? (int) Agent::where('designation', 'AI Manager')->value('id') : null);
        $peers = $this->contexts->peersFor($agent, $project);
        if ($managerId && $managerId !== (int) $agent->id) {
            $managerAgent = Agent::find($managerId);
            if ($managerAgent && ! collect($peers)->contains(fn ($p) => (int) ($p['id'] ?? 0) === $managerId)) {
                array_unshift($peers, [
                    'id' => $managerAgent->id, 'name' => $managerAgent->name, 'designation' => $managerAgent->designation,
                    'department' => $managerAgent->department?->name ?? '', 'status' => $managerAgent->status, 'role' => 'manager',
                ]);
            }
        }
        $payload = [
            'execution_id' => $result['execution_id'],
            'session_uuid' => $result['execution_id'],
            'session_id' => $result['session_id'],
            'manager_agent_id' => $managerId,
            'agent' => $this->contexts->forAgent($agent, $project, $task),
            'task' => $this->contexts->forTask($task),
            'project' => $this->contexts->forProject($project),
            'peers' => $peers,
            'model_candidates' => $this->models->candidatesFor($agent, $project),
            'routing' => $this->models->routingFor($agent, $project),
            'workspace_root' => str_replace('\\', '/', (string) config('aioffice.workspace_root')),
        ];

        try {
            $response = $this->engine->startExecution($payload);
            DB::table('agent_sessions')->where('id', $result['session_id'])->update([
                'metadata' => json_encode(['task_title' => $task->title, 'engine_status' => $response['status'] ?? 'running', 'engine_response' => $response]),
                'last_heartbeat_at' => now(), 'updated_at' => now(),
            ]);
        } catch (Throwable $e) {
            DB::table('agent_sessions')->where('id', $result['session_id'])->update(['status' => 'failed', 'ended_at' => now(), 'updated_at' => now()]);
            $task->refresh();
            if (in_array($task->status, ['IN_PROGRESS', 'ACCEPTED'], true)) {
                $this->stateMachine->transition($task, 'FAILED', ['error' => 'Agent engine rejected or was unreachable for execution.', 'note' => $e->getMessage()]);
            }
            $this->notifyAdmins('task.failed', 'Task execution failed to start', "Task {$task->title} could not start in the agent engine.", ['task_id' => $task->id, 'project_id' => $task->project_id]);
            $this->dispatcher->dispatchReady($task->project_id);
            return null;
        }

        return $payload;
    }

    public function handleProgress(array $data): array
    {
        $task = Task::findOrFail((int) $data['task_id']);
        $sessionUuid = $data['session_uuid'] ?? $data['execution_id'] ?? null;
        if ($sessionUuid) {
            DB::table('agent_sessions')->where('session_uuid', $sessionUuid)->update(['last_heartbeat_at' => now(), 'updated_at' => now()]);
        }
        if (! in_array($task->status, ['ACCEPTED', 'IN_PROGRESS'], true)) {
            return ['accepted' => false, 'reason' => 'Task is no longer running'];
        }

        $progress = max((int) $task->progress, min(99, max(0, (int) ($data['progress'] ?? 0))));
        $meta = $task->metadata ?? [];
        $meta['last_progress_stage'] = $data['stage'] ?? $data['message'] ?? null;
        $meta['last_progress_message'] = $data['message'] ?? null;
        $meta['last_heartbeat_at'] = now()->toIso8601String();
        $task->forceFill(['progress' => $progress, 'metadata' => $meta])->save();

        $agent = $task->assigned_agent_id ? Agent::find($task->assigned_agent_id) : null;
        if ($agent) {
            $allowedAnimations = ['WORKING', 'RESEARCHING', 'COMMUNICATING'];
            $animation = in_array($data['animation_state'] ?? '', $allowedAnimations, true) ? $data['animation_state'] : ($agent->animation_state ?: 'WORKING');
            $agent->forceFill([
                'current_activity' => mb_substr((string) ($data['message'] ?? $task->title), 0, 255),
                'animation_state' => $animation, 'status' => 'WORKING', 'last_seen_at' => now(),
            ])->save();
            $this->events->emit('agent.status_changed', [
                'agent_id' => $agent->id, 'status' => 'WORKING', 'animation_state' => $animation,
                'current_activity' => $agent->current_activity, 'progress' => $progress,
            ], $agent->id, $task->project_id, $task->id);
        }

        $this->events->emit('agent.task_progress', [
            'agent_id' => $task->assigned_agent_id, 'task_id' => $task->id, 'project_id' => $task->project_id,
            'progress' => $progress, 'stage' => $data['stage'] ?? null, 'message' => $data['message'] ?? null,
        ], $task->assigned_agent_id, $task->project_id, $task->id);

        return ['accepted' => true, 'progress' => $progress];
    }

    public function handleCompletion(array $data): array
    {
        $taskId = (int) $data['task_id'];
        $incomingStatus = strtoupper((string) ($data['status'] ?? 'FAILED'));

        $outcome = DB::transaction(function () use ($data, $taskId, $incomingStatus) {
            $task = Task::query()->lockForUpdate()->findOrFail($taskId);
            if ($task->assigned_agent_id && isset($data['agent_id']) && (int) $task->assigned_agent_id !== (int) $data['agent_id']) {
                throw new DomainException('Execution agent does not match the assigned task employee.', 403);
            }

            $sessionUuid = $data['session_uuid'] ?? $data['execution_id'] ?? null;
            $sessionQuery = DB::table('agent_sessions')->where('task_id', $task->id);
            if ($sessionUuid) $sessionQuery->where('session_uuid', $sessionUuid);
            else $sessionQuery->orderByDesc('id')->limit(1);
            $session = $sessionQuery->first();
            if ($session && ! in_array($session->status, ['running', 'paused'], true)) {
                return ['duplicate' => true, 'task' => $task];
            }

            if (in_array($task->status, ['COMPLETED', 'CANCELLED'], true) ||
                ($task->status === 'FAILED' && $incomingStatus === 'FAILED')) {
                return ['duplicate' => true, 'task' => $task];
            }

            if ($session) {
                $successfulCall = collect($data['model_calls'] ?? [])->last(fn ($call) => ($call['status'] ?? 'success') !== 'error');
                DB::table('agent_sessions')->where('id', $session->id)->update([
                    'status' => $incomingStatus === 'REVIEW' ? 'completed' : strtolower($incomingStatus),
                    'model_provider' => $successfulCall['provider'] ?? null,
                    'model_name' => $successfulCall['model_name'] ?? null,
                    'ended_at' => now(), 'last_heartbeat_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $this->models->recordModelCalls($data['model_calls'] ?? [], [
                'agent_id' => $task->assigned_agent_id,
                'task_id' => $task->id,
                'project_id' => $task->project_id,
                'session_id' => $session->id ?? ($data['session_id'] ?? null),
                'routing_policy' => $task->assigned_agent_id ? Agent::find($task->assigned_agent_id)?->routing_policy : null,
            ]);

            if ($incomingStatus === 'FAILED') {
                $error = \App\Support\Redactor::text((string) ($data['error'] ?? $data['summary'] ?? 'Agent reported execution failure.'));
                $task->forceFill([
                    'error_message' => $error,
                    'result_summary' => $data['summary'] ?? null,
                    'output' => ['summary' => $data['summary'] ?? null, 'status' => 'FAILED'],
                ])->save();
                $task = $this->stateMachine->transition($task, 'FAILED', ['error' => $error, 'note' => $error]);
                return ['duplicate' => false, 'task' => $task, 'action' => 'failed'];
            }

            if ($incomingStatus === 'BLOCKED') {
                $reason = mb_substr((string) ($data['summary'] ?? $data['error'] ?? 'Agent reported a blocked task.'), 0, 2000);
                $task->forceFill(['error_message' => $reason, 'result_summary' => $data['summary'] ?? null])->save();
                $task = $this->stateMachine->transition($task, 'BLOCKED', ['note' => $reason]);
                return ['duplicate' => false, 'task' => $task, 'action' => 'blocked'];
            }

            if ($task->status !== 'IN_PROGRESS') {
                throw new DomainException("Task in status {$task->status} cannot submit execution results.", 409);
            }

            $summary = trim((string) ($data['summary'] ?? ''));
            $rawDeliverables = is_array($data['deliverables'] ?? null) ? $data['deliverables'] : [];
            if ($summary === '' && ! $rawDeliverables) {
                throw new DomainException('Execution completion rejected: no output or deliverables supplied.');
            }

            $verified = $this->persistDeliverables($task, $rawDeliverables);
            if (empty($verified) && $summary === '') {
                throw new DomainException('Execution completion rejected: no verifiable deliverable content.');
            }

            $task->forceFill([
                'result_summary' => $summary ?: 'Deliverables generated and verified on disk.',
                'deliverables' => $verified,
                'output' => [
                    'summary' => $summary,
                    'execution_id' => $data['execution_id'] ?? null,
                    'submitted_at' => now()->toIso8601String(),
                    'deliverable_count' => count($verified),
                ],
                'error_message' => null,
            ])->save();
            $task = $this->stateMachine->transition($task, 'REVIEW', ['note' => 'Execution produced '.count($verified).' verified deliverable(s)']);

            if ($task->assigned_agent_id) {
                DB::table('agent_memories')->updateOrInsert(
                    ['agent_id' => $task->assigned_agent_id, 'project_id' => $task->project_id, 'task_id' => $task->id, 'key' => 'task_result'],
                    ['memory_type' => 'episodic', 'content' => mb_substr($summary ?: 'Produced deliverables: '.implode(', ', array_column($verified, 'name')), 0, 12000), 'importance' => 4, 'metadata' => json_encode(['deliverables' => array_column($verified, 'name')]), 'created_at' => now(), 'updated_at' => now()]
                );
            }

            return ['duplicate' => false, 'task' => $task, 'action' => 'review'];
        });

        $task = $outcome['task'];
        if (! empty($outcome['duplicate'])) {
            return ['task_id' => $task->id, 'status' => $task->status, 'duplicate' => true];
        }

        $action = $outcome['action'];
        if ($action === 'review') {
            if ($task->approval_required) {
                $approval = $this->createApprovalOnce([
                    'type' => 'task_completion', 'project_id' => $task->project_id, 'task_id' => $task->id,
                    'requested_by_agent_id' => $task->assigned_agent_id, 'title' => 'Review task: '.$task->title,
                    'description' => $task->result_summary, 'payload' => ['deliverables' => $task->deliverables, 'review_notes' => $task->review_notes],
                ]);
                $this->events->emit('approval.required', ['approval_id' => $approval->id, 'approval' => $approval, 'task_id' => $task->id, 'project_id' => $task->project_id, 'title' => $approval->title]);
                $this->notifyAdmins('approval.required', 'Task approval required', $task->title.' produced deliverables awaiting CEO approval.', ['approval_id' => $approval->id, 'task_id' => $task->id]);
            } else {
                ReviewTaskJob::dispatch($task->id)->onQueue('orchestration');
            }
        } elseif ($action === 'failed') {
            $this->notifyAdmins('task.failed', 'Task execution failed', "{$task->title}: {$task->error_message}", ['task_id' => $task->id, 'project_id' => $task->project_id]);
            $this->dispatcher->dispatchReady($task->project_id);
            $this->checkProjectCompletion($task->project_id);
        } elseif ($action === 'blocked') {
            $this->notifyAdmins('task.blocked', 'Task is blocked', "{$task->title}: {$task->error_message}", ['task_id' => $task->id, 'project_id' => $task->project_id]);
        }

        $this->refreshProjectProgress($task->project_id);

        return ['task_id' => $task->id, 'status' => $task->fresh()->status, 'duplicate' => false];
    }

    public function reviewTask(int $taskId): array
    {
        $task = Task::with('project')->findOrFail($taskId);
        if ($task->status !== 'REVIEW') {
            return ['skipped' => true, 'status' => $task->status];
        }

        $reviewer = $this->selectReviewer($task);
        $deliverables = $this->deliverablesWithContent($task);
        $project = $task->project;
        $review = $this->engine->reviewTask([
            'reviewer' => $this->contexts->forAgent($reviewer, $project, $task),
            'task' => $this->contexts->forTask($task),
            'project' => $this->contexts->forProject($project),
            'deliverables' => $deliverables,
            'model_candidates' => $this->models->candidatesFor($reviewer, $project),
            'routing' => $this->models->routingFor($reviewer, $project),
        ]);

        $this->models->recordModelCalls($review['model_calls'] ?? [], [
            'agent_id' => $reviewer->id, 'task_id' => $task->id, 'project_id' => $task->project_id, 'routing_policy' => 'quality_review',
        ]);

        $approved = (bool) ($review['approved'] ?? false);
        $feedback = trim((string) ($review['feedback'] ?? ($approved ? 'Review passed.' : 'Review rejected.')));
        $task->forceFill(['reviewed_by_agent_id' => $reviewer->id, 'review_notes' => $feedback])->save();

        $metrics = $reviewer->performance_metrics ?? [];
        if ($approved) $metrics['reviews_passed'] = (int) ($metrics['reviews_passed'] ?? 0) + 1;
        $reviewer->forceFill(['performance_metrics' => $metrics])->save();

        if ($approved && $task->fresh()->approval_required) {
            $approval = $this->createApprovalOnce([
                'type' => 'task_completion', 'project_id' => $task->project_id, 'task_id' => $task->id,
                'requested_by_agent_id' => $reviewer->id, 'title' => 'Approve reviewed deliverables: '.$task->title,
                'description' => $feedback, 'payload' => ['review_score' => $review['score'] ?? null, 'review_feedback' => $feedback, 'deliverables' => $task->deliverables],
            ]);
            $this->events->emit('approval.required', ['approval_id' => $approval->id, 'approval' => $approval, 'task_id' => $task->id, 'project_id' => $task->project_id, 'title' => $approval->title]);
            $this->notifyAdmins('approval.required', 'Task approval required', "{$task->title} passed quality review (score: ".($review['score'] ?? 'N/A').").", ['approval_id' => $approval->id, 'task_id' => $task->id]);
            return ['approved_by_ai' => true, 'awaiting_human' => true, 'task_id' => $task->id];
        }

        if ($approved) {
            $task = $this->stateMachine->transition($task->fresh(), 'COMPLETED', [
                'review_passed' => true, 'actor_agent_id' => $reviewer->id, 'note' => 'Passed quality review: '.mb_substr($feedback, 0, 400),
            ]);
            DB::table('tasks')->where('id', $task->id)->update(['review_notes' => $feedback]);
            $this->dispatcher->dispatchReady($task->project_id);
            $this->checkProjectCompletion($task->project_id);
            $this->refreshProjectProgress($task->project_id);
            return ['approved' => true, 'task_id' => $task->id, 'status' => 'COMPLETED', 'feedback' => $feedback];
        }

        if ((int) $task->retry_count < (int) $task->max_retries) {
            $this->scheduleRework($task->fresh(), $reviewer, $feedback, true);
            return ['approved' => false, 'rework' => true, 'task_id' => $task->id, 'feedback' => $feedback];
        }

        $task = $this->stateMachine->transition($task->fresh(), 'REWORK', ['note' => $feedback]);
        $task = $this->stateMachine->transition($task, 'FAILED', ['error' => $feedback, 'note' => 'Quality review failed and retry limit reached']);
        $this->notifyAdmins('task.failed', 'Task failed quality review', "{$task->title}: {$feedback}", ['task_id' => $task->id]);
        $this->dispatcher->dispatchReady($task->project_id);
        $this->refreshProjectProgress($task->project_id);
        $this->checkProjectCompletion($task->project_id);

        return ['approved' => false, 'task_id' => $task->id, 'status' => 'FAILED', 'feedback' => $feedback];
    }

    public function approveTask(Task $task, User $user, ?string $notes = null): Task
    {
        if ($task->status !== 'REVIEW') {
            throw new DomainException("Only tasks in REVIEW can be approved (current status: {$task->status}).");
        }
        $task->forceFill(['review_notes' => trim(($task->review_notes ? $task->review_notes."\n" : '').'CEO: '.($notes ?: 'Approved by CEO'))])->save();
        DB::table('approvals')->where('task_id', $task->id)->where('status', 'PENDING')->update([
            'status' => 'APPROVED', 'reviewed_by_user_id' => $user->id, 'decision_notes' => $notes, 'decided_at' => now(), 'updated_at' => now(),
        ]);
        $updated = $this->stateMachine->transition($task->fresh(), 'COMPLETED', ['human_approved' => true, 'user_id' => $user->id, 'note' => $notes ?: 'Approved by CEO']);
        $this->dispatcher->dispatchReady($task->project_id);
        $this->checkProjectCompletion($task->project_id);
        $this->refreshProjectProgress($task->project_id);
        return $updated;
    }

    public function rejectTask(Task $task, User $user, string $feedback): Task
    {
        if (! in_array($task->status, ['REVIEW', 'COMPLETED'], true)) {
            throw new DomainException("Only tasks in REVIEW (or completed tasks being reopened) can be sent back for rework.");
        }
        if ($task->status === 'COMPLETED') {
            $task = $this->stateMachine->transition($task, 'REWORK', ['user_id' => $user->id, 'note' => $feedback]);
        } else {
            $task = $this->stateMachine->transition($task, 'REWORK', ['user_id' => $user->id, 'note' => $feedback]);
        }
        DB::table('approvals')->where('task_id', $task->id)->where('status', 'PENDING')->update([
            'status' => 'REJECTED', 'reviewed_by_user_id' => $user->id, 'decision_notes' => $feedback, 'decided_at' => now(), 'updated_at' => now(),
        ]);
        $this->scheduleRework($task, null, $feedback, false, $user->id);
        return $task->fresh();
    }

    public function retryTask(Task $task, User $user): Task
    {
        if (! in_array($task->status, ['FAILED', 'CANCELLED', 'BLOCKED', 'REWORK', 'REVIEW'], true)) {
            throw new DomainException("Cannot retry a task in status {$task->status}.");
        }
        $task->forceFill([
            'retry_count' => $task->status === 'FAILED' && $task->retry_count >= $task->max_retries ? 0 : $task->retry_count,
            'error_message' => null,
            'review_notes' => null,
        ])->save();
        return $this->requeueAfterRework($task->fresh(), $user->id);
    }

    public function cancelTask(Task $task, User $user, ?string $reason = null): Task
    {
        if (in_array($task->status, ['COMPLETED', 'CANCELLED'], true)) {
            throw new DomainException("Task cannot be cancelled from status {$task->status}.");
        }
        $activeSession = DB::table('agent_sessions')->where('task_id', $task->id)->whereIn('status', ['running', 'paused'])->first();
        if ($activeSession) {
            try { $this->engine->executionControl($activeSession->session_uuid, 'cancel'); } catch (Throwable) {}
            DB::table('agent_sessions')->where('id', $activeSession->id)->update(['status' => 'cancelled', 'ended_at' => now(), 'updated_at' => now()]);
        }
        return $this->stateMachine->transition($task, 'CANCELLED', ['user_id' => $user->id, 'note' => $reason ?: 'Cancelled by CEO']);
    }

    public function approveProject(Project $project, User $user, ?string $notes = null): Project
    {
        if ($project->status !== 'REVIEW') {
            throw new DomainException("Project can only be approved for delivery from REVIEW status (current: {$project->status}).");
        }
        DB::transaction(function () use ($project, $user, $notes) {
            DB::table('approvals')->where('project_id', $project->id)->where('type', 'project_delivery')->where('status', 'PENDING')->update([
                'status' => 'APPROVED', 'reviewed_by_user_id' => $user->id, 'decision_notes' => $notes, 'decided_at' => now(), 'updated_at' => now(),
            ]);
            $project->forceFill(['status' => 'COMPLETED', 'completion_date' => now()])->save();
        });
        $this->logActivity($user->id, $project->id, null, 'project.completed', "Final delivery approved for {$project->name}", ['notes' => $notes]);
        $this->events->emit('project.status_changed', ['project_id' => $project->id, 'status' => 'COMPLETED', 'final_report' => $project->fresh()->final_report]);
        $this->notifyAdmins('project.completed', 'Project completed and approved', "{$project->name} final deliverables have been approved.", ['project_id' => $project->id]);
        return $project->fresh();
    }

    public function rejectProjectDelivery(Project $project, User $user, string $feedback): Project
    {
        if ($project->status !== 'REVIEW') {
            throw new DomainException('Only projects awaiting delivery approval can be rejected.');
        }
        DB::table('approvals')->where('project_id', $project->id)->where('type', 'project_delivery')->where('status', 'PENDING')->update([
            'status' => 'REJECTED', 'reviewed_by_user_id' => $user->id, 'decision_notes' => $feedback, 'decided_at' => now(), 'updated_at' => now(),
        ]);

        $lastTask = $project->tasks()->where('status', 'COMPLETED')->orderByDesc('id')->first();
        $task = Task::create([
            'task_code' => 'TSK-'.$project->id.'-REV-'.strtoupper(Str::random(4)),
            'project_id' => $project->id,
            'title' => 'Revise project deliverables: '.mb_substr($feedback, 0, 100),
            'description' => 'CEO requested revisions to the final project delivery.',
            'instructions' => "Review the completed project deliverables and address this CEO feedback thoroughly:\n{$feedback}\nProduce revised, complete deliverables that resolve every concern.",
            'deliverable_spec' => 'Revised deliverables addressing all CEO revision feedback, plus a revision summary.',
            'priority' => 'high', 'complexity' => 'medium', 'status' => 'CREATED',
            'assigned_agent_id' => $lastTask?->assigned_agent_id,
            'created_by_user_id' => $user->id, 'max_retries' => 2,
            'metadata' => ['revision_feedback' => $feedback, 'previous_deliverables' => array_column($project->deliverables ?? [], 'name')],
        ]);
        $project->forceFill(['status' => 'ACTIVE', 'completion_date' => null])->save();
        $agent = $this->dispatcher->autoAssign($task, null, [], $task->assigned_agent_id ? (int) $task->assigned_agent_id : null);
        if (! $agent && $task->assigned_agent_id) {
            $this->stateMachine->transition($task, 'ASSIGNED', ['agent_id' => $task->assigned_agent_id]);
        }
        $this->dispatcher->dispatchReady($project->id);
        $this->logActivity($user->id, $project->id, $task->id, 'project.delivery_rejected', "Final delivery rejected with revision task #{$task->id}", ['feedback' => $feedback]);
        return $project->fresh();
    }

    public function checkProjectCompletion(int $projectId): void
    {
        $project = Project::findOrFail($projectId);
        $counts = $project->tasks()->select('status', DB::raw('count(*) as aggregate'))->groupBy('status')->pluck('aggregate', 'status')->all();
        $total = array_sum($counts);
        if ($total === 0) return;

        $nonTerminal = $project->tasks()->whereNotIn('status', ['COMPLETED', 'FAILED', 'CANCELLED'])->count();
        if (($counts['COMPLETED'] ?? 0) === $total) {
            if ($project->status !== 'COMPLETED' && $project->status !== 'REVIEW') {
                $project->forceFill(['status' => 'REVIEW'])->save();
                if ($project->requires_approval) {
                    CompileProjectReportJob::dispatch($project->id)->onQueue('orchestration');
                } else {
                    $this->compileProjectReport($project->id);
                    $project->forceFill(['status' => 'COMPLETED', 'completion_date' => now()])->save();
                }
            } elseif ($project->status === 'REVIEW' && ! $project->final_report) {
                CompileProjectReportJob::dispatch($project->id)->onQueue('orchestration');
            }
            return;
        }

        if ($nonTerminal === 0 && ($counts['FAILED'] ?? 0) > 0) {
            if ($project->status !== 'FAILED') {
                $project->forceFill(['status' => 'FAILED'])->save();
                $this->events->emit('project.status_changed', ['project_id' => $project->id, 'status' => 'FAILED']);
            }
            return;
        }

        if (in_array($project->status, ['DRAFT', 'FAILED', 'PLANNING'], true) && ($counts['IN_PROGRESS'] ?? 0) + ($counts['ASSIGNED'] ?? 0) > 0) {
            $project->forceFill(['status' => 'ACTIVE', 'start_date' => $project->start_date ?? now()])->save();
        }
    }

    public function compileProjectReport(int $projectId): string
    {
        $project = Project::with('tasks.assignedAgent')->findOrFail($projectId);
        $completedTasks = $project->tasks->where('status', 'COMPLETED');
        if ($completedTasks->isEmpty()) {
            throw new DomainException('Cannot compile a final report without completed task deliverables.');
        }

        $deliverables = [];
        $completedPayload = [];
        foreach ($completedTasks as $task) {
            $completedPayload[] = ['id' => $task->id, 'title' => $task->title, 'summary' => $task->result_summary, 'deliverable_count' => count($task->deliverables ?? []), 'review_notes' => $task->review_notes];
            foreach ($task->deliverables ?? [] as $file) {
                $deliverables[] = array_merge(['task_id' => $task->id, 'task_title' => $task->title], array_intersect_key($file, array_flip(['name', 'type', 'path', 'size', 'sha256', 'mime_type', 'preview'])));
            }
        }

        $manager = $project->assigned_manager_id ? Agent::find($project->assigned_manager_id) : Agent::where('designation', 'AI Manager')->first();
        $reportMarkdown = null;
        $summary = 'All project tasks completed and passed review.';
        $fallbackUsed = false;
        try {
            $result = $this->engine->managerReport([
                'project' => $this->contexts->forProject($project),
                'completed_tasks' => $completedPayload,
                'deliverables' => array_slice($deliverables, 0, 40),
                'model_candidates' => $manager ? $this->models->candidatesFor($manager, $project, ['force_global' => true]) : [],
                'routing' => $this->models->routingFor($manager, $project, ['force_global' => true]),
            ]);
            $reportMarkdown = trim((string) ($result['report_markdown'] ?? '')) ?: null;
            $summary = (string) ($result['summary'] ?? $summary);
            $fallbackUsed = (bool) ($result['fallback_used'] ?? false);
            if ($manager) {
                $this->models->recordModelCalls($result['model_calls'] ?? [], ['agent_id' => $manager->id, 'project_id' => $project->id, 'routing_policy' => 'manager_final_report']);
            }
        } catch (Throwable $e) {
            report($e);
            $fallbackUsed = true;
        }

        if (! $reportMarkdown) {
            $lines = ["# Final Project Report — {$project->name}", '', "## Objective", $project->objective ?: $project->description, '', "## Executive Summary", $summary, '', "## Completed Work & Verified Deliverables"];
            foreach ($completedPayload as $item) {
                $lines[] = "### {$item['title']}";
                $lines[] = $item['summary'] ?: 'Completed and reviewed.';
                $lines[] = '';
            }
            $lines[] = '## Deliverables Manifest';
            foreach ($deliverables as $file) {
                $lines[] = "- `{$file['name']}` (task: {$file['task_title']}, size: ".($file['size'] ?? 0).' bytes, sha256: '.substr((string) ($file['sha256'] ?? ''), 0, 16).'…)';
            }
            $reportMarkdown = implode("\n", $lines);
            $fallbackUsed = true;
        }

        $reportPath = $this->writeVerifiedFile($project->id, 'final-report.md', $reportMarkdown);
        $manifest = array_merge([$reportPath], $deliverables);
        $settings = $project->settings ?? [];
        $settings['report_fallback_used'] = $fallbackUsed;
        $settings['report_summary'] = $summary;
        $status = $project->requires_approval ? 'REVIEW' : 'COMPLETED';

        $project->forceFill([
            'final_report' => $reportMarkdown, 'deliverables' => $manifest, 'settings' => $settings,
            'status' => $status, 'completion_date' => $status === 'COMPLETED' ? now() : null,
        ])->save();

        if ($project->requires_approval) {
            $approval = $this->createApprovalOnce([
                'type' => 'project_delivery', 'project_id' => $project->id, 'task_id' => null,
                'requested_by_agent_id' => $manager?->id, 'title' => 'Approve final project delivery: '.$project->name,
                'description' => $summary, 'payload' => ['report_preview' => mb_substr($reportMarkdown, 0, 20000), 'deliverables_count' => count($manifest), 'task_count' => $completedTasks->count()],
            ]);
            $this->events->emit('approval.required', ['approval_id' => $approval->id, 'approval' => $approval, 'project_id' => $project->id, 'title' => $approval->title]);
        }
        $this->notifyAdmins('project.review_ready', 'Project final report ready for review', "{$project->name} has {$completedTasks->count()} completed tasks and a compiled final report.", ['project_id' => $project->id]);
        $this->events->emit('project.report_ready', ['project_id' => $project->id, 'status' => $status, 'summary' => $summary]);
        $this->logActivity(null, $project->id, null, 'project.report_compiled', "Final report compiled for {$project->name}", ['deliverables' => count($manifest), 'fallback' => $fallbackUsed]);

        return $reportMarkdown;
    }

    public function refreshProjectProgress(int $projectId): void
    {
        // progress_percent is computed dynamically in ProjectController::serialize.
        return;
    }

    public function persistDeliverables(Task $task, array $deliverables): array
    {
        $verified = [];
        $totalBytes = 0;
        foreach (array_slice($deliverables, 0, 25) as $item) {
            if (! is_array($item)) continue;
            $name = $this->safeFilename((string) ($item['name'] ?? $item['filename'] ?? 'deliverable.md'));
            $content = isset($item['content']) && is_string($item['content']) ? $item['content'] : null;

            if ($content === null || $content === '') {
                $candidate = $item['path'] ?? $item['relative_path'] ?? null;
                if ($candidate) {
                    $candidateContent = $this->readCandidateDeliverable($task, (string) $candidate);
                    if ($candidateContent !== null) $content = $candidateContent;
                }
            }

            if ($content === null || trim($content) === '') {
                continue; // Never accept empty files as completion evidence.
            }
            $bytes = strlen($content);
            if ($bytes > 2 * 1024 * 1024 || $totalBytes + $bytes > 10 * 1024 * 1024) {
                continue; // Keep callbacks bounded.
            }
            $totalBytes += $bytes;
            $pathInfo = $this->writeVerifiedFile($task->project_id, "task-{$task->id}/{$name}", $content);
            $verified[] = $pathInfo + [
                'name' => $name,
                'type' => $item['type'] ?? pathinfo($name, PATHINFO_EXTENSION) ?: 'text',
            ];
        }

        return $verified;
    }

    public function readDeliverableContent(array $deliverable, int $maxBytes = 200000): ?string
    {
        $rootReal = realpath((string) config('aioffice.workspace_root')) ?: (string) config('aioffice.workspace_root');
        $rootNorm = rtrim(str_replace('\\', '/', $rootReal), '/');
        $candidate = (string) ($deliverable['path'] ?? $deliverable['relative_path'] ?? '');
        $normalized = str_replace('\\', '/', $candidate);
        if ($rootNorm === '' || $normalized === '' || str_contains($normalized, '..')) return null;
        $isAbsolute = str_starts_with($normalized, '/') || (bool) preg_match('/^[A-Za-z]:\//', $normalized);
        $full = realpath($isAbsolute ? $normalized : $rootNorm.'/'.ltrim($normalized, '/'));
        $fullNorm = $full ? str_replace('\\', '/', $full) : '';
        $prefixOk = DIRECTORY_SEPARATOR === '\\'
            ? str_starts_with(strtolower($fullNorm), strtolower($rootNorm).'/')
            : str_starts_with($fullNorm, $rootNorm.'/');
        if (! $full || ! $prefixOk || ! is_file($full)) return null;
        $size = filesize($full);
        if ($size === false || $size > $maxBytes) return null;
        $content = file_get_contents($full);
        return $content !== false && trim($content) !== '' ? $content : null;
    }

    private function deliverablesWithContent(Task $task): array
    {
        $result = [];
        foreach ($task->deliverables ?? [] as $file) {
            $content = $this->readDeliverableContent($file, 30000) ?? ($file['preview'] ?? '');
            $result[] = array_merge($file, ['content' => $content, 'preview' => $content]);
        }
        return $result;
    }

    private function readCandidateDeliverable(Task $task, string $candidate): ?string
    {
        $rootReal = realpath((string) config('aioffice.workspace_root')) ?: (string) config('aioffice.workspace_root');
        $rootNorm = rtrim(str_replace('\\', '/', $rootReal), '/');
        $normalized = str_replace('\\', '/', $candidate);
        if ($rootNorm === '' || $normalized === '' || str_contains($normalized, '..')) return null;
        $isAbsolute = preg_match('/^[A-Za-z]:\//', $normalized) || str_starts_with($normalized, '/');
        $full = realpath($isAbsolute ? $normalized : $rootNorm.'/'.ltrim($normalized, '/'));
        if (! $full) return null;
        $fullNorm = str_replace('\\', '/', $full);
        if (DIRECTORY_SEPARATOR === '\\') { $fullNorm = strtolower($fullNorm); $rootNorm = strtolower($rootNorm); }
        $allowed = str_starts_with($fullNorm, $rootNorm.'/project-files/'.$task->project_id.'/')
            || str_starts_with($fullNorm, $rootNorm.'/agent-workspaces/');
        if (! $allowed || ! is_file($full)) return null;
        if (filesize($full) > 2 * 1024 * 1024) return null;
        $content = file_get_contents($full);
        return $content !== false ? $content : null;
    }

    private function writeVerifiedFile(int $projectId, string $relativeUnderProject, string $content): array
    {
        $root = rtrim((string) config('aioffice.workspace_root'), '/').'/project-files/'.$projectId;
        if (! is_dir($root) && ! @mkdir($root, 0775, true)) {
            throw new DomainException('Unable to create project deliverables directory.', 500);
        }
        $parts = explode('/', str_replace('\\', '/', $relativeUnderProject));
        $safeParts = [];
        foreach ($parts as $i => $part) {
            $safeParts[] = $i === count($parts) - 1 ? $this->safeFilename($part) : preg_replace('/[^A-Za-z0-9_-]/', '', $part);
        }
        $relativeUnderProject = implode('/', $safeParts);
        $fullPath = $root.'/'.$relativeUnderProject;
        $directory = dirname($fullPath);
        if (! is_dir($directory) && ! @mkdir($directory, 0775, true)) {
            throw new DomainException('Unable to create deliverable folder.', 500);
        }
        if (file_put_contents($fullPath, $content, LOCK_EX) === false) {
            throw new DomainException('Unable to persist deliverable file.', 500);
        }
        $size = filesize($fullPath);
        if ($size === false || $size <= 0) {
            throw new DomainException('Persisted deliverable file is empty.', 500);
        }
        $rootNormalized = str_replace('\\', '/', rtrim((string) config('aioffice.workspace_root'), '/'));
        $workspaceRelative = $rootNormalized.'/project-files/'.$projectId.'/'.$relativeUnderProject;

        return [
            'path' => 'project-files/'.$projectId.'/'.$relativeUnderProject,
            'relative_path' => $workspaceRelative,
            'size' => (int) $size,
            'sha256' => hash_file('sha256', $fullPath),
            'mime_type' => $this->mimeForExtension(pathinfo($fullPath, PATHINFO_EXTENSION)),
            'preview' => mb_substr($content, 0, 12000),
        ];
    }

    private function safeFilename(string $name): string
    {
        $name = basename(str_replace('\\', '/', $name));
        $name = preg_replace('/[^A-Za-z0-9._-]/', '-', $name) ?: 'deliverable.md';
        $name = ltrim($name, '.');
        if ($name === '' || str_starts_with(strtolower($name), '.env')) $name = 'deliverable-'.$name;
        $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        $allowed = ['md', 'markdown', 'txt', 'json', 'csv', 'html', 'htm', 'py', 'js', 'ts', 'php', 'css', 'yaml', 'yml', 'xml', 'sql', 'xlsx', 'log'];
        if (! in_array($extension, $allowed, true)) $name .= '.md';
        if (in_array($name, ['con', 'prn', 'aux', 'nul'], true)) $name = 'file-'.$name;
        return substr($name, 0, 180);
    }

    private function mimeForExtension(string $ext): string
    {
        return match (strtolower($ext)) {
            'md', 'markdown' => 'text/markdown', 'json' => 'application/json', 'csv' => 'text/csv',
            'html', 'htm' => 'text/html', 'py' => 'text/x-python', 'js' => 'text/javascript', 'php' => 'text/x-php',
            'css' => 'text/css', 'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            default => 'text/plain',
        };
    }

    private function scheduleRework(Task $task, ?Agent $reviewer, string $feedback, bool $countRetry, ?int $userId = null): void
    {
        if ($task->status !== 'REWORK') {
            $task = $this->stateMachine->transition($task, 'REWORK', ['note' => $feedback, 'user_id' => $userId, 'actor_agent_id' => $reviewer?->id]);
        }
        $meta = $task->metadata ?? [];
        $meta['rework_feedback'][] = ['feedback' => $feedback, 'at' => now()->toIso8601String(), 'by' => $reviewer?->name ?? 'CEO'];
        $task->forceFill(['review_notes' => $feedback, 'metadata' => $meta])->save();

        if ($reviewer && $task->assigned_agent_id) {
            $msgId = DB::table('agent_messages')->insertGetId([
                'sender_agent_id' => $reviewer->id, 'receiver_agent_id' => $task->assigned_agent_id,
                'project_id' => $task->project_id, 'task_id' => $task->id, 'message_type' => 'review_request',
                'channel' => 'task:'.$task->id, 'message' => "Quality review feedback for \"{$task->title}\": {$feedback}",
                'metadata' => json_encode(['rework' => true, 'auto_reply' => false]), 'is_read' => false,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            app(MessageService::class)->broadcastStoredMessage((int) $msgId);
        }

        if ($countRetry) {
            $task->forceFill(['retry_count' => (int) $task->retry_count + 1])->save();
        }
        $this->requeueAfterRework($task->fresh(), $userId);
    }

    private function requeueAfterRework(Task $task, ?int $userId = null): Task
    {
        if ($task->status === 'REVIEW') {
            $task = $this->stateMachine->transition($task, 'REWORK', ['user_id' => $userId, 'note' => 'Queued for rework']);
        }
        if (! $task->assigned_agent_id) {
            $this->dispatcher->autoAssign($task->fresh(), data_get($task->metadata, 'suggested_department'), data_get($task->metadata, 'required_skills', []));
            $task = $task->fresh();
        }
        if ($task->status !== 'ASSIGNED') {
            $context = ['user_id' => $userId, 'reset_progress' => true, 'note' => 'Reassigned for execution after rework/retry'];
            if ($task->assigned_agent_id) $context['agent_id'] = (int) $task->assigned_agent_id;
            $task = $this->stateMachine->transition($task, 'ASSIGNED', $context);
        }
        $projectStatus = Project::where('id', $task->project_id)->value('status');
        if ($projectStatus === 'FAILED' || $projectStatus === 'REVIEW') {
            Project::where('id', $task->project_id)->update(['status' => 'ACTIVE', 'completion_date' => null, 'updated_at' => now()]);
        }
        $this->dispatcher->dispatchReady($task->project_id);
        return $task->fresh();
    }

    private function selectReviewer(Task $task): Agent
    {
        $query = Agent::query()->where('id', '!=', $task->assigned_agent_id ?? 0)->where('is_online', true)->where('runtime_state', '!=', 'stopped');
        foreach (['QA Lead', 'Test Engineer', 'QA Tester', 'Code Reviewer', 'Lead Developer'] as $designation) {
            $candidate = (clone $query)->where('designation', $designation)->where('runtime_state', 'running')->first()
                ?? (clone $query)->where('designation', $designation)->first();
            if ($candidate) return $candidate;
        }
        $manager = (clone $query)->where('designation', 'AI Manager')->first();
        if ($manager) return $manager;
        $fallback = $query->first();
        if (! $fallback) throw new DomainException('No independent employee is available to perform quality review.');
        return $fallback;
    }

    public function createApprovalOnce(array $data): Approval
    {
        $existing = Approval::query()->where('status', 'PENDING')->where('type', $data['type'])
            ->when(isset($data['task_id']) && $data['task_id'] !== null, fn ($q) => $q->where('task_id', $data['task_id']), fn ($q) => $q->whereNull('task_id'))
            ->when(isset($data['project_id']) && $data['project_id'] !== null, fn ($q) => $q->where('project_id', $data['project_id']), fn ($q) => $q->whereNull('project_id'))
            ->first();
        if ($existing) return $existing;

        return Approval::create([
            'approval_uuid' => (string) Str::uuid(),
            'type' => $data['type'],
            'status' => 'PENDING',
            'requested_by_agent_id' => $data['requested_by_agent_id'] ?? null,
            'project_id' => $data['project_id'] ?? null,
            'task_id' => $data['task_id'] ?? null,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'payload' => $data['payload'] ?? null,
        ]);
    }

    public function notifyAdmins(string $type, string $title, string $message, array $extra = []): void
    {
        $userIds = User::query()->where('role', 'ceo')->pluck('id');
        foreach ($userIds as $id) {
            DB::table('notifications')->insert([
                'id' => (string) Str::uuid(), 'type' => $type, 'notifiable_type' => 'user', 'notifiable_id' => $id,
                'data' => json_encode(array_merge(['title' => $title, 'message' => $message], $extra)),
                'read_at' => null, 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
    }

    public function logActivity(?int $userId, ?int $projectId, ?int $taskId, string $event, string $description, array $properties = [], ?int $agentId = null): void
    {
        DB::table('activity_logs')->insert([
            'user_id' => $userId, 'agent_id' => $agentId, 'project_id' => $projectId, 'task_id' => $taskId,
            'event' => $event, 'description' => $description, 'properties' => json_encode($properties),
            'ip_address' => request()?->ip(), 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    private function failPlanning(Project $project, string $message): never
    {
        $project->forceFill(['status' => 'FAILED'])->save();
        $this->notifyAdmins('project.failed', 'Project planning failed', "{$project->name}: {$message}", ['project_id' => $project->id]);
        throw new DomainException($message, 502);
    }

    private function validatePlanGraph(array $tasks): void
    {
        $n = count($tasks);
        $edges = [];
        for ($i = 0; $i < $n; $i++) {
            if (trim((string) ($tasks[$i]['title'] ?? '')) === '') {
                throw new DomainException('AI Manager plan contains a task without a title.', 502);
            }
            foreach (($tasks[$i]['dependencies'] ?? []) as $dep) {
                if (! is_int($dep) && ! ctype_digit((string) $dep)) {
                    throw new DomainException('AI Manager plan contains an invalid dependency index.', 502);
                }
                $dep = (int) $dep;
                if ($dep < 0 || $dep >= $n || $dep === $i) {
                    throw new DomainException('AI Manager plan contains out-of-range or self dependencies.', 502);
                }
                $edges[$i][] = $dep;
            }
        }
        // Kahn topological check on dependency edges.
        $indegree = array_fill(0, $n, 0);
        foreach ($edges as $i => $deps) $indegree[$i] = count(array_unique($deps));
        $queue = [];
        for ($i = 0; $i < $n; $i++) if ($indegree[$i] === 0) $queue[] = $i;
        $seen = 0;
        while ($queue) {
            $cur = array_shift($queue);
            $seen++;
            foreach ($edges as $i => $deps) {
                if (in_array($cur, $deps, true)) {
                    $indegree[$i]--;
                    if ($indegree[$i] === 0) $queue[] = $i;
                }
            }
        }
        if ($seen !== $n) {
            throw new DomainException('AI Manager plan contains circular dependencies.', 502);
        }
    }
}
