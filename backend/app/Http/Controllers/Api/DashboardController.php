<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\Approval;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $taskCounts = Task::query()->select('status', DB::raw('count(*) as c'))->groupBy('status')->pluck('c', 'status');
        $usage = DB::table('model_usage');
        $localRequests = (clone $usage)->where('is_local', true)->count();
        $cloudRequests = (clone $usage)->where('is_local', false)->count();
        $totalTokens = (int) ((clone $usage)->sum('total_tokens') ?: 0);
        $estimatedCost = (float) ((clone $usage)->sum('estimated_cost') ?: 0);

        $metrics = [
            'total_employees' => Agent::count(),
            'online_employees' => Agent::where('is_online', true)->count(),
            'active_employees' => Agent::whereIn('status', ['WORKING', 'RESEARCHING', 'COMMUNICATING', 'MEETING'])->count(),
            'idle_employees' => Agent::where('status', 'IDLE')->where('is_online', true)->count(),
            'active_projects' => Project::whereIn('status', ['PLANNING', 'ACTIVE', 'REVIEW'])->count(),
            'running_tasks' => Task::whereIn('status', ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'REVIEW'])->count(),
            'completed_tasks' => (int) ($taskCounts['COMPLETED'] ?? 0),
            'failed_tasks' => (int) ($taskCounts['FAILED'] ?? 0),
            'pending_approvals' => Approval::where('status', 'PENDING')->count(),
            'local_requests' => $localRequests,
            'cloud_requests' => $cloudRequests,
            'total_tokens' => $totalTokens,
            'estimated_cost' => round($estimatedCost, 6),
        ];

        $recentActivity = DB::table('activity_logs')->orderByDesc('id')->limit(20)->get()->map(fn ($r) => [
            'id' => $r->id,
            'event' => $r->event,
            'description' => $r->description,
            'properties' => json_decode($r->properties ?? 'null', true),
            'user_id' => $r->user_id,
            'agent_id' => $r->agent_id,
            'project_id' => $r->project_id,
            'task_id' => $r->task_id,
            'created_at' => (string) $r->created_at,
        ])->values()->all();

        $runningTasks = Task::query()->with(['assignedAgent:id,name,designation,avatar,status', 'project:id,name,project_code'])
            ->whereIn('status', ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'REVIEW', 'BLOCKED', 'REWORK'])
            ->orderByDesc('updated_at')->limit(12)->get()->map(fn (Task $t) => $this->taskSummary($t))->values()->all();

        $pendingApprovals = Approval::query()->with(['requestedByAgent:id,name,designation', 'project:id,name', 'task:id,title,status'])
            ->where('status', 'PENDING')->orderByDesc('id')->limit(10)->get();

        $projects = Project::query()->withCount([
            'tasks', 'tasks as completed_tasks_count' => fn ($q) => $q->where('status', 'COMPLETED'),
        ])->orderByDesc('updated_at')->limit(10)->get()->map(function (Project $p) {
            $total = (int) $p->tasks_count;
            $done = (int) $p->completed_tasks_count;
            return [
                'id' => $p->id,
                'project_code' => $p->project_code,
                'name' => $p->name,
                'status' => $p->status,
                'priority' => $p->priority,
                'deadline' => $p->deadline?->toIso8601String(),
                'progress_percent' => $total > 0 ? (int) round($done * 100 / $total) : 0,
                'tasks_count' => $total,
                'completed_tasks_count' => $done,
            ];
        })->values()->all();

        return response()->json(['data' => [
            'metrics' => $metrics,
            'recent_activity' => $recentActivity,
            'running_tasks' => $runningTasks,
            'pending_approvals' => $pendingApprovals,
            'project_progress' => $projects,
        ]]);
    }

    public function analytics(Request $request)
    {
        $usageByProvider = DB::table('model_usage')
            ->select('provider', DB::raw('count(*) as requests'), DB::raw('sum(total_tokens) as tokens'), DB::raw('sum(estimated_cost) as cost'), DB::raw('sum(case when is_local then 1 else 0 end) as local_requests'))
            ->groupBy('provider')->orderByDesc('requests')->get();

        $tokensByDay = DB::table('model_usage')
            ->select(DB::raw('date(created_at) as day'), DB::raw('sum(total_tokens) as tokens'), DB::raw('sum(estimated_cost) as cost'), DB::raw('count(*) as requests'))
            ->where('created_at', '>=', now()->subDays(14))->groupBy(DB::raw('date(created_at)'))->orderBy('day')->get();

        $taskStatusCounts = Task::query()->select('status', DB::raw('count(*) as c'))->groupBy('status')->pluck('c', 'status');

        $departmentWorkload = DB::table('departments')
            ->leftJoin('agents', 'agents.department_id', '=', 'departments.id')
            ->leftJoin('tasks', function ($join) {
                $join->on('tasks.assigned_agent_id', '=', 'agents.id')
                    ->whereIn('tasks.status', ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'REVIEW', 'BLOCKED', 'REWORK']);
            })
            ->select('departments.id', 'departments.name', 'departments.color', DB::raw('count(distinct agents.id) as employees'), DB::raw('count(tasks.id) as active_tasks'))
            ->groupBy('departments.id', 'departments.name', 'departments.color')->orderBy('departments.name')->get();

        $topAgents = Agent::query()->with('department:id,name,color')
            ->withCount(['assignedTasks as completed_count' => fn ($q) => $q->where('status', 'COMPLETED'), 'assignedTasks as failed_count' => fn ($q) => $q->where('status', 'FAILED')])
            ->orderByDesc('completed_count')->limit(10)->get()->map(fn (Agent $a) => [
                'id' => $a->id, 'name' => $a->name, 'designation' => $a->designation,
                'department' => $a->department?->name, 'color' => $a->department?->color,
                'completed' => (int) $a->completed_count, 'failed' => (int) $a->failed_count,
                'performance_metrics' => $a->performance_metrics,
            ])->values()->all();

        $localTokens = (int) DB::table('model_usage')->where('is_local', true)->sum('total_tokens');
        $cloudTokens = (int) DB::table('model_usage')->where('is_local', false)->sum('total_tokens');
        $localCost = (float) DB::table('model_usage')->where('is_local', true)->sum('estimated_cost');
        $cloudCost = (float) DB::table('model_usage')->where('is_local', false)->sum('estimated_cost');

        return response()->json(['data' => [
            'usage_by_provider' => $usageByProvider,
            'tokens_by_day' => $tokensByDay,
            'task_status_counts' => $taskStatusCounts,
            'department_workload' => $departmentWorkload,
            'top_agents' => $topAgents,
            'costs' => [
                'local' => round($localCost, 6),
                'cloud' => round($cloudCost, 6),
                'total' => round($localCost + $cloudCost, 6),
                'tokens' => $localTokens + $cloudTokens,
                'local_tokens' => $localTokens,
                'cloud_tokens' => $cloudTokens,
            ],
        ]]);
    }

    private function taskSummary(Task $t): array
    {
        return [
            'id' => $t->id,
            'task_code' => $t->task_code,
            'title' => $t->title,
            'status' => $t->status,
            'priority' => $t->priority,
            'progress' => (int) $t->progress,
            'project_id' => $t->project_id,
            'project' => $t->project ? ['id' => $t->project->id, 'name' => $t->project->name, 'project_code' => $t->project->project_code] : null,
            'assigned_agent_id' => $t->assigned_agent_id,
            'assigned_agent' => $t->assignedAgent ? ['id' => $t->assignedAgent->id, 'name' => $t->assignedAgent->name, 'designation' => $t->assignedAgent->designation, 'avatar' => $t->assignedAgent->avatar, 'status' => $t->assignedAgent->status] : null,
            'updated_at' => $t->updated_at?->toIso8601String(),
        ];
    }
}
