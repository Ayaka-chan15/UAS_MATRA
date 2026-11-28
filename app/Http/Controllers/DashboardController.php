<?php

namespace App\Http\Controllers;

use App\Models\BookingRequest;
use App\Models\ScheduleOccurrence;
use App\Support\OccurrenceWindow;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();
        $at = now()->startOfSecond();
        $today = $at->toDateString();

        if ($user->isAdmin()) {
            $availableToday = OccurrenceWindow::future(ScheduleOccurrence::query()->onDate($today), $at)
                ->where(function (Builder $query) use ($at) {
                    $query->where('status', ScheduleOccurrence::STATUS_AVAILABLE)
                        ->orWhere(function (Builder $query) use ($at) {
                            $query->where('status', ScheduleOccurrence::STATUS_PENDING_CONFIRMATION)
                                ->where('confirmation_deadline', '<', $at);
                        });
                })->count();

            return response()->json(['data' => [
                'role' => $user->role,
                'available_today' => $availableToday,
                'reserved_today' => ScheduleOccurrence::query()->onDate($today)
                    ->where('status', ScheduleOccurrence::STATUS_RESERVED)->count(),
                'pending_bookings' => BookingRequest::query()->where('status', BookingRequest::STATUS_PENDING)->count(),
            ]]);
        }

        $toConfirm = ScheduleOccurrence::query()
            ->where('status', ScheduleOccurrence::STATUS_PENDING_CONFIRMATION)
            ->where('confirmation_deadline', '>=', $at)
            ->whereHas('academicSchedule.subject.pjs', function (Builder $query) use ($user) {
                $query->where('user_id', $user->id)
                    ->whereColumn('effective_from', '<=', 'schedule_occurrences.occurrence_date')
                    ->where(function (Builder $query) {
                        $query->whereNull('effective_to')
                            ->orWhereColumn('effective_to', '>=', 'schedule_occurrences.occurrence_date');
                    });
            })->orderBy('confirmation_deadline')->orderBy('id')->limit(10)
            ->get(['id', 'room_code', 'occurrence_date', 'start_time', 'confirmation_deadline']);

        return response()->json(['data' => [
            'role' => $user->role,
            'to_confirm' => $toConfirm,
            'recent_bookings' => $user->bookingRequests()->latest('id')->limit(10)
                ->get(['id', 'occurrence_id', 'subject_code', 'status', 'rejection_reason']),
        ]]);
    }
}
