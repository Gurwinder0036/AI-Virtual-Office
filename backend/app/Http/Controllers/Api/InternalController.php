<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Services\ApprovalService;
use App\Services\MessageService;
use App\Services\ProjectOrchestrator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InternalController extends Controller
{
    public function __construct(
        private readonly ProjectOrchestrator $orchestrator,
        private readonly MessageService $messages,
        private readonly ApprovalService $approvals,
    ) {}

    public function progress(Request $request)
    {
        $data = $request->validate([
            'execution_id' => ['nullable','string'],
            'session_uuid' => ['nullable','string'],
            'agent_id' => ['required','integer'],
            'task_id' => ['required','integer'],
            'project_id' => ['nullable','integer'],
            'progress' => ['nullable','integer','min:0','max:100'],
            'stage' => ['nullable','string','max:120'],
            'message' => ['nullable','string','max:2000'],
            'animation_state' => ['nullable','string','max:40'],
            'status' => ['nullable','string','max:40'],
        ]);
        $result = $this->orchestrator->handleProgress($data);
        return response()->json(['data' => $result]);
    }

    public function complete(Request $request)
    {
        $data = $request->validate([
            'execution_id' => ['nullable','string'],
            'session_uuid' => ['nullable','string'],
            'agent_id' => ['required','integer'],
            'task_id' => ['required','integer'],
            'project_id' => ['required','integer'],
            'status' => ['required','string'],
            'summary' => ['nullable','string'],
            'deliverables' => ['nullable','array'],
            'communications_sent' => ['nullable','array'],
            'model_calls' => ['nullable','array'],
            'error' => ['nullable','string'],
        ]);
        $result = $this->orchestrator->handleCompletion($data);
        return response()->json(['data' => $result]);
    }

    public function toolExecution(Request $request)
    {
        $data = $request->validate([
            'agent_id' => ['required','integer'],
            'task_id' => ['nullable','integer'],
            'session_id' => ['nullable','integer'],
            'tool_name' => ['required','string','max:120'],
            'arguments' => ['nullable','array'],
            'status' => ['required','string','max:40'],
            'result_summary' => ['nullable','string'],
            'output_files' => ['nullable','array'],
            'exit_code' => ['nullable','integer'],
            'duration_ms' => ['nullable','integer','min:0'],
            'error_message' => ['nullable','string'],
            'requires_approval' => ['nullable','boolean'],
        ]);
        $id = DB::table('tool_executions')->insertGetId([
            'agent_id' => $data['agent_id'],
            'task_id' => $data['task_id'] ?? null,
            'session_id' => $data['session_id'] ?? null,
            'tool_name' => $data['tool_name'],
            'arguments' => json_encode(\App\Support\Redactor::array($data['arguments'] ?? [])),
            'status' => $data['status'],
            'result_summary' => isset($data['result_summary']) ? mb_substr((string)$data['result_summary'], 0, 4000) : null,
            'output_files' => json_encode($data['output_files'] ?? []),
            'exit_code' => $data['exit_code'] ?? null,
            'duration_ms' => $data['duration_ms'] ?? null,
            'requires_approval' => (bool)($data['requires_approval'] ?? false),
            'error_message' => isset($data['error_message']) ? \App\Support\Redactor::text((string)$data['error_message']) : null,
            'started_at' => now(),
            'completed_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return response()->json(['data' => ['id' => $id, 'recorded' => true]], 201);
    }

    public function message(Request $request)
    {
        $data = $request->validate([
            'sender_agent_id' => ['required','integer','exists:agents,id'],
            'receiver_agent_id' => ['nullable','integer','exists:agents,id'],
            'project_id' => ['nullable','integer','exists:projects,id'],
            'task_id' => ['nullable','integer','exists:tasks,id'],
            'meeting_id' => ['nullable','integer','exists:meetings,id'],
            'message_type' => ['nullable','string','max:40'],
            'channel' => ['nullable','string','max:120'],
            'message' => ['required','string','max:20000'],
            'metadata' => ['nullable','array'],
        ]);
        $message = $this->messages->receiveFromEngine($data);
        $this->messages->broadcastStoredMessage($message->id);
        return response()->json(['data' => $this->messages->serialize($message->fresh())], 201);
    }

    public function approval(Request $request)
    {
        $data = $request->validate([
            'type' => ['required','string','max:80'],
            'title' => ['required','string','max:250'],
            'description' => ['nullable','string'],
            'agent_id' => ['nullable','integer','exists:agents,id'],
            'requested_by_agent_id' => ['nullable','integer','exists:agents,id'],
            'project_id' => ['nullable','integer','exists:projects,id'],
            'task_id' => ['nullable','integer','exists:tasks,id'],
            'payload' => ['nullable','array'],
            'tool_execution_id' => ['nullable','integer'],
        ]);
        $approval = $this->approvals->request($data);
        return response()->json(['data' => $approval], 201);
    }
}
