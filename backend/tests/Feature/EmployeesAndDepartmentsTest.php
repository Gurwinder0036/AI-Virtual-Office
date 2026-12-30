<?php

namespace Tests\Feature;

use App\Models\Agent;
use App\Models\Department;
use Illuminate\Support\Facades\Http;

class EmployeesAndDepartmentsTest extends FeatureTestCase
{
    public function test_department_crud_and_delete_guard_when_agents_assigned(): void
    {
        $this->actingAdmin();

        $existingDept = Department::query()->whereHas('agents')->firstOrFail();
        $this->deleteJson("/api/departments/{$existingDept->id}")
            ->assertStatus(422);

        $created = $this->postJson('/api/departments', [
            'name' => 'Platform Architecture',
            'code' => 'PLAT',
            'color' => '#0ea5e9',
        ]);
        $created->assertCreated()->assertJsonPath('data.name', 'Platform Architecture');
        $deptId = $created->json('data.id');

        $this->putJson("/api/departments/{$deptId}", [
            'description' => 'Core platform systems',
        ])->assertOk()->assertJsonPath('data.description', 'Core platform systems');

        $this->deleteJson("/api/departments/{$deptId}")
            ->assertOk()
            ->assertJsonPath('data.deleted', true);
    }

    public function test_employee_crud_skills_tools_filtering_and_delete_guard(): void
    {
        $this->actingAdmin();

        $dept = Department::query()->where('name', 'Development')->firstOrFail();

        $this->getJson('/api/employees/tool-catalog')
            ->assertOk()
            ->assertJsonStructure(['data']);

        $created = $this->postJson('/api/employees', [
            'name' => 'Systems Specialist',
            'designation' => 'Systems Specialist',
            'department_id' => $dept->id,
            'system_prompt' => 'You build reliable distributed backend services.',
            'skills' => ['PHP', ['skill' => 'Redis', 'level' => 8]],
            'allowed_tools' => ['file_read', 'file_write', 'report_create'],
            'preferred_model' => 'llama3.2:3b',
            'routing_policy' => 'local_first',
        ]);
        $created->assertCreated()
            ->assertJsonPath('data.name', 'Systems Specialist')
            ->assertJsonPath('data.department.id', $dept->id);

        $agentId = $created->json('data.id');
        $this->assertContains('report_create', $created->json('data.tools'));
        $this->assertContains('PHP', $created->json('data.skill_names'));

        $this->getJson('/api/employees?search=Systems+Specialist&department_id=' . $dept->id)
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->putJson("/api/employees/{$agentId}", [
            'designation' => 'Senior Systems Specialist',
            'skills' => ['PHP', 'Laravel'],
        ])->assertOk()
            ->assertJsonPath('data.designation', 'Senior Systems Specialist');

        // Active task prevents deletion.
        $agent = Agent::findOrFail($agentId);
        $task = $this->makeInProgressTask($agent);
        $this->deleteJson("/api/employees/{$agentId}")->assertStatus(422);

        $task->forceFill(['status' => 'CANCELLED'])->save();
        $this->deleteJson("/api/employees/{$agentId}")
            ->assertOk()
            ->assertJsonPath('data.deleted', true);
    }

    public function test_employee_runtime_control_and_status_endpoints(): void
    {
        $this->actingAdmin();
        Http::fake([
            'http://127.0.0.1:8765/*' => Http::response(['status' => 'ok', 'runtime_state' => 'paused'], 200),
        ]);

        $agent = $this->agentByCode('EMP-0006');

        $this->postJson("/api/employees/{$agent->id}/pause")
            ->assertOk()
            ->assertJsonPath('data.agent.runtime_state', 'paused')
            ->assertJsonPath('data.agent.status', 'PAUSED');

        $this->postJson("/api/agents/{$agent->id}/resume")
            ->assertOk()
            ->assertJsonPath('data.agent.runtime_state', 'running');

        $this->postJson("/api/employees/{$agent->id}/stop")
            ->assertOk()
            ->assertJsonPath('data.agent.runtime_state', 'stopped')
            ->assertJsonPath('data.agent.is_online', false)
            ->assertJsonPath('data.agent.status', 'OFFLINE');

        $this->postJson("/api/agents/{$agent->id}/start")
            ->assertOk()
            ->assertJsonPath('data.agent.runtime_state', 'running')
            ->assertJsonPath('data.agent.is_online', true);

        $this->getJson("/api/agents/{$agent->id}/status")
            ->assertOk()
            ->assertJsonPath('data.agent_id', $agent->id)
            ->assertJsonPath('data.runtime_state', 'running');

        $this->getJson("/api/employees/{$agent->id}/activity")
            ->assertOk()
            ->assertJsonStructure(['data' => ['agent_id', 'logs', 'tasks']]);

        // Bulk runtime control across a department.
        $deptId = $agent->department_id;
        $this->postJson('/api/employees/bulk-control', [
            'action' => 'pause',
            'department_id' => $deptId,
        ])->assertOk()
            ->assertJsonPath('data.action', 'pause');

        $this->assertSame('paused', $agent->fresh()->runtime_state);

        $this->postJson('/api/employees/bulk-control', [
            'action' => 'start',
            'department_id' => $deptId,
        ])->assertOk()
            ->assertJsonPath('data.action', 'start');

        $this->assertSame('running', $agent->fresh()->runtime_state);
    }
}
