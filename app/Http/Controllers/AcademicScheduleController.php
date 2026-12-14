<?php

namespace App\Http\Controllers;

use App\Models\AcademicSchedule;
use App\Models\Lecturer;
use App\Models\Room;
use App\Models\ScheduleOccurrence;
use App\Models\Subject;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AcademicScheduleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(AcademicSchedule::query()->latest('id')->paginate(25));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'subject_code' => ['required', 'string', 'exists:subjects,subject_code'],
            'lecturer_code' => ['required', 'string', 'exists:lecturers,lecturer_code'],
            'room_code' => ['required', 'string', 'exists:rooms,room_code'],
            'day_of_week' => ['required', 'integer', 'between:1,7'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'effective_from' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'effective_to' => ['required', 'date_format:Y-m-d', 'after_or_equal:effective_from'],
        ]);

        $from = CarbonImmutable::parse($data['effective_from']);
        $to = CarbonImmutable::parse($data['effective_to']);
        $firstDate = $from->addDays(((int) $data['day_of_week'] - $from->dayOfWeekIso + 7) % 7);
        if ($to->gte($from->addDays(366)) || $firstDate->gt($to)) {
            throw ValidationException::withMessages([
                'effective_to' => 'Pilih maksimal 366 hari dan sertakan minimal satu hari perkuliahan.',
            ]);
        }

        $dates = [];
        for ($date = $firstDate; $date->lte($to); $date = $date->addWeek()) {
            $dates[] = $date->toDateString();
        }
        $start = $data['start_time'].':00';
        $end = $data['end_time'].':00';

        $schedule = DB::transaction(function () use ($data, $dates, $start, $end, $firstDate) {
            // Urutan lock harus sama pada setiap perubahan jadwal.
            Room::query()->lockForUpdate()->findOrFail($data['room_code']);
            Lecturer::query()->lockForUpdate()->findOrFail($data['lecturer_code']);
            Subject::query()->sharedLock()->findOrFail($data['subject_code']);

            $at = now()->startOfSecond();
            $firstStart = $firstDate->setTimeFromTimeString($start);
            abort_if($firstStart->lte($at), 409, 'Pertemuan pertama harus dimulai di masa mendatang.');

            $overlap = ScheduleOccurrence::query()
                ->whereIn('occurrence_date', $dates)
                ->where('start_time', '<', $end)
                ->where('end_time', '>', $start)
                ->where(function (Builder $query) use ($data) {
                    $query->where('room_code', $data['room_code'])
                        ->orWhereHas('academicSchedule', function (Builder $schedule) use ($data) {
                            $schedule->where('lecturer_code', $data['lecturer_code']);
                        });
                })->exists();
            abort_if($overlap, 409, 'Ruangan atau dosen memiliki jadwal yang bertabrakan.');

            $schedule = AcademicSchedule::create(array_replace($data, [
                'start_time' => $start,
                'end_time' => $end,
            ]));

            foreach ($dates as $date) {
                $deadline = CarbonImmutable::parse($date)->subDay()->endOfDay()->startOfSecond();

                $schedule->occurrences()->create([
                    'room_code' => $schedule->room_code,
                    'occurrence_date' => $date,
                    'start_time' => $start,
                    'end_time' => $end,
                    'confirmation_deadline' => $deadline,
                    'status' => $deadline->lt($at)
                        ? ScheduleOccurrence::STATUS_AVAILABLE
                        : ScheduleOccurrence::STATUS_PENDING_CONFIRMATION,
                ]);
            }

            return $schedule->loadCount('occurrences');
        }, 3);

        return response()->json(['data' => $schedule], 201);
    }
}
