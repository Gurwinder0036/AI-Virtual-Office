<?php

namespace App\Services;

use App\Events\OfficeBroadcast;
use App\Exceptions\DomainException;
use App\Models\Agent;
use App\Models\OfficeEvent;
use App\Models\OfficeLocation;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

class OfficeEventService
{
    /** Authoritative contract events broadcast over Reverb on the private `office` channel. */
    public const CONTRACT_EVENTS = [
        'agent.online',
        'agent.offline',
        'agent.status_changed',
        'agent.movement_started',
        'agent.movement_completed',
        'agent.task_assigned',
        'agent.task_started',
        'agent.task_progress',
        'agent.task_completed',
        'agent.task_failed',
        'agent.message_received',
        'meeting.started',
        'meeting.ended',
        'approval.required',
    ];

    public function emit(string $eventType, array $data = [], ?int $agentId = null, ?int $projectId = null, ?int $taskId = null): OfficeEvent
    {
        $event = OfficeEvent::query()->create([
            'agent_id' => $agentId ?? ($data['agent_id'] ?? null),
            'project_id' => $projectId ?? ($data['project_id'] ?? null),
            'task_id' => $taskId ?? ($data['task_id'] ?? null),
            'event_type' => $eventType,
            'animation_state' => $data['animation_state'] ?? null,
            'from_x' => $data['from']['x'] ?? $data['from_x'] ?? null,
            'from_z' => $data['from']['z'] ?? $data['from_z'] ?? null,
            'to_x' => $data['destination']['x'] ?? $data['target']['x'] ?? $data['to_x'] ?? null,
            'to_z' => $data['destination']['z'] ?? $data['target']['z'] ?? $data['to_z'] ?? null,
            'position' => $data['position'] ?? $data['destination'] ?? null,
            'payload' => $data,
        ]);

        try {
            if (in_array($eventType, self::CONTRACT_EVENTS, true)) {
                event(new OfficeBroadcast($eventType, array_merge($data, ['event_id' => $event->id])));
            }
        } catch (Throwable $e) {
            report($e);
        }

        return $event;
    }

    public function moveAgent(Agent $agent, float $x, float $z, ?string $label = null, string $nextAnimation = 'IDLE', bool $broadcast = true): array
    {
        $bounds = $this->bounds();
        if ($x < $bounds['min_x'] || $x > $bounds['max_x'] || $z < $bounds['min_z'] || $z > $bounds['max_z']) {
            throw new DomainException('Destination is outside office bounds.');
        }

        $from = ['x' => (float) $agent->position_x, 'z' => (float) $agent->position_z];
        $to = ['x' => $x, 'z' => $z];
        $path = $this->findPath($from['x'], $from['z'], $x, $z);
        $distance = 0.0;
        $prev = $from;
        foreach ($path as $point) {
            $distance += hypot($point['x'] - $prev['x'], $point['z'] - $prev['z']);
            $prev = $point;
        }
        $speed = max(1.0, (float) config('aioffice.movement_speed', 4.5));
        $duration = round(max(0.2, $distance / $speed), 2);
        $startedAt = microtime(true);

        $agent->forceFill([
            'destination_x' => $x,
            'destination_z' => $z,
            'movement_destination' => $label ?? ($agent->movement_destination ?: 'Destination'),
            'animation_state' => 'WALKING',
            'current_activity' => $label ? 'Walking to '.$label : 'Walking to destination',
        ])->save();

        Cache::put("movement:meta:{$agent->id}", [
            'started_at' => $startedAt,
            'duration' => $duration,
            'from' => $from,
            'to' => $to,
            'next_animation' => $nextAnimation,
            'next_activity' => $nextAnimation === 'WORKING' ? ($agent->current_activity ?: 'Working') : null,
        ], now()->addMinutes(15));

        $payload = [
            'agent_id' => $agent->id,
            'from' => $from,
            'position' => $from,
            'destination' => $to,
            'target' => $to,
            'to' => $to,
            'path' => $path,
            'destination_label' => $label ?? $agent->movement_destination,
            'next_animation' => $nextAnimation,
            'animation_state' => 'WALKING',
            'duration_seconds' => $duration,
            'started_at_ms' => (int) ($startedAt * 1000),
        ];

        if ($broadcast) {
            $this->emit('agent.movement_started', $payload, $agent->id, null, null);
        }

        return $payload;
    }

    public function completeMovement(int $agentId, float $x, float $z, bool $emitEvent = true): ?Agent
    {
        $agent = Agent::find($agentId);
        if (! $agent) {
            return null;
        }
        $meta = Cache::get("movement:meta:{$agentId}", []);
        $nextAnimation = $meta['next_animation'] ?? 'IDLE';
        if ($nextAnimation === 'WALKING') {
            $nextAnimation = 'IDLE';
        }

        $updates = [
            'position_x' => $x,
            'position_z' => $z,
            'destination_x' => null,
            'destination_z' => null,
            'animation_state' => $nextAnimation,
            'updated_at' => now(),
        ];
        if (! empty($meta['next_activity'])) {
            $updates['current_activity'] = $meta['next_activity'];
        }
        if ($nextAnimation === 'WORKING') {
            $updates['status'] = 'WORKING';
        } elseif (in_array($nextAnimation, ['IDLE', 'WAITING', 'MEETING'], true)) {
            $updates['status'] = $nextAnimation;
        }
        $agent->forceFill($updates)->save();
        Cache::forget("movement:meta:{$agentId}");

        if ($emitEvent) {
            $this->emit('agent.movement_completed', [
                'agent_id' => $agent->id,
                'position' => ['x' => $x, 'z' => $z],
                'destination' => ['x' => $x, 'z' => $z],
                'animation_state' => $agent->animation_state,
                'status' => $agent->status,
            ], $agent->id);
        }

        return $agent->fresh();
    }

    public function positionsSnapshot(): array
    {
        $agents = Agent::query()->with('department:id,name,color')->orderBy('id')->get();
        $rows = [];
        foreach ($agents as $agent) {
            $meta = Cache::get("movement:meta:{$agent->id}");
            $x = (float) $agent->position_x;
            $z = (float) $agent->position_z;
            $animation = (string) $agent->animation_state;
            if ($meta && $agent->destination_x !== null && $agent->destination_z !== null) {
                $elapsed = max(0.0, microtime(true) - (float) ($meta['started_at'] ?? microtime(true)));
                $ratio = min(1.0, $elapsed / max(0.01, (float) ($meta['duration'] ?? 1)));
                if ($ratio >= 1.0) {
                    $x = (float) $agent->destination_x;
                    $z = (float) $agent->destination_z;
                    $this->completeMovement($agent->id, $x, $z, true);
                    $agent->refresh();
                    $animation = (string) $agent->animation_state;
                } else {
                    $x = (float) ($meta['from']['x'] ?? $x) + ((float) $agent->destination_x - (float) ($meta['from']['x'] ?? $x)) * $ratio;
                    $z = (float) ($meta['from']['z'] ?? $z) + ((float) $agent->destination_z - (float) ($meta['from']['z'] ?? $z)) * $ratio;
                }
            }
            $activeTask = DB::table('tasks')->where('assigned_agent_id', $agent->id)->whereIn('status', ['ACCEPTED', 'IN_PROGRESS'])->orderByDesc('id')->first(['id', 'title']);
            $desk = $agent->office_location_id ? OfficeLocation::find($agent->office_location_id) : null;
            $rows[] = [
                'agent_id' => $agent->id,
                'employee_code' => $agent->employee_code,
                'name' => $agent->name,
                'designation' => $agent->designation,
                'department_id' => $agent->department_id,
                'department' => $agent->department?->name,
                'color' => $agent->department?->color ?? '#6366f1',
                'avatar' => $agent->avatar,
                'status' => $agent->status,
                'is_online' => (bool) $agent->is_online,
                'runtime_state' => $agent->runtime_state,
                'animation_state' => $animation,
                'current_activity' => $agent->current_activity,
                'position' => ['x' => round($x, 3), 'z' => round($z, 3)],
                'target' => $agent->destination_x !== null ? ['x' => (float) $agent->destination_x, 'z' => (float) $agent->destination_z] : null,
                'movement_destination' => $agent->movement_destination,
                'desk' => ['x' => $desk ? (float) $desk->x : $x, 'z' => $desk ? (float) $desk->z : $z, 'location_id' => $agent->office_location_id],
                'task_id' => $activeTask?->id,
                'task_title' => $activeTask?->title,
            ];
        }
        return $rows;
    }

    public function obstacles(): array
    {
        return Cache::remember('office:obstacles', 30, function () {
            $obstacles = [];
            $locations = OfficeLocation::query()->where('is_active', true)->get();
            foreach ($locations as $location) {
                $meta = $location->metadata ?? [];
                if ($location->type === 'workstation') {
                    $obstacles[] = [
                        'x' => (float) ($meta['desk_x'] ?? $location->x),
                        'z' => (float) ($meta['desk_z'] ?? $location->z),
                        'width' => (float) ($meta['desk_width'] ?? max(1.2, $location->width)),
                        'depth' => (float) ($meta['desk_depth'] ?? 1.0),
                        'type' => 'desk',
                        'code' => $location->code,
                    ];
                } elseif ($location->is_obstacle || in_array($meta['kind'] ?? '', ['wall', 'table', 'counter', 'sofa', 'bookshelf'], true)) {
                    $obstacles[] = [
                        'x' => (float) $location->x,
                        'z' => (float) $location->z,
                        'width' => (float) max(0.2, $location->width),
                        'depth' => (float) max(0.2, $location->depth),
                        'type' => $meta['kind'] ?? 'wall',
                        'code' => $location->code,
                    ];
                }
                foreach (($meta['obstacles'] ?? []) as $item) {
                    if (isset($item['x'], $item['z'], $item['width'], $item['depth'])) {
                        $obstacles[] = [
                            'x' => (float) $item['x'],
                            'z' => (float) $item['z'],
                            'width' => (float) $item['width'],
                            'depth' => (float) $item['depth'],
                            'type' => $item['type'] ?? $item['kind'] ?? 'wall',
                            'code' => $item['code'] ?? $location->code,
                        ];
                    }
                }
            }
            return $obstacles;
        });
    }

    public function bounds(): array
    {
        $setting = DB::table('system_settings')->where('key', 'office.bounds')->value('value');
        $decoded = is_string($setting) ? json_decode($setting, true) : null;
        return is_array($decoded) && isset($decoded['min_x']) ? $decoded : ['min_x' => -26, 'max_x' => 26, 'min_z' => -20, 'max_z' => 20];
    }

    public function findPath(float $sx, float $sz, float $gx, float $gz): array
    {
        $bounds = $this->bounds();
        $cell = 1.0;
        $minX = (int) floor($bounds['min_x']);
        $minZ = (int) floor($bounds['min_z']);
        $cols = (int) floor($bounds['max_x'] - $bounds['min_x']) + 1;
        $rows = (int) floor($bounds['max_z'] - $bounds['min_z']) + 1;
        $obstacles = array_map(function ($o) {
            return ['min_x' => $o['x'] - $o['width'] / 2 - 0.35, 'max_x' => $o['x'] + $o['width'] / 2 + 0.35, 'min_z' => $o['z'] - $o['depth'] / 2 - 0.35, 'max_z' => $o['z'] + $o['depth'] / 2 + 0.35];
        }, $this->obstacles());

        $blocked = function (int $cx, int $cz) use ($obstacles, $minX, $minZ, $cell): bool {
            $wx = $minX + $cx * $cell;
            $wz = $minZ + $cz * $cell;
            foreach ($obstacles as $o) {
                if ($wx >= $o['min_x'] && $wx <= $o['max_x'] && $wz >= $o['min_z'] && $wz <= $o['max_z']) {
                    return true;
                }
            }
            return false;
        };
        $nearestFree = function (int $cx, int $cz) use ($cols, $rows, $blocked): array {
            $cx = max(0, min($cols - 1, $cx));
            $cz = max(0, min($rows - 1, $cz));
            if (! $blocked($cx, $cz)) return [$cx, $cz];
            for ($r = 1; $r < 8; $r++) {
                for ($dx = -$r; $dx <= $r; $dx++) {
                    foreach ([-$r, $r] as $dz) {
                        if ($cx + $dx >= 0 && $cx + $dx < $cols && $cz + $dz >= 0 && $cz + $dz < $rows && ! $blocked($cx + $dx, $cz + $dz)) return [$cx + $dx, $cz + $dz];
                    }
                }
                for ($dz = -$r + 1; $dz <= $r - 1; $dz++) {
                    foreach ([-$r, $r] as $dx) {
                        if ($cx + $dx >= 0 && $cx + $dx < $cols && $cz + $dz >= 0 && $cz + $dz < $rows && ! $blocked($cx + $dx, $cz + $dz)) return [$cx + $dx, $cz + $dz];
                    }
                }
            }
            return [$cx, $cz];
        };

        [$startX, $startZ] = $nearestFree((int) round(($sx - $minX) / $cell), (int) round(($sz - $minZ) / $cell));
        [$goalX, $goalZ] = $nearestFree((int) round(($gx - $minX) / $cell), (int) round(($gz - $minZ) / $cell));
        $startKey = "$startX,$startZ";
        $goalKey = "$goalX,$goalZ";
        $open = [$startKey => abs($goalX - $startX) + abs($goalZ - $startZ)];
        $g = [$startKey => 0];
        $came = [];
        $closed = [];
        $iterations = 0;

        while ($open && $iterations++ < 6000) {
            asort($open);
            $currentKey = array_key_first($open);
            unset($open[$currentKey]);
            if ($currentKey === $goalKey) {
                $nodes = [];
                $k = $currentKey;
                while ($k) {
                    [$nx, $nz] = array_map('intval', explode(',', $k));
                    array_unshift($nodes, ['x' => (float) ($minX + $nx * $cell), 'z' => (float) ($minZ + $nz * $cell)]);
                    $k = $came[$k] ?? null;
                }
                $nodes[0] = ['x' => $sx, 'z' => $sz];
                $nodes[] = ['x' => $gx, 'z' => $gz];
                return $nodes;
            }
            $closed[$currentKey] = true;
            [$cx, $cz] = array_map('intval', explode(',', $currentKey));
            foreach ([[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]] as [$dx, $dz]) {
                $nx = $cx + $dx;
                $nz = $cz + $dz;
                if ($nx < 0 || $nz < 0 || $nx >= $cols || $nz >= $rows || $blocked($nx, $nz)) continue;
                if ($dx !== 0 && $dz !== 0 && ($blocked($cx + $dx, $cz) || $blocked($cx, $cz + $dz))) continue;
                $nk = "$nx,$nz";
                if (isset($closed[$nk])) continue;
                $ng = ($g[$currentKey] ?? 0) + ($dx && $dz ? 1.414 : 1.0);
                if (! isset($g[$nk]) || $ng < $g[$nk]) {
                    $came[$nk] = $currentKey;
                    $g[$nk] = $ng;
                    $open[$nk] = $ng + hypot($goalX - $nx, $goalZ - $nz);
                }
            }
        }

        return [['x' => $sx, 'z' => $sz], ['x' => $gx, 'z' => $gz]];
    }
}
