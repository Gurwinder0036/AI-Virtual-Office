<?php

namespace Tests\Feature;

use App\Jobs\AgentReplyJob;
use App\Jobs\MeetingRunJob;
use App\Models\AiModel;
use App\Models\Approval;
use App\Services\MeetingService;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;

class MeetingsMessagesApprovalsAndAiConfigTest extends FeatureTestCase
{
    public function test_office_layout_positions_events_and_idempotent_movement_completion(): void
    {
        $this->actingCeo();

        $this->getJson('/api/office/layout')
            ->assertOk()
            ->assertJsonStructure(['data' => ['bounds', 'zones', 'workstations', 'meeting_seats', 'break_seats', 'obstacles']]);

        $this->getJson('/api/office/positions')
            ->assertOk()
            ->assertJsonCount(20, 'data');

        $agent = $this->agentByCode('EMP-0006');
        $this->postJson('/api/office/movement-completed', [
            'agent_id' => $agent->id,
            'x' => (float) $agent->position_x,
            'z' => (float) $agent->position_z,
        ])->assertOk()->assertJsonPath('data.agent_id', $agent->id);

        $this->postJson("/api/office/agents/{$agent->id}/move", [
            'target' => 'break',
        ])->assertOk()->assertJsonPath('data.destination_label', 'Break Room');
        $this->assertOfficeBroadcast('agent.movement_started');

        $this->postJson("/api/office/agents/{$agent->id}/move", [
            'target' => 'desk',
        ])->assertOk();

        $this->getJson('/api/office/events?limit=20')->assertOk();
    }

    public function test_meetings_lifecycle_with_mocked_python_engine(): void
    {
        $this->actingCeo();
        $a1 = $this->agentByCode('EMP-0001');
        $a2 = $this->agentByCode('EMP-0006');

        $created = $this->postJson('/api/meetings', [
            'title' => 'Architecture Sync',
            'topic' => 'Align on API contract and caching',
            'participant_ids' => [$a1->id, $a2->id],
            'max_rounds' => 1,
        ]);
        $created->assertCreated()->assertJsonPath('data.status', 'SCHEDULED');
        $meetingId = $created->json('data.id');

        $this->postJson("/api/meetings/{$meetingId}/start")
            ->assertOk()
            ->assertJsonPath('data.status', 'IN_PROGRESS');
        $this->assertOfficeBroadcast('meeting.started');
        Queue::assertPushed(MeetingRunJob::class);

        Http::fake([
            'http://127.0.0.1:8765/v1/meetings/run' => Http::response([
                'turns' => [
                    ['agent_id' => $a1->id, 'speaker_name' => $a1->name, 'role' => $a1->designation, 'content' => 'Let us finalize the API payload.', 'message_type' => 'meeting'],
                    ['agent_id' => $a2->id, 'speaker_name' => $a2->name, 'role' => $a2->designation, 'content' => 'Agreed, endpoints are versioned under /v1.', 'message_type' => 'meeting'],
                ],
                'summary' => 'Team aligned on /v1 API contract.',
                'action_items' => [['title' => 'Document v1 schema', 'description' => 'Update OpenAPI file', 'suggested_assignee_id' => $a2->id]],
                'model_calls' => [],
            ], 200),
        ]);

        $exec = app(MeetingService::class)->executeMeeting($meetingId);
        $this->assertTrue($exec['completed']);
        $ran = \App\Models\Meeting::findOrFail($meetingId);
        $this->assertSame('COMPLETED', $ran->status);
        $this->assertCount(2, $ran->transcript);
        $this->assertOfficeBroadcast('meeting.ended');

        $this->getJson("/api/meetings/{$meetingId}/summary")
            ->assertOk()
            ->assertJsonPath('data.summary', 'Team aligned on /v1 API contract.');
    }

    public function test_ceo_and_internal_messages_dispatch_replies_and_support_read_state(): void
    {
        $this->actingCeo();
        $agentA = $this->agentByCode('EMP-0006');
        $agentB = $this->agentByCode('EMP-0007');

        $sent = $this->postJson('/api/messages', [
            'receiver_agent_id' => $agentA->id,
            'message' => 'Status update on the backend API?',
        ]);
        $sent->assertCreated();
        Queue::assertPushed(AgentReplyJob::class);
        $this->assertOfficeBroadcast('agent.message_received');

        $this->resetFakes();

        // Internal peer info_request triggers AgentReplyJob; self-message is rejected.
        $this->postInternal('/messages', [
            'sender_agent_id' => $agentA->id,
            'receiver_agent_id' => $agentA->id,
            'message' => 'Talking to myself',
        ])->assertStatus(422);

        $peerMsg = $this->postInternal('/messages', [
            'sender_agent_id' => $agentA->id,
            'receiver_agent_id' => $agentB->id,
            'message_type' => 'info_request',
            'message' => 'Can you confirm the UI route path?',
        ]);
        $peerMsg->assertCreated();
        Queue::assertPushed(AgentReplyJob::class);

        $msgId = $peerMsg->json('data.id');
        $this->postJson("/api/messages/{$msgId}/read")->assertOk();
        $this->getJson('/api/conversations')->assertOk();
        $this->postJson('/api/messages/read-all')->assertOk();
    }

    public function test_internal_approval_deduplication_and_ceo_decision(): void
    {
        $agent = $this->agentByCode('EMP-0019');
        $project = $this->makeProject();
        $task = $this->makeInProgressTask($agent, $project);

        $payload = [
            'type' => 'tool_action',
            'title' => 'Push git branch to remote',
            'description' => 'Agent requested git_push.',
            'agent_id' => $agent->id,
            'project_id' => $project->id,
            'task_id' => $task->id,
            'payload' => ['tool_name' => 'git_push', 'api_key' => 'secret-token-should-redact'],
        ];

        $first = $this->postInternal('/approvals', $payload)->assertCreated();
        $second = $this->postInternal('/approvals', $payload)->assertCreated();
        $this->assertSame($first->json('data.id'), $second->json('data.id'));

        $approvalId = $first->json('data.id');
        $stored = Approval::findOrFail($approvalId);
        $this->assertNotSame('secret-token-should-redact', $stored->payload['api_key'] ?? null);

        $this->actingCeo();
        $this->postJson("/api/approvals/{$approvalId}/approve", ['decision_notes' => 'Approved for release'])
            ->assertOk()
            ->assertJsonPath('data.status', 'APPROVED');
    }

    public function test_ai_provider_secrets_are_encrypted_and_never_returned_and_routing_rules_enforced(): void
    {
        $this->actingCeo();

        $saved = $this->postJson('/api/ai/providers', [
            'provider' => 'openai',
            'model_name' => 'gpt-4o-mini',
            'display_name' => 'GPT-4o Mini',
            'api_key' => 'sk-test-secret-key-987654321',
            'is_local' => false,
            'is_enabled' => true,
        ]);
        $saved->assertOk()
            ->assertJsonPath('data.has_api_key', true)
            ->assertJsonMissing(['api_key' => 'sk-test-secret-key-987654321']);

        $this->assertStringNotContainsString('sk-test-secret-key-987654321', $saved->getContent());

        $providers = $this->getJson('/api/ai/providers')->assertOk();
        $this->assertStringNotContainsString('sk-test-secret-key-987654321', $providers->getContent());

        $modelId = $saved->json('data.id');
        $model = AiModel::findOrFail($modelId);
        $this->assertNotSame('sk-test-secret-key-987654321', $model->getRawOriginal('api_key_encrypted'));

        Http::fake([
            'http://127.0.0.1:8765/v1/providers/test' => Http::response([
                'available' => true,
                'provider' => 'openai',
                'model_name' => 'gpt-4o-mini',
                'base_url' => 'https://api.openai.com/v1',
                'latency_ms' => 115,
                'models' => ['gpt-4o-mini'],
                'message' => 'Connected',
            ], 200),
        ]);

        $this->postJson('/api/ai/providers/test', ['id' => $modelId])
            ->assertOk()
            ->assertJsonPath('data.available', true);
        $this->assertTrue((bool) $model->fresh()->is_available);

        // Cannot enable confidential cloud without enabling allow_cloud first.
        $this->postJson('/api/ai/routing', [
            'strategy' => 'cloud_first',
            'allow_cloud' => false,
            'allow_confidential_cloud' => true,
        ])->assertStatus(422);

        $this->postJson('/api/ai/routing', [
            'strategy' => 'cost_optimized',
            'fallback_enabled' => true,
            'allow_cloud' => true,
            'allow_confidential_cloud' => false,
        ])->assertOk()->assertJsonPath('data.strategy', 'cost_optimized');

        $this->getJson('/api/ai/usage')->assertOk();
        $this->getJson('/api/analytics')->assertOk();
        $this->getJson('/api/dashboard')->assertOk()->assertJsonStructure(['data' => ['metrics']]);
    }
}
