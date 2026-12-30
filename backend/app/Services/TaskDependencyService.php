<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Task;
use Illuminate\Support\Facades\DB;

class TaskDependencyService
{
    public function sync(Task $task, array $dependencyIds): void
    {
        $ids = array_values(array_unique(array_map('intval', $dependencyIds)));
        $ids = array_values(array_filter($ids, fn (int $id) => $id !== (int) $task->id));
        if (count($dependencyIds) !== count(array_unique(array_map('intval', $dependencyIds))) ||
            (in_array((int) $task->id, array_map('intval', $dependencyIds), true))) {
            throw new DomainException('A task cannot depend on itself or contain duplicate dependencies.');
        }

        $existing = DB::table('tasks')->whereIn('id', $ids)->pluck('id')->map(fn ($id) => (int) $id)->all();
        sort($existing);
        $sortedIds = $ids;
        sort($sortedIds);
        if ($existing !== $sortedIds) {
            throw new DomainException('One or more task dependencies do not exist.');
        }

        DB::transaction(function () use ($task, $ids) {
            DB::table('task_dependencies')->where('task_id', $task->id)->delete();
            foreach ($ids as $dependencyId) {
                DB::table('task_dependencies')->insert([
                    'task_id' => $task->id,
                    'depends_on_task_id' => $dependencyId,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            $this->assertAcyclic();
        });
    }

    public function assertAcyclic(?int $ignoreTaskId = null): void
    {
        $rows = DB::table('task_dependencies')->get(['task_id', 'depends_on_task_id']);
        $adjacency = [];
        $inDegree = [];
        $nodes = [];
        foreach ($rows as $row) {
            if ($ignoreTaskId !== null && (int) $row->task_id === $ignoreTaskId) {
                continue;
            }
            $from = (int) $row->task_id;
            $to = (int) $row->depends_on_task_id;
            if ($from === $to) {
                throw new DomainException('Circular task dependency detected.');
            }
            $nodes[$from] = true;
            $nodes[$to] = true;
            $adjacency[$to][] = $from; // prerequisite -> dependent
            $inDegree[$from] = ($inDegree[$from] ?? 0) + 1;
            $inDegree[$to] = $inDegree[$to] ?? 0;
        }

        $queue = [];
        foreach ($nodes as $id => $_) {
            if (($inDegree[$id] ?? 0) === 0) {
                $queue[] = $id;
            }
        }
        $visited = 0;
        while ($queue) {
            $current = array_shift($queue);
            $visited++;
            foreach ($adjacency[$current] ?? [] as $next) {
                $inDegree[$next]--;
                if ($inDegree[$next] === 0) {
                    $queue[] = $next;
                }
            }
        }

        if ($visited !== count($nodes)) {
            throw new DomainException('Task dependencies must form a directed acyclic graph (circular dependency detected).');
        }
    }

    public function unmetIds(Task|int $task): array
    {
        $id = $task instanceof Task ? $task->id : $task;
        return DB::table('task_dependencies as td')
            ->join('tasks as prerequisite', 'prerequisite.id', '=', 'td.depends_on_task_id')
            ->where('td.task_id', $id)
            ->where('prerequisite.status', '!=', 'COMPLETED')
            ->pluck('prerequisite.id')
            ->map(fn ($value) => (int) $value)
            ->all();
    }

    public function assertReady(Task $task): void
    {
        $unmet = $this->unmetIds($task);
        if ($unmet) {
            throw new DomainException('Task dependencies are not completed yet.', 422, ['unmet_dependencies' => $unmet]);
        }
    }
}
