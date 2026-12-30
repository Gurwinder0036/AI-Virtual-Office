<?php

return [
    'ai_engine_url' => env('AI_ENGINE_URL', 'http://127.0.0.1:8765'),
    'ai_engine_timeout' => (int) env('AI_ENGINE_TIMEOUT', 300),
    'internal_token' => env('INTERNAL_API_TOKEN', 'local-internal-token'),
    'workspace_root' => env('WORKSPACE_ROOT', realpath(base_path('../storage')) ?: base_path('../storage')),
    'ollama_base_url' => env('OLLAMA_BASE_URL', 'http://127.0.0.1:11434'),
    'ollama_model' => env('OLLAMA_MODEL', 'llama3.2:3b'),
    'php_binary' => env('PHP_BINARY', PHP_BINARY),
    'max_agent_concurrency' => (int) env('MAX_AGENT_CONCURRENCY', 2),
    'session_stale_seconds' => (int) env('SESSION_STALE_SECONDS', 420),
    'movement_speed' => (float) env('AVATAR_WALK_SPEED', 4.5),
    'max_upload_kb' => (int) env('MAX_UPLOAD_KB', 10240),
    'demo_credentials' => [
        'email' => env('CEO_DEFAULT_EMAIL', 'ceo@example.com'),
        'password' => env('CEO_DEFAULT_PASSWORD', 'CeoLocal!2026'),
    ],
];
