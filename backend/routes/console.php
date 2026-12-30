<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

Artisan::command('aioffice:dispatch-ready', function () {
    $count = app(\App\Services\TaskDispatcher::class)->dispatchReady();
    $this->info("Dispatched {$count} ready task(s).");
})->purpose('Dispatch ready assigned tasks');

Artisan::command('aioffice:cleanup-stale', function () {
    $staleSeconds = (int) config('aioffice.session_stale_seconds', 420);
    $cutoff = now()->subSeconds($staleSeconds);
    $stale = DB::table('agent_sessions')
        ->where('status', 'running')
        ->where(function ($q) use ($cutoff) {
            $q->where('last_heartbeat_at', '<', $cutoff)->orWhereNull('last_heartbeat_at');
        })
        ->get();

    $failed = 0;
    foreach ($stale as $session) {
        DB::table('agent_sessions')->where('id', $session->id)->update([
            'status' => 'stale', 'ended_at' => now(), 'updated_at' => now(),
        ]);
        $task = \App\Models\Task::find($session->task_id);
        if ($task && in_array($task->status, ['IN_PROGRESS', 'ACCEPTED'], true)) {
            try {
                app(\App\Services\TaskStateMachine::class)->transition($task, 'FAILED', [
                    'error' => 'Execution heartbeat lost (stale session).',
                    'note' => 'Marked failed by stale-session cleanup',
                    'actor_agent_id' => $task->assigned_agent_id,
                ]);
                $failed++;
            } catch (\Throwable $e) {
                report($e);
            }
        }
    }

    // Clear expired movement metadata cache keys are self-expiring; nothing to do.
    $this->info("Stale sessions processed: {$stale->count()}; tasks failed: {$failed}.");
})->purpose('Fail stale running sessions/tasks and keep dispatch healthy');

Schedule::command('aioffice:dispatch-ready')->everyMinute()->withoutOverlapping();
Schedule::command('aioffice:cleanup-stale')->everyFiveMinutes()->withoutOverlapping();
