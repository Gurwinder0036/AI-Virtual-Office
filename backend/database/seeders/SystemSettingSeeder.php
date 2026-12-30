<?php

namespace Database\Seeders;

use App\Models\SystemSetting;
use Database\Seeders\Support\OfficeLayout;
use Illuminate\Database\Seeder;

class SystemSettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'ai.routing_strategy', 'value' => 'local_first', 'type' => 'string', 'is_public' => true],
            ['key' => 'ai.fallback_enabled', 'value' => '1', 'type' => 'boolean', 'is_public' => true],
            ['key' => 'ai.allow_cloud', 'value' => '0', 'type' => 'boolean', 'is_public' => true],
            ['key' => 'ai.allow_confidential_cloud', 'value' => '0', 'type' => 'boolean', 'is_public' => true],
            ['key' => 'ai.ollama_base_url', 'value' => env('OLLAMA_BASE_URL', 'http://127.0.0.1:11434'), 'type' => 'string', 'is_public' => true],
            ['key' => 'office.bounds', 'value' => json_encode(OfficeLayout::BOUNDS), 'type' => 'json', 'is_public' => true],
        ];

        foreach ($settings as $setting) {
            SystemSetting::updateOrCreate(['key' => $setting['key']], $setting);
        }
    }
}
