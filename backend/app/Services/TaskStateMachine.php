<?php

namespace App\Services;

use App\Events\OfficeBroadcast;
use App\Exceptions\DomainException;
use App\Models\Task;
use Illuminate\Support\Facades\DB;
use Throwable;

class TaskStateMachine
{
    public const STATUSES = [
        'CREATED', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'BLOCKED',
        'REVIEW', 'REWORK', 'COMPLETED', 'FAILED', 'CANCELLED',
    ];

    private const ALLOWED = [
        'CREATED' => ['ASSIGNED', 'CANCELLED'],
        'ASSIGNED' => ['ASSIGNED', 'ACCEPTED', 'CANCELLED', 'FAILED'],
        'ACCEPTED' => ['IN_PROGRESS', 'BLOCKED', 'CANCELLED', 'FAILED'],
        'IN_PROGRESS' => ['BLOCKED', 'REVIEW', 'FAILED', 'CANCELLED'],
        'BLOCKED' => ['ASSIGNED', 'IN_PROGRESS', 'CANCELLED', 'FAILED'],
        'REVIEW' => ['COMPLETED', 'REWORK', 'CANCELLED'],
        'REWORK' => ['ASSIGNED', 'IN_PROGRESS', 'CANCELLED', 'FAILED'],
        'COMPLETED' => ['REWORK'],
        'FAILED' => ['ASSIGNED', 'CANCELLED'],
        'CANCELLED' => ['ASSIGNED'],
    ];

    public function __construct(private readonly TaskDependencyService $dependencies) {}

    public function canTransition(string $from, string $to): bool
    {
        return in_array($to, self::ALLOWED[$from] ?? [], true);
    }

    public function transition(Task $task, string $to, array $context = []): Task
    {
        $to = strtoupper($to);
        if (! in_array($to, self::STATUSES, true)) {
            throw new DomainException("Unknown task status {$to}.");
        }

        $updated = DB::transaction(function () use ($task, $to, $context) {
            $fresh = Task::query()->lockForUpdate()->findOrFail($task->id);
            $from = $fresh->status;
            if ($from === $to && $to !== 'ASSIGNED') {
                return $fresh;
            }
            if (! $this->canTransition($from, $to)) {
                throw new DomainException("Illegal task state transition from {$from} to {$to}.");
            }

            if ($to === 'ASSIGNED' && ! ($fresh->assigned_agent_id || ($context['agent_id'] ?? null))) {
                throw new DomainException('An agent must be assigned before a task enters ASSIGNED.');
            }

            if (in_array($to, ['IN_PROGRESS', 'ACCEPTED'], true) && empty($context['skip_dependency_check'])) {
                $this->dependencies->assertReady($fresh);
            }

            if ($to === 'REVIEW' && empty($context['skip_output_check'])) {
                $hasSummary = filled($fresh->result_summary) || filled(data_get($fresh->output, 'summary'));
                $deliverables = is_array($fresh->deliverables) ? $fresh->deliverables : [];
                if (! $hasSummary && ! $deliverables) {
                    throw new DomainException('A task cannot enter REVIEW without actual output or deliverables.');
                }
            }

            if ($to === 'COMPLETED' && ($fresh->approval_required ?? false) && empty($context['human_approved']) && empty($context['force'])) {
                $pending = DB::table('approvals')->where('task_id', $fresh->id)->where('status', 'PENDING')->exists();
                if ($pending || empty($context['review_passed'])) {
                    throw new DomainException('This task requires explicit approval before completion.');
                }
            }

            if ($to === 'COMPLETED' && $from !== 'REVIEW' && empty($context['force'])) {
                throw new DomainException('Tasks must pass through REVIEW before completion.');
            }

            if ($to === 'COMPLETED' && empty($context['force'])) {
                $this->assertCompletionEvidence($fresh);
            }

            $attributes = ['status' => $to];
            if (array_key_exists('agent_id', $context)) {
                $attributes['assigned_agent_id'] = $context['agent_id'];
            }
            if ($to === 'IN_PROGRESS') {
                $attributes['started_at'] = $fresh->started_at ?? now();
                $attributes['error_message'] = null;
            }
            if ($to === 'COMPLETED') {
                $attributes['completed_at'] = now();
                $attributes['progress'] = 100;
                $attributes['error_message'] = null;
            } elseif ($to === 'REVIEW') {
                $attributes['progress'] = max(90, (int) $fresh->progress);
            } elseif ($to === 'FAILED') {
                $attributes['error_message'] = $context['error'] ?? $fresh->error_message;
            } elseif (in_array($to, ['CREATED', 'ASSIGNED'], true) && ($context['reset_progress'] ?? false)) {
                $attributes['progress'] = 0;
                $attributes['error_message'] = null;
            }

            $fresh->forceFill($attributes)->save();

            DB::table('task_transitions')->insert([
                'task_id' => $fresh->id,
                'from_status' => $from,
                'to_status' => $to,
                'actor_user_id' => $context['user_id'] ?? null,
                'actor_agent_id' => $context['actor_agent_id'] ?? null,
                'note' => $context['note'] ?? null,
                'metadata' => json_encode(array_merge($context['metadata'] ?? [], ['source' => $context['source'] ?? 'system']), JSON_UNESCAPED_SLASHES),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            DB::table('activity_logs')->insert([
                'user_id' => $context['user_id'] ?? null,
                'agent_id' => $fresh->assigned_agent_id,
                'project_id' => $fresh->project_id,
                'task_id' => $fresh->id,
                'event' => 'task.' . strtolower($to),
                'description' => "Task #{$fresh->id} {$fresh->title}: {$from} → {$to}" . (! empty($context['note']) ? " ({$context['note']})" : ''),
                'properties' => json_encode(['from' => $from, 'to' => $to, 'note' => $context['note'] ?? null]),
                'ip_address' => request()?->ip(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return $fresh->refresh();
        });

        $this->emitTransitionEvents($updated, $context);

        return $updated;
    }

    private function assertCompletionEvidence(Task $task): void
    {
        $deliverables = is_array($task->deliverables) ? $task->deliverables : [];
        if (! $deliverables) {
            if (! filled($task->result_summary) && ! filled(data_get($task->output, 'summary'))) {
                throw new DomainException('A task cannot be completed without a result summary or verified deliverables.');
            }
            return;
        }

        $rootReal = realpath((string) config('aioffice.workspace_root')) ?: (string) config('aioffice.workspace_root');
        $rootNorm = rtrim(str_replace('\\', '/', $rootReal), '/');
        foreach ($deliverables as $item) {
            $path = is_array($item) ? (string) ($item['path'] ?? '') : '';
            $pathNorm = str_replace('\\', '/', $path);
            if ($pathNorm === '' || str_contains($pathNorm, '..') || str_starts_with($pathNorm, '/') || preg_match('/^[A-Za-z]:\//', $pathNorm)) {
                throw new DomainException('Deliverable evidence must reference a workspace-relative file path.');
            }
            $full = realpath($rootNorm.'/'.$pathNorm);
            $fullNorm = $full ? str_replace('\\', '/', $full) : '';
            $prefixOk = DIRECTORY_SEPARATOR === '\\'
                ? str_starts_with(strtolower($fullNorm), strtolower($rootNorm).'/')
                : str_starts_with($fullNorm, $rootNorm.'/');
            if (! $full || ! $prefixOk || ! is_file($full)) {
                throw new DomainException("Deliverable file not found in workspace: {$pathNorm}");
            }
            $size = filesize($full);
            if ($size === false || $size <= 0) {
                throw new DomainException("Deliverable file is empty: {$pathNorm}");
            }
            $expectedHash = is_array($item) ? ($item['sha256'] ?? null) : null;
            if (is_string($expectedHash) && $expectedHash !== '' && ! hash_equals(strtolower($expectedHash), strtolower((string) hash_file('sha256', $full)))) {
                throw new DomainException("Deliverable checksum mismatch: {$pathNorm}");
            }
        }
    }

    private function emitTransitionEvents(Task $task, array $context): void
    {
        $agent = $task->assigned_agent_id ? \App\Models\Agent::find($task->assigned_agent_id) : null;
        $broadcast = null;
        $agentUpdate = null;

        switch ($task->status) {
            case 'ASSIGNED':
                $broadcast = 'agent.task_assigned';
                if ($agent) {
                    $agentUpdate = [$task->assigned_agent_id, ['status' => $agent->status === 'OFFLINE' ? 'OFFLINE' : 'IDLE', 'current_activity' => 'Assigned: '.$task->title]];
                }
                break;
            case 'IN_PROGRESS':
                $broadcast = 'agent.task_started';
                if ($agent) {
                    $animation = str_contains(strtolower($agent->designation), 'research') ? 'RESEARCHING' : 'WORKING';
                    $agentUpdate = [$task->assigned_agent_id, ['status' => 'WORKING', 'animation_state' => $animation, 'current_activity' => $task->title, 'is_online' => true, 'last_seen_at' => now()]];
                }
                break;
            case 'BLOCKED':
                $agentUpdate = $agent ? [$agent->id, ['status' => 'WAITING', 'animation_state' => 'WAITING', 'current_activity' => 'Blocked: '.$task->title]] : null;
                break;
            case 'REVIEW':
                $agentUpdate = $agent ? [$agent->id, ['status' => 'WAITING', 'animation_state' => 'WAITING', 'current_activity' => 'Awaiting review: '.$task->title]] : null;
                break;
            case 'COMPLETED':
                $broadcast = 'agent.task_completed';
                if ($agent) {
                    $metrics = $agent->performance_metrics ?? [];
                    $metrics['tasks_completed'] = (int) ($metrics['tasks_completed'] ?? 0) + 1;
                    $agentUpdate = [$agent->id, ['status' => 'IDLE', 'animation_state' => 'COMPLETED', 'current_activity' => 'Completed: '.$task->title, 'performance_metrics' => json_encode($metrics)]];
                }
                break;
            case 'FAILED':
                $broadcast = 'agent.task_failed';
                if ($agent) {
                    $metrics = $agent->performance_metrics ?? [];
                    $metrics['tasks_failed'] = (int) ($metrics['tasks_failed'] ?? 0) + 1;
                    $agentUpdate = [$agent->id, ['status' => 'ERROR', 'animation_state' => 'ERROR', 'current_activity' => 'Failed: '.$task->title, 'performance_metrics' => json_encode($metrics)]];
                }
                break;
            case 'CANCELLED':
                $agentUpdate = $agent ? [$agent->id, ['status' => 'IDLE', 'animation_state' => 'IDLE', 'current_activity' => 'Idle']] : null;
                break;
        }

        try {
            if ($agentUpdate) {
                [$agentId, $updates] = $agentUpdate;
                DB::table('agents')->where('id', $agentId)->update(array_merge($updates, ['updated_at' => now()]));
                $freshAgent = \App\Models\Agent::find($agentId);
                if ($freshAgent) {
                    event(new OfficeBroadcast('agent.status_changed', [
                        'agent_id' => $freshAgent->id,
                        'status' => $freshAgent->status,
                        'animation_state' => $freshAgent->animation_state,
                        'current_activity' => $freshAgent->current_activity,
                        'is_online' => (bool) $freshAgent->is_online,
                    ]));
                }
            }

            if ($broadcast) {
                event(new OfficeBroadcast($broadcast, [
                    'agent_id' => $task->assigned_agent_id,
                    'task_id' => $task->id,
                    'project_id' => $task->project_id,
                    'task' => [
                        'id' => $task->id,
                        'title' => $task->title,
                        'status' => $task->status,
                        'progress' => (int) $task->progress,
                    ],
                    'status' => $task->status,
                    'progress' => (int) $task->progress,
                    'message' => $context['note'] ?? null,
                    'animation_state' => $agent ? $agent->fresh()->animation_state : null,
                ]));
            }
        } catch (Throwable $e) {
            report($e);
        }
    }
}
