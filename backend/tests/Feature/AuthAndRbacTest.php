<?php

namespace Tests\Feature;

use App\Models\AiModel;
use App\Models\Approval;
use App\Models\Department;

class AuthAndRbacTest extends FeatureTestCase
{
    public function test_ceo_and_admin_can_login_fetch_me_and_logout(): void
    {
        $bad = $this->postJson('/api/auth/login', [
            'email' => 'ceo@example.com',
            'password' => 'WrongPassword!',
        ]);
        $bad->assertStatus(422);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'ceo@example.com',
            'password' => 'CeoLocal!2026',
        ]);
        $login->assertOk()
            ->assertJsonPath('data.user.email', 'ceo@example.com')
            ->assertJsonPath('data.user.role', 'ceo');
        $token = $login->json('data.token');
        $this->assertNotEmpty($token);

        $this->withToken($token)->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'ceo@example.com');

        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();

        // Token row is revoked after logout.
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_unauthenticated_requests_are_rejected(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
        $this->getJson('/api/projects')->assertUnauthorized();
        $this->getJson('/api/office/positions')->assertUnauthorized();
    }

    public function test_administrator_has_admin_access_but_is_blocked_from_ceo_only_endpoints(): void
    {
        $this->actingAdmin();

        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/analytics')->assertOk();
        $this->getJson('/api/employees')->assertOk();
        $this->getJson('/api/ai/providers')->assertOk();
        $this->getJson('/api/settings')->assertOk();
        $this->getJson('/api/activity-logs')->assertOk();

        // Administrator can manage departments.
        $dept = $this->postJson('/api/departments', [
            'name' => 'Data Engineering',
            'code' => 'DATAENG',
        ]);
        $dept->assertCreated();

        // Administrator cannot perform CEO-only actions.
        $project = $this->makeProject();
        $task = $this->makeTask($project);
        $approval = Approval::create([
            'type' => 'tool_action',
            'status' => 'PENDING',
            'title' => 'Deploy to prod',
            'project_id' => $project->id,
        ]);

        $this->postJson('/api/projects', [
            'name' => 'Blocked Project',
            'description' => 'Should be forbidden',
        ])->assertForbidden();

        $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'Blocked Task',
        ])->assertForbidden();

        $this->postJson("/api/tasks/{$task->id}/cancel")->assertForbidden();
        $this->postJson("/api/approvals/{$approval->id}/approve")->assertForbidden();

        $this->postJson('/api/ai/providers', [
            'provider' => 'openai',
            'model_name' => 'gpt-4o-mini',
        ])->assertForbidden();

        $this->postJson('/api/ai/routing', [
            'strategy' => 'local_first',
        ])->assertForbidden();

        $this->postJson('/api/meetings', [
            'title' => 'Forbidden Meeting',
            'topic' => 'Should fail',
            'participant_ids' => [$this->agentByCode('EMP-0001')->id],
        ])->assertForbidden();

        $this->postJson('/api/messages', [
            'receiver_agent_id' => $this->agentByCode('EMP-0001')->id,
            'message' => 'Hello',
        ])->assertForbidden();
    }

    public function test_viewer_is_blocked_from_admin_and_ceo_mutating_routes(): void
    {
        $this->actingViewer();

        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/analytics')->assertForbidden();
        $this->getJson('/api/settings')->assertForbidden();
        $this->postJson('/api/departments', ['name' => 'Blocked Dept'])->assertForbidden();
        $this->deleteJson('/api/departments/' . Department::firstOrFail()->id)->assertForbidden();
        $this->deleteJson('/api/ai/providers/' . AiModel::firstOrFail()->id)->assertForbidden();
    }

    public function test_internal_endpoints_require_valid_internal_token(): void
    {
        $task = $this->makeInProgressTask();

        $this->postJson('/api/internal/executions/progress', [
            'agent_id' => $task->assigned_agent_id,
            'task_id' => $task->id,
            'progress' => 25,
        ])->assertUnauthorized();

        $this->postJson('/api/internal/executions/progress', [
            'agent_id' => $task->assigned_agent_id,
            'task_id' => $task->id,
            'progress' => 25,
        ], ['X-Internal-Token' => 'wrong-token'])->assertUnauthorized();

        $this->postInternal('/executions/progress', [
            'agent_id' => $task->assigned_agent_id,
            'task_id' => $task->id,
            'progress' => 25,
            'stage' => 'research',
            'message' => 'Gathering sources',
        ])->assertOk()->assertJsonPath('data.accepted', true);
    }
}
