<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            DepartmentSeeder::class,
            AiModelSeeder::class,
            SystemSettingSeeder::class,
            UserSeeder::class,
            OfficeLocationSeeder::class,
            AgentSeeder::class,
        ]);
    }
}
