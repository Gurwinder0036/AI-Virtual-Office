<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SystemSetting extends Model
{
    protected $fillable = ['key', 'value', 'type', 'is_public', 'updated_by_user_id'];

    protected function casts(): array
    {
        return ['is_public' => 'boolean'];
    }

    public function updatedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by_user_id');
    }

    /** Decode JSON settings safely; other types return the raw string value. */
    public function decodedValue(): mixed
    {
        if ($this->type === 'json') {
            return json_decode((string) $this->value, true);
        }
        if ($this->type === 'boolean') {
            return in_array(strtolower((string) $this->value), ['1', 'true', 'yes', 'on'], true);
        }

        return $this->value;
    }
}
