<?php

namespace App\Jobs;

use App\Models\Task;
use App\Services\OfficeEventService;
use App\Services\ProjectOrchestrator;
use App\Support\Redactor;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

class ReviewTaskJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public int $timeout = 420;

    public bool $failOnTimeout = true;

    public function __construct(public readonly int $taskId) {}

    public function handle(ProjectOrchestrator $orchestrator): void
    {
        try {
            $orchestrator->reviewTask($this->taskId);
        } catch (Throwable $e) {
            report($e);
            $this->escalateToHumanReview($e);
        }
    }

    public function failed(?Throwable $exception): void
    {
        if ($exception) {
            $this->escalateToHumanReview($exception);
        }
    }

    private function escalateToHumanReview(Throwable $exception): void
    {
        $task = Task::with('project')->find($this->taskId);
        if (! $task || $task->status !== 'REVIEW') {
            return;
        }

        $reason = Redactor::text($exception->getMessage() ?: 'Quality review model unavailable.');
        $reviewerNote = trim(($task->review_notes ? $task->review_notes."\n" : '')."Automated quality review unavailable ({$reason}); escalated to CEO for human review.");
        $task->forceFill(['review_notes' => $reviewerNote])->save();

        $orchestrator = app(ProjectOrchestrator::class);
        $approval = $orchestrator->createApprovalOnce([
            'type' => 'task_completion',
            'project_id' => $task->project_id,
            'task_id' => $task->id,
            'requested_by_agent_id' => $task->assigned_agent_id,
            'title' => 'Human review required (AI review unavailable): '.$task->title,
            'description' => $task->result_summary ?: 'Task deliverables require human verification.',
            'payload' => [
                'escalated_to_human' => true,
                'review_error' => $reason,
                'deliverables' => $task->deliverables,
                'review_notes' => $reviewerNote,
            ],
        ]);

        app(OfficeEventService::class)->emit('approval.required', [
            'approval_id' => $approval->id, 'approval' => $approval, 'task_id' => $task->id,
            'project_id' => $task->project_id, 'title' => $approval->title, 'escalated' => true,
        ], $task->assigned_agent_id, $task->project_id, $task->id);
        $orchestrator->notifyAdmins('approval.required', 'Task needs human review', "{$task->title}: automated review unavailable ({$reason}). Deliverables are ready for CEO inspection.", ['approval_id' => $approval->id, 'task_id' => $task->id]);
        $orchestrator->logActivity(null, $task->project_id, $task->id, 'task.review_escalated', "Task #{$task->id} escalated to human review", ['error' => $reason]);
    }
}
