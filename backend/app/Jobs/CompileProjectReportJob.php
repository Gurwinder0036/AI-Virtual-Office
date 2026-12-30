<?php

namespace App\Jobs;

use App\Models\Project;
use App\Services\ProjectOrchestrator;
use App\Support\Redactor;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

class CompileProjectReportJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    public int $timeout = 420;

    public bool $failOnTimeout = true;

    public function __construct(public readonly int $projectId) {}

    public function backoff(): array
    {
        return [15];
    }

    public function handle(ProjectOrchestrator $orchestrator): void
    {
        $project = Project::findOrFail($this->projectId);
        if (in_array($project->status, ['COMPLETED', 'CANCELLED'], true)) {
            return;
        }
        $orchestrator->compileProjectReport($this->projectId);
    }

    public function failed(?Throwable $exception): void
    {
        $project = Project::find($this->projectId);
        if (! $project || in_array($project->status, ['COMPLETED', 'CANCELLED'], true)) {
            return;
        }
        $message = Redactor::text($exception?->getMessage() ?: 'Report compilation job failed.');
        $settings = $project->settings ?? [];
        $settings['report_error'] = $message;
        $project->forceFill(['settings' => $settings])->save();

        app(ProjectOrchestrator::class)->notifyAdmins('project.report_failed', 'Final report compilation failed', "{$project->name}: {$message}", ['project_id' => $project->id]);
    }
}
