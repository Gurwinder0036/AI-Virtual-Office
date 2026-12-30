<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Task extends Model
{
    protected $fillable = [
        'task_code', 'project_id', 'parent_id', 'title', 'description',
        'instructions', 'deliverable_spec', 'priority', 'complexity', 'status',
        'assigned_agent_id', 'created_by_user_id', 'reviewed_by_agent_id',
        'deadline', 'started_at', 'completed_at', 'progress', 'output',
        'deliverables', 'result_summary', 'review_notes', 'error_message',
        'retry_count', 'max_retries', 'approval_required', 'metadata',
    ];

    protected function casts(): array
    {
        return [
            'deadline' => 'datetime',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
            'progress' => 'integer',
            'output' => 'array',
            'deliverables' => 'array',
            'retry_count' => 'integer',
            'max_retries' => 'integer',
            'approval_required' => 'boolean',
            'metadata' => 'array',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    public function assignedAgent(): BelongsTo
    {
        return $this->belongsTo(Agent::class, 'assigned_agent_id');
    }

    public function createdByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    public function reviewedByAgent(): BelongsTo
    {
        return $this->belongsTo(Agent::class, 'reviewed_by_agent_id');
    }

    /** Prerequisite tasks that must complete before this task (via task_dependencies.task_id). */
    public function dependencies(): BelongsToMany
    {
        return $this->belongsToMany(self::class, 'task_dependencies', 'task_id', 'depends_on_task_id')
            ->withTimestamps();
    }

    /** Raw rows for this task's prerequisite links. */
    public function dependencyRecords(): HasMany
    {
        return $this->hasMany(TaskDependency::class, 'task_id');
    }

    /** Tasks that depend on this task (via task_dependencies.depends_on_task_id). */
    public function dependents(): BelongsToMany
    {
        return $this->belongsToMany(self::class, 'task_dependencies', 'depends_on_task_id', 'task_id')
            ->withTimestamps();
    }

    public function dependentRecords(): HasMany
    {
        return $this->hasMany(TaskDependency::class, 'depends_on_task_id');
    }

    public function dependencyIds(): array
    {
        return $this->dependencyRecords()->pluck('depends_on_task_id')->map(fn ($id) => (int) $id)->all();
    }

    public function getDependencyIdsAttribute(): array
    {
        return $this->dependencyIds();
    }

    public function transitions(): HasMany
    {
        return $this->hasMany(TaskTransition::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(AgentMessage::class);
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(AgentSession::class);
    }

    public function memories(): HasMany
    {
        return $this->hasMany(AgentMemory::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(OfficeEvent::class);
    }

    public function approvals(): HasMany
    {
        return $this->hasMany(Approval::class);
    }

    public function toolExecutions(): HasMany
    {
        return $this->hasMany(ToolExecution::class);
    }

    public function modelUsages(): HasMany
    {
        return $this->hasMany(ModelUsage::class);
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(ProjectAttachment::class);
    }

    public function assigned_agent(): BelongsTo
    {
        return $this->assignedAgent();
    }
}
