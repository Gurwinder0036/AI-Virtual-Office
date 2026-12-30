<?php

namespace App\Services;

use App\Models\Agent;
use App\Models\Task;
use Illuminate\Support\Facades\DB;
use Throwable;

class AgentRuntimeService
{
    public function __construct(
        private readonly AiEngineClient $engine,
        private readonly OfficeEventService $events,
        private readonly TaskStateMachine $stateMachine,
        private readonly TaskDispatcher $dispatcher,
    ) {}

    public function control(Agent $agent, string $action): array
    {
        $action = strtolower($action);
        if (! in_array($action, ['start', 'stop', 'pause', 'resume'], true)) {
            throw new \App\Exceptions\DomainException('Unsupported agent runtime action.');
        }

        $engineResult = null;
        $engineReachable = true;
        try {
            $engineResult = $this->engine->agentControl($agent->id, $action);
        } catch (Throwable $e) {
            $engineReachable = false;
            report($e);
        }

        $activeTasks = Task::query()->where('assigned_agent_id', $agent->id)->whereIn('status', ['ACCEPTED', 'IN_PROGRESS'])->get();
        switch ($action) {
            case 'start':
            case 'resume':
                $active = $activeTasks->first();
                $agent->forceFill([
                    'runtime_state' => 'running',
                    'is_online' => true,
                    'status' => $active ? 'WORKING' : 'IDLE',
                    'animation_state' => $active ? 'WORKING' : 'IDLE',
                    'last_seen_at' => now(),
                    'current_activity' => $active ? $active->title : 'Available',
                ])->save();
                foreach ($activeTasks as $task) {
                    DB::table('agent_sessions')->where('agent_id', $agent->id)->where('task_id', $task->id)->whereIn('status', ['running', 'paused'])->update(['status' => 'running', 'last_heartbeat_at' => now(), 'updated_at' => now()]);
                }
                $this->events->emit('agent.online', ['agent_id' => $agent->id, 'status' => $agent->status, 'is_online' => true], $agent->id);
                break;
            case 'pause':
                $agent->forceFill([
                    'runtime_state' => 'paused',
                    'status' => 'PAUSED',
                    'animation_state' => 'WAITING',
                    'current_activity' => 'Paused by human operator',
                ])->save();
                DB::table('agent_sessions')->where('agent_id', $agent->id)->where('status', 'running')->update(['status' => 'paused', 'updated_at' => now()]);
                foreach ($activeTasks as $task) {
                    $uuid = DB::table('agent_sessions')->where('task_id', $task->id)->where('agent_id', $agent->id)->where('status', 'paused')->value('session_uuid');
                    if ($uuid && $engineReachable) {
                        try { $this->engine->executionControl($uuid, 'pause'); } catch (Throwable) {}
                    }
                }
                break;
            case 'stop':
                $agent->forceFill([
                    'runtime_state' => 'stopped',
                    'is_online' => false,
                    'status' => 'OFFLINE',
                    'animation_state' => 'IDLE',
                    'current_activity' => 'Offline — runtime stopped',
                    'destination_x' => null,
                    'destination_z' => null,
                ])->save();
                DB::table('agent_sessions')->where('agent_id', $agent->id)->whereIn('status', ['running', 'paused'])->update(['status' => 'stopped', 'ended_at' => now(), 'updated_at' => now()]);
                foreach ($activeTasks as $task) {
                    try {
                        $this->stateMachine->transition($task, 'CANCELLED', ['note' => 'Agent runtime stopped by operator']);
                    } catch (Throwable) {}
                }
                $this->events->emit('agent.offline', ['agent_id' => $agent->id, 'status' => 'OFFLINE', 'is_online' => false], $agent->id);
                break;
        }

        $fresh = $agent->fresh();
        $this->events->emit('agent.status_changed', [
            'agent_id' => $fresh->id, 'status' => $fresh->status, 'animation_state' => $fresh->animation_state,
            'runtime_state' => $fresh->runtime_state, 'is_online' => (bool) $fresh->is_online, 'current_activity' => $fresh->current_activity,
        ], $fresh->id);

        DB::table('activity_logs')->insert([
            'agent_id' => $agent->id, 'user_id' => auth()->id(), 'event' => 'agent.runtime_'.$action,
            'description' => "Agent {$agent->name} runtime {$action} (engine reachable: ".($engineReachable ? 'yes' : 'no').')',
            'properties' => json_encode(['action' => $action, 'engine_reachable' => $engineReachable]), 'ip_address' => request()?->ip(),
            'created_at' => now(), 'updated_at' => now(),
        ]);

        if (in_array($action, ['start', 'resume'], true)) {
            $this->dispatcher->dispatchForAgent($fresh);
        }

        return ['agent' => $fresh, 'engine_reachable' => $engineReachable, 'engine_result' => $engineResult];
    }
}
