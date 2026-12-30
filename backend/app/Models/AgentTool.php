<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AgentTool extends Model
{
    protected $fillable = ['agent_id', 'tool_name', 'is_allowed', 'config'];

    protected function casts(): array
    {
        return [
            'is_allowed' => 'boolean',
            'config' => 'array',
        ];
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }
}
