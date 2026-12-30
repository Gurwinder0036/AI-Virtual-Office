<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(\App\Services\OfficeEventService::class);
        $this->app->singleton(\App\Services\TaskStateMachine::class);
        $this->app->singleton(\App\Services\AiEngineClient::class);
        $this->app->singleton(\App\Services\ModelConfigService::class);
        $this->app->singleton(\App\Services\AgentContextBuilder::class);
        $this->app->singleton(\App\Services\ProjectOrchestrator::class);
        $this->app->singleton(\App\Services\ApprovalService::class);
        $this->app->singleton(\App\Services\MessageService::class);
        $this->app->singleton(\App\Services\MeetingService::class);
    }

    public function boot(): void
    {
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(5)->by(strtolower((string) $request->input('email')).'|'.$request->ip()));
        RateLimiter::for('api', function (Request $request) {
            $key = $request->user()?->id ? 'user:'.$request->user()->id : 'ip:'.$request->ip();
            return Limit::perMinute(180)->by($key);
        });

        \Illuminate\Database\Eloquent\Relations\Relation::enforceMorphMap([
            'user' => \App\Models\User::class,
            'agent' => \App\Models\Agent::class,
        ]);
    }
}
