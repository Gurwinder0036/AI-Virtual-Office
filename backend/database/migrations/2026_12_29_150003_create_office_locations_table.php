<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('office_locations', function (Blueprint $table) {
            $table->id();
            $table->string('code', 120)->unique('office_locations_code_unique');
            $table->string('name', 160);
            $table->string('type', 32);
            $table->string('zone_code', 64);
            $table->foreignId('department_id')->nullable()
                ->constrained('departments', 'id', 'office_locations_dept_fk')
                ->nullOnDelete();
            $table->foreignId('parent_id')->nullable()
                ->constrained('office_locations', 'id', 'office_locations_parent_fk')
                ->nullOnDelete();
            $table->float('x');
            $table->float('z');
            $table->float('rotation')->default(0);
            $table->float('width')->default(2);
            $table->float('depth')->default(2);
            $table->boolean('is_obstacle')->default(false);
            $table->unsignedInteger('capacity')->default(1);
            $table->json('metadata')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['type', 'zone_code'], 'office_locations_type_zone_idx');
            $table->index('is_obstacle', 'office_locations_obstacle_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('office_locations');
    }
};
