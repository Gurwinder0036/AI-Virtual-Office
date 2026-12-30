<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\OfficeEvent;
use App\Models\OfficeLocation;
use App\Services\OfficeEventService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class OfficeController extends Controller
{
    public function __construct(private readonly OfficeEventService $office) {}

    public function layout(Request $request)
    {
        $locations = OfficeLocation::query()->where('is_active', true)->orderBy('id')->get();
        $zones = $locations->where('type', 'zone')->values();
        $workstations = $locations->where('type', 'workstation')->values();
        $meetingSeats = $locations->where('type', 'meeting_seat')->values();
        $breakSeats = $locations->where('type', 'break_seat')->values();
        return response()->json(['data' => [
            'bounds' => $this->office->bounds(),
            'zones' => $zones,
            'workstations' => $workstations,
            'meeting_seats' => $meetingSeats,
            'break_seats' => $breakSeats,
            'obstacles' => $this->office->obstacles(),
        ]]);
    }

    public function positions(Request $request)
    {
        return response()->json(['data' => $this->office->positionsSnapshot()]);
    }

    public function events(Request $request)
    {
        $sinceId = (int) $request->query('since_id', 0);
        $limit = max(1, min(200, (int) $request->query('limit', 100)));
        $events = OfficeEvent::query()->when($sinceId > 0, fn ($q) => $q->where('id', '>', $sinceId))
            ->orderBy('id')->limit($limit)->get();
        return response()->json(['data' => $events]);
    }

    public function movementCompleted(Request $request)
    {
        $data = $request->validate([
            'agent_id' => ['required','integer','exists:agents,id'],
            'x' => ['required','numeric'],
            'z' => ['required','numeric'],
        ]);
        $agent = Agent::findOrFail((int) $data['agent_id']);
        $x = (float) $data['x'];
        $z = (float) $data['z'];
        // Idempotent: if already at destination (or very close) and not walking, just return snapshot.
        $alreadyThere = $agent->destination_x === null && $agent->destination_z === null
            && abs((float)$agent->position_x - $x) < 0.25 && abs((float)$agent->position_z - $z) < 0.25;
        if (! $alreadyThere) {
            $this->office->completeMovement($agent->id, $x, $z, true);
        } else {
            // Ensure DB matches authoritative reported position without duplicate event spam.
            $agent->forceFill(['position_x' => $x, 'position_z' => $z])->save();
        }
        $agent->refresh();
        return response()->json(['data' => [
            'agent_id' => $agent->id,
            'position' => ['x' => (float) $agent->position_x, 'z' => (float) $agent->position_z],
            'status' => $agent->status,
            'animation_state' => $agent->animation_state,
        ]]);
    }

    public function moveAgent(Request $request, Agent $agent)
    {
        $data = $request->validate([
            'target' => ['nullable', 'string', 'in:desk,break,reception,meeting'],
            'x' => ['nullable', 'numeric'],
            'z' => ['nullable', 'numeric'],
            'label' => ['nullable', 'string', 'max:120'],
            'next_animation' => ['nullable', 'string', 'max:40'],
        ]);

        if (! $agent->is_online || $agent->runtime_state === 'stopped') {
            return response()->json(['message' => 'Cannot move an offline or stopped employee.'], 422);
        }

        $target = $data['target'] ?? null;
        $x = $data['x'] ?? null;
        $z = $data['z'] ?? null;
        $label = $data['label'] ?? null;
        $nextAnimation = $data['next_animation'] ?? 'IDLE';

        if ($target === 'desk') {
            $loc = $agent->office_location_id ? OfficeLocation::find($agent->office_location_id) : null;
            if (! $loc) {
                return response()->json(['message' => 'Employee does not have an assigned workstation.'], 422);
            }
            $x = (float) $loc->x;
            $z = (float) $loc->z;
            $label = $label ?? $loc->name;
            $nextAnimation = $data['next_animation'] ?? 'IDLE';
        } elseif (in_array($target, ['break', 'reception', 'meeting'], true)) {
            $type = $target === 'break' ? 'break_seat' : ($target === 'meeting' ? 'meeting_seat' : 'reception');
            $locs = OfficeLocation::query()->where('type', $type)->where('is_active', true)->orderBy('id')->get();
            if ($locs->isEmpty()) {
                return response()->json(['message' => "No active {$target} locations configured."], 422);
            }
            $loc = $locs[$agent->id % $locs->count()];
            $x = (float) $loc->x;
            $z = (float) $loc->z;
            $label = $label ?? ($target === 'break' ? 'Break Room' : ($target === 'meeting' ? 'Meeting Room' : 'Reception'));
            $nextAnimation = $data['next_animation'] ?? ($target === 'break' ? 'WAITING' : ($target === 'meeting' ? 'MEETING' : 'IDLE'));
        } elseif ($x === null || $z === null) {
            return response()->json(['message' => 'Specify either a target zone (desk, break, reception, meeting) or x/z coordinates.'], 422);
        }

        $movement = $this->office->moveAgent($agent, (float) $x, (float) $z, $label, $nextAnimation);

        return response()->json(['data' => $movement]);
    }
}
