<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sender_agent_id')->nullable()
                ->constrained('agents', 'id', 'agent_messages_sender_agent_fk')
                ->nullOnDelete();
            $table->foreignId('sender_user_id')->nullable()
                ->constrained('users', 'id', 'agent_messages_sender_user_fk')
                ->nullOnDelete();
            $table->foreignId('receiver_agent_id')->nullable()
                ->constrained('agents', 'id', 'agent_messages_receiver_agent_fk')
                ->nullOnDelete();
            $table->foreignId('project_id')->nullable()
                ->constrained('projects', 'id', 'agent_messages_project_fk')
                ->cascadeOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'agent_messages_task_fk')
                ->cascadeOnDelete();
            $table->foreignId('meeting_id')->nullable()
                ->constrained('meetings', 'id', 'agent_messages_meeting_fk')
                ->cascadeOnDelete();
            $table->string('message_type', 64)->default('chat');
            $table->string('channel', 120)->nullable();
            $table->longText('message');
            $table->json('metadata')->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->index('channel', 'agent_messages_channel_idx');
            $table->index('project_id', 'agent_messages_project_idx');
            $table->index('task_id', 'agent_messages_task_idx');
            $table->index(['receiver_agent_id', 'is_read'], 'agent_messages_receiver_read_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_messages');
    }
};
