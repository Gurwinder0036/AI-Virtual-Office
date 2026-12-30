<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class AgentSession extends Model
{
    protected $fillable = [
        'session_uuid', 'agent_id', 'task_id', 'status', 'model_provider',
        'model_name', 'workspace_path', 'started_at', 'ended_at',
        'last_heartbeat_at', 'metadata',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
            'last_heartbeat_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (self $session): void {
            if (empty($session->session_uuid)) {
                $session->session_uuid = (string) Str::uuid();
            }
        });
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    public function toolExecutions(): HasMany
    {
        return $this->hasMany(ToolExecution::class, 'session_id');
    }

    public function modelUsages(): HasMany
    {
        return $this->hasMany(ModelUsage::class, 'session_id');
    }
}
