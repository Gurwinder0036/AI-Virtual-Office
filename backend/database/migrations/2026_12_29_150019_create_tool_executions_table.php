<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tool_executions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')
                ->constrained('agents', 'id', 'tool_executions_agent_fk')
                ->cascadeOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'tool_executions_task_fk')
                ->nullOnDelete();
            $table->foreignId('session_id')->nullable()
                ->constrained('agent_sessions', 'id', 'tool_executions_session_fk')
                ->nullOnDelete();
            $table->string('tool_name', 120);
            $table->json('arguments')->nullable();
            $table->string('status', 32)->default('PENDING');
            $table->text('result_summary')->nullable();
            $table->json('output_files')->nullable();
            $table->integer('exit_code')->nullable();
            $table->unsignedInteger('duration_ms')->nullable();
            $table->boolean('requires_approval')->default(false);
            $table->foreignId('approved_by_user_id')->nullable()
                ->constrained('users', 'id', 'tool_executions_approved_by_fk')
                ->nullOnDelete();
            $table->text('error_message')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['agent_id', 'status'], 'tool_executions_agent_status_idx');
            $table->index('tool_name', 'tool_executions_tool_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tool_executions');
    }
};
