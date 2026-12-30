<?php

namespace Database\Seeders;

use App\Models\Agent;
use App\Models\AgentModel;
use App\Models\AgentSkill;
use App\Models\AgentTool;
use App\Models\AiModel;
use App\Models\Department;
use App\Models\OfficeLocation;
use Database\Seeders\Support\EmployeeTemplates;
use Database\Seeders\Support\OfficeLayout;
use Illuminate\Database\Seeder;

class AgentSeeder extends Seeder
{
    public function run(): void
    {
        $departmentIds = Department::pluck('id', 'slug');
        $workstationIds = OfficeLocation::where('type', 'workstation')->pluck('id', 'code');
        $workstations = OfficeLayout::workstations();
        $defaultModel = AiModel::where('provider', 'ollama')->where('model_name', 'llama3.2:3b')->first();

        foreach (EmployeeTemplates::all() as $index => $template) {
            $code = $template['employee_code'];
            $ws = $workstations[$code];
            $number = $index + 1;

            $agent = Agent::updateOrCreate(
                ['employee_code' => $code],
                [
                    'name' => $template['name'],
                    'avatar' => 'avatar-'.$number,
                    'designation' => $template['designation'],
                    'department_id' => $departmentIds[$template['department_slug']],
                    'description' => $template['description'],
                    'system_prompt' => $template['system_prompt'],
                    'personality' => $template['personality'],
                    'memory_config' => $template['memory_config'],
                    'work_schedule' => $template['work_schedule'],
                    'preferred_model' => 'llama3.2:3b',
                    'routing_policy' => 'local_first',
                    'allowed_cloud' => false,
                    'max_concurrent_tasks' => 1,
                    'status' => 'IDLE',
                    'is_online' => true,
                    'runtime_state' => 'running',
                    'current_activity' => 'At workstation',
                    'performance_metrics' => [
                        'tasks_completed' => 0,
                        'tasks_failed' => 0,
                        'reviews_passed' => 0,
                        'avg_duration_seconds' => 0,
                        'total_tokens' => 0,
                    ],
                    'office_location_id' => $workstationIds[$ws['code']] ?? null,
                    'position_x' => $ws['x'],
                    'position_z' => $ws['z'],
                    'destination_x' => null,
                    'destination_z' => null,
                    'animation_state' => 'IDLE',
                    'movement_destination' => null,
                    'last_seen_at' => now(),
                    'hired_at' => now(),
                ]
            );

            foreach ($template['skills'] as $skill) {
                AgentSkill::updateOrCreate(
                    ['agent_id' => $agent->id, 'skill' => $skill['skill']],
                    ['level' => $skill['level']]
                );
            }

            foreach ($template['allowed_tools'] as $toolName) {
                AgentTool::updateOrCreate(
                    ['agent_id' => $agent->id, 'tool_name' => $toolName],
                    ['is_allowed' => true, 'config' => null]
                );
            }

            if ($defaultModel !== null) {
                AgentModel::updateOrCreate(
                    ['agent_id' => $agent->id, 'ai_model_id' => $defaultModel->id],
                    ['priority' => 0, 'is_primary' => true, 'routing_policy' => 'local_first']
                );
            }
        }
    }
}
