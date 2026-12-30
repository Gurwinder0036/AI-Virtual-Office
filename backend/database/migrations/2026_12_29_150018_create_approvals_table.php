<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('approvals', function (Blueprint $table) {
            $table->id();
            $table->uuid('approval_uuid')->unique('approvals_uuid_unique');
            $table->string('type', 64);
            $table->string('status', 32)->default('PENDING');
            $table->foreignId('requested_by_agent_id')->nullable()
                ->constrained('agents', 'id', 'approvals_requested_agent_fk')
                ->nullOnDelete();
            $table->foreignId('reviewed_by_user_id')->nullable()
                ->constrained('users', 'id', 'approvals_reviewed_by_fk')
                ->nullOnDelete();
            $table->foreignId('project_id')->nullable()
                ->constrained('projects', 'id', 'approvals_project_fk')
                ->cascadeOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'approvals_task_fk')
                ->nullOnDelete();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->json('payload')->nullable();
            $table->text('decision_notes')->nullable();
            $table->timestamp('decided_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'type'], 'approvals_status_type_idx');
            $table->index('project_id', 'approvals_project_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('approvals');
    }
};
