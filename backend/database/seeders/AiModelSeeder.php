<?php

namespace Database\Seeders;

use App\Models\AiModel;
use Illuminate\Database\Seeder;

class AiModelSeeder extends Seeder
{
    public function run(): void
    {
        $baseUrl = env('OLLAMA_BASE_URL', 'http://127.0.0.1:11434');
        $modelName = 'llama3.2:3b';

        AiModel::updateOrCreate(
            ['provider' => 'ollama', 'model_name' => $modelName, 'base_url' => $baseUrl],
            [
                'display_name' => 'Llama 3.2 3B (Local)',
                'is_local' => true,
                'is_enabled' => true,
                'is_available' => true,
                'supports_tools' => true,
                'input_cost_per_1m' => 0,
                'output_cost_per_1m' => 0,
                'timeout_seconds' => 180,
                'metadata' => ['default' => true, 'description' => 'Local Ollama model used for all seeded employees by default.'],
            ]
        );
    }
}
