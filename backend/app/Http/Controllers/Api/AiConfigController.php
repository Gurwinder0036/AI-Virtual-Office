<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AiModel;
use App\Services\ModelConfigService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AiConfigController extends Controller
{
    public function __construct(private readonly ModelConfigService $models) {}

    public function providers(Request $request)
    {
        return response()->json(['data' => $this->models->providersList()['providers']]);
    }

    public function saveProvider(Request $request)
    {
        $data = $request->validate([
            'id' => ['nullable','integer','exists:ai_models,id'],
            'provider' => ['required','string','max:80'],
            'model_name' => ['required','string','max:191'],
            'display_name' => ['nullable','string','max:191'],
            'base_url' => ['nullable','string','max:500'],
            'api_key' => ['nullable','string','max:4000'],
            'is_local' => ['nullable','boolean'],
            'is_enabled' => ['nullable','boolean'],
            'supports_tools' => ['nullable','boolean'],
            'input_cost_per_1m' => ['nullable','numeric','min:0'],
            'output_cost_per_1m' => ['nullable','numeric','min:0'],
            'timeout_seconds' => ['nullable','integer','min:10','max:600'],
        ]);
        $model = $this->models->saveProvider($data, $request->user()?->id);
        return response()->json(['data' => $this->models->maskModel($model)]);
    }

    public function deleteProvider(AiModel $model)
    {
        if ($model->provider === 'ollama' && $model->is_local) {
            // allow delete only if there is another model
        }
        $model->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    public function testProvider(Request $request)
    {
        $data = $request->validate([
            'id' => ['nullable','integer','exists:ai_models,id'],
            'provider' => ['nullable','string','max:80'],
            'model_name' => ['nullable','string','max:191'],
            'base_url' => ['nullable','string','max:500'],
            'api_key' => ['nullable','string','max:4000'],
            'timeout_seconds' => ['nullable','integer','min:10','max:120'],
        ]);
        $result = $this->models->testProvider($data, $request->user()?->id);
        return response()->json(['data' => $result]);
    }

    public function getRouting()
    {
        return response()->json(['data' => $this->models->routingSettings()]);
    }

    public function saveRouting(Request $request)
    {
        $data = $request->validate([
            'strategy' => ['required','string','in:local_first,cloud_first,cost_optimized,performance_optimized,manual'],
            'fallback_enabled' => ['nullable','boolean'],
            'allow_cloud' => ['nullable','boolean'],
            'allow_confidential_cloud' => ['nullable','boolean'],
            'ollama_base_url' => ['nullable','string','max:500'],
        ]);
        $routing = $this->models->saveRouting($data, $request->user()?->id);
        return response()->json(['data' => $routing]);
    }

    public function usage(Request $request)
    {
        $q = DB::table('model_usage')->orderByDesc('id');
        if ($request->filled('provider')) $q->where('provider', $request->input('provider'));
        if ($request->filled('agent_id')) $q->where('agent_id', (int) $request->input('agent_id'));
        if ($request->filled('project_id')) $q->where('project_id', (int) $request->input('project_id'));
        $rows = $q->limit(200)->get();
        $summary = [
            'total_requests' => DB::table('model_usage')->count(),
            'total_tokens' => (int) DB::table('model_usage')->sum('total_tokens'),
            'total_cost' => round((float) DB::table('model_usage')->sum('estimated_cost'), 6),
            'local_requests' => DB::table('model_usage')->where('is_local', true)->count(),
            'cloud_requests' => DB::table('model_usage')->where('is_local', false)->count(),
        ];
        return response()->json(['data' => ['summary' => $summary, 'usage' => $rows]]);
    }
}
