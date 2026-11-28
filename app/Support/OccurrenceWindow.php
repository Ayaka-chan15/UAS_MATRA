<?php

namespace App\Support;

use App\Models\ScheduleOccurrence;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;

class OccurrenceWindow
{
    public static function startsAt(ScheduleOccurrence $occurrence): CarbonImmutable
    {
        return CarbonImmutable::parse(
            $occurrence->occurrence_date->toDateString().' '.$occurrence->start_time,
            config('app.timezone')
        );
    }

    public static function future(Builder $query, CarbonInterface $at): Builder
    {
        return $query->where(function (Builder $query) use ($at) {
            $query->where('occurrence_date', '>', $at->toDateString())
                ->orWhere(function (Builder $query) use ($at) {
                    $query->where('occurrence_date', $at->toDateString())
                        ->where('start_time', '>', $at->format('H:i:s'));
                });
        });
    }

    public static function statusAt(ScheduleOccurrence $occurrence, CarbonInterface $at): string
    {
        if ($occurrence->status === ScheduleOccurrence::STATUS_PENDING_CONFIRMATION
            && $occurrence->confirmation_deadline->lt($at)) {
            return ScheduleOccurrence::STATUS_AVAILABLE;
        }

        return $occurrence->status;
    }

    public static function isBookable(ScheduleOccurrence $occurrence, CarbonInterface $at): bool
    {
        return self::statusAt($occurrence, $at) === ScheduleOccurrence::STATUS_AVAILABLE
            && $occurrence->occurrence_date->toDateString() === $at->toDateString()
            && self::startsAt($occurrence)->gt($at);
    }
}
