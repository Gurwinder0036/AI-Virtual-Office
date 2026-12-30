<?php

use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\VerifyInternalToken;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withBroadcasting(
        __DIR__.'/../routes/channels.php',
        ['middleware' => ['auth:sanctum']],
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'role' => EnsureRole::class,
            'internal.token' => VerifyInternalToken::class,
        ]);
        $middleware->throttleApi('api');
        $middleware->statefulApi();
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : '/');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn (Request $request, Throwable $e) =>
            $request->is('api/*') || $request->expectsJson()
        );
        $exceptions->render(function (ValidationException $e, Request $request) {
            return response()->json(['message' => $e->getMessage(), 'errors' => $e->errors()], 422);
        });
        $exceptions->render(function (\App\Exceptions\DomainException $e, Request $request) {
            return response()->json(['message' => $e->getMessage(), 'details' => $e->details ?: null], $e->status);
        });
        $exceptions->render(function (AuthenticationException $e, Request $request) {
            return response()->json(['message' => 'Authentication required.'], 401);
        });
        $exceptions->render(function (AuthorizationException $e, Request $request) {
            return response()->json(['message' => $e->getMessage() ?: 'This action is unauthorized.'], 403);
        });
        $exceptions->render(function (HttpExceptionInterface $e, Request $request) {
            if ($request->is('api/*')) {
                $status = $e->getStatusCode();
                return response()->json([
                    'message' => $e->getMessage() ?: 'Request failed.',
                    'error_code' => $e->getStatusCode() === 429 ? 'rate_limited' : null,
                ], $status, $e->getHeaders());
            }
            return null;
        });
    })->create();
