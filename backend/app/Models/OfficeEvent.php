<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OfficeEvent extends Model
{
    protected $fillable = [
        'agent_id', 'project_id', 'task_id', 'event_type', 'animation_state',
        'from_x', 'from_z', 'to_x', 'to_z', 'position', 'payload',
    ];

    protected function casts(): array
    {
        return [
            'from_x' => 'float',
            'from_z' => 'float',
            'to_x' => 'float',
            'to_z' => 'float',
            'position' => 'array',
            'payload' => 'array',
        ];
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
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
