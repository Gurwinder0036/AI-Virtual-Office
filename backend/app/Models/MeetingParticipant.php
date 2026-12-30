<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MeetingParticipant extends Model
{
    protected $fillable = [
        'meeting_id', 'agent_id', 'seat_location_id', 'role', 'status', 'position',
    ];

    protected function casts(): array
    {
        return ['position' => 'array'];
    }

    public function meeting(): BelongsTo
    {
        return $this->belongsTo(Meeting::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function seatLocation(): BelongsTo
    {
        return $this->belongsTo(OfficeLocation::class, 'seat_location_id');
    }
}
