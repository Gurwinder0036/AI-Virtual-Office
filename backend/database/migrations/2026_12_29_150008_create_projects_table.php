<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('project_code', 64)->unique('projects_code_unique');
            $table->string('name', 200);
            $table->longText('description');
            $table->longText('objective')->nullable();
            $table->string('priority', 32)->default('medium');
            $table->timestamp('deadline')->nullable();
            $table->string('status', 32)->default('DRAFT');
            $table->foreignId('assigned_manager_id')->nullable()
                ->constrained('agents', 'id', 'projects_manager_fk')
                ->nullOnDelete();
            $table->foreignId('created_by')->nullable()
                ->constrained('users', 'id', 'projects_created_by_fk')
                ->nullOnDelete();
            $table->timestamp('start_date')->nullable();
            $table->timestamp('completion_date')->nullable();
            $table->boolean('requires_approval')->default(true);
            $table->boolean('allow_cloud')->default(false);
            $table->boolean('allow_confidential_cloud')->default(false);
            $table->string('data_classification', 32)->default('internal');
            $table->json('plan')->nullable();
            $table->longText('final_report')->nullable();
            $table->json('deliverables')->nullable();
            $table->json('settings')->nullable();
            $table->timestamps();

            $table->index('status', 'projects_status_idx');
            $table->index('priority', 'projects_priority_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
