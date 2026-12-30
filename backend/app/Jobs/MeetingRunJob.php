<?php

namespace App\Jobs;

use App\Services\MeetingService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

class MeetingRunJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public int $timeout = 960;

    public bool $failOnTimeout = true;

    public function __construct(public readonly int $meetingId)
    {
        $this->onQueue('meetings');
    }

    public function handle(MeetingService $meetings): void
    {
        $meetings->executeMeeting($this->meetingId);
    }

    public function failed(?Throwable $exception): void
    {
        app(MeetingService::class)->handleFailure(
            $this->meetingId,
            $exception ?? new \RuntimeException('Meeting worker terminated before completing the discussion.')
        );
    }
}
