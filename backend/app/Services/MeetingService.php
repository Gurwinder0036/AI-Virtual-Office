<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Jobs\MeetingRunJob;
use App\Models\Agent;
use App\Models\Meeting;
use App\Models\OfficeLocation;
use App\Models\Project;
use App\Models\User;
use App\Support\Redactor;
use Illuminate\Support\Facades\DB;
use Throwable;

class MeetingService
{
    public function __construct(
        private readonly OfficeEventService $events,
        private readonly AiEngineClient $engine,
        private readonly AgentContextBuilder $contexts,
        private readonly ModelConfigService $models,
        private readonly ProjectOrchestrator $orchestrator,
    ) {}

    public function create(array $data, User $user): Meeting
    {
        $participantIds = $this->extractParticipantIds($data);
        $agents = Agent::query()->whereIn('id', $participantIds)->get()->keyBy('id');
        foreach ($participantIds as $id) {
            if (! $agents->has($id)) {
                throw new DomainException("Participant employee {$id} does not exist.", 422);
            }
        }

        $roomId = $data['room_location_id'] ?? null;
        if ($roomId) {
            OfficeLocation::findOrFail((int) $roomId);
        } else {
            $roomId = OfficeLocation::where('type', 'zone')->where('zone_code', 'meeting')->value('id');
        }

        $projectId = isset($data['project_id']) && $data['project_id'] !== null ? (int) $data['project_id'] : null;
        if ($projectId) Project::findOrFail($projectId);

        $maxRounds = max(1, min(3, (int) ($data['max_rounds'] ?? 1)));
        $meeting = Meeting::query()->create([
            'title' => mb_substr(trim((string) $data['title']), 0, 240) ?: 'Team Meeting',
            'topic' => trim((string) ($data['topic'] ?? $data['title'])),
            'room_location_id' => $roomId,
            'project_id' => $projectId,
            'created_by_user_id' => $user->id,
            'status' => 'SCHEDULED',
            'transcript' => [],
            'settings' => ['max_rounds' => $maxRounds, 'created_via' => 'api'],
        ]);

        $this->syncParticipants($meeting, $participantIds);

        $this->orchestrator->logActivity($user->id, $projectId, null, 'meeting.created', "Meeting '{$meeting->title}' scheduled", ['meeting_id' => $meeting->id, 'participants' => $participantIds]);

        return $this->loadDetailed($meeting);
    }

    public function updateMeeting(Meeting $meeting, array $data): Meeting
    {
        if (! in_array($meeting->status, ['SCHEDULED'], true) && ($data['participant_ids'] ?? $data['employee_ids'] ?? null)) {
            throw new DomainException('Participants can only be changed before the meeting starts.');
        }
        $attrs = [];
        foreach (['title', 'topic', 'room_location_id', 'project_id'] as $field) {
            if (array_key_exists($field, $data)) $attrs[$field] = $data[$field];
        }
        if (isset($data['max_rounds'])) {
            $settings = $meeting->settings ?? [];
            $settings['max_rounds'] = max(1, min(3, (int) $data['max_rounds']));
            $attrs['settings'] = $settings;
        }
        $meeting->forceFill($attrs)->save();
        if ($ids = $this->extractParticipantIds($data)) {
            if ($meeting->status === 'SCHEDULED') $this->syncParticipants($meeting, $ids);
        }
        return $this->loadDetailed($meeting->fresh());
    }

    public function start(Meeting $meeting, ?User $user = null, bool $dispatch = true): Meeting
    {
        if (! in_array($meeting->status, ['SCHEDULED'], true)) {
            throw new DomainException("Meeting cannot be started from status {$meeting->status}.");
        }

        $meeting->load('participants');
        $onlineIds = $meeting->participants->filter(fn (Agent $a) => (bool) $a->is_online && $a->runtime_state !== 'stopped')->pluck('id')->all();
        if (empty($onlineIds)) {
            throw new DomainException('At least one online employee participant is required to start a meeting.');
        }

        $seats = OfficeLocation::where('type', 'meeting_seat')->where('is_active', true)->orderBy('id')->get();
        DB::transaction(function () use ($meeting, $seats) {
            Meeting::whereKey($meeting->id)->where('status', 'SCHEDULED')->update([
                'status' => 'IN_PROGRESS', 'started_at' => now(), 'ended_at' => null, 'updated_at' => now(),
            ]);
            foreach ($meeting->participants as $index => $agent) {
                $seat = $seats->count() ? $seats[$index % $seats->count()] : null;
                $pivotData = [
                    'status' => $agent->is_online && $agent->runtime_state !== 'stopped' ? 'attending' : 'offline',
                    'position' => json_encode([
                        'return_x' => (float) $agent->position_x,
                        'return_z' => (float) $agent->position_z,
                        'desk_location_id' => $agent->office_location_id,
                        'seat_x' => $seat?->x,
                        'seat_z' => $seat?->z,
                    ]),
                ];
                if ($seat) $pivotData['seat_location_id'] = $seat->id;
                DB::table('meeting_participants')->where('meeting_id', $meeting->id)->where('agent_id', $agent->id)->update($pivotData + ['updated_at' => now()]);
            }
        });

        $meeting = $meeting->fresh(['participants', 'roomLocation']);
        foreach ($meeting->participants as $index => $agent) {
            if (! $agent->is_online || $agent->runtime_state === 'stopped') continue;
            $seat = $seats->count() ? $seats[$index % $seats->count()] : null;
            if ($seat) {
                if (hypot((float) $agent->position_x - (float) $seat->x, (float) $agent->position_z - (float) $seat->z) < 0.4) {
                    $agent->forceFill([
                        'position_x' => $seat->x, 'position_z' => $seat->z, 'destination_x' => null, 'destination_z' => null,
                        'status' => 'MEETING', 'animation_state' => 'MEETING', 'current_activity' => 'In meeting: '.$meeting->title,
                        'movement_destination' => $meeting->title,
                    ])->save();
                    $this->events->emit('agent.status_changed', [
                        'agent_id' => $agent->id, 'status' => 'MEETING', 'animation_state' => 'MEETING', 'current_activity' => $agent->current_activity,
                    ], $agent->id);
                } else {
                    $this->events->moveAgent($agent, (float) $seat->x, (float) $seat->z, 'Meeting: '.$meeting->title, 'MEETING');
                }
            }
        }

        $participantIds = $meeting->participants->pluck('id')->map(fn ($id) => (int) $id)->values()->all();
        $this->events->emit('meeting.started', [
            'meeting_id' => $meeting->id,
            'title' => $meeting->title,
            'topic' => $meeting->topic,
            'status' => 'IN_PROGRESS',
            'participants' => $participantIds,
            'participant_ids' => $participantIds,
            'participant_details' => $meeting->participants->map(fn (Agent $a) => ['id' => $a->id, 'name' => $a->name, 'designation' => $a->designation])->values()->all(),
            'room_location_id' => $meeting->room_location_id,
        ]);

        $this->orchestrator->logActivity($user?->id, $meeting->project_id, null, 'meeting.started', "Meeting '{$meeting->title}' started", ['meeting_id' => $meeting->id, 'participants' => $participantIds]);

        if ($dispatch) {
            MeetingRunJob::dispatch($meeting->id)->onQueue('meetings');
        }

        return $this->loadDetailed($meeting->fresh());
    }

    public function executeMeeting(int $meetingId): array
    {
        $meeting = Meeting::with(['participants.department', 'project'])->findOrFail($meetingId);
        if (! in_array($meeting->status, ['IN_PROGRESS', 'STARTING'], true)) {
            return ['skipped' => true, 'status' => $meeting->status];
        }

        $activeAgents = $meeting->participants->filter(fn (Agent $a) => (bool) $a->is_online && $a->runtime_state !== 'stopped')->values();
        if ($activeAgents->isEmpty()) {
            $this->finalize($meeting, 'CANCELLED', [], 'Meeting cancelled: no online participants were available to speak.', [], ['failed' => true]);
            return ['completed' => false, 'reason' => 'no_online_participants'];
        }

        $project = $meeting->project;
        $modelAnchor = $activeAgents->firstWhere('designation', 'AI Manager') ?? $activeAgents->first();
        $settings = $meeting->settings ?? [];
        $maxRounds = max(1, min(3, (int) ($settings['max_rounds'] ?? 1)));

        $result = $this->engine->runMeeting([
            'meeting_id' => $meeting->id,
            'topic' => $meeting->topic,
            'project' => $project ? $this->contexts->forProject($project) : null,
            'participants' => $activeAgents->map(fn (Agent $a) => $this->contexts->forAgent($a, $project))->values()->all(),
            'model_candidates' => $this->models->candidatesFor($modelAnchor, $project, ['force_global' => true]),
            'routing' => $this->models->routingFor($modelAnchor, $project, ['force_global' => true]),
            'max_rounds' => $maxRounds,
        ]);

        $turns = is_array($result['turns'] ?? null) ? $result['turns'] : [];
        $validTurns = [];
        $participantMap = $meeting->participants->keyBy('id');
        foreach ($turns as $turn) {
            if (! is_array($turn)) continue;
            $agentId = (int) ($turn['agent_id'] ?? 0);
            $content = trim((string) ($turn['content'] ?? ''));
            if (! $participantMap->has($agentId) || $content === '') continue;
            $agent = $participantMap[$agentId];
            $validTurns[] = [
                'agent_id' => $agentId,
                'speaker_name' => $turn['speaker_name'] ?? $agent->name,
                'role' => $turn['role'] ?? $agent->designation,
                'content' => $content,
                'message_type' => 'meeting',
            ];
        }

        $this->models->recordModelCalls($result['model_calls'] ?? [], [
            'agent_id' => $modelAnchor->id, 'project_id' => $meeting->project_id, 'routing_policy' => 'meeting_discussion',
        ]);

        $this->persistTurnMessages($meeting, $validTurns);

        $summary = trim((string) ($result['summary'] ?? ''));
        $actionItems = array_values(array_filter($result['action_items'] ?? [], 'is_array'));
        $extra = ['summary_fallback' => (bool) ($result['summary_fallback'] ?? false)];

        $latest = $meeting->fresh();
        if (data_get($latest->settings, 'ended_manually')) {
            $mergedTranscript = array_values(array_merge($latest->transcript ?? [], array_map(function ($t) use ($latest) {
                return $t;
            }, array_filter($validTurns, fn ($t) => ! collect($latest->transcript ?? [])->contains(fn ($existing) => ($existing['agent_id'] ?? 0) == $t['agent_id'] && ($existing['content'] ?? '') === $t['content'])))));
            $mergedSettings = array_merge($latest->settings ?? [], $extra, ['late_turns_recorded' => true]);
            $latest->forceFill([
                'transcript' => $mergedTranscript,
                'summary' => $summary ?: $latest->summary,
                'action_items' => $actionItems ?: ($latest->action_items ?? []),
                'settings' => $mergedSettings,
            ])->save();
            return ['completed' => true, 'ended_manually' => true, 'turns' => count($validTurns)];
        }

        if ($validTurns === []) {
            $this->finalize($meeting, 'CANCELLED', [], 'No substantive participant statements were produced by the model providers.', [], ['failed' => true] + $extra);
            return ['completed' => false, 'turns' => 0];
        }

        $this->finalize($meeting, 'COMPLETED', $validTurns, $summary, $actionItems, $extra);
        return ['completed' => true, 'turns' => count($validTurns), 'summary' => $summary];
    }

    public function handleFailure(int $meetingId, Throwable $exception): void
    {
        $meeting = Meeting::find($meetingId);
        if (! $meeting || ! in_array($meeting->status, ['IN_PROGRESS', 'STARTING'], true)) return;
        $error = Redactor::text($exception->getMessage());
        $this->finalize($meeting, 'CANCELLED', $meeting->transcript ?? [], "Meeting stopped because the discussion model could not complete: {$error}", $meeting->action_items ?? [], ['failed' => true, 'error' => $error]);
        $this->orchestrator->notifyAdmins('meeting.failed', 'Meeting could not complete', "{$meeting->title}: {$error}", ['meeting_id' => $meeting->id]);
    }

    public function end(Meeting $meeting, ?User $user = null): Meeting
    {
        if (in_array($meeting->status, ['COMPLETED', 'CANCELLED'], true)) {
            throw new DomainException("Meeting is already {$meeting->status}.");
        }
        $settings = $meeting->settings ?? [];
        $settings['ended_manually'] = true;
        $meeting->forceFill(['settings' => $settings])->save();
        $transcript = $meeting->transcript ?? [];
        $summary = $meeting->summary ?: 'Meeting ended by the CEO. '.($transcript ? count($transcript).' statement(s) had been recorded.' : 'No model statements had been completed before closing.');
        $this->finalize($meeting->fresh(), 'COMPLETED', $transcript, $summary, $meeting->action_items ?? [], ['ended_manually' => true]);
        $this->orchestrator->logActivity($user?->id, $meeting->project_id, null, 'meeting.ended', "Meeting '{$meeting->title}' ended by operator", ['meeting_id' => $meeting->id]);
        return $this->loadDetailed($meeting->fresh());
    }

    public function cancel(Meeting $meeting, ?User $user = null): Meeting
    {
        if (in_array($meeting->status, ['COMPLETED', 'CANCELLED'], true)) {
            throw new DomainException("Meeting is already {$meeting->status}.");
        }
        $this->finalize($meeting, 'CANCELLED', $meeting->transcript ?? [], $meeting->summary ?: 'Meeting cancelled before completion.', $meeting->action_items ?? [], ['cancelled_manually' => true]);
        $this->orchestrator->logActivity($user?->id, $meeting->project_id, null, 'meeting.cancelled', "Meeting '{$meeting->title}' cancelled", ['meeting_id' => $meeting->id]);
        return $this->loadDetailed($meeting->fresh());
    }

    public function serialize(Meeting $meeting): array
    {
        $meeting->loadMissing(['participants.department:id,name,color', 'roomLocation', 'project:id,name,project_code,status']);

        return [
            'id' => $meeting->id,
            'title' => $meeting->title,
            'topic' => $meeting->topic,
            'status' => $meeting->status,
            'room_location_id' => $meeting->room_location_id,
            'room_location' => $meeting->roomLocation,
            'project_id' => $meeting->project_id,
            'project' => $meeting->project,
            'created_by_user_id' => $meeting->created_by_user_id,
            'started_at' => $meeting->started_at?->toIso8601String(),
            'ended_at' => $meeting->ended_at?->toIso8601String(),
            'transcript' => $meeting->transcript ?? [],
            'summary' => $meeting->summary,
            'action_items' => $meeting->action_items ?? [],
            'settings' => $meeting->settings,
            'max_rounds' => (int) ($meeting->settings['max_rounds'] ?? 1),
            'participant_ids' => $meeting->participants->pluck('id')->map(fn ($id) => (int) $id)->values()->all(),
            'employee_ids' => $meeting->participants->pluck('id')->map(fn ($id) => (int) $id)->values()->all(),
            'participants' => $meeting->participants->map(fn (Agent $a) => [
                'id' => $a->id, 'name' => $a->name, 'designation' => $a->designation,
                'department' => $a->department?->name, 'department_color' => $a->department?->color,
                'status' => $a->status, 'animation_state' => $a->animation_state,
                'position' => ['x' => (float) $a->position_x, 'z' => (float) $a->position_z],
                'pivot' => [
                    'seat_location_id' => $a->pivot?->seat_location_id,
                    'role' => $a->pivot?->role,
                    'status' => $a->pivot?->status,
                    'position' => $a->pivot?->position,
                ],
            ])->values()->all(),
            'created_at' => $meeting->created_at?->toIso8601String(),
            'updated_at' => $meeting->updated_at?->toIso8601String(),
        ];
    }

    private function finalize(Meeting $meeting, string $status, array $transcript, string $summary, array $actionItems, array $settingsExtra): void
    {
        $settings = array_merge($meeting->settings ?? [], $settingsExtra);
        DB::transaction(function () use ($meeting, $status, $transcript, $summary, $actionItems, $settings) {
            $meeting->forceFill([
                'status' => $status,
                'ended_at' => $meeting->ended_at ?? now(),
                'transcript' => $transcript,
                'summary' => $summary,
                'action_items' => $actionItems,
                'settings' => $settings,
            ])->save();
            DB::table('meeting_participants')->where('meeting_id', $meeting->id)->update([
                'status' => 'completed', 'updated_at' => now(),
            ]);
        });

        $meeting->load('participants');
        foreach ($meeting->participants as $agent) {
            $pivotMeta = $agent->pivot?->position;
            if (is_string($pivotMeta)) $pivotMeta = json_decode($pivotMeta, true);
            $desk = $agent->office_location_id ? OfficeLocation::find($agent->office_location_id) : null;
            $targetX = is_array($pivotMeta) && isset($pivotMeta['return_x']) ? (float) $pivotMeta['return_x'] : ($desk ? (float) $desk->x : (float) $agent->position_x);
            $targetZ = is_array($pivotMeta) && isset($pivotMeta['return_z']) ? (float) $pivotMeta['return_z'] : ($desk ? (float) $desk->z : (float) $agent->position_z);
            if (! $agent->is_online || $agent->runtime_state === 'stopped') continue;
            $hasActiveTask = DB::table('tasks')->where('assigned_agent_id', $agent->id)->whereIn('status', ['ACCEPTED', 'IN_PROGRESS'])->exists();
            $nextAnimation = $hasActiveTask ? 'WORKING' : 'IDLE';
            if (hypot((float) $agent->position_x - $targetX, (float) $agent->position_z - $targetZ) < 0.4) {
                $agent->forceFill([
                    'position_x' => $targetX, 'position_z' => $targetZ, 'destination_x' => null, 'destination_z' => null,
                    'status' => $hasActiveTask ? 'WORKING' : 'IDLE', 'animation_state' => $nextAnimation,
                    'current_activity' => $hasActiveTask ? 'Working on assigned task' : 'Back at workstation',
                    'movement_destination' => $desk?->name,
                ])->save();
            } else {
                $this->events->moveAgent($agent, $targetX, $targetZ, $desk?->name ?? 'Workstation', $nextAnimation);
            }
        }

        $participantIds = $meeting->participants->pluck('id')->map(fn ($id) => (int) $id)->values()->all();
        $this->events->emit('meeting.ended', [
            'meeting_id' => $meeting->id,
            'title' => $meeting->title,
            'topic' => $meeting->topic,
            'status' => $status,
            'participants' => $participantIds,
            'participant_ids' => $participantIds,
            'summary' => $summary,
            'action_items' => $actionItems,
            'error' => $settings['error'] ?? null,
        ]);
    }

    private function persistTurnMessages(Meeting $meeting, array $turns): void
    {
        $messages = app(MessageService::class);
        foreach ($turns as $turn) {
            $exists = DB::table('agent_messages')
                ->where('meeting_id', $meeting->id)
                ->where('sender_agent_id', $turn['agent_id'])
                ->where('message', $turn['content'])
                ->exists();
            if ($exists) continue;
            $msg = $messages->store([
                'sender_agent_id' => $turn['agent_id'],
                'sender_user_id' => null,
                'receiver_agent_id' => null,
                'project_id' => $meeting->project_id,
                'meeting_id' => $meeting->id,
                'message_type' => 'meeting',
                'channel' => 'meeting:'.$meeting->id,
                'message' => $turn['content'],
                'metadata' => ['speaker_name' => $turn['speaker_name'], 'role' => $turn['role'], 'auto_reply' => false],
                'is_read' => true,
            ]);
            $messages->broadcastStoredMessage($msg->id);
        }
    }

    private function syncParticipants(Meeting $meeting, array $participantIds): void
    {
        $seats = OfficeLocation::where('type', 'meeting_seat')->where('is_active', true)->orderBy('id')->get();
        $sync = [];
        foreach (array_values($participantIds) as $index => $agentId) {
            $seat = $seats->count() ? $seats[$index % $seats->count()] : null;
            $sync[$agentId] = [
                'seat_location_id' => $seat?->id,
                'role' => $index === 0 ? 'chair' : 'participant',
                'status' => 'invited',
            ];
        }
        $meeting->participants()->sync($sync);
    }

    private function extractParticipantIds(array $data): array
    {
        $raw = $data['participant_ids'] ?? $data['employee_ids'] ?? $data['participants'] ?? [];
        if (is_string($raw)) $raw = array_filter(array_map('trim', explode(',', $raw)));
        $ids = array_values(array_unique(array_filter(array_map('intval', (array) $raw), fn ($id) => $id > 0)));
        return $ids;
    }

    private function loadDetailed(Meeting $meeting): Meeting
    {
        return $meeting->load(['participants', 'roomLocation', 'project']);
    }
}
