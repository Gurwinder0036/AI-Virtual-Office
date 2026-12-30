<?php

namespace App\Support;

class Redactor
{
    private const SENSITIVE_KEYS = ['api_key', 'apikey', 'authorization', 'password', 'secret', 'token', 'internal_token', 'x-internal-token', 'api_key_encrypted'];

    public static function array(array $data): array
    {
        $clean = [];
        foreach ($data as $key => $value) {
            $normalized = strtolower((string) $key);
            $sensitive = false;
            foreach (self::SENSITIVE_KEYS as $needle) {
                if (str_contains($normalized, $needle)) {
                    $sensitive = true;
                    break;
                }
            }
            if ($sensitive) {
                $clean[$key] = '[REDACTED]';
            } elseif (is_array($value)) {
                $clean[$key] = self::array($value);
            } elseif (is_string($value)) {
                $clean[$key] = self::text($value);
            } else {
                $clean[$key] = $value;
            }
        }

        return $clean;
    }

    public static function text(string $text): string
    {
        $patterns = [
            '/(bearer\s+)[a-z0-9._\-]+/i' => '$1[REDACTED]',
            '/\b(sk-[a-zA-Z0-9_-]{12,})\b/' => '[REDACTED]',
            '/((?:api[_-]?key|password|secret|token)\s*[=:]\s*)[^\s,;"\']+/i' => '$1[REDACTED]',
        ];
        return preg_replace(array_keys($patterns), array_values($patterns), $text) ?? $text;
    }
}
