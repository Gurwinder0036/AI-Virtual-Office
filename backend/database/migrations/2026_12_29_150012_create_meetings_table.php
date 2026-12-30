<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meetings', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->longText('topic');
            $table->foreignId('room_location_id')->nullable()
                ->constrained('office_locations', 'id', 'meetings_room_fk')
                ->nullOnDelete();
            $table->foreignId('project_id')->nullable()
                ->constrained('projects', 'id', 'meetings_project_fk')
                ->cascadeOnDelete();
            $table->foreignId('created_by_user_id')->nullable()
                ->constrained('users', 'id', 'meetings_created_by_fk')
                ->nullOnDelete();
            $table->string('status', 32)->default('SCHEDULED');
            $table->timestamp('started_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->json('transcript')->nullable();
            $table->longText('summary')->nullable();
            $table->json('action_items')->nullable();
            $table->json('settings')->nullable();
            $table->timestamps();

            $table->index('status', 'meetings_status_idx');
            $table->index('project_id', 'meetings_project_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meetings');
    }
};
