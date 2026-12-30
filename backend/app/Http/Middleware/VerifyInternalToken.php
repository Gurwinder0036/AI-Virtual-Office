<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyInternalToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $configured = (string) config('aioffice.internal_token');
        $provided = (string) $request->header('X-Internal-Token', '');

        if ($configured === '' || $provided === '' || ! hash_equals($configured, $provided)) {
            return response()->json(['message' => 'Invalid internal service credentials.'], 401);
        }

        return $next($request);
    }
}
