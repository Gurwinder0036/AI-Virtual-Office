<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskTransition;
use App\Services\ProjectOrchestrator;
use App\Services\TaskDependencyService;
use App\Services\TaskDispatcher;
use App\Services\TaskStateMachine;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TaskController extends Controller
{
    public function __construct(
        private readonly TaskDispatcher $dispatcher,
        private readonly TaskStateMachine $stateMachine,
        private readonly TaskDependencyService $dependencies,
        private readonly ProjectOrchestrator $orchestrator,
    ) {}

    public function index(Request $request)
    {
        $q = Task::query()->with(['project:id,name,project_code,status', 'assignedAgent:id,name,designation,avatar,status']);
        if ($request->filled('project_id')) $q->where('project_id', (int) $request->input('project_id'));
        if ($request->filled('status')) $q->where('status', $request->input('status'));
        if ($request->filled('assigned_agent_id')) $q->where('assigned_agent_id', (int) $request->input('assigned_agent_id'));
        if ($request->filled('priority')) $q->where('priority', $request->input('priority'));
        $tasks = $q->orderByDesc('id')->limit(500)->get()->map(fn (Task $t) => $this->serialize($t));
        return response()->json(['data' => $tasks]);
    }

    public function show(Task $task)
    {
        $task->load(['project:id,name,project_code,status', 'assignedAgent:id,name,designation,avatar,status', 'reviewedByAgent:id,name,designation']);
        return response()->json(['data' => $this->serialize($task, true)]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request, true);
        $task = DB::transaction(function () use ($data, $request) {
            $task = Task::create([
                'task_code' => $this->nextTaskCode((int) $data['project_id']),
                'project_id' => (int) $data['project_id'],
                'parent_id' => $data['parent_id'] ?? null,
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'instructions' => $data['instructions'] ?? $data['description'] ?? null,
                'deliverable_spec' => $data['deliverable_spec'] ?? null,
                'priority' => $data['priority'] ?? 'medium',
                'complexity' => $data['complexity'] ?? 'medium',
                'status' => 'CREATED',
                'assigned_agent_id' => $data['assigned_agent_id'] ?? null,
                'created_by_user_id' => $request->user()?->id,
                'deadline' => $data['deadline'] ?? null,
                'max_retries' => $data['max_retries'] ?? 2,
                'approval_required' => (bool) ($data['approval_required'] ?? false),
                'metadata' => $data['metadata'] ?? [],
            ]);
            $deps = $data['dependency_ids'] ?? $data['dependencies'] ?? [];
            if (is_array($deps)) $this->dependencies->sync($task, $deps);
            return $task;
        });

        if (! empty($data['assigned_agent_id'])) {
            $task = $this->dispatcher->assign($task, (int) $data['assigned_agent_id'], true, 'Assigned during task creation');
        }

        return response()->json(['data' => $this->serialize($task->fresh(['project','assignedAgent','reviewedByAgent']), true)], 201);
    }

    public function update(Request $request, Task $task)
    {
        $data = $this->validated($request, false);
        DB::transaction(function () use ($task, $data) {
            $attrs = collect($data)->only(['title','description','instructions','deliverable_spec','priority','complexity','deadline','max_retries','approval_required','metadata','parent_id'])->toArray();
            if ($attrs) $task->fill($attrs)->save();
            if (array_key_exists('dependency_ids', $data) || array_key_exists('dependencies', $data)) {
                $deps = $data['dependency_ids'] ?? $data['dependencies'] ?? [];
                $this->dependencies->sync($task, is_array($deps) ? $deps : []);
            }
        });
        if (array_key_exists('assigned_agent_id', $data) && $data['assigned_agent_id'] && (int)$data['assigned_agent_id'] !== (int)$task->assigned_agent_id) {
            $task = $this->dispatcher->assign($task->fresh(), (int) $data['assigned_agent_id'], true, 'Reassigned via task update');
        }
        $task = $task->fresh();
        $target = isset($data['status']) ? strtoupper(trim((string) $data['status'])) : '';
        if ($target !== '' && $target !== $task->status) {
            $user = $request->user();
            if ($target === 'CANCELLED') {
                $task = $this->orchestrator->cancelTask($task, $user, $data['reason'] ?? $data['note'] ?? null);
            } elseif ($target === 'COMPLETED') {
                $task = $this->orchestrator->approveTask($task, $user, $data['notes'] ?? $data['note'] ?? null);
            } elseif ($target === 'REWORK') {
                $task = $this->orchestrator->rejectTask($task, $user, $data['feedback'] ?? $data['note'] ?? 'Rework requested by CEO');
            } else {
                $task = $this->stateMachine->transition($task, $target, [
                    'user_id' => $user?->id,
                    'note' => $data['note'] ?? $data['reason'] ?? null,
                ]);
            }
        }
        return response()->json(['data' => $this->serialize($task->fresh(['project','assignedAgent','reviewedByAgent']), true)]);
    }

    public function assign(Request $request, Task $task)
    {
        $data = $request->validate(['agent_id' => ['required','integer','exists:agents,id'], 'note' => ['nullable','string','max:1000']]);
        $task = $this->dispatcher->assign($task, (int) $data['agent_id'], true, $data['note'] ?? 'Assigned by CEO');
        return response()->json(['data' => $this->serialize($task->fresh(['project','assignedAgent','reviewedByAgent']), true)]);
    }

    public function reassign(Request $request, Task $task)
    {
        $data = $request->validate(['agent_id' => ['required','integer','exists:agents,id'], 'reason' => ['nullable','string','max:1000'], 'note' => ['nullable','string','max:1000']]);
        $task = $this->dispatcher->assign($task, (int) $data['agent_id'], true, $data['reason'] ?? $data['note'] ?? 'Reassigned by CEO');
        return response()->json(['data' => $this->serialize($task->fresh(['project','assignedAgent','reviewedByAgent']), true)]);
    }

    public function cancel(Request $request, Task $task)
    {
        $data = $request->validate(['reason' => ['nullable','string','max:2000']]);
        $task = $this->orchestrator->cancelTask($task, $request->user(), $data['reason'] ?? null);
        return response()->json(['data' => $this->serialize($task->fresh(['project','assignedAgent','reviewedByAgent']), true)]);
    }

    public function approve(Request $request, Task $task)
    {
        $data = $request->validate(['notes' => ['nullable','string','max:5000']]);
        $task = $this->orchestrator->approveTask($task, $request->user(), $data['notes'] ?? null);
        return response()->json(['data' => $this->serialize($task->fresh(['project','assignedAgent','reviewedByAgent']), true)]);
    }

    public function reject(Request $request, Task $task)
    {
        $data = $request->validate(['feedback' => ['required','string','max:5000'], 'notes' => ['nullable','string','max:5000']]);
        $task = $this->orchestrator->rejectTask($task, $request->user(), $data['feedback'] ?? $data['notes']);
        return response()->json(['data' => $this->serialize($task->fresh(['project','assignedAgent','reviewedByAgent']), true)]);
    }

    public function retry(Request $request, Task $task)
    {
        $task = $this->orchestrator->retryTask($task, $request->user());
        return response()->json(['data' => $this->serialize($task->fresh(['project','assignedAgent','reviewedByAgent']), true)]);
    }

    public function history(Task $task)
    {
        $transitions = TaskTransition::query()->where('task_id', $task->id)->orderBy('id')->get()->map(fn ($t) => [
            'id' => $t->id,
            'from_status' => $t->from_status,
            'to_status' => $t->to_status,
            'actor_user_id' => $t->actor_user_id,
            'actor_agent_id' => $t->actor_agent_id,
            'note' => $t->note,
            'metadata' => $t->metadata,
            'created_at' => $t->created_at?->toIso8601String(),
        ]);
        return response()->json(['data' => ['task_id' => $task->id, 'transitions' => $transitions]]);
    }

    public function downloadDeliverable(Task $task, int $index)
    {
        $deliverables = is_array($task->deliverables) ? array_values($task->deliverables) : [];
        if (! isset($deliverables[$index])) abort(404, 'Deliverable not found.');
        $file = $deliverables[$index];
        $content = $this->orchestrator->readDeliverableContent($file);
        if ($content === null) {
            // fallback to path on disk via absolute resolution
            $path = $file['path'] ?? null;
            $root = rtrim((string) config('aioffice.workspace_root'), '/');
            $full = $path ? realpath($root . '/' . ltrim(str_replace('\\','/',$path), '/')) : null;
            $rootReal = realpath($root);
            if (! $full || ! $rootReal || ! str_starts_with(str_replace('\\','/',$full), str_replace('\\','/',$rootReal))) abort(404, 'Deliverable file missing.');
            return response()->download($full, $file['name'] ?? basename($full));
        }
        $name = $file['name'] ?? ('deliverable-'.$index.'.txt');
        $mime = $file['mime_type'] ?? 'text/plain';
        return response($content, 200, [
            'Content-Type' => $mime,
            'Content-Disposition' => 'attachment; filename="'.addslashes($name).'"',
        ]);
    }

    private function validated(Request $request, bool $create): array
    {
        return $request->validate([
            'project_id' => [$create ? 'required' : 'sometimes', 'integer', 'exists:projects,id'],
            'parent_id' => ['nullable','integer','exists:tasks,id'],
            'title' => [$create ? 'required' : 'sometimes', 'string', 'max:255'],
            'description' => ['nullable','string'],
            'instructions' => ['nullable','string'],
            'deliverable_spec' => ['nullable','string'],
            'priority' => ['nullable','string','in:low,medium,high,urgent'],
            'complexity' => ['nullable','string','in:low,medium,high'],
            'status' => ['nullable','string'],
            'assigned_agent_id' => ['nullable','integer','exists:agents,id'],
            'deadline' => ['nullable','date'],
            'max_retries' => ['nullable','integer','min:0','max:10'],
            'approval_required' => ['nullable','boolean'],
            'metadata' => ['nullable','array'],
            'dependency_ids' => ['nullable','array'],
            'dependency_ids.*' => ['integer','exists:tasks,id'],
            'dependencies' => ['nullable','array'],
            'dependencies.*' => ['integer'],
            'reason' => ['nullable','string','max:2000'],
            'note' => ['nullable','string','max:2000'],
            'feedback' => ['nullable','string','max:5000'],
            'notes' => ['nullable','string','max:5000'],
        ]);
    }

    private function nextTaskCode(int $projectId): string
    {
        $n = (int) Task::where('project_id', $projectId)->count() + 1;
        $code = 'TSK-' . $projectId . '-' . str_pad((string)$n, 4, '0', STR_PAD_LEFT);
        while (Task::where('task_code', $code)->exists()) { $n++; $code = 'TSK-' . $projectId . '-' . str_pad((string)$n, 4, '0', STR_PAD_LEFT); }
        return $code;
    }

    public function serialize(Task $t, bool $detail = false): array
    {
        $t->loadMissing(['project:id,name,project_code,status', 'assignedAgent:id,name,designation,avatar,status']);
        $deps = DB::table('task_dependencies')->where('task_id', $t->id)->pluck('depends_on_task_id')->map(fn ($id) => (int) $id)->values()->all();
        $dependents = DB::table('task_dependencies')->where('depends_on_task_id', $t->id)->pluck('task_id')->map(fn ($id) => (int) $id)->values()->all();
        $payload = [
            'id' => $t->id,
            'task_code' => $t->task_code,
            'project_id' => $t->project_id,
            'project' => $t->project ? ['id'=>$t->project->id,'name'=>$t->project->name,'project_code'=>$t->project->project_code,'status'=>$t->project->status] : null,
            'parent_id' => $t->parent_id,
            'title' => $t->title,
            'description' => $t->description,
            'instructions' => $t->instructions,
            'deliverable_spec' => $t->deliverable_spec,
            'priority' => $t->priority,
            'complexity' => $t->complexity,
            'status' => $t->status,
            'assigned_agent_id' => $t->assigned_agent_id,
            'assigned_agent' => $t->assignedAgent ? ['id'=>$t->assignedAgent->id,'name'=>$t->assignedAgent->name,'designation'=>$t->assignedAgent->designation,'avatar'=>$t->assignedAgent->avatar,'status'=>$t->assignedAgent->status] : null,
            'reviewed_by_agent_id' => $t->reviewed_by_agent_id,
            'deadline' => $t->deadline?->toIso8601String(),
            'started_at' => $t->started_at?->toIso8601String(),
            'completed_at' => $t->completed_at?->toIso8601String(),
            'progress' => (int) $t->progress,
            'output' => $t->output,
            'deliverables' => $t->deliverables ?? [],
            'result_summary' => $t->result_summary,
            'review_notes' => $t->review_notes,
            'error_message' => $t->error_message,
            'retry_count' => (int) $t->retry_count,
            'max_retries' => (int) $t->max_retries,
            'approval_required' => (bool) $t->approval_required,
            'metadata' => $t->metadata ?? [],
            'dependencies' => $deps,
            'dependency_ids' => $deps,
            'dependents' => $dependents,
            'created_at' => $t->created_at?->toIso8601String(),
            'updated_at' => $t->updated_at?->toIso8601String(),
        ];
        if ($detail) {
            $payload['history'] = TaskTransition::query()->where('task_id', $t->id)->orderBy('id')->get()->map(fn ($tr) => [
                'id'=>$tr->id,'from_status'=>$tr->from_status,'to_status'=>$tr->to_status,'note'=>$tr->note,'metadata'=>$tr->metadata,'created_at'=>$tr->created_at?->toIso8601String(),
            ])->values()->all();
            $payload['tool_executions'] = DB::table('tool_executions')->where('task_id', $t->id)->orderByDesc('id')->limit(100)->get();
        }
        return $payload;
    }
}
