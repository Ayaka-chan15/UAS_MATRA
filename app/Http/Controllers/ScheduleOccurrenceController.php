<?php

namespace App\Http\Controllers;

use App\Models\ScheduleOccurrence;
use App\Support\OccurrenceWindow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScheduleOccurrenceController extends Controller
{
    public function confirm(Request $request, string $occurrence): JsonResponse
    {
        return $this->changeStatus($request, $occurrence, ScheduleOccurrence::STATUS_CONFIRMED);
    }

    public function release(Request $request, string $occurrence): JsonResponse
    {
        return $this->changeStatus($request, $occurrence, ScheduleOccurrence::STATUS_AVAILABLE);
    }

    private function changeStatus(Request $request, string $occurrenceId, string $nextStatus): JsonResponse
    {
        $occurrence = DB::transaction(function () use ($request, $occurrenceId, $nextStatus) {
            $occurrence = ScheduleOccurrence::query()->lockForUpdate()->findOrFail($occurrenceId);
            $at = now()->startOfSecond();
            $assignment = $request->user()->pjs()
                ->where('subject_code', $occurrence->academicSchedule->subject_code)
                ->activeOn($occurrence->occurrence_date->toDateString())
                ->sharedLock()->first();
            abort_unless($assignment, 403, 'Anda bukan PJ aktif untuk pertemuan ini.');
            abort_if(OccurrenceWindow::startsAt($occurrence)->lte($at), 409, 'Slot sudah dimulai.');

            $status = OccurrenceWindow::statusAt($occurrence, $at);
            $confirming = $nextStatus === ScheduleOccurrence::STATUS_CONFIRMED;
            $allowed = $confirming
                ? [ScheduleOccurrence::STATUS_PENDING_CONFIRMATION]
                : [ScheduleOccurrence::STATUS_PENDING_CONFIRMATION, ScheduleOccurrence::STATUS_CONFIRMED];
            abort_unless(in_array($status, $allowed, true), 409, 'Status slot tidak mendukung aksi ini.');

            $occurrence->update([
                'status' => $nextStatus,
                'confirmed_by' => $confirming ? $request->user()->id : null,
                'confirmed_at' => $confirming ? $at : null,
            ]);

            return $occurrence->refresh();
        }, 3);

        return response()->json(['data' => $occurrence]);
    }
}
