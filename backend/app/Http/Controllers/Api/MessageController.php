<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AgentMessage;
use App\Services\MessageService;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function __construct(private readonly MessageService $messages) {}

    public function index(Request $request)
    {
        $q = AgentMessage::query()->with(['senderAgent:id,name,designation,avatar,department_id,status', 'senderUser:id,name,role', 'receiverAgent:id,name,designation,avatar'])
            ->orderByDesc('id');
        if ($request->filled('project_id')) $q->where('project_id', (int) $request->input('project_id'));
        if ($request->filled('task_id')) $q->where('task_id', (int) $request->input('task_id'));
        if ($request->filled('meeting_id')) $q->where('meeting_id', (int) $request->input('meeting_id'));
        if ($request->filled('channel')) $q->where('channel', (string) $request->input('channel'));
        if ($request->filled('agent_id')) {
            $id = (int) $request->input('agent_id');
            $q->where(fn ($w) => $w->where('channel', 'dm:ceo-'.$id)
                ->orWhere(fn ($x) => $x->whereNull('sender_agent_id')->where('receiver_agent_id', $id))
                ->orWhere(fn ($x) => $x->where('sender_agent_id', $id)->whereNull('receiver_agent_id')));
        }
        if ($request->filled('search')) {
            $s = trim((string) $request->input('search'));
            $q->where('message', 'like', "%{$s}%");
        }
        if ($request->boolean('unread')) $q->where('is_read', false);

        $items = $q->limit(300)->get()->reverse()->values()->map(fn (AgentMessage $m) => $this->messages->serialize($m))->values();
        return response()->json(['data' => $items]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'receiver_agent_id' => ['nullable','integer','exists:agents,id'],
            'project_id' => ['nullable','integer','exists:projects,id'],
            'task_id' => ['nullable','integer','exists:tasks,id'],
            'meeting_id' => ['nullable','integer','exists:meetings,id'],
            'channel' => ['nullable','string','max:120'],
            'message_type' => ['nullable','string','max:40'],
            'message' => ['required','string','max:20000'],
        ]);
        $msg = $this->messages->sendFromCeo($data, (int) $request->user()->id);
        $this->messages->broadcastStoredMessage($msg->id);
        return response()->json(['data' => $this->messages->serialize($msg->fresh())], 201);
    }

    public function markRead(AgentMessage $message)
    {
        $message = $this->messages->markRead($message);
        return response()->json(['data' => $this->messages->serialize($message)]);
    }

    public function markAllRead(Request $request)
    {
        $count = $this->messages->markAllRead($request->only(['channel','agent_id','project_id']));
        return response()->json(['data' => ['updated' => $count]]);
    }

    public function conversations(Request $request)
    {
        $rows = $this->messages->conversations($request->only(['project_id']));
        return response()->json(['data' => $rows]);
    }

    public function channels()
    {
        return response()->json(['data' => $this->messages->channelList()]);
    }
}
