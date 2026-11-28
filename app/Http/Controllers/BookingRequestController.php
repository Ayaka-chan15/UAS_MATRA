<?php

namespace App\Http\Controllers;

use App\Models\BookingRequest;
use App\Models\ScheduleOccurrence;
use App\Support\OccurrenceWindow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookingRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = BookingRequest::query()->latest('id');

        if ($request->user()->isPj()) {
            $query->where('requested_by', $request->user()->id);
        }

        return response()->json($query->paginate(25));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'occurrence_id' => ['required', 'integer', 'min:1'],
            'subject_code' => ['required', 'string', 'exists:subjects,subject_code'],
            'purpose' => ['required', 'string', 'max:1000'],
        ]);

        $booking = DB::transaction(function () use ($request, $data) {
            // Ambil lock slot sebelum membaca atau mengubah request yang mengacu padanya.
            $occurrence = ScheduleOccurrence::query()->lockForUpdate()->findOrFail($data['occurrence_id']);
            $at = now()->startOfSecond();
            $user = $request->user();
            $assignment = $user->pjs()->where('subject_code', $data['subject_code'])
                ->activeOn($occurrence->occurrence_date->toDateString())->sharedLock()->first();
            abort_unless($assignment, 403, 'Mata kuliah ini di luar penugasan PJ Anda.');
            abort_unless(OccurrenceWindow::isBookable($occurrence, $at), 409, 'Slot tidak dapat diajukan.');

            $hasPending = $occurrence->bookingRequests()
                ->where('requested_by', $user->id)
                ->where('status', BookingRequest::STATUS_PENDING)
                ->exists();
            abort_if($hasPending, 409, 'Anda sudah memiliki permintaan PENDING untuk slot ini.');

            if (! $occurrence->isAvailable()) {
                $occurrence->update(['status' => ScheduleOccurrence::STATUS_AVAILABLE]);
            }

            return $occurrence->bookingRequests()->create([
                'subject_code' => $data['subject_code'],
                'requested_by' => $user->id,
                'purpose' => $data['purpose'],
                'status' => BookingRequest::STATUS_PENDING,
            ]);
        }, 3);

        return response()->json(['data' => $booking], 201);
    }

    public function approve(Request $request, string $booking): JsonResponse
    {
        return $this->review($request, $booking, BookingRequest::STATUS_APPROVED, null);
    }

    public function reject(Request $request, string $booking): JsonResponse
    {
        $data = $request->validate(['rejection_reason' => ['required', 'string', 'max:1000']]);

        return $this->review($request, $booking, BookingRequest::STATUS_REJECTED, $data['rejection_reason']);
    }

    private function review(
        Request $request,
        string $bookingId,
        string $decision,
        ?string $reason
    ): JsonResponse {
        $booking = BookingRequest::query()->findOrFail($bookingId);
        $reviewed = DB::transaction(function () use ($request, $booking, $decision, $reason) {
            $occurrence = ScheduleOccurrence::query()->lockForUpdate()->findOrFail($booking->occurrence_id);
            $lockedBooking = $occurrence->bookingRequests()->lockForUpdate()->findOrFail($booking->getKey());
            $at = now()->startOfSecond();
            abort_unless($lockedBooking->status === BookingRequest::STATUS_PENDING, 409, 'Permintaan sudah diproses.');
            $review = [
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => $at,
            ];

            if ($decision === BookingRequest::STATUS_APPROVED) {
                abort_unless(OccurrenceWindow::isBookable($occurrence, $at), 409, 'Slot sudah tidak dapat dipesan.');
                $occurrence->update(['status' => ScheduleOccurrence::STATUS_RESERVED]);
                $occurrence->bookingRequests()
                    ->where('status', BookingRequest::STATUS_PENDING)
                    ->where('id', '<>', $lockedBooking->getKey())
                    ->update($review + [
                        'status' => BookingRequest::STATUS_REJECTED,
                        'rejection_reason' => 'Permintaan lain untuk slot ini sudah disetujui.',
                    ]);
            }

            $lockedBooking->update($review + [
                'status' => $decision,
                'rejection_reason' => $reason,
            ]);

            return $lockedBooking->refresh();
        }, 3);

        return response()->json(['data' => $reviewed]);
    }
}
