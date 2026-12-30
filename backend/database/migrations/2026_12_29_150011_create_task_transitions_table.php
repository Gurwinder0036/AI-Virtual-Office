<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('task_transitions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('task_id')
                ->constrained('tasks', 'id', 'task_transitions_task_fk')
                ->cascadeOnDelete();
            $table->string('from_status', 32)->nullable();
            $table->string('to_status', 32);
            $table->foreignId('actor_user_id')->nullable()
                ->constrained('users', 'id', 'task_transitions_actor_user_fk')
                ->nullOnDelete();
            $table->foreignId('actor_agent_id')->nullable()
                ->constrained('agents', 'id', 'task_transitions_actor_agent_fk')
                ->nullOnDelete();
            $table->text('note')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index('task_id', 'task_transitions_task_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('task_transitions');
    }
};
