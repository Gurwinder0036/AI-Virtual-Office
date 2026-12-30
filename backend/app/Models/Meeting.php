<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Meeting extends Model
{
    protected $fillable = [
        'title', 'topic', 'room_location_id', 'project_id', 'created_by_user_id',
        'status', 'started_at', 'ended_at', 'transcript', 'summary',
        'action_items', 'settings',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
            'transcript' => 'array',
            'action_items' => 'array',
            'settings' => 'array',
        ];
    }

    public function roomLocation(): BelongsTo
    {
        return $this->belongsTo(OfficeLocation::class, 'room_location_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    public function participants(): BelongsToMany
    {
        return $this->belongsToMany(Agent::class, 'meeting_participants')
            ->withPivot(['seat_location_id', 'role', 'status', 'position'])
            ->withTimestamps();
    }

    public function participantRecords(): HasMany
    {
        return $this->hasMany(MeetingParticipant::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(AgentMessage::class);
    }
}
