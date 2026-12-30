<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = [
            [
                'name' => 'Chief Executive Officer',
                'email' => env('CEO_DEFAULT_EMAIL', 'ceo@example.com'),
                'password' => env('CEO_DEFAULT_PASSWORD', 'CeoLocal!2026'),
                'role' => 'ceo',
            ],
            [
                'name' => 'Administrator',
                'email' => env('ADMIN_DEFAULT_EMAIL', 'admin@example.com'),
                'password' => env('ADMIN_DEFAULT_PASSWORD', 'AdminLocal!2026'),
                'role' => 'administrator',
            ],
        ];

        foreach ($accounts as $account) {
            $user = User::firstOrCreate(
                ['email' => $account['email']],
                ['name' => $account['name'], 'password' => $account['password']]
            );

            // Assign role directly so seeding works regardless of User::$fillable changes.
            if ($user->role !== $account['role']) {
                $user->role = $account['role'];
                $user->save();
            }
        }
    }
}
