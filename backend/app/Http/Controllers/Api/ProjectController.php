<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Jobs\PlanProjectJob;
use App\Models\Project;
use App\Models\ProjectAttachment;
use App\Models\Task;
use App\Services\ProjectOrchestrator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    public function __construct(private readonly ProjectOrchestrator $orchestrator) {}

    public function index(Request $request)
    {
        $q = Project::query()->with(['assignedManager:id,name,designation,avatar'])
            ->withCount(['tasks', 'tasks as completed_tasks_count' => fn ($q) => $q->where('status', 'COMPLETED')]);
        if ($request->filled('status')) $q->where('status', $request->input('status'));
        if ($request->filled('priority')) $q->where('priority', $request->input('priority'));
        if ($request->filled('search')) {
            $s = trim((string) $request->input('search'));
            $q->where(fn ($w) => $w->where('name', 'like', "%{$s}%")->orWhere('project_code', 'like', "%{$s}%"));
        }
        $projects = $q->orderByDesc('id')->get()->map(fn (Project $p) => $this->serialize($p));
        return response()->json(['data' => $projects]);
    }

    public function show(Project $project)
    {
        $project->load(['assignedManager:id,name,designation,avatar,department_id', 'creator:id,name,role']);
        $project->loadCount(['tasks', 'tasks as completed_tasks_count' => fn ($q) => $q->where('status', 'COMPLETED')]);
        $tasks = Task::query()->with(['assignedAgent:id,name,designation,avatar,status', 'reviewedByAgent:id,name,designation'])
            ->where('project_id', $project->id)->orderBy('id')->get()->map(fn (Task $t) => $this->serializeTask($t))->values()->all();
        $attachments = ProjectAttachment::query()->where('project_id', $project->id)->orderByDesc('id')->get();
        $activity = DB::table('activity_logs')->where('project_id', $project->id)->orderByDesc('id')->limit(200)->get()->map(fn ($r) => [
            'id' => $r->id, 'event' => $r->event, 'description' => $r->description,
            'properties' => json_decode($r->properties ?? 'null', true),
            'agent_id' => $r->agent_id, 'task_id' => $r->task_id, 'user_id' => $r->user_id, 'created_at' => (string) $r->created_at,
        ])->values()->all();

        $data = $this->serialize($project);
        $data['tasks'] = $tasks;
        $data['attachments'] = $attachments;
        $data['activity_logs'] = $activity;
        $data['timeline'] = $activity;
        $data['report'] = $project->final_report;
        return response()->json(['data' => $data]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $project = Project::create($this->projectAttributes($data, $request->user()->id));
        if (! empty($data['auto_plan'])) {
            $project->forceFill(['status' => 'PLANNING'])->save();
            PlanProjectJob::dispatch($project->id)->onQueue('orchestration');
        }
        return response()->json(['data' => $this->serialize($project->fresh(['assignedManager']))], 201);
    }

    public function update(Request $request, Project $project)
    {
        $data = $this->validated($request, false);
        $project->fill($this->projectAttributes($data, $request->user()->id, $project))->save();
        return response()->json(['data' => $this->serialize($project->fresh(['assignedManager']))]);
    }

    public function destroy(Request $request, Project $project)
    {
        $confirmed = filter_var($request->input('confirm', $request->query('confirm', false)), FILTER_VALIDATE_BOOLEAN);
        if (! $confirmed) {
            throw new DomainException('Project deletion requires confirmation.', 422);
        }
        $name = $project->name;
        $project->delete();
        DB::table('activity_logs')->insert([
            'user_id' => $request->user()?->id, 'event' => 'project.deleted', 'description' => "Project {$name} deleted",
            'properties' => json_encode(['project_name' => $name]), 'ip_address' => $request->ip(), 'created_at' => now(), 'updated_at' => now(),
        ]);
        return response()->json(['data' => ['deleted' => true]]);
    }

    public function plan(Project $project)
    {
        $project->forceFill(['status' => 'PLANNING'])->save();
        PlanProjectJob::dispatch($project->id)->onQueue('orchestration');
        return response()->json(['data' => ['queued' => true, 'project' => $this->serialize($project->fresh(['assignedManager']))]]);
    }

    public function start(Project $project, Request $request)
    {
        $project = $this->orchestrator->start($project, $request->user());
        return response()->json(['data' => $this->serialize($project->fresh(['assignedManager']))]);
    }

    public function approve(Request $request, Project $project)
    {
        $data = $request->validate(['approved' => ['sometimes','boolean'], 'notes' => ['nullable','string','max:5000'], 'feedback' => ['nullable','string','max:5000']]);
        $approved = array_key_exists('approved', $data) ? (bool) $data['approved'] : true;
        if ($approved) {
            $project = $this->orchestrator->approveProject($project, $request->user(), $data['notes'] ?? null);
        } else {
            $feedback = $data['feedback'] ?? $data['notes'] ?? null;
            if (! $feedback) throw new DomainException('Feedback is required when rejecting a project delivery.', 422);
            $project = $this->orchestrator->rejectProjectDelivery($project, $request->user(), $feedback);
        }
        return response()->json(['data' => $this->serialize($project->fresh(['assignedManager']))]);
    }

    public function reject(Request $request, Project $project)
    {
        $data = $request->validate(['feedback' => ['required','string','max:5000'], 'notes' => ['nullable','string','max:5000']]);
        $project = $this->orchestrator->rejectProjectDelivery($project, $request->user(), $data['feedback'] ?? $data['notes']);
        return response()->json(['data' => $this->serialize($project->fresh(['assignedManager']))]);
    }

    public function reports(Project $project)
    {
        $deliverables = is_array($project->deliverables) ? $project->deliverables : [];
        return response()->json(['data' => [
            'project_id' => $project->id,
            'status' => $project->status,
            'final_report' => $project->final_report,
            'summary' => data_get($project->settings, 'report_summary'),
            'deliverables' => $deliverables,
            'tasks' => Task::query()->where('project_id', $project->id)->whereNotNull('result_summary')
                ->orderBy('id')->get(['id','task_code','title','status','result_summary','deliverables','review_notes'])->values(),
        ]]);
    }

    public function downloadReport(Project $project)
    {
        $report = trim((string) ($project->final_report ?? ''));
        if ($report === '') {
            abort(404, 'Final report has not been compiled yet.');
        }
        $filename = ($project->project_code ?: 'project-' . $project->id) . '-final-report.md';
        return response($report, 200, [
            'Content-Type' => 'text/markdown; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="' . addslashes($filename) . '"',
        ]);
    }

    public function attachments(Project $project)
    {
        $files = ProjectAttachment::where('project_id', $project->id)->orderByDesc('id')->get();
        return response()->json(['data' => $files]);
    }

    public function uploadAttachment(Request $request, Project $project)
    {
        $request->validate(['file' => ['required','file','max:' . (int) config('aioffice.max_upload_kb', 10240)]]);
        $file = $request->file('file');
        $name = $file->getClientOriginalName();
        $stored = $file->storeAs('project-attachments/' . $project->id, Str::uuid() . '-' . preg_replace('/[^A-Za-z0-9._-]/','-', basename($name)));
        $attachment = ProjectAttachment::create([
            'project_id' => $project->id,
            'task_id' => $request->input('task_id') ? (int) $request->input('task_id') : null,
            'uploaded_by_user_id' => $request->user()?->id,
            'original_name' => $name,
            'stored_path' => $stored,
            'mime_type' => $file->getClientMimeType() ?: 'application/octet-stream',
            'size' => $file->getSize() ?: 0,
            'sha256' => hash_file('sha256', $file->getRealPath()),
        ]);
        return response()->json(['data' => $attachment], 201);
    }

    public function downloadAttachment(Project $project, ProjectAttachment $attachment)
    {
        if ((int) $attachment->project_id !== (int) $project->id) abort(404);
        if (! Storage::exists($attachment->stored_path)) abort(404, 'Attachment file is missing.');
        return Storage::download($attachment->stored_path, $attachment->original_name);
    }

    public function timeline(Project $project)
    {
        $events = DB::table('activity_logs')->where('project_id', $project->id)->orderBy('id')->get()->map(fn ($r) => [
            'id' => $r->id, 'event' => $r->event, 'description' => $r->description,
            'properties' => json_decode($r->properties ?? 'null', true),
            'created_at' => (string) $r->created_at,
            'task_id' => $r->task_id, 'agent_id' => $r->agent_id,
        ])->values()->all();
        $tasks = Task::query()->where('project_id', $project->id)->orderBy('id')->get(['id','title','status','deadline','started_at','completed_at','progress','assigned_agent_id']);
        return response()->json(['data' => [
            'project' => $this->serialize($project->fresh(['assignedManager'])),
            'events' => $events,
            'tasks' => $tasks,
        ]]);
    }

    private function validated(Request $request, bool $create = true): array
    {
        return $request->validate([
            'name' => [$create ? 'required' : 'sometimes', 'string', 'max:200'],
            'description' => [$create ? 'required' : 'sometimes', 'string'],
            'objective' => ['nullable','string'],
            'priority' => ['nullable','string','in:low,medium,high,urgent'],
            'deadline' => ['nullable','date'],
            'status' => ['nullable','string','in:DRAFT,PLANNING,ACTIVE,ON_HOLD,REVIEW,COMPLETED,CANCELLED,FAILED'],
            'assigned_manager_id' => ['nullable','integer','exists:agents,id'],
            'requires_approval' => ['nullable','boolean'],
            'allow_cloud' => ['nullable','boolean'],
            'allow_confidential_cloud' => ['nullable','boolean'],
            'data_classification' => ['nullable','string','in:public,internal,confidential'],
            'settings' => ['nullable','array'],
            'auto_plan' => ['nullable','boolean'],
        ]);
    }

    private function projectAttributes(array $data, int $userId, ?Project $existing = null): array
    {
        $attrs = [];
        foreach (['name','description','objective','priority','deadline','assigned_manager_id','requires_approval','allow_cloud','allow_confidential_cloud','data_classification','settings'] as $key) {
            if (array_key_exists($key, $data)) $attrs[$key] = $data[$key];
        }
        if (! $existing) {
            $attrs['project_code'] = $this->nextProjectCode();
            $attrs['created_by'] = $userId;
            $attrs['status'] = $data['status'] ?? 'DRAFT';
            $attrs['priority'] = $attrs['priority'] ?? 'medium';
            $attrs['requires_approval'] = $attrs['requires_approval'] ?? true;
            $attrs['allow_cloud'] = $attrs['allow_cloud'] ?? false;
            $attrs['allow_confidential_cloud'] = $attrs['allow_confidential_cloud'] ?? false;
            $attrs['data_classification'] = $attrs['data_classification'] ?? 'internal';
        }
        if (($attrs['data_classification'] ?? $existing?->data_classification) === 'confidential' && ($attrs['allow_cloud'] ?? $existing?->allow_cloud) && ! ($attrs['allow_confidential_cloud'] ?? $existing?->allow_confidential_cloud ?? false)) {
            throw new DomainException('Confidential projects cannot allow cloud routing without explicit confidential-cloud consent.', 422);
        }
        return $attrs;
    }

    private function nextProjectCode(): string
    {
        $max = 0;
        foreach (Project::query()->pluck('project_code') as $code) {
            if (preg_match('/^PRJ-(\d+)$/', (string) $code, $m)) {
                $max = max($max, (int) $m[1]);
            }
        }
        $next = $max + 1;
        $code = 'PRJ-' . str_pad((string) $next, 4, '0', STR_PAD_LEFT);
        while (Project::query()->where('project_code', $code)->exists()) {
            $next++;
            $code = 'PRJ-' . str_pad((string) $next, 4, '0', STR_PAD_LEFT);
        }
        return $code;
    }

    public function serialize(Project $p): array
    {
        $total = (int) ($p->tasks_count ?? $p->tasks()->count());
        $done = (int) ($p->completed_tasks_count ?? $p->tasks()->where('status','COMPLETED')->count());
        return [
            'id' => $p->id,
            'project_code' => $p->project_code,
            'name' => $p->name,
            'description' => $p->description,
            'objective' => $p->objective,
            'priority' => $p->priority,
            'deadline' => $p->deadline?->toIso8601String(),
            'status' => $p->status,
            'assigned_manager_id' => $p->assigned_manager_id,
            'assigned_manager' => $p->assignedManager ? ['id'=>$p->assignedManager->id,'name'=>$p->assignedManager->name,'designation'=>$p->assignedManager->designation,'avatar'=>$p->assignedManager->avatar] : null,
            'created_by' => $p->created_by,
            'start_date' => $p->start_date?->toIso8601String(),
            'completion_date' => $p->completion_date?->toIso8601String(),
            'requires_approval' => (bool) $p->requires_approval,
            'allow_cloud' => (bool) $p->allow_cloud,
            'allow_confidential_cloud' => (bool) $p->allow_confidential_cloud,
            'data_classification' => $p->data_classification,
            'plan' => $p->plan,
            'final_report' => $p->final_report,
            'deliverables' => $p->deliverables ?? [],
            'settings' => $p->settings ?? [],
            'tasks_count' => $total,
            'completed_tasks_count' => $done,
            'progress_percent' => $total > 0 ? (int) round($done * 100 / $total) : 0,
            'created_at' => $p->created_at?->toIso8601String(),
            'updated_at' => $p->updated_at?->toIso8601String(),
        ];
    }

    private function serializeTask(Task $t): array
    {
        $deps = $t->dependencies()->pluck('tasks.id')->map(fn ($id) => (int) $id)->values()->all();
        $dependents = $t->dependents()->pluck('tasks.id')->map(fn ($id) => (int) $id)->values()->all();
        return [
            'id' => $t->id,
            'task_code' => $t->task_code,
            'project_id' => $t->project_id,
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
            'reviewed_by_agent' => $t->reviewedByAgent ? ['id'=>$t->reviewedByAgent->id,'name'=>$t->reviewedByAgent->name,'designation'=>$t->reviewedByAgent->designation] : null,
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
    }
}
