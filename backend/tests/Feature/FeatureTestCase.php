<?php

namespace Tests\Feature;

use App\Events\OfficeBroadcast;
use App\Exceptions\DomainException;
use App\Models\Agent;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Services\TaskStateMachine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

abstract class FeatureTestCase extends TestCase
{
    use RefreshDatabase;

    protected string $workspaceRoot;

    protected function setUp(): void
    {
        parent::setUp();

        $dir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'aio-test-' . bin2hex(random_bytes(6));
        if (! is_dir($dir)) {
            mkdir($dir, 0777, true);
        }
        $this->workspaceRoot = str_replace('\\', '/', (string) realpath($dir));

        // Ensure seeded URLs are deterministic regardless of host environment.
        putenv('OLLAMA_BASE_URL=http://127.0.0.1:11434');
        $_ENV['OLLAMA_BASE_URL'] = 'http://127.0.0.1:11434';
        $_SERVER['OLLAMA_BASE_URL'] = 'http://127.0.0.1:11434';

        config([
            'aioffice.workspace_root' => $this->workspaceRoot,
            'aioffice.internal_token' => 'test-internal-token',
            'aioffice.ai_engine_url' => 'http://127.0.0.1:8765',
            'aioffice.max_agent_concurrency' => 2,
            'aioffice.ollama_base_url' => 'http://127.0.0.1:11434',
            'aioffice.ollama_model' => 'llama3.2:3b',
            'broadcasting.default' => 'null',
        ]);

        $this->seed();

        Queue::fake();
        Event::fake([OfficeBroadcast::class]);
        Http::preventStrayRequests();
    }

    protected function tearDown(): void
    {
        $path = $this->workspaceRoot ?? '';
        if ($path !== '' && str_starts_with(basename($path), 'aio-test-')) {
            $this->deleteDirectory($path);
        }
        putenv('OLLAMA_BASE_URL');

        parent::tearDown();
    }

    private function deleteDirectory(string $dir): void
    {
        if (! is_dir($dir)) {
            return;
        }
        foreach (scandir($dir) ?: [] as $entry) {
            if ($entry === '.' || $entry === '..') {
                continue;
            }
            $full = $dir . DIRECTORY_SEPARATOR . $entry;
            if (is_dir($full) && ! is_link($full)) {
                $this->deleteDirectory($full);
            } else {
                @unlink($full);
            }
        }
        @rmdir($dir);
    }

    protected function resetFakes(): void
    {
        Queue::fake();
        Event::fake([OfficeBroadcast::class]);
        Http::preventStrayRequests();
    }

    protected function ceo(): User
    {
        $user = User::query()->where('email', 'ceo@example.com')->firstOrFail();
        $user->forceFill(['password' => 'CeoLocal!2026'])->save();

        return $user->fresh();
    }

    protected function admin(): User
    {
        $user = User::query()->where('email', 'admin@example.com')->firstOrFail();
        $user->forceFill(['password' => 'AdminLocal!2026', 'role' => 'administrator'])->save();

        return $user->fresh();
    }

    protected function viewer(): User
    {
        $user = User::query()->firstOrCreate(
            ['email' => 'viewer@example.com'],
            ['name' => 'Office Viewer', 'password' => 'ViewerLocal!2026', 'role' => 'viewer']
        );
        $user->forceFill(['password' => 'ViewerLocal!2026', 'role' => 'viewer'])->save();

        return $user->fresh();
    }

    protected function actingCeo(): static
    {
        return $this->actingAs($this->ceo(), 'sanctum');
    }

    protected function actingAdmin(): static
    {
        return $this->actingAs($this->admin(), 'sanctum');
    }

    protected function actingViewer(): static
    {
        return $this->actingAs($this->viewer(), 'sanctum');
    }

    protected function agentByCode(string $code = 'EMP-0001'): Agent
    {
        return Agent::query()->where('employee_code', $code)->firstOrFail();
    }

    protected function internalHeaders(): array
    {
        return ['X-Internal-Token' => 'test-internal-token'];
    }

    protected function postInternal(string $uri, array $data = []): \Illuminate\Testing\TestResponse
    {
        $uri = '/' . ltrim($uri, '/');
        return $this->postJson('/api/internal' . $uri, $data, $this->internalHeaders());
    }

    protected function makeProject(array $overrides = []): Project
    {
        $defaults = [
            'project_code' => 'PRJ-TEST-' . strtoupper(bin2hex(random_bytes(4))),
            'name' => 'Test Project ' . bin2hex(random_bytes(3)),
            'description' => 'Feature test project description.',
            'objective' => 'Deliver verified outputs.',
            'status' => 'DRAFT',
            'priority' => 'medium',
            'requires_approval' => true,
            'allow_cloud' => false,
            'allow_confidential_cloud' => false,
            'data_classification' => 'internal',
            'created_by' => $this->ceo()->id,
            'assigned_manager_id' => $this->agentByCode('EMP-0001')->id,
        ];

        return Project::query()->create(array_merge($defaults, $overrides));
    }

    protected function makeTask(?Project $project = null, array $overrides = []): Task
    {
        $project ??= $this->makeProject();
        $defaults = [
            'task_code' => 'T-' . strtoupper(bin2hex(random_bytes(5))),
            'project_id' => $project->id,
            'title' => 'Test Task ' . bin2hex(random_bytes(3)),
            'description' => 'Produce a verified deliverable.',
            'instructions' => 'Write a report file.',
            'status' => 'CREATED',
            'priority' => 'medium',
            'complexity' => 'medium',
            'approval_required' => false,
            'max_retries' => 2,
            'progress' => 0,
        ];

        return Task::query()->create(array_merge($defaults, $overrides));
    }

    protected function writeWorkspaceFile(string $relativePath, string $content): array
    {
        $relativePath = str_replace('\\', '/', ltrim($relativePath, '/'));
        $full = $this->workspaceRoot . '/' . $relativePath;
        $dir = dirname($full);
        if (! is_dir($dir)) {
            mkdir($dir, 0777, true);
        }
        file_put_contents($full, $content);

        return [
            'name' => basename($relativePath),
            'path' => $relativePath,
            'relative_path' => $full,
            'size' => strlen($content),
            'sha256' => hash('sha256', $content),
            'mime_type' => 'text/markdown',
        ];
    }

    protected function createSessionRow(Task $task, ?Agent $agent = null, string $status = 'running', ?string $uuid = null): string
    {
        $agent ??= $this->agentByCodeCache($task->assigned_agent_id);
        $uuid ??= 'sess-' . bin2hex(random_bytes(8));
        DB::table('agent_sessions')->insert([
            'session_uuid' => $uuid,
            'agent_id' => $agent->id,
            'task_id' => $task->id,
            'status' => $status,
            'started_at' => now(),
            'last_heartbeat_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return $uuid;
    }

    protected function makeInProgressTask(?Agent $agent = null, ?Project $project = null, array $overrides = []): Task
    {
        $agent ??= $this->agentByCode('EMP-0003');
        $project ??= $this->makeProject(['status' => 'ACTIVE']);
        $task = $this->makeTask($project, array_merge([
            'assigned_agent_id' => $agent->id,
            'status' => 'IN_PROGRESS',
            'started_at' => now(),
            'progress' => 10,
        ], $overrides));
        $this->createSessionRow($task, $agent);

        return $task;
    }

    protected function advanceToReview(Task $task, array $extra = []): Task
    {
        $file = $this->writeWorkspaceFile('project-files/' . $task->project_id . '/seed-' . $task->id . '.md', '# Deliverable for task ' . $task->id . "\n");
        $task->forceFill(array_merge([
            'result_summary' => 'Completed initial deliverable output.',
            'deliverables' => [$file],
        ], $extra))->save();

        return app(TaskStateMachine::class)->transition($task->fresh(), 'REVIEW', ['user_id' => $this->ceo()->id]);
    }

    protected function expectDomainException(callable $fn, ?string $contains = null, ?int $status = null, ?array $details = null): void
    {
        try {
            $fn();
        } catch (DomainException $e) {
            if ($contains !== null) {
                $this->assertStringContainsString($contains, $e->getMessage(), 'DomainException message mismatch');
            }
            if ($status !== null) {
                $this->assertSame($status, $e->status, 'DomainException status mismatch');
            }
            if ($details !== null) {
                $this->assertSame($details, $e->details, 'DomainException details mismatch');
            }
            return;
        }

        $this->fail('Expected App\\Exceptions\\DomainException was not thrown.');
    }

    protected function assertOfficeBroadcast(string $name): void
    {
        Event::assertDispatched(OfficeBroadcast::class, fn (OfficeBroadcast $e) => $e->eventName === $name);
    }

    protected function assertNoOfficeBroadcast(string $name): void
    {
        Event::assertNotDispatched(OfficeBroadcast::class, fn (OfficeBroadcast $e) => $e->eventName === $name);
    }

    protected function officeBroadcastPayloads(string $name): array
    {
        return Event::dispatched(OfficeBroadcast::class, fn (OfficeBroadcast $e) => $e->eventName === $name)
            ->map(fn ($args) => $args[0]->payload)
            ->values()
            ->all();
    }

    private function agentByCodeCache(?int $id): Agent
    {
        return Agent::query()->findOrFail($id ?: $this->agentByCode()->id);
    }
}
