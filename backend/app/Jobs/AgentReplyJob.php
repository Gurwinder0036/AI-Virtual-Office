<?php

namespace App\Jobs;

use App\Models\Agent;
use App\Models\AgentMessage;
use App\Models\Project;
use App\Services\AgentContextBuilder;
use App\Services\AiEngineClient;
use App\Services\MessageService;
use App\Services\ModelConfigService;
use App\Services\ProjectOrchestrator;
use App\Support\Redactor;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

class AgentReplyJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    public int $timeout = 300;

    public function __construct(public readonly int $messageId, public readonly int $replyDepth = 0)
    {
        $this->onQueue('orchestration');
    }

    public function backoff(): array
    {
        return [8];
    }

    public function handle(AiEngineClient $engine, AgentContextBuilder $contexts, ModelConfigService $models, MessageService $messages): void
    {
        $incoming = AgentMessage::find($this->messageId);
        if (! $incoming || ! $incoming->receiver_agent_id) {
            return;
        }

        $lock = Cache::lock("agent-reply:{$this->messageId}", 240);
        if (! $lock->get()) {
            return;
        }

        try {
            $alreadyReplied = AgentMessage::query()
                ->where('metadata->reply_to_message_id', $incoming->id)
                ->where('sender_agent_id', $incoming->receiver_agent_id)
                ->exists();
            if ($alreadyReplied) {
                return;
            }

            $agent = Agent::find($incoming->receiver_agent_id);
            if (! $agent || ! $agent->is_online || $agent->runtime_state !== 'running') {
                // Never fabricate an AI reply for an offline, stopped or paused employee.
                DB::table('activity_logs')->insert([
                    'agent_id' => $agent?->id, 'event' => 'message.reply_skipped',
                    'description' => 'Auto-reply skipped because employee runtime is offline, stopped or paused.',
                    'properties' => json_encode(['message_id' => $incoming->id, 'runtime_state' => $agent?->runtime_state, 'is_online' => $agent?->is_online]),
                    'created_at' => now(), 'updated_at' => now(),
                ]);
                return;
            }

            $project = $incoming->project_id ? Project::find($incoming->project_id) : null;
            $fromPeer = $incoming->sender_agent_id !== null && (int) $incoming->sender_agent_id !== (int) $agent->id;
            $senderAgent = $incoming->sender_agent_id ? Agent::find($incoming->sender_agent_id) : null;
            $senderLabel = $fromPeer
                ? ($senderAgent ? "{$senderAgent->name} ({$senderAgent->designation})" : 'A colleague')
                : 'The CEO';

            $historyQuery = AgentMessage::query()
                ->where('id', '<', $incoming->id)
                ->where('meeting_id', $incoming->meeting_id)
                ->where(function ($q) use ($incoming, $agent) {
                    if ($incoming->channel) {
                        $q->where('channel', $incoming->channel);
                    } elseif ($fromPeer) {
                        $q->where(function ($sub) use ($incoming, $agent) {
                            $sub->where(fn ($a) => $a->where('sender_agent_id', $incoming->sender_agent_id)->where('receiver_agent_id', $agent->id))
                                ->orWhere(fn ($b) => $b->where('sender_agent_id', $agent->id)->where('receiver_agent_id', $incoming->sender_agent_id));
                        });
                    }
                })
                ->orderByDesc('id')->limit(14)->get(['id', 'sender_agent_id', 'sender_user_id', 'message', 'created_at'])
                ->sortBy('id')->values();

            $history = [];
            if ($fromPeer) {
                $history[] = ['role' => 'system', 'content' => "You are {$agent->name}, {$agent->designation}. You are replying to a message from {$senderLabel}. Respond helpfully in your professional role using only real knowledge and completed work; never claim you executed tools or actions you did not perform."];
            }
            foreach ($historyQuery as $row) {
                if ($fromPeer) {
                    $isSelf = (int) $row->sender_agent_id === (int) $agent->id;
                    $role = $isSelf ? 'assistant' : 'user';
                    $content = $isSelf ? (string) $row->message : ($senderLabel.': '.(string) $row->message);
                } else {
                    $isSelf = (int) $row->sender_agent_id === (int) $agent->id && $row->sender_agent_id !== null;
                    $role = $isSelf ? 'assistant' : 'user';
                    $content = (string) $row->message;
                }
                $history[] = ['role' => $role, 'content' => mb_substr($content, 0, 3000)];
            }

            $messageText = $fromPeer ? "{$senderLabel} sent you a {$incoming->message_type} message:\n{$incoming->message}" : $incoming->message;

            $result = $engine->chat([
                'agent' => $contexts->forAgent($agent, $project, null),
                'project' => $project ? $contexts->forProject($project) : null,
                'messages' => $history,
                'message' => $messageText,
                'model_candidates' => $models->candidatesFor($agent, $project),
                'routing' => $models->routingFor($agent, $project),
            ]);

            $replyBody = trim((string) ($result['reply'] ?? ''));
            if ($replyBody === '') {
                throw new \RuntimeException('The model returned an empty reply.');
            }

            $models->recordModelCalls($result['model_calls'] ?? [], [
                'agent_id' => $agent->id,
                'task_id' => $incoming->task_id,
                'project_id' => $incoming->project_id,
                'routing_policy' => 'agent_chat_reply',
            ]);

            $isPeerReply = $fromPeer;
            $channel = $incoming->channel;
            if (! $isPeerReply) {
                $channel = str_starts_with((string) $incoming->channel, 'dm:ceo-') ? $incoming->channel : 'dm:ceo-'.$agent->id;
            } elseif (! $channel) {
                $pair = [(int) $agent->id, (int) $incoming->sender_agent_id];
                sort($pair);
                $channel = 'dm:'.$pair[0].'-'.$pair[1];
            }

            $reply = $messages->store([
                'sender_agent_id' => $agent->id,
                'sender_user_id' => null,
                'receiver_agent_id' => $isPeerReply ? (int) $incoming->sender_agent_id : null,
                'project_id' => $incoming->project_id,
                'task_id' => $incoming->task_id,
                'message_type' => 'chat',
                'channel' => $channel,
                'message' => $replyBody,
                'metadata' => [
                    'reply_to_message_id' => $incoming->id,
                    'reply_depth' => $this->replyDepth,
                    'auto_reply' => false,
                    'recipient' => $isPeerReply ? 'agent' : 'ceo',
                ],
                'is_read' => false,
            ]);

            $messages->broadcastStoredMessage($reply->id);

            if (! DB::table('tasks')->where('assigned_agent_id', $agent->id)->whereIn('status', ['ACCEPTED', 'IN_PROGRESS'])->exists()) {
                $agent->forceFill([
                    'current_activity' => $isPeerReply ? 'Replied to '.$senderLabel : 'Replied to CEO message',
                    'last_seen_at' => now(),
                ])->save();
            }
        } finally {
            $lock->release();
        }
    }

    public function failed(?Throwable $exception): void
    {
        $incoming = AgentMessage::find($this->messageId);
        if (! $incoming) return;

        $exists = AgentMessage::query()
            ->where('metadata->reply_to_message_id', $incoming->id)
            ->where('message_type', 'system')
            ->exists();
        if ($exists) return;

        $agent = $incoming->receiver_agent_id ? Agent::find($incoming->receiver_agent_id) : null;
        $reason = Redactor::text($exception?->getMessage() ?: 'Model provider unavailable.');
        $channel = str_starts_with((string) $incoming->channel, 'dm:ceo-') ? $incoming->channel : ($agent ? 'dm:ceo-'.$agent->id : $incoming->channel);

        $messages = app(MessageService::class);
        $failure = $messages->store([
            'sender_agent_id' => null,
            'sender_user_id' => null,
            'receiver_agent_id' => null,
            'project_id' => $incoming->project_id,
            'task_id' => $incoming->task_id,
            'message_type' => 'system',
            'channel' => $channel ?: 'general',
            'message' => 'No AI reply could be generated from '.($agent?->name ?? 'the employee').": {$reason}",
            'metadata' => ['reply_to_message_id' => $incoming->id, 'failed_reply' => true, 'auto_reply' => false],
            'is_read' => false,
        ]);
        $messages->broadcastStoredMessage($failure->id);
        app(ProjectOrchestrator::class)->notifyAdmins('message.reply_failed', 'Agent reply failed', ($agent?->name ?? 'Employee')." could not reply: {$reason}", ['message_id' => $incoming->id, 'agent_id' => $agent?->id]);
    }
}
