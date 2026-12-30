<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\AiEngineClient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Redis;

class SettingsController extends Controller
{
    public function __construct(private readonly AiEngineClient $engine) {}

    public function health()
    {
        $services = [];

        $t = microtime(true);
        try { DB::select('select 1'); $services['database'] = ['status' => 'ok', 'latency_ms' => (int)((microtime(true)-$t)*1000)]; }
        catch (\Throwable $e) { $services['database'] = ['status' => 'error', 'message' => 'Database unavailable']; }

        $t = microtime(true);
        try {
            $pong = Redis::connection()->client()->ping();
            $ok = $pong === true || $pong === 1 || strtolower((string)$pong) === 'pong';
            $services['redis'] = ['status' => $ok ? 'ok' : 'error', 'latency_ms' => (int)((microtime(true)-$t)*1000)];
        } catch (\Throwable $e) { $services['redis'] = ['status' => 'error', 'message' => 'Redis unavailable']; }

        $t = microtime(true);
        try {
            $host = config('broadcasting.connections.reverb.options.host', '127.0.0.1');
            $port = (int) config('broadcasting.connections.reverb.options.port', 8080);
            $fp = @stream_socket_client("tcp://{$host}:{$port}", $errno, $errstr, 1);
            if ($fp) { fclose($fp); $services['reverb'] = ['status' => 'ok', 'latency_ms' => (int)((microtime(true)-$t)*1000), 'host' => $host, 'port' => $port]; }
            else { $services['reverb'] = ['status' => 'error', 'message' => 'Reverb TCP port not reachable', 'host' => $host, 'port' => $port]; }
        } catch (\Throwable $e) { $services['reverb'] = ['status' => 'error', 'message' => 'Reverb check failed']; }

        $t = microtime(true);
        $engine = $this->engine->health();
        $engineOk = ($engine['status'] ?? '') === 'ok';
        $services['python_engine'] = [
            'status' => $engineOk ? 'ok' : 'error',
            'latency_ms' => (int)((microtime(true)-$t)*1000),
            'url' => config('aioffice.ai_engine_url'),
            'details' => $engine,
        ];

        $t = microtime(true);
        try {
            $resp = Http::timeout(3)->connectTimeout(2)->get(rtrim((string) config('aioffice.ollama_base_url'), '/') . '/api/tags');
            $services['ollama'] = [
                'status' => $resp->successful() ? 'ok' : 'error',
                'latency_ms' => (int)((microtime(true)-$t)*1000),
                'models' => collect($resp->json('models') ?? [])->pluck('name')->values()->all(),
            ];
        } catch (\Throwable $e) { $services['ollama'] = ['status' => 'error', 'message' => 'Ollama unreachable']; }

        $overall = collect($services)->every(fn ($s) => ($s['status'] ?? '') === 'ok') ? 'ok' : 'degraded';
        return response()->json(['data' => ['status' => $overall, 'services' => $services, 'checked_at' => now()->toIso8601String()]]);
    }

    public function activityLogs(Request $request)
    {
        $q = DB::table('activity_logs')->orderByDesc('id');
        if ($request->filled('project_id')) $q->where('project_id', (int)$request->input('project_id'));
        if ($request->filled('task_id')) $q->where('task_id', (int)$request->input('task_id'));
        if ($request->filled('agent_id')) $q->where('agent_id', (int)$request->input('agent_id'));
        if ($request->filled('event')) $q->where('event', 'like', '%'.$request->input('event').'%');
        if ($request->filled('search')) {
            $s = trim((string) $request->input('search'));
            $q->where(function ($w) use ($s) {
                $w->where('event', 'like', "%{$s}%")->orWhere('description', 'like', "%{$s}%");
            });
        }
        $paginator = $q->paginate(min(100, max(1, (int) $request->input('per_page', 15))));
        $userIds = $paginator->getCollection()->pluck('user_id')->filter()->unique()->values();
        $users = $userIds->isEmpty() ? collect() : User::query()->whereIn('id', $userIds)->get(['id', 'name'])->keyBy('id');

        $paginator->setCollection($paginator->getCollection()->map(function ($r) use ($users) {
            $user = $r->user_id ? $users->get($r->user_id) : null;
            [$subjectType, $subjectId] = $r->task_id ? ['task', $r->task_id] : ($r->project_id ? ['project', $r->project_id] : ($r->agent_id ? ['agent', $r->agent_id] : [null, null]));
            return [
                'id' => $r->id,
                'user_id' => $r->user_id,
                'user' => $user ? ['id' => $user->id, 'name' => $user->name] : null,
                'user_name' => $user?->name,
                'agent_id' => $r->agent_id,
                'project_id' => $r->project_id,
                'task_id' => $r->task_id,
                'event' => $r->event,
                'action' => $r->event,
                'subject_type' => $subjectType,
                'subject_id' => $subjectId,
                'description' => $r->description,
                'details' => $r->description,
                'properties' => json_decode($r->properties ?? 'null', true),
                'ip_address' => $r->ip_address,
                'created_at' => (string) $r->created_at,
            ];
        }));
        return response()->json($paginator);
    }

    public function toolExecutions(Request $request)
    {
        $q = DB::table('tool_executions')->orderByDesc('id');
        if ($request->filled('agent_id')) $q->where('agent_id', (int)$request->input('agent_id'));
        if ($request->filled('task_id')) $q->where('task_id', (int)$request->input('task_id'));
        if ($request->filled('tool_name')) $q->where('tool_name', $request->input('tool_name'));
        if ($request->filled('status')) $q->whereRaw('UPPER(status) = ?', [strtoupper((string) $request->input('status'))]);
        if ($request->filled('search')) {
            $s = trim((string) $request->input('search'));
            $q->where(function ($w) use ($s) {
                $w->where('tool_name', 'like', "%{$s}%");
                $agentIds = DB::table('agents')->where('name', 'like', "%{$s}%")->pluck('id')->all();
                if ($agentIds) $w->orWhereIn('agent_id', $agentIds);
            });
        }
        $paginator = $q->paginate(min(100, max(1, (int) $request->input('per_page', 15))));
        $agentIds = $paginator->getCollection()->pluck('agent_id')->filter()->unique()->values();
        $agents = $agentIds->isEmpty() ? collect() : DB::table('agents')->whereIn('id', $agentIds)->get(['id', 'name'])->keyBy('id');

        $paginator->setCollection($paginator->getCollection()->map(function ($r) use ($agents) {
            $agent = $r->agent_id ? $agents->get($r->agent_id) : null;
            return [
                'id' => $r->id, 'agent_id' => $r->agent_id, 'task_id' => $r->task_id, 'session_id' => $r->session_id,
                'agent' => $agent ? ['id' => (int) $agent->id, 'name' => $agent->name] : null,
                'tool_name' => $r->tool_name, 'status' => strtoupper((string) $r->status),
                'arguments' => json_decode($r->arguments ?? 'null', true),
                'result_summary' => $r->result_summary,
                'result' => $r->result_summary,
                'output_files' => json_decode($r->output_files ?? 'null', true),
                'exit_code' => $r->exit_code,
                'duration_ms' => $r->duration_ms,
                'requires_approval' => (bool) $r->requires_approval,
                'approved_by_user_id' => $r->approved_by_user_id,
                'error_message' => $r->error_message,
                'error' => $r->error_message,
                'started_at' => $r->started_at,
                'completed_at' => $r->completed_at,
                'created_at' => (string) $r->created_at,
            ];
        }));
        return response()->json($paginator);
    }

    public function notifications(Request $request)
    {
        $user = $request->user();
        $q = DB::table('notifications')
            ->whereIn('notifiable_type', ['user', User::class])
            ->where('notifiable_id', $user->id)
            ->orderByDesc('created_at');
        if ($request->boolean('unread')) $q->whereNull('read_at');

        $paginator = $q->paginate(min(100, max(1, (int) $request->input('per_page', 15))));
        $paginator->setCollection($paginator->getCollection()->map(function ($n) {
            $data = json_decode($n->data ?? '{}', true) ?: [];
            $title = $data['title'] ?? ($data['subject'] ?? $n->type);
            $message = $data['message'] ?? ($data['body'] ?? ($data['description'] ?? ''));
            return [
                'id' => $n->id,
                'type' => $n->type,
                'title' => $title,
                'message' => $message,
                'body' => $message,
                'is_read' => $n->read_at !== null,
                'data' => $data,
                'read_at' => $n->read_at,
                'created_at' => (string) $n->created_at,
            ];
        }));
        return response()->json($paginator);
    }

    public function markNotificationRead(Request $request, string $id)
    {
        DB::table('notifications')->where('id', $id)
            ->whereIn('notifiable_type', ['user', User::class])
            ->where('notifiable_id', $request->user()->id)
            ->update(['read_at' => now(), 'updated_at' => now()]);
        return response()->json(['data' => ['id' => $id, 'read' => true]]);
    }

    public function markAllNotificationsRead(Request $request)
    {
        $count = DB::table('notifications')
            ->whereIn('notifiable_type', ['user', User::class])
            ->where('notifiable_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now(), 'updated_at' => now()]);
        return response()->json(['data' => ['updated' => $count]]);
    }

    public function settings(Request $request)
    {
        $bounds = DB::table('system_settings')->where('key', 'office.bounds')->value('value');
        $decodedBounds = is_string($bounds) ? json_decode($bounds, true) : null;
        if (! is_array($decodedBounds) || ! isset($decodedBounds['min_x'])) {
            $decodedBounds = ['min_x' => -26, 'max_x' => 26, 'min_z' => -20, 'max_z' => 20];
        }

        $settings = [
            'general' => [
                'company_name' => 'AI Virtual Office',
                'timezone' => (string) config('app.timezone', 'UTC'),
                'max_concurrent_agents' => (int) config('aioffice.max_agent_concurrency', 2),
                'session_stale_seconds' => (int) config('aioffice.session_stale_seconds', 420),
            ],
            'office' => [
                'bounds' => $decodedBounds,
                'movement_speed' => (float) config('aioffice.movement_speed', 4.5),
            ],
        ];

        $rows = DB::table('system_settings')->orderBy('key')->get();
        foreach ($rows as $r) {
            $key = (string) $r->key;
            if ($this->isProtectedSettingKey($key)) continue;
            $value = $this->decodeSettingValue($r->value, (string) $r->type);
            $segments = explode('.', $key);
            $ref = &$settings;
            foreach ($segments as $i => $seg) {
                if ($i === count($segments) - 1) {
                    $ref[$seg] = $value;
                } else {
                    if (! isset($ref[$seg]) || ! is_array($ref[$seg])) $ref[$seg] = [];
                    $ref = &$ref[$seg];
                }
            }
            unset($ref);
        }

        return response()->json(['data' => $settings]);
    }

    public function updateSettings(Request $request)
    {
        $flat = [];
        $body = $request->all();
        if (isset($body['settings']) && is_array($body['settings']) && array_is_list($body['settings']) && isset($body['settings'][0]['key'])) {
            $request->validate([
                'settings.*.key' => ['required', 'string', 'max:191'],
                'settings.*.value' => ['nullable'],
                'settings.*.type' => ['nullable', 'string', 'in:string,json,boolean,integer,float,decimal,encrypted'],
            ]);
            foreach ($body['settings'] as $item) {
                $val = $item['value'] ?? null;
                $type = $item['type'] ?? null;
                if ($type === 'json' && is_string($val)) {
                    $decoded = json_decode($val, true);
                    if (json_last_error() === JSON_ERROR_NONE) $val = $decoded;
                }
                $flat[(string) $item['key']] = $val;
            }
        } else {
            unset($body['settings']);
            $flat = $this->flattenSettingsInput($body);
        }

        $boundsDirty = false;
        $bounds = DB::table('system_settings')->where('key', 'office.bounds')->value('value');
        $bounds = is_string($bounds) ? (json_decode($bounds, true) ?: []) : [];
        $bounds = array_merge(['min_x' => -26, 'max_x' => 26, 'min_z' => -20, 'max_z' => 20], $bounds);

        foreach ($flat as $key => $value) {
            $key = (string) $key;
            if ($this->isProtectedSettingKey($key)) continue;

            if (str_starts_with($key, 'office.bounds.')) {
                $sub = substr($key, strlen('office.bounds.'));
                if (in_array($sub, ['min_x', 'max_x', 'min_z', 'max_z'], true) && is_numeric($value)) {
                    $bounds[$sub] = (float) $value;
                    $boundsDirty = true;
                }
                continue;
            }
            if ($key === 'office.bounds' && is_array($value)) {
                $bounds = array_merge($bounds, array_intersect_key($value, $bounds));
                $boundsDirty = true;
                continue;
            }

            $this->persistSetting($key, $value, $request->user()?->id);
        }

        if ($boundsDirty) {
            if (! ($bounds['min_x'] < $bounds['max_x']) || ! ($bounds['min_z'] < $bounds['max_z'])) {
                throw new DomainException('Office bounds require min_x < max_x and min_z < max_z.', 422);
            }
            foreach (['min_x', 'max_x', 'min_z', 'max_z'] as $bk) {
                if (floor((float) $bounds[$bk]) == (float) $bounds[$bk]) $bounds[$bk] = (int) $bounds[$bk];
            }
            $this->persistSetting('office.bounds', $bounds, $request->user()?->id);
        }

        return $this->settings($request);
    }

    private function isProtectedSettingKey(string $key): bool
    {
        return str_starts_with($key, 'ai.') || (bool) preg_match('/secret|password|passwd|token|api[_-]?key|apikey|credential|private[_-]?key/i', $key);
    }

    private function decodeSettingValue(mixed $raw, string $type): mixed
    {
        return match ($type) {
            'boolean' => in_array(strtolower((string) $raw), ['1', 'true', 'yes', 'on'], true),
            'integer' => (int) $raw,
            'float', 'decimal' => (float) $raw,
            'json' => json_decode((string) $raw, true),
            default => $raw,
        };
    }

    private function flattenSettingsInput(array $input, string $prefix = ''): array
    {
        $out = [];
        foreach ($input as $k => $v) {
            $path = $prefix === '' ? (string) $k : $prefix.'.'.$k;
            if (is_array($v) && ! array_is_list($v)) {
                $out += $this->flattenSettingsInput($v, $path);
            } else {
                $out[$path] = $v;
            }
        }
        return $out;
    }

    private function persistSetting(string $key, mixed $value, ?int $userId): void
    {
        if (is_bool($value)) { $type = 'boolean'; $stored = $value ? '1' : '0'; }
        elseif (is_int($value)) { $type = 'integer'; $stored = (string) $value; }
        elseif (is_float($value)) { $type = 'float'; $stored = (string) $value; }
        elseif (is_array($value)) { $type = 'json'; $stored = json_encode($value, JSON_UNESCAPED_SLASHES); }
        else { $type = 'string'; $stored = $value === null ? '' : (string) $value; }

        SystemSetting::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $stored, 'type' => $type, 'is_public' => true, 'updated_by_user_id' => $userId],
        );
    }
}
