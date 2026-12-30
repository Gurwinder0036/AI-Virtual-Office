<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Support\Redactor;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

class AiEngineClient
{
    public function baseUrl(): string
    {
        return rtrim((string) config('aioffice.ai_engine_url'), '/');
    }

    public function call(string $method, string $path, ?array $payload = null, ?int $timeout = null, int $retries = 0): array
    {
        $timeout = $timeout ?? (int) config('aioffice.ai_engine_timeout', 300);
        $attempt = 0;
        $lastError = null;

        while ($attempt <= $retries) {
            $attempt++;
            try {
                $pending = Http::baseUrl($this->baseUrl())
                    ->withHeaders([
                        'X-Internal-Token' => (string) config('aioffice.internal_token'),
                        'Accept' => 'application/json',
                    ])
                    ->connectTimeout(5)
                    ->timeout($timeout);

                $response = strtoupper($method) === 'GET'
                    ? $pending->get($path, $payload ?? [])
                    : $pending->send(strtoupper($method), $path, ['json' => $payload ?? []]);

                if ($response->successful()) {
                    $json = $response->json();
                    return is_array($json) ? $json : ['data' => $json];
                }

                $message = data_get($response->json(), 'detail')
                    ?? data_get($response->json(), 'message')
                    ?? "Agent engine returned HTTP {$response->status()}";
                if (is_array($message)) {
                    $message = json_encode(Redactor::array($message));
                }
                $lastError = Redactor::text((string) $message);
                if ($response->status() < 500 && $response->status() !== 429) {
                    throw new DomainException("Agent engine: {$lastError}", 502);
                }
            } catch (ConnectionException $e) {
                $lastError = 'Agent engine is unreachable at '.$this->baseUrl();
            } catch (DomainException $e) {
                throw $e;
            }

            if ($attempt <= $retries) {
                usleep(min(500000, 100000 * (2 ** ($attempt - 1))));
            }
        }

        throw new DomainException("Agent engine request failed: {$lastError}", 502);
    }

    public function startExecution(array $payload): array
    {
        return $this->call('POST', '/v1/executions', $payload, 30, 0);
    }

    public function executionControl(string $executionId, string $action): array
    {
        return $this->call('POST', '/v1/executions/'.rawurlencode($executionId).'/'.$action, [], 15);
    }

    public function agentControl(int $agentId, string $action): array
    {
        return $this->call('POST', "/v1/agents/{$agentId}/{$action}", [], 20);
    }

    public function agentStatus(int $agentId): array
    {
        return $this->call('GET', "/v1/agents/{$agentId}/status", null, 10);
    }

    public function planProject(array $payload): array
    {
        return $this->call('POST', '/v1/manager/plan', $payload, max(300, (int) config('aioffice.ai_engine_timeout')), 1);
    }

    public function reviewTask(array $payload): array
    {
        return $this->call('POST', '/v1/reviews', $payload, max(300, (int) config('aioffice.ai_engine_timeout')), 1);
    }

    public function chat(array $payload): array
    {
        return $this->call('POST', '/v1/chat', $payload, max(240, (int) config('aioffice.ai_engine_timeout')), 1);
    }

    public function managerReport(array $payload): array
    {
        return $this->call('POST', '/v1/manager/report', $payload, max(300, (int) config('aioffice.ai_engine_timeout')), 1);
    }

    public function runMeeting(array $payload): array
    {
        return $this->call('POST', '/v1/meetings/run', $payload, 900, 0);
    }

    public function testProvider(array $payload): array
    {
        return $this->call('POST', '/v1/providers/test', $payload, max(30, (int) ($payload['timeout_seconds'] ?? 30) + 10), 0);
    }

    public function previewRoute(array $payload): array
    {
        return $this->call('POST', '/v1/model-router/route', $payload, 20, 0);
    }

    public function status(): array
    {
        return $this->call('GET', '/v1/status', null, 5, 0);
    }

    public function health(): array
    {
        try {
            $response = Http::timeout(4)->connectTimeout(2)->get($this->baseUrl().'/health');
            return $response->successful() ? ($response->json() ?: []) : ['status' => 'error', 'http_status' => $response->status()];
        } catch (\Throwable $e) {
            return ['status' => 'unreachable', 'message' => 'Agent engine is not responding.'];
        }
    }
}
