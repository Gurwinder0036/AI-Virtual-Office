<?php

namespace Tests\Feature;

use App\Services\TaskDependencyService;
use App\Services\TaskStateMachine;

class TaskStateMachineAndDependenciesTest extends FeatureTestCase
{
    public function test_state_machine_enforces_legal_transitions_and_evidence(): void
    {
        $sm = app(TaskStateMachine::class);
        $agent = $this->agentByCode('EMP-0006');
        $project = $this->makeProject(['status' => 'ACTIVE']);
        $task = $this->makeTask($project);

        // Cannot jump straight from CREATED to COMPLETED or IN_PROGRESS.
        $this->expectDomainException(fn () => $sm->transition($task, 'COMPLETED'), 'Illegal task state transition');
        $this->expectDomainException(fn () => $sm->transition($task, 'IN_PROGRESS'), 'Illegal task state transition');

        // Cannot enter ASSIGNED without an agent.
        $this->expectDomainException(fn () => $sm->transition($task, 'ASSIGNED'), 'An agent must be assigned');

        $task = $sm->transition($task, 'ASSIGNED', ['agent_id' => $agent->id]);
        $task = $sm->transition($task, 'ACCEPTED', ['actor_agent_id' => $agent->id]);
        $task = $sm->transition($task, 'IN_PROGRESS', ['actor_agent_id' => $agent->id]);

        // Cannot enter REVIEW without summary or deliverables.
        $this->expectDomainException(fn () => $sm->transition($task, 'REVIEW'), 'without actual output or deliverables');

        $file = $this->writeWorkspaceFile("project-files/{$project->id}/task-{$task->id}/report.md", "# Verified Output\n\nDetails.");
        $task->forceFill([
            'result_summary' => 'Verified deliverable created.',
            'deliverables' => [$file],
        ])->save();

        $task = $sm->transition($task->fresh(), 'REVIEW');
        $this->assertSame('REVIEW', $task->status);
        $this->assertGreaterThanOrEqual(90, $task->progress);

        $completed = $sm->transition($task, 'COMPLETED', ['review_passed' => true]);
        $this->assertSame('COMPLETED', $completed->status);
        $this->assertSame(100, $completed->progress);
        $this->assertNotNull($completed->completed_at);

        $this->assertDatabaseHas('task_transitions', [
            'task_id' => $task->id,
            'from_status' => 'REVIEW',
            'to_status' => 'COMPLETED',
        ]);
    }

    public function test_approval_required_task_cannot_complete_without_approval(): void
    {
        $sm = app(TaskStateMachine::class);
        $agent = $this->agentByCode('EMP-0006');
        $project = $this->makeProject(['status' => 'ACTIVE']);
        $task = $this->makeInProgressTask($agent, $project, ['approval_required' => true]);
        $task = $this->advanceToReview($task);

        $this->expectDomainException(
            fn () => $sm->transition($task, 'COMPLETED'),
            'explicit approval before completion'
        );

        $completed = $sm->transition($task, 'COMPLETED', ['human_approved' => true]);
        $this->assertSame('COMPLETED', $completed->status);
    }

    public function test_dependency_cycles_are_rejected_and_unmet_prerequisites_block_start(): void
    {
        $deps = app(TaskDependencyService::class);
        $sm = app(TaskStateMachine::class);
        $agent = $this->agentByCode('EMP-0006');
        $project = $this->makeProject(['status' => 'ACTIVE']);

        $t1 = $this->makeTask($project, ['title' => 'Step 1']);
        $t2 = $this->makeTask($project, ['title' => 'Step 2']);

        $deps->sync($t2, [$t1->id]);

        // Self-dependency rejected.
        $this->expectDomainException(fn () => $deps->sync($t1, [$t1->id]), 'depend on itself');

        // Circular A -> B -> A rejected.
        $this->expectDomainException(fn () => $deps->sync($t1, [$t2->id]), 'circular dependency');

        $t2 = $sm->transition($t2, 'ASSIGNED', ['agent_id' => $agent->id]);
        $this->expectDomainException(fn () => $sm->transition($t2, 'ACCEPTED'), 'dependencies are not completed');

        // Once t1 completes, t2 can advance.
        $t1 = $this->advanceToReview($this->makeInProgressTask($agent, $project, ['title' => 'Prereq Done']));
        $t1 = $sm->transition($t1, 'COMPLETED', ['review_passed' => true]);

        $t3 = $this->makeTask($project, ['title' => 'Step 3']);
        $deps->sync($t3, [$t1->id]);
        $t3 = $sm->transition($t3, 'ASSIGNED', ['agent_id' => $agent->id]);
        $t3 = $sm->transition($t3, 'ACCEPTED', ['actor_agent_id' => $agent->id]);
        $this->assertSame('ACCEPTED', $t3->status);
    }

    public function test_task_api_assign_approve_reject_cancel_retry_and_history(): void
    {
        $this->actingCeo();
        $project = $this->makeProject(['status' => 'ACTIVE']);
        $agentA = $this->agentByCode('EMP-0006');
        $agentB = $this->agentByCode('EMP-0007');

        $created = $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'Build API Spec',
            'description' => 'Draft the OpenAPI specification.',
            'priority' => 'high',
            'complexity' => 'medium',
        ]);
        $created->assertCreated()->assertJsonPath('data.status', 'CREATED');
        $taskId = $created->json('data.id');

        $this->postJson("/api/tasks/{$taskId}/assign", ['agent_id' => $agentA->id])
            ->assertOk()
            ->assertJsonPath('data.assigned_agent_id', $agentA->id);

        // Cancel and retry.
        $this->postJson("/api/tasks/{$taskId}/cancel", ['reason' => 'Pausing briefly'])
            ->assertOk()
            ->assertJsonPath('data.status', 'CANCELLED');

        $this->postJson("/api/tasks/{$taskId}/retry")
            ->assertOk();

        // Advance another task to REVIEW and approve it via CEO endpoint.
        $reviewTask = $this->advanceToReview($this->makeInProgressTask($agentB, $project));
        $this->postJson("/api/tasks/{$reviewTask->id}/approve", ['notes' => 'Looks solid'])
            ->assertOk()
            ->assertJsonPath('data.status', 'COMPLETED');

        // Reopen / reject another task in REVIEW.
        $reworkTask = $this->advanceToReview($this->makeInProgressTask($agentB, $project));
        $this->postJson("/api/tasks/{$reworkTask->id}/reject", ['feedback' => 'Add edge case tests'])
            ->assertOk();

        $this->getJson("/api/tasks/{$reviewTask->id}/history")
            ->assertOk()
            ->assertJsonStructure(['data' => ['task_id', 'transitions']]);
    }
}
