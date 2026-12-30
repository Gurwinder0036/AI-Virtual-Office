<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_sessions', function (Blueprint $table) {
            $table->id();
            $table->uuid('session_uuid')->unique('agent_sessions_uuid_unique');
            $table->foreignId('agent_id')
                ->constrained('agents', 'id', 'agent_sessions_agent_fk')
                ->cascadeOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'agent_sessions_task_fk')
                ->nullOnDelete();
            $table->string('status', 32)->default('running');
            $table->string('model_provider', 64)->nullable();
            $table->string('model_name', 128)->nullable();
            $table->string('workspace_path', 500)->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->timestamp('last_heartbeat_at')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index(['agent_id', 'status'], 'agent_sessions_agent_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_sessions');
    }
};
