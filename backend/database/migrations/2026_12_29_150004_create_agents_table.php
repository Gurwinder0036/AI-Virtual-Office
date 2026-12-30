<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agents', function (Blueprint $table) {
            $table->id();
            $table->string('employee_code', 32)->unique('agents_employee_code_unique');
            $table->string('name', 120);
            $table->string('avatar', 64)->default('avatar-1');
            $table->string('designation', 160);
            $table->foreignId('department_id')
                ->constrained('departments', 'id', 'agents_department_fk')
                ->restrictOnDelete();
            $table->text('description')->nullable();
            $table->longText('system_prompt');
            $table->json('personality')->nullable();
            $table->json('memory_config')->nullable();
            $table->json('work_schedule')->nullable();
            $table->string('preferred_model', 128)->nullable();
            $table->string('routing_policy', 64)->default('local_first');
            $table->boolean('allowed_cloud')->default(false);
            $table->unsignedInteger('max_concurrent_tasks')->default(1);
            $table->string('status', 32)->default('IDLE');
            $table->boolean('is_online')->default(true);
            $table->string('runtime_state', 32)->default('running');
            $table->string('current_activity', 255)->nullable();
            $table->json('performance_metrics')->nullable();
            $table->foreignId('office_location_id')->nullable()
                ->constrained('office_locations', 'id', 'agents_office_location_fk')
                ->nullOnDelete();
            $table->float('position_x')->default(0);
            $table->float('position_z')->default(0);
            $table->float('destination_x')->nullable();
            $table->float('destination_z')->nullable();
            $table->string('animation_state', 32)->default('IDLE');
            $table->string('movement_destination', 120)->nullable();
            $table->timestamp('last_seen_at')->nullable();
            $table->timestamp('hired_at')->nullable();
            $table->timestamps();

            $table->index('status', 'agents_status_idx');
            $table->index('department_id', 'agents_department_idx');
            $table->index('is_online', 'agents_is_online_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agents');
    }
};
