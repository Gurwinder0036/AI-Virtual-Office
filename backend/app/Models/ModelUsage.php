<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ModelUsage extends Model
{
    protected $table = 'model_usage';

    protected $fillable = [
        'agent_id', 'task_id', 'session_id', 'project_id', 'provider',
        'model_name', 'routing_policy', 'is_local', 'prompt_tokens',
        'completion_tokens', 'total_tokens', 'estimated_cost', 'latency_ms',
        'status', 'error_message',
    ];

    protected function casts(): array
    {
        return [
            'is_local' => 'boolean',
            'prompt_tokens' => 'integer',
            'completion_tokens' => 'integer',
            'total_tokens' => 'integer',
            'estimated_cost' => 'decimal:6',
            'latency_ms' => 'integer',
        ];
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(AgentSession::class, 'session_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
