<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Approval extends Model
{
    protected $fillable = [
        'approval_uuid', 'type', 'status', 'requested_by_agent_id',
        'reviewed_by_user_id', 'project_id', 'task_id', 'title', 'description',
        'payload', 'decision_notes', 'decided_at', 'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'decided_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (self $approval): void {
            if (empty($approval->approval_uuid)) {
                $approval->approval_uuid = (string) Str::uuid();
            }
        });
    }

    public function requestedByAgent(): BelongsTo
    {
        return $this->belongsTo(Agent::class, 'requested_by_agent_id');
    }

    public function reviewedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by_user_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }
}
