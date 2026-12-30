<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('office_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->nullable()
                ->constrained('agents', 'id', 'office_events_agent_fk')
                ->nullOnDelete();
            $table->foreignId('project_id')->nullable()
                ->constrained('projects', 'id', 'office_events_project_fk')
                ->cascadeOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'office_events_task_fk')
                ->nullOnDelete();
            $table->string('event_type', 80)->index('office_events_event_type_idx');
            $table->string('animation_state', 32)->nullable();
            $table->float('from_x')->nullable();
            $table->float('from_z')->nullable();
            $table->float('to_x')->nullable();
            $table->float('to_z')->nullable();
            $table->json('position')->nullable();
            $table->json('payload')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('office_events');
    }
};
