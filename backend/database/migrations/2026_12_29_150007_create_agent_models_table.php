<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_models', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')
                ->constrained('agents', 'id', 'agent_models_agent_fk')
                ->cascadeOnDelete();
            $table->foreignId('ai_model_id')
                ->constrained('ai_models', 'id', 'agent_models_ai_model_fk')
                ->cascadeOnDelete();
            $table->integer('priority')->default(0);
            $table->boolean('is_primary')->default(false);
            $table->string('routing_policy', 64)->nullable();
            $table->timestamps();

            $table->unique(['agent_id', 'ai_model_id'], 'agent_models_agent_model_uniq');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_models');
    }
};
