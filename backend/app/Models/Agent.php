<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Agent extends Model
{
    protected $fillable = [
        'employee_code', 'name', 'avatar', 'designation', 'department_id',
        'description', 'system_prompt', 'personality', 'memory_config',
        'work_schedule', 'preferred_model', 'routing_policy', 'allowed_cloud',
        'max_concurrent_tasks', 'status', 'is_online', 'runtime_state',
        'current_activity', 'performance_metrics', 'office_location_id',
        'position_x', 'position_z', 'destination_x', 'destination_z',
        'animation_state', 'movement_destination', 'last_seen_at', 'hired_at',
    ];

    protected function casts(): array
    {
        return [
            'personality' => 'array',
            'memory_config' => 'array',
            'work_schedule' => 'array',
            'allowed_cloud' => 'boolean',
            'max_concurrent_tasks' => 'integer',
            'is_online' => 'boolean',
            'performance_metrics' => 'array',
            'position_x' => 'float',
            'position_z' => 'float',
            'destination_x' => 'float',
            'destination_z' => 'float',
            'last_seen_at' => 'datetime',
            'hired_at' => 'datetime',
        ];
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function officeLocation(): BelongsTo
    {
        return $this->belongsTo(OfficeLocation::class, 'office_location_id');
    }

    public function skills(): HasMany
    {
        return $this->hasMany(AgentSkill::class);
    }

    public function tools(): HasMany
    {
        return $this->hasMany(AgentTool::class);
    }

    public function agentModels(): HasMany
    {
        return $this->hasMany(AgentModel::class);
    }

    public function aiModels(): BelongsToMany
    {
        return $this->belongsToMany(AiModel::class, 'agent_models')
            ->withPivot(['priority', 'is_primary', 'routing_policy'])
            ->withTimestamps();
    }

    public function models(): BelongsToMany
    {
        return $this->aiModels();
    }

    public function assignedTasks(): HasMany
    {
        return $this->hasMany(Task::class, 'assigned_agent_id');
    }

    public function reviewedTasks(): HasMany
    {
        return $this->hasMany(Task::class, 'reviewed_by_agent_id');
    }

    public function managedProjects(): HasMany
    {
        return $this->hasMany(Project::class, 'assigned_manager_id');
    }

    public function sentMessages(): HasMany
    {
        return $this->hasMany(AgentMessage::class, 'sender_agent_id');
    }

    public function receivedMessages(): HasMany
    {
        return $this->hasMany(AgentMessage::class, 'receiver_agent_id');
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

    public function meetingParticipants(): HasMany
    {
        return $this->hasMany(MeetingParticipant::class);
    }

    public function meetings(): BelongsToMany
    {
        return $this->belongsToMany(Meeting::class, 'meeting_participants')
            ->withPivot(['seat_location_id', 'role', 'status', 'position'])
            ->withTimestamps();
    }

    public function approvalsRequested(): HasMany
    {
        return $this->hasMany(Approval::class, 'requested_by_agent_id');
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

    public function taskTransitions(): HasMany
    {
        return $this->hasMany(TaskTransition::class, 'actor_agent_id');
    }

    /** Convenience helpers for API serializers. */
    public function skillNames(): array
    {
        return $this->skills->pluck('skill')->all();
    }

    public function allowedToolNames(): array
    {
        return $this->tools->where('is_allowed', true)->pluck('tool_name')->all();
    }

    public function getAllowedToolsAttribute(): array
    {
        return $this->allowedToolNames();
    }

    public function getSkillNamesAttribute(): array
    {
        return $this->skillNames();
    }

    /** Snake-case aliases for callers that use raw column-style names. */
    public function office_location(): BelongsTo
    {
        return $this->officeLocation();
    }

    public function assigned_tasks(): HasMany
    {
        return $this->assignedTasks();
    }
}
