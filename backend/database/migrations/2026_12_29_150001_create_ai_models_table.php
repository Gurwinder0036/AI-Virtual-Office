<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_models', function (Blueprint $table) {
            $table->id();
            $table->string('provider', 64);
            $table->string('model_name', 128);
            $table->string('display_name', 160)->nullable();
            $table->string('base_url', 255)->nullable();
            $table->text('api_key_encrypted')->nullable();
            $table->boolean('is_local')->default(false);
            $table->boolean('is_enabled')->default(true);
            $table->boolean('is_available')->default(false);
            $table->boolean('supports_tools')->default(true);
            $table->decimal('input_cost_per_1m', 12, 6)->default(0);
            $table->decimal('output_cost_per_1m', 12, 6)->default(0);
            $table->unsignedInteger('timeout_seconds')->default(120);
            $table->timestamp('last_tested_at')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->unique(['provider', 'model_name', 'base_url'], 'ai_models_provider_model_url_uniq');
            $table->index(['is_enabled', 'is_local'], 'ai_models_enabled_local_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_models');
    }
};
