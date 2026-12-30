<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OfficeLocation extends Model
{
    protected $fillable = [
        'code', 'name', 'type', 'zone_code', 'department_id', 'parent_id',
        'x', 'z', 'rotation', 'width', 'depth', 'is_obstacle', 'capacity',
        'metadata', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'x' => 'float',
            'z' => 'float',
            'rotation' => 'float',
            'width' => 'float',
            'depth' => 'float',
            'is_obstacle' => 'boolean',
            'capacity' => 'integer',
            'metadata' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    public function agents(): HasMany
    {
        return $this->hasMany(Agent::class, 'office_location_id');
    }

    public function meetings(): HasMany
    {
        return $this->hasMany(Meeting::class, 'room_location_id');
    }

    public function meetingParticipants(): HasMany
    {
        return $this->hasMany(MeetingParticipant::class, 'seat_location_id');
    }
}
