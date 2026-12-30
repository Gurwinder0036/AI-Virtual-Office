<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('model_usage', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->nullable()
                ->constrained('agents', 'id', 'model_usage_agent_fk')
                ->nullOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'model_usage_task_fk')
                ->nullOnDelete();
            $table->foreignId('session_id')->nullable()
                ->constrained('agent_sessions', 'id', 'model_usage_session_fk')
                ->nullOnDelete();
            $table->foreignId('project_id')->nullable()
                ->constrained('projects', 'id', 'model_usage_project_fk')
                ->cascadeOnDelete();
            $table->string('provider', 64);
            $table->string('model_name', 128);
            $table->string('routing_policy', 64)->nullable();
            $table->boolean('is_local')->default(false);
            $table->unsignedInteger('prompt_tokens')->default(0);
            $table->unsignedInteger('completion_tokens')->default(0);
            $table->unsignedInteger('total_tokens')->default(0);
            $table->decimal('estimated_cost', 14, 6)->default(0);
            $table->unsignedInteger('latency_ms')->nullable();
            $table->string('status', 32)->default('success');
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->index(['provider', 'model_name'], 'model_usage_provider_model_idx');
            $table->index('project_id', 'model_usage_project_idx');
            $table->index(['agent_id', 'created_at'], 'model_usage_agent_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('model_usage');
    }
};
