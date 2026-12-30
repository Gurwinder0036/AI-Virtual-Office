<?php

namespace App\Services;

use App\Models\Agent;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Support\Facades\DB;

class AgentContextBuilder
{
    public function forAgent(Agent $agent, ?Project $project = null, ?Task $task = null): array
    {
        $agent->loadMissing('department');
        $skills = DB::table('agent_skills')->where('agent_id', $agent->id)->orderByDesc('level')->get()
            ->map(fn ($row) => ['name' => $row->skill, 'skill' => $row->skill, 'level' => (int) $row->level])->all();
        $tools = DB::table('agent_tools')->where('agent_id', $agent->id)->where('is_allowed', true)->pluck('tool_name')->values()->all();
        $memoryConfig = $agent->memory_config ?? [];
        $memory = [];
        if (($memoryConfig['enabled'] ?? true) !== false) {
            $memoryQuery = DB::table('agent_memories')->where('agent_id', $agent->id)
                ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>', now()));
            $memoryQuery->where(fn ($q) => $project ? $q->whereNull('project_id')->orWhere('project_id', $project->id) : $q->whereNull('project_id'))
                ->orderByDesc('importance')->limit(max(1, min(30, (int) ($memoryConfig['max_items'] ?? 8))));
            foreach ($memoryQuery->get() as $row) {
                $memory[] = ['key' => $row->key, 'content' => $row->content, 'type' => $row->memory_type, 'importance' => (int) $row->importance];
            }
        }

        return [
            'id' => $agent->id,
            'employee_code' => $agent->employee_code,
            'name' => $agent->name,
            'designation' => $agent->designation,
            'department' => $agent->department?->name ?? '',
            'department_id' => $agent->department_id,
            'description' => $agent->description ?? '',
            'system_prompt' => $agent->system_prompt,
            'personality' => $agent->personality ?? [],
            'skills' => $skills,
            'skill_names' => array_column($skills, 'name'),
            'allowed_tools' => $tools,
            'memory_config' => $memoryConfig,
            'memory' => $memory,
            'assigned_model' => $agent->preferred_model,
            'preferred_model' => $agent->preferred_model,
            'routing_policy' => $agent->routing_policy,
            'allowed_cloud' => (bool) $agent->allowed_cloud,
            'runtime_state' => $agent->runtime_state ?? 'running',
        ];
    }

    public function forTask(Task $task): array
    {
        $metadata = is_array($task->metadata) ? $task->metadata : [];
        $dependencyIds = DB::table('task_dependencies')->where('task_id', $task->id)->pluck('depends_on_task_id');
        $dependencyResults = DB::table('tasks')->whereIn('id', $dependencyIds)->get(['id', 'title', 'status', 'result_summary', 'deliverables'])
            ->map(fn ($row) => [
                'id' => $row->id,
                'title' => $row->title,
                'status' => $row->status,
                'result_summary' => $row->result_summary,
                'deliverables' => json_decode($row->deliverables ?? '[]', true) ?: [],
            ])->values()->all();
        $metadata['dependency_results'] = $dependencyResults;

        $recentMessages = DB::table('agent_messages')
            ->where('task_id', $task->id)
            ->orderByDesc('id')->limit(12)->get(['sender_agent_id', 'receiver_agent_id', 'message_type', 'message', 'created_at'])
            ->reverse()->values()->all();
        $metadata['recent_messages'] = $recentMessages;

        return [
            'id' => $task->id,
            'title' => $task->title,
            'description' => $task->description ?? '',
            'instructions' => $task->instructions ?? $task->description ?? '',
            'deliverable_spec' => $task->deliverable_spec ?? '',
            'priority' => $task->priority ?? 'medium',
            'complexity' => $task->complexity ?? 'medium',
            'status' => $task->status,
            'project_id' => $task->project_id,
            'metadata' => $metadata,
            'approval_required' => (bool) $task->approval_required,
        ];
    }

    public function forProject(Project $project): array
    {
        return [
            'id' => $project->id,
            'name' => $project->name,
            'description' => $project->description ?? '',
            'objective' => $project->objective ?? $project->description ?? '',
            'priority' => $project->priority ?? 'medium',
            'deadline' => $project->deadline?->toIso8601String(),
            'data_classification' => $project->data_classification ?? 'internal',
            'allow_cloud' => (bool) $project->allow_cloud,
        ];
    }

    public function peersFor(Agent $agent, Project $project, int $limit = 30): array
    {
        $assignedIds = DB::table('tasks')->where('project_id', $project->id)->whereNotNull('assigned_agent_id')->distinct()->pluck('assigned_agent_id');
        return Agent::query()->where('id', '!=', $agent->id)
            ->where(function ($q) use ($assignedIds, $agent) {
                $q->whereIn('id', $assignedIds)->orWhere('department_id', $agent->department_id)->orWhereHas('skills');
            })
            ->with('department:id,name')->limit($limit)->get(['id', 'name', 'designation', 'department_id', 'status'])
            ->map(function ($peer) {
                $skills = DB::table('agent_skills')->where('agent_id', $peer->id)->limit(6)->pluck('skill')->all();
                return ['id' => $peer->id, 'name' => $peer->name, 'designation' => $peer->designation, 'department' => $peer->department?->name ?? '', 'status' => $peer->status, 'skills' => $skills];
            })->values()->all();
    }
}
