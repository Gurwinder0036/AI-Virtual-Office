<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AiModel extends Model
{
    protected $fillable = [
        'provider', 'model_name', 'display_name', 'base_url', 'api_key_encrypted',
        'is_local', 'is_enabled', 'is_available', 'supports_tools',
        'input_cost_per_1m', 'output_cost_per_1m', 'timeout_seconds',
        'last_tested_at', 'metadata',
    ];

    protected $hidden = [
        'api_key_encrypted',
    ];

    protected function casts(): array
    {
        return [
            'is_local' => 'boolean',
            'is_enabled' => 'boolean',
            'is_available' => 'boolean',
            'supports_tools' => 'boolean',
            'input_cost_per_1m' => 'decimal:6',
            'output_cost_per_1m' => 'decimal:6',
            'timeout_seconds' => 'integer',
            'last_tested_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    public function agentModels(): HasMany
    {
        return $this->hasMany(AgentModel::class);
    }

    public function agents(): BelongsToMany
    {
        return $this->belongsToMany(Agent::class, 'agent_models')
            ->withPivot(['priority', 'is_primary', 'routing_policy'])
            ->withTimestamps();
    }
}
