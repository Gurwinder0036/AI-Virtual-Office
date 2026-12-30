<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_skills', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')
                ->constrained('agents', 'id', 'agent_skills_agent_fk')
                ->cascadeOnDelete();
            $table->string('skill', 120);
            $table->unsignedTinyInteger('level')->default(5);
            $table->timestamps();

            $table->unique(['agent_id', 'skill'], 'agent_skills_agent_skill_uniq');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_skills');
    }
};
