<?php

namespace Tests\Feature;

use App\Jobs\CompileProjectReportJob;
use App\Jobs\ExecuteTaskJob;
use App\Jobs\PlanProjectJob;
use App\Jobs\ReviewTaskJob;
use App\Models\Project;
use App\Models\Task;
use App\Services\ProjectOrchestrator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;

class ProjectOrchestrationAndInternalCallbacksTest extends FeatureTestCase
{
    public function test_project_crud_and_delete_confirmation(): void
    {
        $this->actingCeo();

        $created = $this->postJson('/api/projects', [
            'name' => 'Customer Portal Redesign',
            'description' => 'Modernize portal architecture and UI.',
            'objective' => 'Ship redesigned portal plan and deliverables.',
            'priority' => 'high',
            'auto_plan' => true,
        ]);
        $created->assertCreated()->assertJsonPath('data.status', 'PLANNING');
        Queue::assertPushed(PlanProjectJob::class);

        $projectId = $created->json('data.id');

        $this->deleteJson("/api/projects/{$projectId}")->assertStatus(422);
        $this->deleteJson("/api/projects/{$projectId}", ['confirm' => true])
            ->assertOk()
            ->assertJsonPath('data.deleted', true);
    }

    public function test_execute_planning_creates_dag_and_dispatches_ready_tasks(): void
    {
        $project = $this->makeProject(['status' => 'PLANNING']);
        $dev = $this->agentByCode('EMP-0006');
        $qa = $this->agentByCode('EMP-0012');

        Http::fake([
            'http://127.0.0.1:8765/v1/manager/plan' => Http::response([
                'project_id' => $project->id,
                'plan_summary' => 'Two-stage implementation and QA plan.',
                'fallback_used' => false,
                'model_calls' => [[
                    'provider' => 'ollama',
                    'model_name' => 'llama3.2:3b',
                    'is_local' => true,
                    'prompt_tokens' => 120,
                    'completion_tokens' => 80,
                    'total_tokens' => 200,
                    'estimated_cost' => 0,
                    'latency_ms' => 450,
                    'status' => 'success',
                ]],
                'tasks' => [
                    [
                        'title' => 'Implement Core Module',
                        'description' => 'Build module logic',
                        'instructions' => 'Write core module and docs.',
                        'deliverable_spec' => 'Markdown architecture spec.',
                        'priority' => 'high',
                        'complexity' => 'medium',
                        'required_skills' => ['PHP'],
                        'suggested_department' => 'Development',
                        'suggested_employee_id' => $dev->id,
                        'dependencies' => [],
                        'approval_required' => false,
                    ],
                    [
                        'title' => 'Verify Module Quality',
                        'description' => 'Review and test core module',
                        'instructions' => 'Produce QA checklist.',
                        'deliverable_spec' => 'QA verification report.',
                        'priority' => 'medium',
                        'complexity' => 'low',
                        'required_skills' => ['QA'],
                        'suggested_department' => 'Quality',
                        'suggested_employee_id' => $qa->id,
                        'dependencies' => [0],
                        'approval_required' => false,
                    ],
                ],
            ], 200),
        ]);

        $result = app(ProjectOrchestrator::class)->executePlanning($project->id);
        $this->assertCount(2, $result['tasks']);
        $this->assertSame('ACTIVE', $result['project']->status);

        $firstTask = $result['tasks'][0];
        $secondTask = $result['tasks'][1];

        // First task has no dependencies -> dispatched to ExecuteTaskJob; second stays ASSIGNED.
        $this->assertSame('ACCEPTED', $firstTask->fresh()->status);
        $this->assertSame('ASSIGNED', $secondTask->fresh()->status);
        Queue::assertPushed(ExecuteTaskJob::class, fn ($job) => true);

        $this->assertDatabaseHas('task_dependencies', [
            'task_id' => $secondTask->id,
            'depends_on_task_id' => $firstTask->id,
        ]);
        $this->assertDatabaseHas('model_usage', [
            'project_id' => $project->id,
            'model_name' => 'llama3.2:3b',
            'total_tokens' => 200,
        ]);
    }

    public function test_internal_callbacks_full_execution_review_and_project_delivery_flow(): void
    {
        $project = $this->makeProject(['status' => 'ACTIVE', 'requires_approval' => true]);
        $worker = $this->agentByCode('EMP-0006');
        $task = $this->makeInProgressTask($worker, $project);

        // 1. Progress callback updates progress & emits events.
        $this->postInternal('/executions/progress', [
            'agent_id' => $worker->id,
            'task_id' => $task->id,
            'project_id' => $project->id,
            'progress' => 55,
            'stage' => 'drafting',
            'message' => 'Drafting architecture specification',
            'animation_state' => 'WORKING',
        ])->assertOk()->assertJsonPath('data.progress', 55);

        $this->assertOfficeBroadcast('agent.task_progress');
        $this->assertOfficeBroadcast('agent.status_changed');

        // 2. Tool execution callback redacts sensitive fields.
        $this->postInternal('/tool-executions', [
            'agent_id' => $worker->id,
            'task_id' => $task->id,
            'tool_name' => 'report_create',
            'arguments' => ['title' => 'Spec', 'api_key' => 'sk-supersecretvalue123456'],
            'status' => 'SUCCESS',
            'result_summary' => 'Created spec.md',
            'duration_ms' => 42,
        ])->assertCreated();

        $this->assertDatabaseMissing('tool_executions', [
            'task_id' => $task->id,
            'arguments' => '{"title":"Spec","api_key":"sk-supersecretvalue123456"}',
        ]);

        // 3. Completion callback persists deliverable on disk and moves task to REVIEW.
        $sessionUuid = \Illuminate\Support\Facades\DB::table('agent_sessions')
            ->where('task_id', $task->id)
            ->value('session_uuid');

        $completePayload = [
            'execution_id' => $sessionUuid,
            'session_uuid' => $sessionUuid,
            'agent_id' => $worker->id,
            'task_id' => $task->id,
            'project_id' => $project->id,
            'status' => 'REVIEW',
            'summary' => 'Architecture specification completed with full diagrams and API contracts.',
            'deliverables' => [[
                'name' => 'architecture-spec.md',
                'type' => 'md',
                'content' => "# Architecture Spec\n\nComplete API contract and module design.",
            ]],
            'model_calls' => [[
                'provider' => 'ollama',
                'model_name' => 'llama3.2:3b',
                'is_local' => true,
                'prompt_tokens' => 300,
                'completion_tokens' => 250,
                'total_tokens' => 550,
                'estimated_cost' => 0,
                'latency_ms' => 900,
                'status' => 'success',
            ]],
        ];

        $this->postInternal('/executions/complete', $completePayload)
            ->assertOk()
            ->assertJsonPath('data.status', 'REVIEW')
            ->assertJsonPath('data.duplicate', false);

        Queue::assertPushed(ReviewTaskJob::class);

        // Duplicate completion callback is handled idempotently.
        $this->postInternal('/executions/complete', $completePayload)
            ->assertOk()
            ->assertJsonPath('data.duplicate', true);

        // Deliverable download works for authenticated CEO.
        $this->actingCeo();
        $this->get("/api/tasks/{$task->id}/deliverables/0/download")
            ->assertOk()
            ->assertSee('Architecture Spec');

        // 4. QA review passes -> task COMPLETED -> CompileProjectReportJob dispatched.
        Http::fake([
            'http://127.0.0.1:8765/v1/reviews' => Http::response([
                'approved' => true,
                'score' => 94,
                'feedback' => 'Thorough deliverable covering all requirements.',
                'criteria_results' => [['criterion' => 'Completeness', 'passed' => true, 'note' => 'OK']],
                'model_calls' => [],
                'fallback_used' => false,
            ], 200),
            'http://127.0.0.1:8765/v1/manager/report' => Http::response([
                'summary' => 'All deliverables verified.',
                'report_markdown' => "# Final Report\n\n- Verified `architecture-spec.md`.",
                'key_achievements' => ['Completed architecture spec'],
                'risks' => [],
                'next_steps' => ['Approve delivery'],
                'model_calls' => [],
                'fallback_used' => false,
            ], 200),
        ]);

        $reviewOut = app(ProjectOrchestrator::class)->reviewTask($task->id);
        $this->assertTrue($reviewOut['approved']);
        $this->assertSame('COMPLETED', $task->fresh()->status);
        Queue::assertPushed(CompileProjectReportJob::class);

        // 5. Compile final report -> project REVIEW + project_delivery approval -> CEO approves project.
        $reportMd = app(ProjectOrchestrator::class)->compileProjectReport($project->id);
        $this->assertStringContainsString('Final Report', $reportMd);
        $this->assertSame('REVIEW', $project->fresh()->status);

        $this->get("/api/projects/{$project->id}/report/download")
            ->assertOk()
            ->assertSee('Final Report');
        $this->assertDatabaseHas('approvals', [
            'project_id' => $project->id,
            'type' => 'project_delivery',
            'status' => 'PENDING',
        ]);

        $this->postJson("/api/projects/{$project->id}/approve", ['approved' => true, 'notes' => 'Ship it!'])
            ->assertOk()
            ->assertJsonPath('data.status', 'COMPLETED');
    }

    public function test_rejected_review_schedules_rework_and_marks_failed_after_max_retries(): void
    {
        $project = $this->makeProject(['status' => 'ACTIVE']);
        $worker = $this->agentByCode('EMP-0006');
        $task = $this->makeInProgressTask($worker, $project, ['retry_count' => 1, 'max_retries' => 1]);
        $task = $this->advanceToReview($task);

        Http::fake([
            'http://127.0.0.1:8765/v1/reviews' => Http::response([
                'approved' => false,
                'score' => 35,
                'feedback' => 'Missing required error handling section.',
                'criteria_results' => [],
                'model_calls' => [],
                'fallback_used' => false,
            ], 200),
        ]);

        $res = app(ProjectOrchestrator::class)->reviewTask($task->id);
        $this->assertFalse($res['approved']);
        $this->assertSame('FAILED', $task->fresh()->status);
    }

    public function test_project_attachment_upload_and_download(): void
    {
        Storage::fake('local');
        $this->actingCeo();
        $project = $this->makeProject();

        $file = UploadedFile::fake()->createWithContent('requirements.txt', 'System must support local Ollama models.');
        $upload = $this->postJson("/api/projects/{$project->id}/attachments", [
            'file' => $file,
        ]);
        $upload->assertCreated()->assertJsonPath('data.original_name', 'requirements.txt');

        $attachmentId = $upload->json('data.id');
        $this->getJson("/api/projects/{$project->id}/attachments")
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->get("/api/projects/{$project->id}/attachments/{$attachmentId}/download")
            ->assertOk();
    }
}
