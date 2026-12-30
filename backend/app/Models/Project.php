<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    protected $fillable = [
        'project_code', 'name', 'description', 'objective', 'priority',
        'deadline', 'status', 'assigned_manager_id', 'created_by',
        'start_date', 'completion_date', 'requires_approval', 'allow_cloud',
        'allow_confidential_cloud', 'data_classification', 'plan',
        'final_report', 'deliverables', 'settings',
    ];

    protected function casts(): array
    {
        return [
            'deadline' => 'datetime',
            'start_date' => 'datetime',
            'completion_date' => 'datetime',
            'requires_approval' => 'boolean',
            'allow_cloud' => 'boolean',
            'allow_confidential_cloud' => 'boolean',
            'plan' => 'array',
            'deliverables' => 'array',
            'settings' => 'array',
        ];
    }

    public function assignedManager(): BelongsTo
    {
        return $this->belongsTo(Agent::class, 'assigned_manager_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    public function meetings(): HasMany
    {
        return $this->hasMany(Meeting::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(AgentMessage::class);
    }

    public function memories(): HasMany
    {
        return $this->hasMany(AgentMemory::class);
    }

    public function approvals(): HasMany
    {
        return $this->hasMany(Approval::class);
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

    public function officeEvents(): HasMany
    {
        return $this->hasMany(OfficeEvent::class);
    }

    public function manager(): BelongsTo
    {
        return $this->assignedManager();
    }

    public function assigned_manager(): BelongsTo
    {
        return $this->assignedManager();
    }
}
