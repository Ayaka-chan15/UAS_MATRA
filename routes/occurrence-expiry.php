<?php

use App\Models\ScheduleOccurrence;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('occurrences:release-expired', function () {
    $changed = ScheduleOccurrence::query()
        ->where('status', ScheduleOccurrence::STATUS_PENDING_CONFIRMATION)
        ->where('confirmation_deadline', '<', now()->startOfSecond())
        ->update(['status' => ScheduleOccurrence::STATUS_AVAILABLE]);

    $this->info("Slot yang dilepas: {$changed}");
});

Schedule::command('occurrences:release-expired')->everyMinute();
