<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isCeo(): bool
    {
        return strtolower((string) $this->role) === 'ceo';
    }

    public function isAdministrator(): bool
    {
        return in_array(strtolower((string) $this->role), ['administrator', 'admin'], true);
    }

    public function hasAnyRole(array $roles): bool
    {
        $role = strtolower((string) $this->role);
        if ($role === 'admin') {
            $role = 'administrator';
        }

        return in_array($role, array_map('strtolower', $roles), true);
    }
}
