<?php

namespace App\Jobs;

use App\Models\Task;
use App\Services\ProjectOrchestrator;
use App\Services\TaskDispatcher;
use App\Services\TaskStateMachine;
use App\Support\Redactor;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Throwable;

class ExecuteTaskJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 90;

    public bool $failOnTimeout = true;

    public function __construct(public readonly int $taskId) {}

    public function backoff(): array
    {
        return [10, 30];
    }

    public function handle(ProjectOrchestrator $orchestrator): void
    {
        $orchestrator->beginTaskExecution($this->taskId);
    }

    public function failed(?Throwable $exception): void
    {
        $task = Task::find($this->taskId);
        if (! $task) return;

        $message = Redactor::text($exception?->getMessage() ?: 'Task execution worker failed to start the agent runtime.');

        DB::table('agent_sessions')->where('task_id', $task->id)->whereIn('status', ['running', 'paused'])->update([
            'status' => 'failed', 'ended_at' => now(), 'updated_at' => now(),
        ]);

        if (in_array($task->status, ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'], true)) {
            try {
                app(TaskStateMachine::class)->transition($task->fresh(), 'FAILED', [
                    'error' => $message,
                    'note' => 'Execution job exhausted retries: '.$message,
                ]);
            } catch (Throwable $transitionError) {
                report($transitionError);
            }
        }

        $orchestrator = app(ProjectOrchestrator::class);
        $orchestrator->notifyAdmins('task.failed', 'Task execution job failed', "{$task->title}: {$message}", ['task_id' => $task->id, 'project_id' => $task->project_id]);
        app(TaskDispatcher::class)->dispatchReady($task->project_id);
        $orchestrator->checkProjectCompletion($task->project_id);
    }
}
