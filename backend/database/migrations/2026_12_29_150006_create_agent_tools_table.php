<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_tools', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')
                ->constrained('agents', 'id', 'agent_tools_agent_fk')
                ->cascadeOnDelete();
            $table->string('tool_name', 120);
            $table->boolean('is_allowed')->default(true);
            $table->json('config')->nullable();
            $table->timestamps();

            $table->unique(['agent_id', 'tool_name'], 'agent_tools_agent_tool_uniq');
            $table->index('is_allowed', 'agent_tools_allowed_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_tools');
    }
};
