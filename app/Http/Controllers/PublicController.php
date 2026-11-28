<?php

namespace App\Http\Controllers;

use App\Models\Room;
use App\Models\ScheduleOccurrence;
use App\Support\OccurrenceWindow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends Controller
{
    public function rooms(): JsonResponse
    {
        return response()->json(Room::query()
            ->select(['room_code', 'type', 'capacity', 'facilities'])
            ->orderBy('room_code')
            ->paginate(50));
    }

    public function occurrences(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'date' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'room_code' => ['sometimes', 'required', 'string', 'max:255'],
        ]);
        $at = now()->startOfSecond();
        $query = ScheduleOccurrence::query()->onDate($filters['date'] ?? $at->toDateString());

        if (isset($filters['room_code'])) {
            $query->where('room_code', $filters['room_code']);
        }

        $page = $query->orderBy('start_time')->orderBy('id')->paginate(50)->withQueryString()
            ->through(fn (ScheduleOccurrence $occurrence) => [
                'id' => $occurrence->id,
                'room_code' => $occurrence->room_code,
                'occurrence_date' => $occurrence->occurrence_date->toDateString(),
                'start_time' => $occurrence->start_time,
                'end_time' => $occurrence->end_time,
                'status' => OccurrenceWindow::statusAt($occurrence, $at),
                'bookable' => OccurrenceWindow::isBookable($occurrence, $at),
            ]);

        return response()->json($page)->header('Cache-Control', 'no-store');
    }
}
