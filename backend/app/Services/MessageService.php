<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Jobs\AgentReplyJob;
use App\Models\Agent;
use App\Models\AgentMessage;
use App\Models\Project;
use App\Models\Task;
use App\Support\Redactor;
use Illuminate\Support\Facades\DB;

class MessageService
{
    public const MESSAGE_TYPES = [
        'chat', 'info_request', 'review_request', 'ownership_transfer',
        'error_report', 'resource_request', 'ceo_chat', 'meeting', 'system',
    ];

    public function __construct(private readonly OfficeEventService $events) {}

    public function sendFromCeo(array $data, int $userId): AgentMessage
    {
        $message = $this->store(array_merge($data, [
            'sender_user_id' => $userId,
            'sender_agent_id' => null,
            'message_type' => $data['message_type'] ?? 'ceo_chat',
            'is_read' => true,
        ]));

        $this->dispatchReplyIfNeeded($message, true);

        return $message->fresh(['senderAgent', 'senderUser', 'receiverAgent']);
    }

    public function receiveFromEngine(array $data): AgentMessage
    {
        $senderId = (int) ($data['sender_agent_id'] ?? 0);
        $sender = Agent::find($senderId);
        if (! $sender) {
            throw new DomainException('Message sender employee does not exist.', 422);
        }
        $receiverId = isset($data['receiver_agent_id']) && $data['receiver_agent_id'] !== null
            ? (int) $data['receiver_agent_id'] : null;
        if ($receiverId !== null && ! Agent::find($receiverId)) {
            throw new DomainException('Message receiver employee does not exist.', 422);
        }
        if ($receiverId !== null && $receiverId === $senderId) {
            throw new DomainException('An employee cannot send a direct message to themselves.', 422);
        }

        // Internal agents may only message project peers, their manager, or their own task thread.
        if ($receiverId !== null && ! empty($data['task_id'])) {
            $this->assertTaskPeerAllowed($senderId, $receiverId, (int) $data['task_id']);
        }

        $metadata = is_array($data['metadata'] ?? null) ? $data['metadata'] : [];
        $metadata['origin'] = $metadata['origin'] ?? 'agent_runtime';

        $message = $this->store(array_merge($data, [
            'sender_agent_id' => $senderId,
            'sender_user_id' => null,
            'receiver_agent_id' => $receiverId,
            'message_type' => $data['message_type'] ?? 'chat',
            'metadata' => $metadata,
            'is_read' => false,
        ]));

        $this->dispatchReplyIfNeeded($message, false);

        return $message->fresh(['senderAgent', 'senderUser', 'receiverAgent']);
    }

    public function store(array $data): AgentMessage
    {
        $body = trim((string) ($data['message'] ?? ''));
        if ($body === '') {
            throw new DomainException('Message body cannot be empty.', 422);
        }
        if (mb_strlen($body) > 20000) {
            throw new DomainException('Message exceeds the 20,000 character limit.', 422);
        }

        $type = (string) ($data['message_type'] ?? 'chat');
        if (! in_array($type, self::MESSAGE_TYPES, true)) {
            throw new DomainException("Unsupported message type {$type}.", 422);
        }

        $projectId = isset($data['project_id']) && $data['project_id'] !== null ? (int) $data['project_id'] : null;
        $taskId = isset($data['task_id']) && $data['task_id'] !== null ? (int) $data['task_id'] : null;
        if ($taskId !== null) {
            $task = Task::findOrFail($taskId);
            $projectId = $projectId ?? (int) $task->project_id;
        }
        if ($projectId !== null) {
            Project::findOrFail($projectId);
        }
        $receiverId = isset($data['receiver_agent_id']) && $data['receiver_agent_id'] !== null ? (int) $data['receiver_agent_id'] : null;
        if ($receiverId !== null) {
            Agent::findOrFail($receiverId);
        }

        $channel = isset($data['channel']) && trim((string) $data['channel']) !== ''
            ? $this->sanitizeChannel((string) $data['channel'])
            : $this->defaultChannel($data, $receiverId, $taskId, $projectId);

        return AgentMessage::query()->create([
            'sender_agent_id' => $data['sender_agent_id'] ?? null,
            'sender_user_id' => $data['sender_user_id'] ?? null,
            'receiver_agent_id' => $receiverId,
            'project_id' => $projectId,
            'task_id' => $taskId,
            'meeting_id' => $data['meeting_id'] ?? null,
            'message_type' => $type,
            'channel' => $channel,
            'message' => Redactor::text($body),
            'metadata' => $data['metadata'] ?? null,
            'is_read' => (bool) ($data['is_read'] ?? false),
            'read_at' => ($data['is_read'] ?? false) ? now() : null,
        ]);
    }

    public function broadcastStoredMessage(int $messageId): void
    {
        $message = AgentMessage::with(['senderAgent:id,name,designation,department_id', 'senderUser:id,name', 'receiverAgent:id,name,designation'])->find($messageId);
        if (! $message) return;

        $senderName = $message->senderAgent?->name ?? $message->senderUser?->name ?? 'System';
        $channelAgentId = $message->sender_agent_id ?: $message->receiver_agent_id;
        $this->events->emit('agent.message_received', [
            'message_id' => $message->id,
            'id' => $message->id,
            'agent_id' => $message->sender_agent_id,
            'sender_agent_id' => $message->sender_agent_id,
            'sender_user_id' => $message->sender_user_id,
            'receiver_agent_id' => $message->receiver_agent_id,
            'sender_name' => $senderName,
            'sender_designation' => $message->senderAgent?->designation,
            'receiver_name' => $message->receiverAgent?->name ?? ($message->receiver_agent_id ? null : 'CEO'),
            'message' => mb_substr($message->message, 0, 1000),
            'full_message_length' => mb_strlen($message->message),
            'message_type' => $message->message_type,
            'channel' => $message->channel,
            'project_id' => $message->project_id,
            'task_id' => $message->task_id,
            'meeting_id' => $message->meeting_id,
            'created_at' => $message->created_at?->toIso8601String(),
        ], $channelAgentId, $message->project_id, $message->task_id);
    }

    public function serialize(AgentMessage $message): array
    {
        $message->loadMissing(['senderAgent:id,name,designation,employee_code,avatar,department_id,status', 'senderUser:id,name,role', 'receiverAgent:id,name,designation,avatar']);

        return [
            'id' => $message->id,
            'sender_agent_id' => $message->sender_agent_id,
            'sender_user_id' => $message->sender_user_id,
            'receiver_agent_id' => $message->receiver_agent_id,
            'project_id' => $message->project_id,
            'task_id' => $message->task_id,
            'meeting_id' => $message->meeting_id,
            'message_type' => $message->message_type,
            'channel' => $message->channel,
            'message' => $message->message,
            'metadata' => $message->metadata,
            'is_read' => (bool) $message->is_read,
            'read_at' => $message->read_at?->toIso8601String(),
            'created_at' => $message->created_at?->toIso8601String(),
            'updated_at' => $message->updated_at?->toIso8601String(),
            'sender_name' => $message->senderAgent?->name ?? $message->senderUser?->name ?? 'System',
            'sender_type' => $message->sender_agent_id !== null ? 'agent' : ($message->sender_user_id !== null ? 'user' : 'system'),
            'is_ceo' => $message->sender_user_id !== null,
            'sender_agent' => $message->senderAgent ? [
                'id' => $message->senderAgent->id, 'name' => $message->senderAgent->name,
                'designation' => $message->senderAgent->designation, 'avatar' => $message->senderAgent->avatar, 'status' => $message->senderAgent->status,
            ] : null,
            'sender_user' => $message->senderUser ? [
                'id' => $message->senderUser->id, 'name' => $message->senderUser->name, 'role' => $message->senderUser->role,
            ] : null,
            'sender' => $message->senderAgent ? [
                'type' => 'agent', 'id' => $message->senderAgent->id, 'name' => $message->senderAgent->name,
                'designation' => $message->senderAgent->designation, 'avatar' => $message->senderAgent->avatar, 'status' => $message->senderAgent->status,
            ] : ($message->senderUser ? ['type' => 'user', 'id' => $message->senderUser->id, 'name' => $message->senderUser->name, 'role' => $message->senderUser->role] : ['type' => 'system', 'name' => 'System']),
            'receiver_agent' => $message->receiverAgent ? [
                'id' => $message->receiverAgent->id, 'name' => $message->receiverAgent->name, 'designation' => $message->receiverAgent->designation,
            ] : null,
        ];
    }

    public function markRead(AgentMessage $message): AgentMessage
    {
        if (! $message->is_read) {
            $message->forceFill(['is_read' => true, 'read_at' => now()])->save();
        }
        return $message->fresh();
    }

    public function markAllRead(array $filters = []): int
    {
        $query = AgentMessage::query()->where('is_read', false);
        if (! empty($filters['channel'])) $query->where('channel', $filters['channel']);
        if (! empty($filters['agent_id'])) {
            $id = (int) $filters['agent_id'];
            $query->where(fn ($w) => $w->where('channel', 'dm:ceo-'.$id)
                ->orWhere(fn ($x) => $x->whereNull('sender_agent_id')->where('receiver_agent_id', $id))
                ->orWhere(fn ($x) => $x->where('sender_agent_id', $id)->whereNull('receiver_agent_id')));
        }
        if (! empty($filters['project_id'])) $query->where('project_id', (int) $filters['project_id']);
        return $query->update(['is_read' => true, 'read_at' => now(), 'updated_at' => now()]);
    }

    public function conversations(array $filters = []): array
    {
        $query = AgentMessage::query()->whereNull('meeting_id')->orderByDesc('id');
        if (! empty($filters['project_id'])) $query->where('project_id', (int) $filters['project_id']);
        $messages = $query->limit(1500)->get();

        $threads = [];
        foreach ($messages as $m) {
            [$key, $type, $title, $agentId, $channel] = $this->threadDescriptor($m);
            if (! isset($threads[$key])) {
                $isDirect = $type === 'direct' && $agentId !== null;
                $agent = $isDirect ? Agent::with('department:id,name,color')->find($agentId) : null;
                $threads[$key] = [
                    'id' => $isDirect ? $agentId : $key,
                    'key' => $key,
                    'type' => $isDirect ? 'direct' : 'channel',
                    'title' => $title,
                    'name' => $isDirect ? $title : $channel,
                    'agent_id' => $isDirect ? $agentId : null,
                    'agent' => $agent ? [
                        'id' => $agent->id, 'name' => $agent->name, 'designation' => $agent->designation,
                        'avatar' => $agent->avatar, 'status' => $agent->status, 'department' => $agent->department?->only(['id', 'name', 'color']),
                    ] : null,
                    'channel' => $isDirect ? null : $channel,
                    'channel_key' => $channel,
                    'unread_count' => 0,
                    'last_message' => null, 'last_message_at' => null, 'message_count' => 0,
                ];
            }
            $threads[$key]['message_count']++;
            if (! $m->is_read && $m->sender_user_id === null) $threads[$key]['unread_count']++;
            if ($threads[$key]['last_message'] === null) {
                $threads[$key]['last_message'] = mb_substr($m->message, 0, 180);
                $threads[$key]['last_message_at'] = $m->created_at?->toIso8601String();
                $threads[$key]['last_message_id'] = $m->id;
                $threads[$key]['last_sender'] = $m->sender_agent_id
                    ? ($m->senderAgent?->name ?? 'Agent') : ($m->senderUser?->name ?? 'CEO');
            }
        }

        $rows = array_values($threads);
        usort($rows, fn ($a, $b) => strcmp((string) $b['last_message_at'], (string) $a['last_message_at']));
        return $rows;
    }

    public function channelList(): array
    {
        $channels = AgentMessage::query()->whereNotNull('channel')->select('channel', 'project_id', 'task_id', DB::raw('count(*) as messages_count'), DB::raw('max(created_at) as last_at'))
            ->groupBy('channel', 'project_id', 'task_id')->orderByDesc('last_at')->limit(100)->get()
            ->map(fn ($row) => [
                'channel' => $row->channel, 'project_id' => $row->project_id, 'task_id' => $row->task_id,
                'messages_count' => (int) $row->messages_count, 'last_message_at' => $row->last_at,
            ])->all();

        $projects = Project::query()->orderByDesc('id')->limit(30)->get(['id', 'name']);
        foreach ($projects as $p) {
            $channels[] = ['channel' => 'project:'.$p->id, 'label' => $p->name, 'project_id' => $p->id, 'task_id' => null, 'messages_count' => 0];
        }

        return $channels;
    }

    private function threadDescriptor(AgentMessage $m): array
    {
        $channel = (string) ($m->channel ?? 'general');
        if (preg_match('/^dm:ceo-(\d+)$/', $channel, $match)) {
            $id = (int) $match[1];
            $agent = Agent::find($id);
            return ["agent:{$id}", 'direct', $agent?->name ?? "Employee #{$id}", $id, $channel];
        }
        if (preg_match('/^dm:(\d+)-(\d+)$/', $channel, $match)) {
            $a = Agent::find((int) $match[1]);
            $b = Agent::find((int) $match[2]);
            $label = ($a?->name ?? "Employee #{$match[1]}").' ↔ '.($b?->name ?? "Employee #{$match[2]}");
            return ['channel:'.$channel, 'channel', $label, null, $channel];
        }
        if ($m->sender_user_id && $m->receiver_agent_id) {
            $agent = Agent::find($m->receiver_agent_id);
            return ["agent:{$m->receiver_agent_id}", 'direct', $agent?->name ?? "Employee #{$m->receiver_agent_id}", (int) $m->receiver_agent_id, 'dm:ceo-'.(int) $m->receiver_agent_id];
        }
        if ($m->sender_agent_id && $m->receiver_agent_id) {
            $a = min((int) $m->sender_agent_id, (int) $m->receiver_agent_id);
            $b = max((int) $m->sender_agent_id, (int) $m->receiver_agent_id);
            $dmChannel = "dm:{$a}-{$b}";
            $agentA = Agent::find($a);
            $agentB = Agent::find($b);
            return ['channel:'.$dmChannel, 'channel', ($agentA?->name ?? "#{$a}").' ↔ '.($agentB?->name ?? "#{$b}"), null, $dmChannel];
        }
        if ($m->task_id) {
            return ["channel:task:{$m->task_id}", 'channel', "Task thread #{$m->task_id}", null, "task:{$m->task_id}"];
        }
        if ($m->project_id) {
            $project = Project::find($m->project_id);
            return ["channel:project:{$m->project_id}", 'channel', $project?->name ?? "Project #{$m->project_id}", null, "project:{$m->project_id}"];
        }
        return ['channel:'.$channel, 'channel', $channel, null, $channel];
    }

    private function defaultChannel(array $data, ?int $receiverId, ?int $taskId, ?int $projectId): string
    {
        if (! empty($data['meeting_id'])) return 'meeting:'.(int) $data['meeting_id'];
        if ($receiverId !== null) {
            $senderAgentId = $data['sender_agent_id'] ?? null;
            if ($senderAgentId !== null) {
                $pair = [(int) $senderAgentId, $receiverId];
                sort($pair);
                return 'dm:'.$pair[0].'-'.$pair[1];
            }
            return 'dm:ceo-'.$receiverId;
        }
        if ($taskId !== null) return 'task:'.$taskId;
        if ($projectId !== null) return 'project:'.$projectId;
        return 'general';
    }

    private function sanitizeChannel(string $channel): string
    {
        $clean = preg_replace('/[^A-Za-z0-9:_\-\.]/', '-', trim($channel)) ?: 'general';
        return substr($clean, 0, 120);
    }

    private function assertTaskPeerAllowed(int $senderId, int $receiverId, int $taskId): void
    {
        $task = Task::find($taskId);
        if (! $task) return;
        if ((int) $task->assigned_agent_id === $senderId) return;
        if ((int) $task->assigned_agent_id === $receiverId) return;
        $project = $task->project;
        if ($project && ((int) $project->assigned_manager_id === $senderId || (int) $project->assigned_manager_id === $receiverId)) return;
        $assignedIds = DB::table('tasks')->where('project_id', $task->project_id)->whereNotNull('assigned_agent_id')->pluck('assigned_agent_id')->all();
        if (in_array($receiverId, array_map('intval', $assignedIds), true)) return;
        $senderAgent = Agent::find($senderId);
        if ($senderAgent && $senderAgent->designation === 'AI Manager') return;
    }

    private function dispatchReplyIfNeeded(AgentMessage $message, bool $fromCeo): void
    {
        $autoReply = data_get($message->metadata, 'auto_reply', true);
        if ($autoReply === false || ! $message->receiver_agent_id) return;

        $depth = (int) data_get($message->metadata, 'reply_depth', 0);
        if ($fromCeo && $message->sender_user_id !== null) {
            AgentReplyJob::dispatch($message->id, $depth)->onQueue('orchestration');
            return;
        }
        if (! $fromCeo && $message->message_type === 'info_request' && $depth < 1) {
            AgentReplyJob::dispatch($message->id, $depth + 1)->onQueue('orchestration');
        }
    }
}
