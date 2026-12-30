<?php

namespace Tests\Unit;

use App\Models\Agent;
use App\Models\AiModel;
use App\Models\Department;
use App\Models\Meeting;
use App\Models\OfficeLocation;
use App\Models\Project;
use App\Models\SystemSetting;
use App\Models\Task;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_model_casts_and_hidden_fields(): void
    {
        $aiModel = new AiModel();
        $this->assertContains('api_key_encrypted', $aiModel->getFillable());
        $this->assertContains('api_key_encrypted', $aiModel->getHidden());
        $this->assertSame('boolean', $aiModel->getCasts()['is_local']);
        $this->assertSame('decimal:6', $aiModel->getCasts()['input_cost_per_1m']);
        $this->assertSame('datetime', $aiModel->getCasts()['last_tested_at']);

        $agent = new Agent();
        foreach (['personality', 'memory_config', 'work_schedule', 'performance_metrics'] as $field) {
            $this->assertSame('array', $agent->getCasts()[$field]);
        }
        $this->assertSame('boolean', $agent->getCasts()['allowed_cloud']);
        $this->assertSame('float', $agent->getCasts()['position_x']);

        $task = new Task();
        $this->assertSame('array', $task->getCasts()['output']);
        $this->assertSame('array', $task->getCasts()['deliverables']);
        $this->assertSame('integer', $task->getCasts()['progress']);
        $this->assertSame('datetime', $task->getCasts()['completed_at']);

        $officeLocation = new OfficeLocation();
        $this->assertSame('array', $officeLocation->getCasts()['metadata']);
        $this->assertSame('boolean', $officeLocation->getCasts()['is_obstacle']);

        $department = new Department();
        $this->assertSame('boolean', $department->getCasts()['is_active']);
    }

    public function test_relationship_methods_return_expected_relation_types(): void
    {
        $this->assertInstanceOf(BelongsTo::class, (new Agent())->department());
        $this->assertInstanceOf(BelongsTo::class, (new Agent())->officeLocation());
        $this->assertInstanceOf(BelongsTo::class, (new Agent())->office_location());
        $this->assertInstanceOf(HasMany::class, (new Agent())->skills());
        $this->assertInstanceOf(HasMany::class, (new Agent())->tools());
        $this->assertInstanceOf(HasMany::class, (new Agent())->assignedTasks());
        $this->assertInstanceOf(BelongsToMany::class, (new Agent())->meetings());
        $this->assertInstanceOf(BelongsToMany::class, (new Agent())->aiModels());

        $this->assertInstanceOf(BelongsToMany::class, (new Task())->dependencies());
        $this->assertInstanceOf(BelongsToMany::class, (new Task())->dependents());
        $this->assertInstanceOf(HasMany::class, (new Task())->dependencyRecords());
        $this->assertInstanceOf(BelongsTo::class, (new Task())->assignedAgent());
        $this->assertInstanceOf(BelongsTo::class, (new Task())->assigned_agent());
        $this->assertInstanceOf(BelongsTo::class, (new Task())->project());

        $this->assertInstanceOf(BelongsToMany::class, (new Meeting())->participants());
        $this->assertInstanceOf(HasMany::class, (new Meeting())->participantRecords());
        $this->assertInstanceOf(HasMany::class, (new Project())->tasks());
        $this->assertInstanceOf(HasMany::class, (new Department())->agents());
        $this->assertInstanceOf(HasMany::class, (new OfficeLocation())->children());
    }

    public function test_system_setting_decoded_value(): void
    {
        $json = new SystemSetting(['key' => 'office.bounds', 'type' => 'json', 'value' => '{"min_x":-26}']);
        $this->assertSame(['min_x' => -26], $json->decodedValue());

        $bool = new SystemSetting(['key' => 'ai.allow_cloud', 'type' => 'boolean', 'value' => '0']);
        $this->assertFalse($bool->decodedValue());
    }

    public function test_seeded_model_casts_to_native_types(): void
    {
        $this->seed();

        $agent = Agent::where('employee_code', 'EMP-0001')->firstOrFail();
        $this->assertIsArray($agent->personality);
        $this->assertIsArray($agent->performance_metrics);
        $this->assertIsBool($agent->allowed_cloud);
        $this->assertIsFloat($agent->position_x);

        $model = AiModel::firstOrFail();
        $this->assertIsBool($model->is_local);
        $this->assertArrayNotHasKey('api_key_encrypted', $model->toArray());
    }
}
