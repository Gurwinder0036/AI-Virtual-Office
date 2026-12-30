<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Agent;
use App\Models\AiModel;
use App\Models\Project;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ModelConfigService
{
    public const STRATEGIES = ['local_first', 'cloud_first', 'cost_optimized', 'performance_optimized', 'manual'];

    public function __construct(private readonly AiEngineClient $engine) {}

    public function routingSettings(): array
    {
        $rows = DB::table('system_settings')->whereIn('key', [
            'ai.routing_strategy', 'ai.fallback_enabled', 'ai.allow_cloud', 'ai.allow_confidential_cloud', 'ai.ollama_base_url',
        ])->get()->keyBy('key');

        $value = fn (string $key, mixed $default) => isset($rows[$key]) ? $rows[$key]->value : $default;
        $bool = fn ($v) => in_array(strtolower((string) $v), ['1', 'true', 'yes', 'on'], true);
        $strategy = (string) $value('ai.routing_strategy', 'local_first');

        return [
            'strategy' => in_array($strategy, self::STRATEGIES, true) ? $strategy : 'local_first',
            'fallback_enabled' => $bool($value('ai.fallback_enabled', true)),
            'allow_cloud' => $bool($value('ai.allow_cloud', false)),
            'allow_confidential_cloud' => $bool($value('ai.allow_confidential_cloud', false)),
            'ollama_base_url' => (string) $value('ai.ollama_base_url', config('aioffice.ollama_base_url')),
        ];
    }

    public function saveRouting(array $input, ?int $userId = null): array
    {
        $current = $this->routingSettings();
        $merged = array_merge($current, array_intersect_key($input, $current));
        if (! in_array($merged['strategy'], self::STRATEGIES, true)) {
            throw new DomainException('Invalid routing strategy.');
        }
        $merged['allow_confidential_cloud'] = (bool) ($merged['allow_confidential_cloud'] ?? false);
        $merged['allow_cloud'] = (bool) ($merged['allow_cloud'] ?? false);
        if ($merged['allow_confidential_cloud'] && ! $merged['allow_cloud']) {
            throw new DomainException('Allow Cloud Access must be enabled before enabling confidential cloud data access.');
        }
        if (isset($input['ollama_base_url'])) {
            $this->assertHttpUrl($input['ollama_base_url']);
            $merged['ollama_base_url'] = rtrim($input['ollama_base_url'], '/');
        }

        $values = [
            'ai.routing_strategy' => [$merged['strategy'], 'string'],
            'ai.fallback_enabled' => [$merged['fallback_enabled'] ? '1' : '0', 'boolean'],
            'ai.allow_cloud' => [$merged['allow_cloud'] ? '1' : '0', 'boolean'],
            'ai.allow_confidential_cloud' => [$merged['allow_confidential_cloud'] ? '1' : '0', 'boolean'],
            'ai.ollama_base_url' => [$merged['ollama_base_url'], 'string'],
        ];
        foreach ($values as $key => [$value, $type]) {
            DB::table('system_settings')->updateOrInsert(
                ['key' => $key],
                ['value' => $value, 'type' => $type, 'is_public' => false, 'updated_by_user_id' => $userId, 'updated_at' => now(), 'created_at' => now()]
            );
        }
        $this->activity('ai.routing_updated', 'AI routing configuration updated', ['strategy' => $merged['strategy'], 'allow_cloud' => $merged['allow_cloud'], 'allow_confidential_cloud' => $merged['allow_confidential_cloud']], $userId);

        return $this->routingSettings();
    }

    public function providersList(): array
    {
        $rows = AiModel::query()->orderByDesc('is_local')->orderBy('provider')->orderBy('id')->get()->map(fn (AiModel $m) => $this->maskModel($m))->all();
        return ['providers' => $rows, 'models' => $rows, 'routing' => $this->routingSettings()];
    }

    public function maskModel(AiModel $model): array
    {
        return [
            'id' => $model->id,
            'provider' => $model->provider,
            'model_name' => $model->model_name,
            'display_name' => $model->display_name,
            'base_url' => $model->base_url,
            'is_local' => (bool) $model->is_local,
            'is_enabled' => (bool) $model->is_enabled,
            'is_available' => (bool) $model->is_available,
            'supports_tools' => (bool) $model->supports_tools,
            'input_cost_per_1m' => (float) $model->input_cost_per_1m,
            'output_cost_per_1m' => (float) $model->output_cost_per_1m,
            'timeout_seconds' => (int) $model->timeout_seconds,
            'has_api_key' => filled($model->getRawOriginal('api_key_encrypted')),
            'last_tested_at' => $model->last_tested_at?->toIso8601String(),
            'metadata' => $model->metadata,
            'created_at' => $model->created_at?->toIso8601String(),
        ];
    }

    public function saveProvider(array $data, ?int $userId = null): AiModel
    {
        $provider = strtolower(trim($data['provider'] ?? 'ollama'));
        $modelName = trim($data['model_name'] ?? '');
        if ($modelName === '') {
            throw new DomainException('Model name is required.');
        }
        $defaults = $this->defaultBaseUrl($provider);
        $baseUrl = isset($data['base_url']) && $data['base_url'] !== '' ? rtrim(trim($data['base_url']), '/') : $defaults;
        $this->assertHttpUrl($baseUrl);

        $model = null;
        if (! empty($data['id'])) {
            $model = AiModel::findOrFail((int) $data['id']);
        } else {
            $query = AiModel::query()->where('provider', $provider)->where('model_name', $modelName);
            if ($baseUrl === null) {
                $query->whereNull('base_url');
            } else {
                $query->where('base_url', $baseUrl);
            }
            $model = $query->first() ?? new AiModel();
        }

        $isLocal = array_key_exists('is_local', $data) ? (bool) $data['is_local'] : $provider === 'ollama';
        $model->forceFill([
            'provider' => $provider,
            'model_name' => $modelName,
            'display_name' => $data['display_name'] ?? $model->display_name ?? $modelName,
            'base_url' => $baseUrl,
            'is_local' => $isLocal,
            'is_enabled' => array_key_exists('is_enabled', $data) ? (bool) $data['is_enabled'] : ($model->exists ? (bool) $model->is_enabled : true),
            'supports_tools' => array_key_exists('supports_tools', $data) ? (bool) $data['supports_tools'] : ($model->exists ? (bool) $model->supports_tools : true),
            'input_cost_per_1m' => $data['input_cost_per_1m'] ?? $model->input_cost_per_1m ?? ($isLocal ? 0 : 1.0),
            'output_cost_per_1m' => $data['output_cost_per_1m'] ?? $model->output_cost_per_1m ?? ($isLocal ? 0 : 2.0),
            'timeout_seconds' => max(10, min(600, (int) ($data['timeout_seconds'] ?? $model->timeout_seconds ?? 120))),
        ]);

        if (! empty($data['api_key'])) {
            $model->setAttribute('api_key_encrypted', Crypt::encryptString((string) $data['api_key']));
            if ($provider !== 'ollama' && ! isset($data['is_local'])) {
                $model->is_local = false;
            }
        } elseif (! empty($data['clear_api_key'])) {
            $model->setAttribute('api_key_encrypted', null);
        }

        $model->save();
        $this->activity('ai.provider_saved', "Saved AI provider {$provider}/{$modelName}", ['provider_id' => $model->id, 'provider' => $provider, 'model' => $modelName, 'is_local' => $model->is_local], $userId);

        return $model->fresh();
    }

    public function testProvider(array $data, ?int $userId = null): array
    {
        $model = ! empty($data['id']) ? AiModel::findOrFail((int) $data['id']) : null;
        $provider = strtolower($data['provider'] ?? $model?->provider ?? 'ollama');
        $modelName = $data['model_name'] ?? $model?->model_name ?? config('aioffice.ollama_model');
        $baseUrl = rtrim($data['base_url'] ?? $model?->base_url ?? $this->defaultBaseUrl($provider), '/');
        $this->assertHttpUrl($baseUrl);
        $apiKey = ! empty($data['api_key']) ? (string) $data['api_key'] : $this->decryptKey($model);

        $result = $this->engine->testProvider([
            'provider' => $provider,
            'model_name' => $modelName,
            'base_url' => $baseUrl,
            'api_key' => $apiKey,
            'timeout_seconds' => max(10, min(120, (int) ($data['timeout_seconds'] ?? 30))),
        ]);
        unset($result['api_key']);

        if ($model) {
            $meta = $model->metadata ?? [];
            $meta['last_test'] = ['available' => (bool) ($result['available'] ?? false), 'message' => $result['message'] ?? '', 'tested_at' => now()->toIso8601String()];
            $model->forceFill([
                'is_available' => (bool) ($result['available'] ?? false),
                'last_tested_at' => now(),
                'metadata' => $meta,
            ])->save();
        }

        $this->activity('ai.provider_tested', "Tested provider {$provider}/{$modelName}: ".(($result['available'] ?? false) ? 'available' : 'unavailable'), ['provider' => $provider, 'available' => (bool) ($result['available'] ?? false)], $userId);

        return [
            'available' => (bool) ($result['available'] ?? false),
            'provider' => $provider,
            'model_name' => $modelName,
            'base_url' => $baseUrl,
            'latency_ms' => $result['latency_ms'] ?? null,
            'models' => array_values(array_slice($result['models'] ?? [], 0, 100)),
            'message' => RedactorSafeMessage($result['message'] ?? ''),
            'model' => $model ? $this->maskModel($model->fresh()) : null,
        ];
    }

    public function routingContext(?Project $project = null, ?Agent $agent = null, array $overrides = []): array
    {
        $settings = $this->routingSettings();
        $agentPolicy = $agent?->routing_policy;
        $defaultStrategy = ($agentPolicy && $agentPolicy !== 'inherit' && empty($overrides['force_global']))
            ? $agentPolicy
            : $settings['strategy'];
        $strategy = $overrides['strategy'] ?? $defaultStrategy;
        if (! in_array($strategy, self::STRATEGIES, true)) {
            $strategy = $settings['strategy'];
        }

        $classification = $project?->data_classification ?? ($overrides['data_classification'] ?? 'internal');
        $allowCloud = (bool) $settings['allow_cloud'] && (
            (bool) ($project?->allow_cloud ?? false) || (bool) ($agent?->allowed_cloud ?? false)
        );
        $allowConfidentialCloud = $classification === 'confidential'
            ? ($allowCloud && (bool) $settings['allow_confidential_cloud'] && (bool) ($project?->allow_confidential_cloud ?? false))
            : true;

        return [
            'strategy' => $strategy,
            'fallback_enabled' => array_key_exists('fallback_enabled', $overrides) ? (bool) $overrides['fallback_enabled'] : $settings['fallback_enabled'],
            'allow_cloud' => (bool) $allowCloud,
            'allow_confidential_cloud' => (bool) $allowConfidentialCloud,
            'data_classification' => $classification,
            'manual_model_id' => $overrides['manual_model_id'] ?? null,
        ];
    }

    public function candidatesFor(?Agent $agent = null, ?Project $project = null, array $routingOverride = []): array
    {
        $routing = $this->routingContext($project, $agent, $routingOverride);
        $models = AiModel::query()->where('is_enabled', true)->orderByDesc('is_local')->orderBy('id')->get();
        if ($models->isEmpty()) {
            $models = collect([AiModel::unguarded(fn () => new AiModel([
                'id' => null, 'provider' => 'ollama', 'model_name' => config('aioffice.ollama_model'),
                'base_url' => $routing['ollama_base_url'] ?? config('aioffice.ollama_base_url'),
                'is_local' => true, 'is_enabled' => true, 'supports_tools' => true, 'input_cost_per_1m' => 0, 'output_cost_per_1m' => 0, 'timeout_seconds' => 180,
            ]))]);
        }

        $preferred = $agent?->preferred_model ?? $agent?->assigned_model ?? null;
        $agentModelRows = $agent ? DB::table('agent_models')->where('agent_id', $agent->id)->get()->keyBy('ai_model_id') : collect();
        $strategy = $routing['strategy'];

        $filtered = $models->filter(function (AiModel $m) use ($routing, $strategy) {
            if (! $m->is_enabled) return false;
            if (! $m->is_local && ! $routing['allow_cloud']) return false;
            if (! $m->is_local && $routing['data_classification'] === 'confidential' && ! $routing['allow_confidential_cloud']) return false;
            return true;
        });

        if ($filtered->isEmpty()) {
            $filtered = $models->filter(fn (AiModel $m) => (bool) $m->is_local && (bool) $m->is_enabled);
        }

        $sorted = $filtered->sort(function (AiModel $a, AiModel $b) use ($strategy, $preferred, $routing, $agentModelRows) {
            if ($strategy === 'manual') {
                $targetId = $routing['manual_model_id'] ?? null;
                $aMatch = ($targetId && $a->id == $targetId) || ($preferred && $a->model_name === $preferred) ? 1 : 0;
                $bMatch = ($targetId && $b->id == $targetId) || ($preferred && $b->model_name === $preferred) ? 1 : 0;
                if ($aMatch !== $bMatch) return $bMatch <=> $aMatch;
            }
            if ($preferred) {
                $aPref = $a->model_name === $preferred ? 1 : 0;
                $bPref = $b->model_name === $preferred ? 1 : 0;
                if ($aPref !== $bPref) return $bPref <=> $aPref;
            }
            if ($strategy === 'cost_optimized') {
                $costA = (float) $a->input_cost_per_1m + (float) $a->output_cost_per_1m;
                $costB = (float) $b->input_cost_per_1m + (float) $b->output_cost_per_1m;
                if ($costA !== $costB) return $costA <=> $costB;
            }
            if ($strategy === 'cloud_first') {
                if ((bool) $a->is_local !== (bool) $b->is_local) return $a->is_local <=> $b->is_local;
            } elseif ($strategy !== 'cost_optimized' || ! $a->is_local || ! $b->is_local) {
                if ((bool) $a->is_local !== (bool) $b->is_local) return $b->is_local <=> $a->is_local;
            }
            $pa = (int) ($agentModelRows[$a->id]->priority ?? 0);
            $pb = (int) ($agentModelRows[$b->id]->priority ?? 0);
            if ($pa !== $pb) return $pb <=> $pa;
            return $a->id <=> $b->id;
        })->values();

        return $sorted->map(fn (AiModel $m) => [
            'id' => $m->id,
            'provider' => $m->provider,
            'model_name' => $m->model_name,
            'base_url' => $m->base_url ?: ($m->is_local ? config('aioffice.ollama_base_url') : $this->defaultBaseUrl($m->provider)),
            'api_key' => $this->decryptKey($m),
            'is_local' => (bool) $m->is_local,
            'is_enabled' => (bool) $m->is_enabled,
            'supports_tools' => (bool) $m->supports_tools,
            'input_cost_per_1m' => (float) $m->input_cost_per_1m,
            'output_cost_per_1m' => (float) $m->output_cost_per_1m,
            'timeout_seconds' => max(30, (int) $m->timeout_seconds),
        ])->all();
    }

    public function routingFor(?Agent $agent = null, ?Project $project = null, array $overrides = []): array
    {
        return $this->routingContext($project, $agent, $overrides);
    }

    public function decryptKey(?AiModel $model): ?string
    {
        if (! $model) return null;
        $encrypted = $model->getRawOriginal('api_key_encrypted');
        if (! $encrypted) return null;
        try {
            return Crypt::decryptString($encrypted);
        } catch (\Throwable $e) {
            Log::warning('Unable to decrypt stored AI provider credential.', ['model_id' => $model->id]);
            return null;
        }
    }

    public function recordModelCalls(array $calls, array $context = []): void
    {
        foreach ($calls as $call) {
            if (! is_array($call) || empty($call['provider'])) continue;
            $prompt = max(0, (int) ($call['prompt_tokens'] ?? 0));
            $completion = max(0, (int) ($call['completion_tokens'] ?? 0));
            $total = max(0, (int) ($call['total_tokens'] ?? ($prompt + $completion)));
            DB::table('model_usage')->insert([
                'agent_id' => $context['agent_id'] ?? null,
                'task_id' => $context['task_id'] ?? null,
                'session_id' => $context['session_id'] ?? null,
                'project_id' => $context['project_id'] ?? null,
                'provider' => substr((string) $call['provider'], 0, 100),
                'model_name' => substr((string) ($call['model_name'] ?? 'unknown'), 0, 191),
                'routing_policy' => $context['routing_policy'] ?? null,
                'is_local' => (bool) ($call['is_local'] ?? $call['provider'] === 'ollama'),
                'prompt_tokens' => $prompt,
                'completion_tokens' => $completion,
                'total_tokens' => $total,
                'estimated_cost' => max(0, (float) ($call['estimated_cost'] ?? 0)),
                'latency_ms' => isset($call['latency_ms']) ? max(0, (int) $call['latency_ms']) : null,
                'status' => ($call['status'] ?? 'success') === 'error' ? 'error' : 'success',
                'error_message' => isset($call['error_message']) ? \App\Support\Redactor::text((string) $call['error_message']) : null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function defaultBaseUrl(string $provider): string
    {
        return match ($provider) {
            'ollama' => config('aioffice.ollama_base_url', 'http://127.0.0.1:11434'),
            'openai' => 'https://api.openai.com/v1',
            'groq' => 'https://api.groq.com/openai/v1',
            'together' => 'https://api.together.xyz/v1',
            'mistral' => 'https://api.mistral.ai/v1',
            'openrouter' => 'https://openrouter.ai/api/v1',
            default => config('aioffice.ollama_base_url', 'http://127.0.0.1:11434'),
        };
    }

    private function assertHttpUrl(?string $url): void
    {
        if (! $url || ! filter_var($url, FILTER_VALIDATE_URL) || ! in_array(strtolower((string) parse_url($url, PHP_URL_SCHEME)), ['http', 'https'], true)) {
            throw new DomainException('Base URL must be a valid http:// or https:// URL.');
        }
    }

    private function activity(string $event, string $description, array $properties, ?int $userId): void
    {
        DB::table('activity_logs')->insert([
            'user_id' => $userId, 'event' => $event, 'description' => $description,
            'properties' => json_encode($properties), 'ip_address' => request()?->ip(), 'created_at' => now(), 'updated_at' => now(),
        ]);
    }
}

function RedactorSafeMessage($message): string
{
    return \App\Support\Redactor::text(is_string($message) ? $message : json_encode($message));
}
