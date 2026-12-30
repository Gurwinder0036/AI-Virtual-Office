<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')
                ->constrained('projects', 'id', 'project_attachments_project_fk')
                ->cascadeOnDelete();
            $table->foreignId('task_id')->nullable()
                ->constrained('tasks', 'id', 'project_attachments_task_fk')
                ->cascadeOnDelete();
            $table->foreignId('uploaded_by_user_id')->nullable()
                ->constrained('users', 'id', 'project_attachments_uploaded_by_fk')
                ->nullOnDelete();
            $table->string('original_name', 255);
            $table->string('stored_path', 500);
            $table->string('mime_type', 120);
            $table->unsignedBigInteger('size');
            $table->string('sha256', 64);
            $table->timestamps();

            $table->index('project_id', 'project_attachments_project_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_attachments');
    }
};
