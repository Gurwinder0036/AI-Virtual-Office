<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120)->unique('departments_name_unique');
            $table->string('slug', 120)->unique('departments_slug_unique');
            $table->string('code', 64)->unique('departments_code_unique');
            $table->text('description')->nullable();
            $table->string('zone_code', 64)->nullable();
            $table->string('color', 32)->default('#6366f1');
            $table->string('icon', 64)->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index('is_active', 'departments_active_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('departments');
    }
};
