<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Approval;
use App\Models\User;
use App\Support\Redactor;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class ApprovalService
{
    public const TYPES = ['task_completion', 'project_delivery', 'tool_action', 'deployment', 'external_publish'];

    public function __construct(
        private readonly OfficeEventService $events,
        private readonly ProjectOrchestrator $orchestrator,
    ) {}

    public function request(array $data): Approval
    {
        $type = (string) ($data['type'] ?? 'tool_action');
        if (! in_array($type, self::TYPES, true)) {
            $payloadOriginal = $type;
            $type = 'tool_action';
            $data['payload'] = array_merge($data['payload'] ?? [], ['requested_action_type' => $payloadOriginal]);
        }

        $projectId = isset($data['project_id']) ? (int) $data['project_id'] : null;
        $taskId = isset($data['task_id']) ? (int) $data['task_id'] : null;
        $agentId = $data['requested_by_agent_id'] ?? $data['agent_id'] ?? null;
        $agentId = $agentId !== null ? (int) $agentId : null;
        $payload = is_array($data['payload'] ?? null) ? Redactor::array($data['payload']) : [];
        if (! empty($data['tool_execution_id'])) {
            $payload['tool_execution_id'] = (int) $data['tool_execution_id'];
        }

        $existing = Approval::query()
            ->where('status', 'PENDING')
            ->where('type', $type)
            ->when($taskId !== null, fn ($q) => $q->where('task_id', $taskId), fn ($q) => $q->whereNull('task_id'))
            ->when($projectId !== null, fn ($q) => $q->where('project_id', $projectId), fn ($q) => $q->whereNull('project_id'))
            ->latest('id')->limit(20)->get()
            ->first(function (Approval $candidate) use ($type, $payload) {
                if ($type !== 'tool_action') return true;
                $aTool = $candidate->payload['tool_name'] ?? ($candidate->payload['action'] ?? null);
                $bTool = $payload['tool_name'] ?? ($payload['action'] ?? null);
                return $aTool === $bTool;
            });

        if ($existing) {
            return $existing;
        }

        $approval = Approval::query()->create([
            'approval_uuid' => (string) Str::uuid(),
            'type' => $type,
            'status' => 'PENDING',
            'requested_by_agent_id' => $agentId,
            'project_id' => $projectId,
            'task_id' => $taskId,
            'title' => mb_substr(trim((string) ($data['title'] ?? 'Approval request')), 0, 250) ?: 'Approval request',
            'description' => isset($data['description']) ? Redactor::text((string) $data['description']) : null,
            'payload' => $payload,
            'expires_at' => $data['expires_at'] ?? null,
        ]);

        if (! empty($data['tool_execution_id'])) {
            DB::table('tool_executions')->where('id', (int) $data['tool_execution_id'])->update([
                'requires_approval' => true, 'status' => 'AWAITING_APPROVAL', 'updated_at' => now(),
            ]);
        }

        $this->orchestrator->notifyAdmins('approval.required', 'Approval required: '.$approval->title, $approval->description ?: 'An approval decision is required.', [
            'approval_id' => $approval->id, 'approval_type' => $type, 'project_id' => $projectId, 'task_id' => $taskId,
        ]);
        $this->events->emit('approval.required', [
            'approval_id' => $approval->id,
            'approval_uuid' => $approval->approval_uuid,
            'approval_type' => $type,
            'type' => $type,
            'title' => $approval->title,
            'description' => $approval->description,
            'project_id' => $projectId,
            'task_id' => $taskId,
            'agent_id' => $agentId,
            'approval' => $approval->toArray(),
        ], $agentId, $projectId, $taskId);
        $this->orchestrator->logActivity(null, $projectId, $taskId, 'approval.requested', "Approval requested: {$approval->title}", ['approval_id' => $approval->id, 'type' => $type], $agentId);

        return $approval->fresh();
    }

    public function approve(Approval $approval, User $user, ?string $notes = null): Approval
    {
        $this->assertPending($approval);
        $notes = $notes !== null ? trim(Redactor::text($notes)) : null;

        DB::transaction(function () use ($approval, $user, $notes) {
            $locked = Approval::query()->lockForUpdate()->findOrFail($approval->id);
            $this->assertPending($locked);

            if ($locked->type === 'task_completion' && $locked->task_id) {
                $task = $locked->task()->first();
                if ($task && $task->status === 'REVIEW') {
                    $this->orchestrator->approveTask($task, $user, $notes);
                }
            } elseif ($locked->type === 'project_delivery' && $locked->project_id) {
                $project = $locked->project()->first();
                if ($project && $project->status === 'REVIEW') {
                    $this->orchestrator->approveProject($project, $user, $notes);
                }
            }

            $locked->forceFill([
                'status' => 'APPROVED',
                'reviewed_by_user_id' => $user->id,
                'decision_notes' => $notes,
                'decided_at' => now(),
            ])->save();

            if ($locked->type === 'tool_action') {
                $payload = $locked->payload ?? [];
                $payload['approved'] = true;
                $payload['approved_by_user_id'] = $user->id;
                $payload['approved_at'] = now()->toIso8601String();
                $payload['approval_uuid'] = $locked->approval_uuid;
                $locked->forceFill(['payload' => $payload])->save();

                if (! empty($payload['tool_execution_id'])) {
                    DB::table('tool_executions')->where('id', (int) $payload['tool_execution_id'])->update([
                        'status' => 'APPROVED', 'approved_by_user_id' => $user->id, 'updated_at' => now(),
                    ]);
                }
                if ($locked->requested_by_agent_id) {
                    $stored = app(MessageService::class)->store([
                        'sender_agent_id' => null, 'sender_user_id' => $user->id,
                        'receiver_agent_id' => $locked->requested_by_agent_id,
                        'project_id' => $locked->project_id, 'task_id' => $locked->task_id,
                        'message_type' => 'system',
                        'message' => "CEO approved your request \"{$locked->title}\" (approval reference {$locked->approval_uuid}).".($notes ? ' '.$notes : ''),
                        'metadata' => ['approval_id' => $locked->id, 'approval_uuid' => $locked->approval_uuid, 'approved' => true, 'auto_reply' => false],
                        'is_read' => true,
                    ]);
                    app(MessageService::class)->broadcastStoredMessage($stored->id);
                }
            }
        });

        $fresh = $approval->fresh(['requestedByAgent', 'reviewedByUser', 'project', 'task']);
        $this->afterDecision($fresh, $user, 'approved');
        return $fresh;
    }

    public function reject(Approval $approval, User $user, ?string $notes = null): Approval
    {
        $this->assertPending($approval);
        $notes = $notes !== null ? trim(Redactor::text($notes)) : null;
        $feedback = $notes ?: 'Rejected by CEO.';

        DB::transaction(function () use ($approval, $user, $feedback, $notes) {
            $locked = Approval::query()->lockForUpdate()->findOrFail($approval->id);
            $this->assertPending($locked);

            if ($locked->type === 'task_completion' && $locked->task_id) {
                $task = $locked->task()->first();
                if ($task && in_array($task->status, ['REVIEW', 'COMPLETED'], true)) {
                    try {
                        $this->orchestrator->rejectTask($task, $user, $feedback);
                    } catch (Throwable $e) {
                        report($e);
                    }
                }
            } elseif ($locked->type === 'project_delivery' && $locked->project_id) {
                $project = $locked->project()->first();
                if ($project && $project->status === 'REVIEW') {
                    $this->orchestrator->rejectProjectDelivery($project, $user, $feedback);
                }
            }

            $payload = $locked->payload ?? [];
            $payload['approved'] = false;
            $locked->forceFill([
                'status' => 'REJECTED',
                'reviewed_by_user_id' => $user->id,
                'decision_notes' => $feedback,
                'decided_at' => now(),
                'payload' => $payload,
            ])->save();

            if ($locked->type === 'tool_action') {
                if (! empty($payload['tool_execution_id'])) {
                    DB::table('tool_executions')->where('id', (int) $payload['tool_execution_id'])->update([
                        'status' => 'REJECTED', 'approved_by_user_id' => $user->id, 'error_message' => $feedback, 'updated_at' => now(),
                    ]);
                }
                if ($locked->requested_by_agent_id) {
                    $stored = app(MessageService::class)->store([
                        'sender_user_id' => $user->id,
                        'receiver_agent_id' => $locked->requested_by_agent_id,
                        'project_id' => $locked->project_id, 'task_id' => $locked->task_id,
                        'message_type' => 'system',
                        'message' => "CEO rejected your request \"{$locked->title}\": {$feedback}",
                        'metadata' => ['approval_id' => $locked->id, 'approved' => false, 'auto_reply' => false],
                        'is_read' => true,
                    ]);
                    app(MessageService::class)->broadcastStoredMessage($stored->id);
                }
            }
        });

        $fresh = $approval->fresh(['requestedByAgent', 'reviewedByUser', 'project', 'task']);
        $this->afterDecision($fresh, $user, 'rejected');
        return $fresh;
    }

    public function cancelForTask(int $taskId): void
    {
        Approval::query()->where('task_id', $taskId)->where('status', 'PENDING')->update([
            'status' => 'CANCELLED', 'decided_at' => now(), 'decision_notes' => 'Task cancelled.', 'updated_at' => now(),
        ]);
    }

    private function afterDecision(Approval $approval, User $user, string $decision): void
    {
        $this->events->emit('approval.'.$decision, [
            'approval_id' => $approval->id,
            'approval_uuid' => $approval->approval_uuid,
            'type' => $approval->type,
            'status' => $approval->status,
            'title' => $approval->title,
            'decision_notes' => $approval->decision_notes,
            'reviewed_by_user_id' => $user->id,
            'project_id' => $approval->project_id,
            'task_id' => $approval->task_id,
        ], $approval->requested_by_agent_id, $approval->project_id, $approval->task_id);

        $this->orchestrator->logActivity(
            $user->id, $approval->project_id, $approval->task_id,
            'approval.'.$decision, "Approval {$approval->id} {$decision}: {$approval->title}",
            ['approval_id' => $approval->id, 'type' => $approval->type, 'notes' => $approval->decision_notes],
            $approval->requested_by_agent_id,
        );
    }

    private function assertPending(Approval $approval): void
    {
        if ($approval->status !== 'PENDING') {
            throw new DomainException("This approval has already been {$approval->status} and cannot be decided again.", 409);
        }
        if ($approval->expires_at && $approval->expires_at->isPast()) {
            throw new DomainException('This approval request has expired.', 409);
        }
    }
}
