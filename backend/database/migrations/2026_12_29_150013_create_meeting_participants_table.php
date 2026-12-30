<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meeting_participants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('meeting_id')
                ->constrained('meetings', 'id', 'meeting_participants_meeting_fk')
                ->cascadeOnDelete();
            $table->foreignId('agent_id')
                ->constrained('agents', 'id', 'meeting_participants_agent_fk')
                ->cascadeOnDelete();
            $table->foreignId('seat_location_id')->nullable()
                ->constrained('office_locations', 'id', 'meeting_participants_seat_fk')
                ->nullOnDelete();
            $table->string('role', 64)->default('participant');
            $table->string('status', 32)->default('invited');
            $table->json('position')->nullable();
            $table->timestamps();

            $table->unique(['meeting_id', 'agent_id'], 'meeting_participants_pair_uniq');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meeting_participants');
    }
};
