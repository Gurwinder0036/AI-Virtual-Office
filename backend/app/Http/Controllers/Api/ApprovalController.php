<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Approval;
use App\Services\ApprovalService;
use Illuminate\Http\Request;

class ApprovalController extends Controller
{
    public function __construct(private readonly ApprovalService $approvals) {}

    public function index(Request $request)
    {
        $q = Approval::query()->with(['requestedByAgent:id,name,designation,avatar', 'reviewedByUser:id,name,role', 'project:id,name,project_code,status', 'task:id,title,status,project_id']);
        if ($request->filled('status')) $q->where('status', $request->input('status'));
        if ($request->filled('type')) $q->where('type', $request->input('type'));
        $items = $q->orderByDesc('id')->limit(200)->get();
        return response()->json(['data' => $items]);
    }

    public function show(Approval $approval)
    {
        $approval->load(['requestedByAgent:id,name,designation,avatar', 'reviewedByUser:id,name,role', 'project:id,name,project_code,status', 'task:id,title,status,project_id,deliverables,result_summary,review_notes']);
        return response()->json(['data' => $approval]);
    }

    public function approve(Request $request, Approval $approval)
    {
        $data = $request->validate(['decision_notes' => ['nullable','string','max:5000'], 'notes' => ['nullable','string','max:5000']]);
        $approval = $this->approvals->approve($approval, $request->user(), $data['decision_notes'] ?? $data['notes'] ?? null);
        return response()->json(['data' => $approval]);
    }

    public function reject(Request $request, Approval $approval)
    {
        $data = $request->validate(['decision_notes' => ['nullable','string','max:5000'], 'notes' => ['nullable','string','max:5000'], 'feedback' => ['nullable','string','max:5000']]);
        $approval = $this->approvals->reject($approval, $request->user(), $data['decision_notes'] ?? $data['feedback'] ?? $data['notes'] ?? null);
        return response()->json(['data' => $approval]);
    }
}
