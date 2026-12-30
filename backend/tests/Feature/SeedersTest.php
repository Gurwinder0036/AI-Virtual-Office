<?php

namespace Tests\Feature;

use App\Models\Agent;
use App\Models\AgentMessage;
use App\Models\AgentMemory;
use App\Models\AgentModel;
use App\Models\AgentSession;
use App\Models\AgentSkill;
use App\Models\AgentTool;
use App\Models\ActivityLog;
use App\Models\Approval;
use App\Models\AiModel;
use App\Models\Department;
use App\Models\Meeting;
use App\Models\MeetingParticipant;
use App\Models\ModelUsage;
use App\Models\Notification;
use App\Models\OfficeEvent;
use App\Models\OfficeLocation;
use App\Models\Project;
use App\Models\ProjectAttachment;
use App\Models\SystemSetting;
use App\Models\Task;
use App\Models\TaskDependency;
use App\Models\TaskTransition;
use App\Models\ToolExecution;
use App\Models\User;
use Database\Seeders\Support\EmployeeTemplates;
use Database\Seeders\Support\OfficeLayout;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class SeedersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_all_required_tables_exist(): void
    {
        $tables = [
            'users', 'departments', 'agents', 'agent_models', 'agent_skills', 'agent_tools',
            'projects', 'tasks', 'task_dependencies', 'task_transitions', 'agent_messages',
            'agent_sessions', 'agent_memories', 'office_locations', 'office_events',
            'meetings', 'meeting_participants', 'approvals', 'tool_executions',
            'model_usage', 'notifications', 'activity_logs', 'system_settings',
            'project_attachments', 'ai_models',
            // Preserved Laravel defaults
            'cache', 'jobs', 'personal_access_tokens', 'password_reset_tokens', 'sessions',
        ];

        foreach ($tables as $table) {
            $this->assertTrue(Schema::hasTable($table), "Missing table: {$table}");
        }
    }

    public function test_eight_departments_seeded(): void
    {
        $this->assertSame(8, Department::count());
        $this->assertSame(
            ['Management', 'Research', 'Development', 'Design', 'Quality', 'Marketing', 'Operations', 'Infrastructure'],
            Department::orderBy('sort_order')->pluck('name')->all()
        );
        $this->assertSame('QUALITY', Department::where('slug', 'quality')->value('code'));
        $this->assertSame('qa', Department::where('slug', 'quality')->value('zone_code'));
        $this->assertSame('operations', Department::where('slug', 'infrastructure')->value('zone_code'));
    }

    public function test_twenty_employee_templates_seeded_with_rich_profiles(): void
    {
        $agents = Agent::orderBy('employee_code')->with(['department', 'skills', 'tools', 'agentModels'])->get();
        $templates = EmployeeTemplates::all();

        $this->assertCount(20, $agents);
        $this->assertCount(20, $templates);
        $this->assertSame(
            array_column($templates, 'name'),
            $agents->pluck('name')->all()
        );
        $this->assertSame('AI Manager', $agents[0]->name);
        $this->assertSame('AI Manager', $agents[0]->designation);
        $this->assertSame('Project Manager', $agents[1]->name);
        $this->assertSame('Project Manager', $agents[1]->designation);

        $prompts = [];
        foreach ($agents as $index => $agent) {
            $this->assertSame(sprintf('EMP-%04d', $index + 1), $agent->employee_code);
            $this->assertSame('avatar-'.($index + 1), $agent->avatar);
            $this->assertSame('llama3.2:3b', $agent->preferred_model);
            $this->assertSame('local_first', $agent->routing_policy);
            $this->assertFalse($agent->allowed_cloud);
            $this->assertTrue($agent->is_online);
            $this->assertSame('running', $agent->runtime_state);
            $this->assertSame('IDLE', $agent->status);
            $this->assertSame('IDLE', $agent->animation_state);
            $this->assertNotNull($agent->department);
            $this->assertSame($templates[$index]['department_slug'], $agent->department->slug);
            $this->assertGreaterThan(200, strlen($agent->system_prompt));

            $prompts[] = $agent->system_prompt;
            foreach (['traits', 'tone', 'communication_style', 'work_style'] as $key) {
                $this->assertArrayHasKey($key, $agent->personality, "Missing personality.{$key} for {$agent->name}");
            }
            $this->assertIsArray($agent->memory_config);
            $this->assertIsArray($agent->work_schedule);
            $this->assertSame([
                'tasks_completed' => 0,
                'tasks_failed' => 0,
                'reviews_passed' => 0,
                'avg_duration_seconds' => 0,
                'total_tokens' => 0,
            ], $agent->performance_metrics);

            $this->assertGreaterThanOrEqual(4, $agent->skills->count());
            $this->assertLessThanOrEqual(6, $agent->skills->count());
            $this->assertContains('report_create', $agent->tools->pluck('tool_name')->all());
            $this->assertTrue($agent->tools->every(fn (AgentTool $t) => $t->is_allowed));
            $this->assertCount(1, $agent->agentModels);
            $this->assertTrue($agent->agentModels->first()->is_primary);
        }

        $this->assertCount(20, array_unique($prompts));
        $this->assertGreaterThanOrEqual(100, AgentSkill::count());
        $this->assertGreaterThanOrEqual(100, AgentTool::count());
        $this->assertSame(20, AgentModel::count());
    }

    public function test_office_zones_workstations_and_positions_are_consistent(): void
    {
        $zoneCodes = ['reception', 'management', 'research', 'development', 'design', 'marketing', 'qa', 'operations', 'meeting', 'break'];
        $zones = OfficeLocation::where('type', 'zone')->orderBy('code')->get();

        $this->assertEqualsCanonicalizing($zoneCodes, $zones->pluck('code')->all());
        $this->assertSame(10, OfficeLocation::where('type', 'zone')->distinct()->count('zone_code'));
        foreach ($zones as $zone) {
            $this->assertArrayHasKey('bounds', $zone->metadata);
            $this->assertArrayHasKey('color', $zone->metadata);
            $this->assertArrayHasKey('obstacles', $zone->metadata);
            $this->assertNotEmpty($zone->metadata['obstacles']);
        }

        $operations = OfficeLocation::where('code', 'operations')->firstOrFail();
        $this->assertArrayHasKey('infrastructure', $operations->metadata['subzones']);

        $workstations = OfficeLocation::where('type', 'workstation')->orderBy('code')->get();
        $this->assertCount(20, $workstations);

        $agents = Agent::orderBy('employee_code')->get();
        $desks = [];
        foreach ($agents as $agent) {
            $ws = $workstations->firstWhere('code', 'ws-'.$agent->employee_code);
            $this->assertNotNull($ws, "Missing workstation for {$agent->employee_code}");
            $this->assertSame($ws->id, $agent->office_location_id);
            $this->assertEquals((float) $ws->x, (float) $agent->position_x, '', 0.001);
            $this->assertEquals((float) $ws->z, (float) $agent->position_z, '', 0.001);
            $this->assertSame($ws->zone_code, $agent->officeLocation->zone_code);

            $meta = $ws->metadata;
            foreach (['desk_x', 'desk_z', 'desk_width', 'desk_depth', 'chair_x', 'chair_z'] as $key) {
                $this->assertArrayHasKey($key, $meta);
            }
            $this->assertGreaterThanOrEqual(-26, $meta['desk_x'] - $meta['desk_width'] / 2);
            $this->assertLessThanOrEqual(26, $meta['desk_x'] + $meta['desk_width'] / 2);
            $this->assertGreaterThanOrEqual(-20, $meta['desk_z'] - $meta['desk_depth'] / 2);
            $this->assertLessThanOrEqual(20, $meta['desk_z'] + $meta['desk_depth'] / 2);
            $zoneBounds = $zones->firstWhere('code', $ws->zone_code)->metadata['bounds'];
            $this->assertGreaterThanOrEqual($zoneBounds['min_x'], $meta['desk_x'] - $meta['desk_width'] / 2);
            $this->assertLessThanOrEqual($zoneBounds['max_x'], $meta['desk_x'] + $meta['desk_width'] / 2);
            $this->assertGreaterThanOrEqual($zoneBounds['min_z'], $meta['desk_z'] - $meta['desk_depth'] / 2);
            $this->assertLessThanOrEqual($zoneBounds['max_z'], $meta['desk_z'] + $meta['desk_depth'] / 2);
            $this->assertGreaterThanOrEqual(-26, $ws->x);
            $this->assertLessThanOrEqual(26, $ws->x);
            $this->assertGreaterThanOrEqual(-20, $ws->z);
            $this->assertLessThanOrEqual(20, $ws->z);

            // Avatar chair must stand outside the desk obstacle rectangle.
            $insideDesk = abs($ws->x - $meta['desk_x']) <= $meta['desk_width'] / 2
                && abs($ws->z - $meta['desk_z']) <= $meta['desk_depth'] / 2;
            $this->assertFalse($insideDesk, "Avatar for {$agent->employee_code} overlaps desk rectangle");

            $desks[] = [
                'code' => $ws->code,
                'min_x' => $meta['desk_x'] - $meta['desk_width'] / 2,
                'max_x' => $meta['desk_x'] + $meta['desk_width'] / 2,
                'min_z' => $meta['desk_z'] - $meta['desk_depth'] / 2,
                'max_z' => $meta['desk_z'] + $meta['desk_depth'] / 2,
            ];
        }

        // No two desk rectangles overlap.
        foreach ($desks as $i => $a) {
            foreach (array_slice($desks, $i + 1) as $b) {
                $overlapX = $a['min_x'] < $b['max_x'] && $b['min_x'] < $a['max_x'];
                $overlapZ = $a['min_z'] < $b['max_z'] && $b['min_z'] < $a['max_z'];
                $this->assertFalse($overlapX && $overlapZ, "Desk overlap: {$a['code']} vs {$b['code']}");
            }
        }

        $this->assertCount(12, OfficeLocation::where('type', 'meeting_seat')->get());
        $this->assertCount(6, OfficeLocation::where('type', 'break_seat')->get());
        $this->assertCount(2, OfficeLocation::where('type', 'reception')->get());
        $this->assertGreaterThan(0, OfficeLocation::where('is_obstacle', true)->count());
        $this->assertGreaterThan(0, OfficeLocation::where('type', 'obstacle')->where('is_obstacle', true)->count());
        $this->assertCount(20, OfficeLayout::workstations());
    }

    public function test_default_model_settings_and_users_seeded(): void
    {
        $model = AiModel::where('provider', 'ollama')->where('model_name', 'llama3.2:3b')->firstOrFail();
        $this->assertSame('Llama 3.2 3B (Local)', $model->display_name);
        $this->assertTrue($model->is_local);
        $this->assertTrue($model->is_enabled);
        $this->assertTrue($model->is_available);
        $this->assertEquals(0, $model->input_cost_per_1m);
        $this->assertEquals(0, $model->output_cost_per_1m);
        $this->assertSame(180, $model->timeout_seconds);
        $this->assertArrayNotHasKey('api_key_encrypted', $model->toArray());

        $settings = SystemSetting::pluck('value', 'key')->all();
        $this->assertSame(6, SystemSetting::count());
        $this->assertSame('local_first', $settings['ai.routing_strategy']);
        $this->assertSame('1', $settings['ai.fallback_enabled']);
        $this->assertSame('0', $settings['ai.allow_cloud']);
        $this->assertSame('0', $settings['ai.allow_confidential_cloud']);
        $this->assertSame('http://127.0.0.1:11434', $settings['ai.ollama_base_url']);
        $this->assertSame(OfficeLayout::BOUNDS, SystemSetting::where('key', 'office.bounds')->firstOrFail()->decodedValue());

        $ceo = User::where('email', env('CEO_DEFAULT_EMAIL', 'ceo@example.com'))->firstOrFail();
        $admin = User::where('email', env('ADMIN_DEFAULT_EMAIL', 'admin@example.com'))->firstOrFail();
        $this->assertSame('ceo', $ceo->role);
        $this->assertSame('administrator', $admin->role);
        $this->assertTrue(Hash::check(env('CEO_DEFAULT_PASSWORD', 'CeoLocal!2026'), $ceo->password));
        $this->assertTrue(Hash::check(env('ADMIN_DEFAULT_PASSWORD', 'AdminLocal!2026'), $admin->password));
    }

    public function test_seeding_is_idempotent(): void
    {
        $this->seed();

        $this->assertSame(8, Department::count());
        $this->assertSame(20, Agent::count());
        $this->assertSame(10, OfficeLocation::where('type', 'zone')->count());
        $this->assertSame(20, OfficeLocation::where('type', 'workstation')->count());
        $this->assertSame(1, AiModel::count());
        $this->assertSame(6, SystemSetting::count());
        $this->assertSame(2, User::count());
        $this->assertSame(20, AgentModel::count());
    }

    public function test_domain_relationships_and_foreign_keys_work(): void
    {
        $ceo = User::where('role', 'ceo')->firstOrFail();
        $manager = Agent::where('employee_code', 'EMP-0001')->firstOrFail();
        $developer = Agent::where('employee_code', 'EMP-0006')->firstOrFail();
        $reviewer = Agent::where('employee_code', 'EMP-0012')->firstOrFail();
        $model = AiModel::firstOrFail();
        $room = OfficeLocation::where('code', 'meeting')->firstOrFail();
        $seat = OfficeLocation::where('type', 'meeting_seat')->firstOrFail();

        $project = Project::create([
            'project_code' => 'PRJ-TEST-001',
            'name' => 'Test Delivery',
            'description' => 'Verify all domain relationships.',
            'assigned_manager_id' => $manager->id,
            'created_by' => $ceo->id,
        ]);

        $taskA = Task::create([
            'task_code' => 'TSK-TEST-001',
            'project_id' => $project->id,
            'title' => 'Design',
            'assigned_agent_id' => $developer->id,
            'created_by_user_id' => $ceo->id,
        ]);
        $taskB = Task::create([
            'task_code' => 'TSK-TEST-002',
            'project_id' => $project->id,
            'title' => 'Implement',
            'assigned_agent_id' => $developer->id,
            'reviewed_by_agent_id' => $reviewer->id,
        ]);

        $dependency = TaskDependency::create(['task_id' => $taskB->id, 'depends_on_task_id' => $taskA->id]);
        $this->assertSame([$taskA->id], $taskB->dependencyIds());
        $this->assertSame($taskA->id, $dependency->dependsOnTask->id);
        $this->assertSame([$taskB->id], $taskA->dependents()->pluck('tasks.id')->all());

        $transition = TaskTransition::create([
            'task_id' => $taskB->id,
            'from_status' => 'CREATED',
            'to_status' => 'ASSIGNED',
            'actor_user_id' => $ceo->id,
            'actor_agent_id' => $manager->id,
        ]);
        $this->assertSame($taskB->id, $transition->task->id);
        $this->assertSame('ASSIGNED', $transition->to_status);

        $meeting = Meeting::create([
            'title' => 'Kickoff',
            'topic' => 'Align on test project',
            'room_location_id' => $room->id,
            'project_id' => $project->id,
            'created_by_user_id' => $ceo->id,
        ]);
        MeetingParticipant::create([
            'meeting_id' => $meeting->id,
            'agent_id' => $developer->id,
            'seat_location_id' => $seat->id,
        ]);
        $this->assertCount(1, $meeting->participants);
        $this->assertCount(1, $developer->meetings);

        $message = AgentMessage::create([
            'sender_user_id' => $ceo->id,
            'receiver_agent_id' => $developer->id,
            'project_id' => $project->id,
            'task_id' => $taskB->id,
            'meeting_id' => $meeting->id,
            'message' => 'Please proceed.',
        ]);
        $this->assertSame($developer->id, $message->receiverAgent->id);

        $session = AgentSession::create(['agent_id' => $developer->id, 'task_id' => $taskB->id]);
        $this->assertNotEmpty($session->session_uuid);

        AgentMemory::create(['agent_id' => $developer->id, 'project_id' => $project->id, 'task_id' => $taskB->id, 'key' => 'note', 'content' => 'Remember contract']);
        OfficeEvent::create(['agent_id' => $developer->id, 'project_id' => $project->id, 'task_id' => $taskB->id, 'event_type' => 'agent.status_changed']);

        $approval = Approval::create([
            'type' => 'tool_action',
            'requested_by_agent_id' => $developer->id,
            'project_id' => $project->id,
            'task_id' => $taskB->id,
            'title' => 'Approve deployment',
        ]);
        $this->assertNotEmpty($approval->approval_uuid);

        ToolExecution::create(['agent_id' => $developer->id, 'task_id' => $taskB->id, 'session_id' => $session->id, 'tool_name' => 'report_create', 'status' => 'SUCCESS']);
        ModelUsage::create(['agent_id' => $developer->id, 'task_id' => $taskB->id, 'session_id' => $session->id, 'project_id' => $project->id, 'provider' => $model->provider, 'model_name' => $model->model_name]);
        ActivityLog::create(['user_id' => $ceo->id, 'agent_id' => $developer->id, 'project_id' => $project->id, 'task_id' => $taskB->id, 'event' => 'task.created', 'description' => 'Created task']);
        ProjectAttachment::create([
            'project_id' => $project->id,
            'task_id' => $taskB->id,
            'uploaded_by_user_id' => $ceo->id,
            'original_name' => 'spec.md',
            'stored_path' => 'projects/1/spec.md',
            'mime_type' => 'text/markdown',
            'size' => 128,
            'sha256' => str_repeat('a', 64),
        ]);

        Notification::create([
            'id' => '11111111-1111-4111-8111-111111111111',
            'type' => 'TestNotification',
            'notifiable_type' => User::class,
            'notifiable_id' => $ceo->id,
            'data' => ['message' => 'Hello'],
        ]);
        $this->assertSame('Hello', Notification::firstOrFail()->data['message']);

        $this->assertSame($project->id, $taskB->project->id);
        $this->assertSame($developer->id, $taskB->assignedAgent->id);
        $this->assertSame($reviewer->id, $taskB->reviewedByAgent->id);
        $this->assertCount(2, $project->tasks);
    }
}
