<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_memories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')
                ->constrained('agents', 'id', 'agent_memories_agent_fk')
                ->cascadeOnDelete();
            $table->foreignId('project_id')->nullable()
                ->constrained('projects', 'id', 'agent_memories_project_fk')
                ->cascadeOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'agent_memories_task_fk')
                ->cascadeOnDelete();
            $table->string('memory_type', 32)->default('episodic');
            $table->string('key', 160);
            $table->longText('content');
            $table->unsignedInteger('importance')->default(1);
            $table->json('metadata')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index(['agent_id', 'memory_type'], 'agent_memories_agent_type_idx');
            $table->index('key', 'agent_memories_key_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_memories');
    }
};
