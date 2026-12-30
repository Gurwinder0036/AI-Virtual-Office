<?php

namespace App\Jobs;

use App\Models\Project;
use App\Services\OfficeEventService;
use App\Services\ProjectOrchestrator;
use App\Support\Redactor;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

class PlanProjectJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public int $timeout = 420;

    public bool $failOnTimeout = true;

    public function __construct(public readonly int $projectId, public readonly bool $resetPlan = false) {}

    public function handle(ProjectOrchestrator $orchestrator): void
    {
        $orchestrator->executePlanning($this->projectId, $this->resetPlan);
    }

    public function failed(?Throwable $exception): void
    {
        $project = Project::find($this->projectId);
        if (! $project || in_array($project->status, ['ACTIVE', 'REVIEW', 'COMPLETED'], true)) {
            return;
        }

        $message = Redactor::text($exception?->getMessage() ?: 'AI Manager planning timed out or failed unexpectedly.');
        $settings = $project->settings ?? [];
        $settings['plan_error'] = $message;
        $project->forceFill(['status' => 'FAILED', 'settings' => $settings])->save();

        $orchestrator = app(ProjectOrchestrator::class);
        $orchestrator->notifyAdmins('project.failed', 'Project planning failed', "{$project->name}: {$message}", ['project_id' => $project->id]);
        $orchestrator->logActivity(null, $project->id, null, 'project.plan_failed', "Planning failed for {$project->name}: {$message}");
        app(OfficeEventService::class)->emit('project.status_changed', [
            'project_id' => $project->id, 'status' => 'FAILED', 'error' => $message,
        ], null, $project->id, null);
    }
}
