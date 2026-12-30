<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Jobs\ExecuteTaskJob;
use App\Models\Agent;
use App\Models\Task;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class TaskDispatcher
{
    public function __construct(
        private readonly TaskDependencyService $dependencies,
        private readonly TaskStateMachine $stateMachine,
    ) {}

    public function assign(Task $task, int $agentId, bool $autoStart = true, ?string $actorNote = null): Task
    {
        $lock = Cache::lock("agent-assign-lock:{$agentId}", 20);
        $fresh = $lock->block(5, function () use ($task, $agentId, $autoStart, $actorNote) {
            return DB::transaction(function () use ($task, $agentId, $autoStart, $actorNote) {
                $agent = Agent::query()->lockForUpdate()->findOrFail($agentId);
                if (($agent->runtime_state === 'stopped' || ! $agent->is_online || $agent->runtime_state === 'paused') && $autoStart) {
                    throw new DomainException('Selected employee is not available to run tasks (offline, stopped or paused).');
                }

                $current = Task::query()->lockForUpdate()->findOrFail($task->id);
                if (in_array($current->status, ['IN_PROGRESS', 'ACCEPTED'], true) && (int) $current->assigned_agent_id !== $agentId) {
                    throw new DomainException('Cannot reassign a task while it is actively executing. Cancel it first.');
                }
                if ($current->status === 'COMPLETED') {
                    throw new DomainException('Completed tasks must be reopened for rework before reassignment.');
                }
                $this->dependencies->assertAcyclic();

                return $this->stateMachine->transition($current, 'ASSIGNED', [
                    'agent_id' => $agentId,
                    'user_id' => auth()->id(),
                    'note' => $actorNote ?? 'Assigned employee',
                    'reset_progress' => in_array($current->status, ['FAILED', 'CANCELLED', 'BLOCKED'], true),
                ]);
            });
        });

        $agent = Agent::find($agentId);
        if ($agent && $agent->office_location_id) {
            $loc = \App\Models\OfficeLocation::find($agent->office_location_id);
            if ($loc && hypot((float) $agent->position_x - (float) $loc->x, (float) $agent->position_z - (float) $loc->z) > 0.5) {
                app(OfficeEventService::class)->moveAgent($agent, (float) $loc->x, (float) $loc->z, $loc->name, 'WORKING');
            }
        }

        if ($autoStart) {
            $this->tryDispatch($fresh->id);
        }
        return $fresh->fresh();
    }

    public function autoAssign(Task $task, ?string $departmentHint = null, array $requiredSkills = [], ?int $preferredEmployeeId = null): ?Agent
    {
        $candidates = Agent::query()->where('is_online', true)->where('runtime_state', 'running')
            ->with(['skills'])->get();

        $scored = $candidates->map(function (Agent $agent) use ($task, $departmentHint, $requiredSkills, $preferredEmployeeId) {
            $skillNames = collect($agent->skills ?? [])->map(fn ($s) => strtolower(is_array($s) ? ($s['skill'] ?? $s['name'] ?? '') : $s->skill));
            $score = 0;
            foreach ($requiredSkills as $required) {
                if ($skillNames->contains(strtolower($required))) $score += 8;
            }
            $departmentName = strtolower((string) ($agent->department?->name ?? ''));
            $designation = strtolower((string) $agent->designation);
            $hint = strtolower((string) $departmentHint);
            if ($hint !== '' && ($departmentName === $hint || str_contains($departmentName, $hint) || str_contains($hint, $departmentName))) {
                $score += 20;
            }
            $titleWords = array_filter(explode(' ', preg_replace('/[^a-z0-9 ]/', ' ', strtolower($task->title))));
            foreach ($titleWords as $word) {
                if (strlen($word) >= 5 && str_contains($designation, $word)) $score += 4;
            }
            if ($preferredEmployeeId && (int) $agent->id === (int) $preferredEmployeeId) $score += 40;
            // Prefer lower current workload for conflict prevention.
            $activeCount = Task::query()->where('assigned_agent_id', $agent->id)->whereIn('status', ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'])->count();
            $score -= $activeCount * 12;

            return ['agent' => $agent, 'score' => $score, 'active' => $activeCount];
        })->sortByDesc('score')->values();

        $best = $scored->first();
        if (! $best) return null;
        $task->forceFill(['assigned_agent_id' => $best['agent']->id])->save();
        if ($task->status === 'CREATED') {
            $this->stateMachine->transition($task, 'ASSIGNED', ['agent_id' => $best['agent']->id, 'note' => 'AI Manager automatic assignment']);
        } else {
            $task->refresh();
        }

        return $best['agent'];
    }

    public function tryDispatch(int $taskId): bool
    {
        $task = Task::find($taskId);
        if (! $task || $task->status !== 'ASSIGNED' || ! $task->assigned_agent_id) {
            return false;
        }
        if ($this->dependencies->unmetIds($task)) {
            return false; // stays ASSIGNED until dependencies complete
        }

        $agent = Agent::find($task->assigned_agent_id);
        if (! $agent || ! $agent->is_online || $agent->runtime_state !== 'running') {
            return false;
        }

        $lock = Cache::lock("agent-dispatch:{$agent->id}", 30);
        if (! $lock->get()) return false;
        try {
            $hasActive = DB::table('tasks')->where('assigned_agent_id', $agent->id)
                ->whereIn('status', ['ACCEPTED', 'IN_PROGRESS'])
                ->where('id', '!=', $task->id)->exists();
            $globalActive = DB::table('tasks')->whereIn('status', ['ACCEPTED', 'IN_PROGRESS'])->count();
            $projectStatus = DB::table('projects')->where('id', $task->project_id)->value('status');
            if ($hasActive || $globalActive >= max(1, (int) config('aioffice.max_agent_concurrency', 2)) || in_array($projectStatus, ['ON_HOLD', 'CANCELLED'], true)) {
                return false;
            }

            $task->refresh();
            if ($task->status !== 'ASSIGNED') return false;
            if ($this->stateMachine->transition($task, 'ACCEPTED', ['actor_agent_id' => $agent->id, 'note' => 'Agent accepted task'])->status !== 'ACCEPTED') {
                return false;
            }
            ExecuteTaskJob::dispatch($task->id)->onQueue('agent-execution');
            return true;
        } finally {
            $lock->release();
        }
    }

    public function dispatchForAgent(Agent $agent): int
    {
        $count = 0;
        $tasks = Task::query()->where('assigned_agent_id', $agent->id)->where('status', 'ASSIGNED')
            ->orderByRaw("CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END")
            ->orderBy('id')->get();
        foreach ($tasks as $task) {
            if ($this->tryDispatch($task->id)) $count++;
        }
        return $count;
    }

    public function dispatchReady(?int $projectId = null): int
    {
        $count = 0;
        $query = Task::query()->where('status', 'ASSIGNED')->orderBy('id');
        if ($projectId) $query->where('project_id', $projectId);
        foreach ($query->get() as $task) {
            if ($this->tryDispatch($task->id)) $count++;
        }
        return $count;
    }
}
