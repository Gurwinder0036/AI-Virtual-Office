<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\Department;
use App\Models\OfficeLocation;
use App\Services\AgentRuntimeService;
use App\Services\MessageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EmployeeController extends Controller
{
    public function __construct(
        private readonly AgentRuntimeService $runtime,
        private readonly MessageService $messages,
    ) {}

    public function index(Request $request)
    {
        $q = Agent::query()->with(['department:id,name,slug,code,color,zone_code', 'officeLocation:id,code,name,type,zone_code,x,z', 'skills:id,agent_id,skill,level', 'tools:id,agent_id,tool_name,is_allowed']);
        if ($request->filled('department_id')) $q->where('department_id', (int) $request->input('department_id'));
        if ($request->filled('status')) $q->where('status', $request->input('status'));
        if ($request->filled('runtime_state')) $q->where('runtime_state', $request->input('runtime_state'));
        if ($request->filled('search')) {
            $s = trim((string) $request->input('search'));
            $q->where(function ($w) use ($s) {
                $w->where('name', 'like', "%{$s}%")->orWhere('designation', 'like', "%{$s}%")->orWhere('employee_code', 'like', "%{$s}%");
            });
        }
        $agents = $q->orderBy('id')->get()->map(fn (Agent $a) => $this->serialize($a));
        return response()->json(['data' => $agents]);
    }

    public function show(Agent $agent)
    {
        $agent->load(['department', 'officeLocation', 'skills', 'tools']);
        return response()->json(['data' => $this->serialize($agent, true)]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $agent = DB::transaction(function () use ($data) {
            $agent = Agent::create($this->agentAttributes($data));
            $this->syncSkills($agent, $data['skills'] ?? []);
            $this->syncTools($agent, $data['allowed_tools'] ?? $data['tools'] ?? []);
            $this->assignDeskIfMissing($agent);
            return $agent;
        });
        return response()->json(['data' => $this->serialize($agent->fresh(['department','officeLocation','skills','tools']), true)], 201);
    }

    public function update(Request $request, Agent $agent)
    {
        $data = $this->validated($request, $agent->id, false);
        DB::transaction(function () use ($agent, $data) {
            $agent->fill($this->agentAttributes($data, $agent))->save();
            if (array_key_exists('skills', $data)) $this->syncSkills($agent, $data['skills'] ?? []);
            if (array_key_exists('allowed_tools', $data) || array_key_exists('tools', $data)) $this->syncTools($agent, $data['allowed_tools'] ?? $data['tools'] ?? []);
        });
        return response()->json(['data' => $this->serialize($agent->fresh(['department','officeLocation','skills','tools']), true)]);
    }

    public function destroy(Agent $agent)
    {
        $active = $agent->assignedTasks()->whereIn('status', ['ACCEPTED','IN_PROGRESS','REVIEW'])->exists();
        if ($active) {
            return response()->json(['message' => 'Cannot delete an employee who has active or review tasks. Reassign or complete them first.'], 422);
        }
        $agent->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    public function updateStatus(Request $request, Agent $agent)
    {
        $data = $request->validate([
            'status' => ['nullable', 'string', 'max:40'],
            'is_online' => ['nullable', 'boolean'],
            'runtime_state' => ['nullable', 'string', 'in:running,paused,stopped'],
            'animation_state' => ['nullable', 'string', 'max:40'],
        ]);
        if (isset($data['runtime_state'])) {
            $action = $data['runtime_state'] === 'running' ? 'start' : ($data['runtime_state'] === 'paused' ? 'pause' : 'stop');
            $this->runtime->control($agent, $action);
            $agent->refresh();
        }
        $attrs = [];
        if (array_key_exists('status', $data) && $data['status'] !== null) $attrs['status'] = $data['status'];
        if (array_key_exists('is_online', $data)) $attrs['is_online'] = (bool) $data['is_online'];
        if (array_key_exists('animation_state', $data) && $data['animation_state'] !== null) $attrs['animation_state'] = $data['animation_state'];
        if ($attrs) { $agent->forceFill($attrs)->save(); }
        return response()->json(['data' => $this->serialize($agent->fresh(['department','officeLocation','skills','tools']), true)]);
    }

    public function activity(Agent $agent)
    {
        $logs = DB::table('activity_logs')->where('agent_id', $agent->id)->orderByDesc('id')->limit(100)->get()->map(fn ($r) => [
            'id' => $r->id,
            'event' => $r->event,
            'description' => $r->description,
            'properties' => json_decode($r->properties ?? 'null', true),
            'project_id' => $r->project_id,
            'task_id' => $r->task_id,
            'created_at' => (string) $r->created_at,
        ])->values();
        $tasks = $agent->assignedTasks()->orderByDesc('id')->limit(20)->get(['id','task_code','title','status','progress','project_id','updated_at']);
        return response()->json(['data' => ['agent_id' => $agent->id, 'logs' => $logs, 'tasks' => $tasks]]);
    }

    public function status(Agent $agent)
    {
        $engine = null;
        try { $engine = app(\App\Services\AiEngineClient::class)->agentStatus($agent->id); } catch (\Throwable $e) { $engine = ['reachable' => false, 'error' => $e->getMessage()]; }
        $activeTask = $agent->assignedTasks()->whereIn('status', ['ACCEPTED','IN_PROGRESS'])->orderByDesc('id')->first(['id','title','status','progress']);
        return response()->json(['data' => [
            'agent_id' => $agent->id,
            'runtime_state' => $agent->runtime_state,
            'is_online' => (bool) $agent->is_online,
            'status' => $agent->status,
            'animation_state' => $agent->animation_state,
            'current_activity' => $agent->current_activity,
            'active_task' => $activeTask,
            'engine' => $engine,
        ]]);
    }

    public function control(Request $request, Agent $agent, string $action)
    {
        $result = $this->runtime->control($agent, $action);
        return response()->json(['data' => [
            'agent' => $this->serialize($result['agent']->load(['department','officeLocation','skills','tools']), true),
            'engine_reachable' => $result['engine_reachable'],
            'action' => $action,
        ]]);
    }

    public function bulkControl(Request $request)
    {
        $data = $request->validate([
            'action' => ['required', 'string', 'in:start,pause,resume,stop'],
            'department_id' => ['nullable', 'integer', 'exists:departments,id'],
        ]);
        $query = Agent::query()->orderBy('id');
        if (! empty($data['department_id'])) {
            $query->where('department_id', (int) $data['department_id']);
        }
        $agents = $query->get();
        $engineReachable = false;
        foreach ($agents as $agent) {
            $res = $this->runtime->control($agent, $data['action']);
            if (! empty($res['engine_reachable'])) {
                $engineReachable = true;
            }
        }
        return response()->json(['data' => [
            'action' => $data['action'],
            'updated' => $agents->count(),
            'engine_reachable' => $engineReachable,
        ]]);
    }

    public function sendMessage(Request $request, Agent $agent)
    {
        $data = $request->validate([
            'message' => ['required', 'string', 'max:20000'],
            'project_id' => ['nullable', 'integer', 'exists:projects,id'],
            'task_id' => ['nullable', 'integer', 'exists:tasks,id'],
            'message_type' => ['nullable', 'string', 'max:40'],
        ]);
        $message = $this->messages->sendFromCeo([
            'receiver_agent_id' => $agent->id,
            'project_id' => $data['project_id'] ?? null,
            'task_id' => $data['task_id'] ?? null,
            'message' => $data['message'],
            'message_type' => $data['message_type'] ?? 'ceo_chat',
            'channel' => 'dm:ceo-' . $agent->id,
        ], (int) $request->user()->id);
        $this->messages->broadcastStoredMessage($message->id);
        return response()->json(['data' => $this->messages->serialize($message->fresh())], 201);
    }

    public function toolCatalog()
    {
        $labels = [
            'web_research' => 'Web Research', 'document_read' => 'Document Read', 'extract_information' => 'Extract Info',
            'report_create' => 'Create Report', 'file_read' => 'File Read', 'file_write' => 'File Write', 'file_edit' => 'File Edit',
            'code_execute' => 'Code Execute', 'test_execute' => 'Test Execute', 'git_operations' => 'Git Operations',
            'design_brief' => 'Design Brief', 'asset_organize' => 'Asset Organize', 'ui_specification' => 'UI Specification',
            'csv_excel_process' => 'CSV / Excel', 'documentation' => 'Documentation', 'reporting' => 'Reporting',
        ];
        $groups = [
            'Research' => ['web_research', 'document_read', 'extract_information'],
            'Development' => ['code_execute', 'test_execute', 'git_operations', 'file_read', 'file_write', 'file_edit'],
            'Design' => ['design_brief', 'ui_specification', 'asset_organize'],
            'Data & Reporting' => ['csv_excel_process', 'report_create', 'reporting', 'documentation'],
        ];
        $highRisk = ['code_execute', 'test_execute', 'git_operations'];
        $toolGroup = [];
        foreach ($groups as $group => $slugs) {
            foreach ($slugs as $slug) $toolGroup[$slug] = $group;
        }
        $items = [];
        foreach ($labels as $slug => $label) {
            $items[] = [
                'name' => $slug,
                'label' => $label,
                'group' => $toolGroup[$slug] ?? 'Other',
                'risk' => in_array($slug, $highRisk, true) ? 'medium' : 'low',
            ];
        }
        return response()->json(['data' => $items]);
    }

    private function validated(Request $request, ?int $id = null, bool $create = true): array
    {
        if (is_array($request->input('skills'))) {
            $normalized = array_map(function ($item) {
                return is_string($item) ? ['skill' => $item, 'level' => 5] : $item;
            }, $request->input('skills'));
            $request->merge(['skills' => $normalized]);
        }

        $rules = [
            'name' => [$create ? 'required' : 'sometimes', 'string', 'max:160'],
            'employee_code' => ['nullable', 'string', 'max:40', 'unique:agents,employee_code,' . ($id ?? 'NULL')],
            'avatar' => ['nullable', 'string', 'max:120'],
            'designation' => [$create ? 'required' : 'sometimes', 'string', 'max:160'],
            'department_id' => [$create ? 'required' : 'sometimes', 'integer', 'exists:departments,id'],
            'description' => ['nullable', 'string'],
            'system_prompt' => ['nullable', 'string'],
            'personality' => ['nullable', 'array'],
            'memory_config' => ['nullable', 'array'],
            'work_schedule' => ['nullable', 'array'],
            'preferred_model' => ['nullable', 'string', 'max:191'],
            'routing_policy' => ['nullable', 'string', 'max:60'],
            'allowed_cloud' => ['nullable', 'boolean'],
            'max_concurrent_tasks' => ['nullable', 'integer', 'min:1', 'max:10'],
            'status' => ['nullable', 'string', 'max:40'],
            'is_online' => ['nullable', 'boolean'],
            'runtime_state' => ['nullable', 'string', 'in:running,paused,stopped'],
            'current_activity' => ['nullable', 'string', 'max:255'],
            'performance_metrics' => ['nullable', 'array'],
            'office_location_id' => ['nullable', 'integer', 'exists:office_locations,id'],
            'position_x' => ['nullable', 'numeric'],
            'position_z' => ['nullable', 'numeric'],
            'animation_state' => ['nullable', 'string', 'max:40'],
            'skills' => ['nullable', 'array'],
            'skills.*.skill' => ['sometimes', 'string', 'max:120'],
            'skills.*.name' => ['nullable', 'string', 'max:120'],
            'skills.*.level' => ['nullable', 'integer', 'min:1', 'max:10'],
            'allowed_tools' => ['nullable', 'array'],
            'allowed_tools.*' => ['string', 'max:120'],
            'tools' => ['nullable', 'array'],
            'tools.*' => ['string', 'max:120'],
        ];
        return $request->validate($rules);
    }

    private function agentAttributes(array $data, ?Agent $existing = null): array
    {
        $attrs = [];
        foreach (['name','avatar','designation','department_id','description','personality','memory_config','work_schedule','preferred_model','routing_policy','allowed_cloud','max_concurrent_tasks','status','is_online','runtime_state','current_activity','performance_metrics','office_location_id','position_x','position_z','animation_state'] as $key) {
            if (array_key_exists($key, $data)) $attrs[$key] = $data[$key];
        }
        if (! $existing) {
            $prompt = trim((string) ($data['system_prompt'] ?? ''));
            if ($prompt === '') {
                $deptName = \App\Models\Department::whereKey($data['department_id'] ?? null)->value('name') ?: 'General';
                $designation = trim((string) ($data['designation'] ?? 'Employee')) ?: 'Employee';
                $prompt = "You are {$designation} in the {$deptName} department at AI Virtual Office. "
                    . 'Complete assigned tasks honestly using your permitted tools, collaborate with colleagues when helpful, '
                    . 'and produce concrete, verified deliverables saved to the project workspace. Never claim completion without real output.';
            }
            $attrs['system_prompt'] = $prompt;
            $attrs['employee_code'] = $data['employee_code'] ?? $this->nextEmployeeCode();
            $attrs['avatar'] = $attrs['avatar'] ?? 'avatar-' . random_int(1, 20);
            $attrs['preferred_model'] = $attrs['preferred_model'] ?? config('aioffice.ollama_model', 'llama3.2:3b');
            $attrs['routing_policy'] = $attrs['routing_policy'] ?? 'local_first';
            $attrs['status'] = $attrs['status'] ?? 'IDLE';
            $attrs['animation_state'] = $attrs['animation_state'] ?? 'IDLE';
            $attrs['runtime_state'] = $attrs['runtime_state'] ?? 'running';
            $attrs['is_online'] = $attrs['is_online'] ?? true;
            $attrs['performance_metrics'] = $attrs['performance_metrics'] ?? ['tasks_completed'=>0,'tasks_failed'=>0,'reviews_passed'=>0,'avg_duration_seconds'=>0,'total_tokens'=>0];
            $attrs['hired_at'] = now();
        } elseif (array_key_exists('system_prompt', $data) && $data['system_prompt'] !== null && trim((string) $data['system_prompt']) !== '') {
            $attrs['system_prompt'] = trim((string) $data['system_prompt']);
        }
        if (! array_key_exists('allowed_cloud', $attrs) && ! $existing) $attrs['allowed_cloud'] = false;
        return $attrs;
    }

    private function nextEmployeeCode(): string
    {
        $max = 0;
        foreach (Agent::query()->pluck('employee_code') as $code) {
            if (preg_match('/^EMP-(\d+)$/', (string) $code, $m)) {
                $max = max($max, (int) $m[1]);
            }
        }
        do {
            $max++;
            $candidate = 'EMP-' . str_pad((string) $max, 4, '0', STR_PAD_LEFT);
        } while (Agent::query()->where('employee_code', $candidate)->exists());
        return $candidate;
    }

    private function syncSkills(Agent $agent, array $skills): void
    {
        $seen = [];
        DB::table('agent_skills')->where('agent_id', $agent->id)->delete();
        foreach ($skills as $item) {
            $name = is_array($item) ? trim((string) ($item['skill'] ?? $item['name'] ?? '')) : trim((string) $item);
            if ($name === '' || isset($seen[strtolower($name)])) continue;
            $seen[strtolower($name)] = true;
            DB::table('agent_skills')->insert([
                'agent_id' => $agent->id,
                'skill' => $name,
                'level' => is_array($item) ? max(1, min(10, (int) ($item['level'] ?? 5))) : 5,
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
    }

    private function syncTools(Agent $agent, array $tools): void
    {
        $seen = [];
        DB::table('agent_tools')->where('agent_id', $agent->id)->delete();
        foreach ($tools as $tool) {
            $name = trim((string) $tool);
            if ($name === '' || isset($seen[$name])) continue;
            $seen[$name] = true;
            DB::table('agent_tools')->insert([
                'agent_id' => $agent->id,
                'tool_name' => $name,
                'is_allowed' => true,
                'config' => null,
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        if (empty($seen['report_create'])) {
            DB::table('agent_tools')->insert(['agent_id'=>$agent->id,'tool_name'=>'report_create','is_allowed'=>true,'config'=>null,'created_at'=>now(),'updated_at'=>now()]);
        }
    }

    private function assignDeskIfMissing(Agent $agent): void
    {
        if ($agent->office_location_id && $agent->position_x != 0.0) return;
        $location = OfficeLocation::where('type', 'workstation')
            ->where('department_id', $agent->department_id)
            ->where('is_active', true)
            ->whereNotIn('id', Agent::whereNotNull('office_location_id')->where('id', '!=', $agent->id)->pluck('office_location_id'))
            ->orderBy('id')->first();
        if (! $location) {
            $location = OfficeLocation::where('type', 'workstation')->where('is_active', true)
                ->whereNotIn('id', Agent::whereNotNull('office_location_id')->where('id', '!=', $agent->id)->pluck('office_location_id'))
                ->orderBy('id')->first();
        }
        if ($location) {
            $agent->forceFill([
                'office_location_id' => $location->id,
                'position_x' => $location->x,
                'position_z' => $location->z,
            ])->save();
        }
    }

    public function serialize(Agent $a, bool $detail = false): array
    {
        $skills = $a->relationLoaded('skills') ? $a->skills->map(fn ($s) => ['skill' => $s->skill, 'level' => (int) $s->level, 'name' => $s->skill])->values()->all() : [];
        $tools = $a->relationLoaded('tools') ? $a->tools->where('is_allowed', true)->pluck('tool_name')->values()->all() : [];
        $payload = [
            'id' => $a->id,
            'employee_code' => $a->employee_code,
            'name' => $a->name,
            'avatar' => $a->avatar,
            'designation' => $a->designation,
            'department_id' => $a->department_id,
            'department' => $a->department ? [
                'id' => $a->department->id, 'name' => $a->department->name, 'slug' => $a->department->slug ?? null,
                'code' => $a->department->code ?? null, 'color' => $a->department->color ?? null, 'zone_code' => $a->department->zone_code ?? null,
            ] : null,
            'description' => $a->description,
            'system_prompt' => $a->system_prompt,
            'personality' => $a->personality,
            'memory_config' => $a->memory_config,
            'work_schedule' => $a->work_schedule,
            'preferred_model' => $a->preferred_model,
            'routing_policy' => $a->routing_policy,
            'allowed_cloud' => (bool) $a->allowed_cloud,
            'max_concurrent_tasks' => (int) $a->max_concurrent_tasks,
            'status' => $a->status,
            'is_online' => (bool) $a->is_online,
            'runtime_state' => $a->runtime_state,
            'current_activity' => $a->current_activity,
            'performance_metrics' => $a->performance_metrics ?? [],
            'office_location_id' => $a->office_location_id,
            'office_location' => $a->officeLocation ? [
                'id' => $a->officeLocation->id, 'code' => $a->officeLocation->code, 'name' => $a->officeLocation->name,
                'type' => $a->officeLocation->type, 'zone_code' => $a->officeLocation->zone_code,
                'x' => (float) $a->officeLocation->x, 'z' => (float) $a->officeLocation->z,
            ] : null,
            'position_x' => (float) $a->position_x,
            'position_z' => (float) $a->position_z,
            'destination_x' => $a->destination_x !== null ? (float) $a->destination_x : null,
            'destination_z' => $a->destination_z !== null ? (float) $a->destination_z : null,
            'animation_state' => $a->animation_state,
            'movement_destination' => $a->movement_destination,
            'last_seen_at' => $a->last_seen_at?->toIso8601String(),
            'hired_at' => $a->hired_at?->toIso8601String(),
            'created_at' => $a->created_at?->toIso8601String(),
            'skills' => $skills,
            'skill_names' => array_column($skills, 'skill'),
            'tools' => $tools,
            'allowed_tools' => $tools,
        ];
        if ($detail) {
            $payload['active_tasks_count'] = $a->assignedTasks()->whereIn('status', ['ASSIGNED','ACCEPTED','IN_PROGRESS','REVIEW','REWORK','BLOCKED'])->count();
            $payload['completed_tasks_count'] = $a->assignedTasks()->where('status', 'COMPLETED')->count();
        }
        return $payload;
    }
}
