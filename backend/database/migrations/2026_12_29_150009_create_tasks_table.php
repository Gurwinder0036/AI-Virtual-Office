<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->string('task_code', 64)->unique('tasks_code_unique');
            $table->foreignId('project_id')
                ->constrained('projects', 'id', 'tasks_project_fk')
                ->cascadeOnDelete();
            $table->foreignId('parent_id')->nullable()
                ->constrained('tasks', 'id', 'tasks_parent_fk')
                ->nullOnDelete();
            $table->string('title', 255);
            $table->longText('description')->nullable();
            $table->longText('instructions')->nullable();
            $table->text('deliverable_spec')->nullable();
            $table->string('priority', 32)->default('medium');
            $table->string('complexity', 32)->default('medium');
            $table->string('status', 32)->default('CREATED');
            $table->foreignId('assigned_agent_id')->nullable()
                ->constrained('agents', 'id', 'tasks_assigned_agent_fk')
                ->nullOnDelete();
            $table->foreignId('created_by_user_id')->nullable()
                ->constrained('users', 'id', 'tasks_created_by_fk')
                ->nullOnDelete();
            $table->foreignId('reviewed_by_agent_id')->nullable()
                ->constrained('agents', 'id', 'tasks_reviewed_by_fk')
                ->nullOnDelete();
            $table->timestamp('deadline')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->unsignedTinyInteger('progress')->default(0);
            $table->json('output')->nullable();
            $table->json('deliverables')->nullable();
            $table->longText('result_summary')->nullable();
            $table->text('review_notes')->nullable();
            $table->text('error_message')->nullable();
            $table->unsignedInteger('retry_count')->default(0);
            $table->unsignedInteger('max_retries')->default(2);
            $table->boolean('approval_required')->default(false);
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index(['status', 'project_id'], 'tasks_status_project_idx');
            $table->index(['assigned_agent_id', 'status'], 'tasks_agent_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
