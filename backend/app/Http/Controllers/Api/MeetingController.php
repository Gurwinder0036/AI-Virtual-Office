<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Meeting;
use App\Services\MeetingService;
use Illuminate\Http\Request;

class MeetingController extends Controller
{
    public function __construct(private readonly MeetingService $meetings) {}

    public function index(Request $request)
    {
        $q = Meeting::query()->with(['participants:id,name,designation,avatar,status', 'project:id,name,project_code', 'roomLocation'])->orderByDesc('id');
        if ($request->filled('project_id')) $q->where('project_id', (int) $request->input('project_id'));
        if ($request->filled('status')) $q->where('status', $request->input('status'));
        $items = $q->limit(100)->get()->map(fn (Meeting $m) => $this->meetings->serialize($m))->values();
        return response()->json(['data' => $items]);
    }

    public function show(Meeting $meeting)
    {
        return response()->json(['data' => $this->meetings->serialize($meeting)]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required','string','max:240'],
            'topic' => ['nullable','string'],
            'room_location_id' => ['nullable','integer','exists:office_locations,id'],
            'project_id' => ['nullable','integer','exists:projects,id'],
            'participant_ids' => ['nullable','array'],
            'participant_ids.*' => ['integer','exists:agents,id'],
            'employee_ids' => ['nullable','array'],
            'employee_ids.*' => ['integer','exists:agents,id'],
            'max_rounds' => ['nullable','integer','min:1','max:3'],
        ]);
        $meeting = $this->meetings->create($data, $request->user());
        return response()->json(['data' => $this->meetings->serialize($meeting)], 201);
    }

    public function update(Request $request, Meeting $meeting)
    {
        $data = $request->validate([
            'title' => ['sometimes','string','max:240'],
            'topic' => ['nullable','string'],
            'room_location_id' => ['nullable','integer','exists:office_locations,id'],
            'project_id' => ['nullable','integer','exists:projects,id'],
            'participant_ids' => ['nullable','array'],
            'participant_ids.*' => ['integer','exists:agents,id'],
            'employee_ids' => ['nullable','array'],
            'employee_ids.*' => ['integer','exists:agents,id'],
            'max_rounds' => ['nullable','integer','min:1','max:3'],
        ]);
        $meeting = $this->meetings->updateMeeting($meeting, $data);
        return response()->json(['data' => $this->meetings->serialize($meeting)]);
    }

    public function start(Request $request, Meeting $meeting)
    {
        $meeting = $this->meetings->start($meeting, $request->user(), true);
        return response()->json(['data' => $this->meetings->serialize($meeting)]);
    }

    public function end(Request $request, Meeting $meeting)
    {
        $meeting = $this->meetings->end($meeting, $request->user());
        return response()->json(['data' => $this->meetings->serialize($meeting)]);
    }

    public function cancel(Request $request, Meeting $meeting)
    {
        $meeting = $this->meetings->cancel($meeting, $request->user());
        return response()->json(['data' => $this->meetings->serialize($meeting)]);
    }

    public function summary(Meeting $meeting)
    {
        $meeting = Meeting::with(['participants:id,name,designation'])->findOrFail($meeting->id);
        return response()->json(['data' => [
            'meeting_id' => $meeting->id,
            'title' => $meeting->title,
            'topic' => $meeting->topic,
            'status' => $meeting->status,
            'summary' => $meeting->summary,
            'action_items' => $meeting->action_items ?? [],
            'transcript' => $meeting->transcript ?? [],
            'participants' => $meeting->participants->map(fn ($a) => ['id'=>$a->id,'name'=>$a->name,'designation'=>$a->designation])->values(),
        ]]);
    }
}
