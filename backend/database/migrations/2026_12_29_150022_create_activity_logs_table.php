<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()
                ->constrained('users', 'id', 'activity_logs_user_fk')
                ->nullOnDelete();
            $table->foreignId('agent_id')->nullable()
                ->constrained('agents', 'id', 'activity_logs_agent_fk')
                ->nullOnDelete();
            $table->foreignId('project_id')->nullable()
                ->constrained('projects', 'id', 'activity_logs_project_fk')
                ->cascadeOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'activity_logs_task_fk')
                ->nullOnDelete();
            $table->string('event', 120)->index('activity_logs_event_idx');
            $table->text('description');
            $table->json('properties')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->index(['project_id', 'created_at'], 'activity_logs_project_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
    }
};
