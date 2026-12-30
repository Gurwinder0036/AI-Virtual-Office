<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('system_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 160)->unique('system_settings_key_unique');
            $table->longText('value')->nullable();
            $table->string('type', 32)->default('string');
            $table->boolean('is_public')->default(false);
            $table->foreignId('updated_by_user_id')->nullable()
                ->constrained('users', 'id', 'system_settings_updated_by_fk')
                ->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('system_settings');
    }
};
