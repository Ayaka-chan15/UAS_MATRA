<?php

namespace App\Http\Controllers;

use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class SubjectController extends Controller
{
    public function index(): JsonResponse
    {
        $subjects = Subject::query()
            ->select(['subject_code', 'name'])
            ->orderBy('subject_code')
            ->paginate(25);

        return response()->json($subjects);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'subject_code' => [
                'required',
                'alpha_dash:ascii',
                'max:255',
                Rule::unique('subjects', 'subject_code'),
            ],
            'name' => ['required', 'string', 'max:255'],
        ]);

        $subject = DB::transaction(fn () => Subject::create($data));

        return response()->json([
            'data' => $subject->only(['subject_code', 'name']),
        ], 201);
    }

    public function show(string $subjectCode): JsonResponse
    {
        $subject = Subject::query()->findOrFail($subjectCode);

        return response()->json([
            'data' => $subject->only(['subject_code', 'name']),
        ]);
    }

    public function update(Request $request, string $subjectCode): JsonResponse
    {
        $subject = Subject::query()->findOrFail($subjectCode);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'subject_code' => ['missing'],
        ]);

        DB::transaction(fn () => $subject->update($data));

        return response()->json([
            'data' => $subject->only(['subject_code', 'name']),
        ]);
    }

    public function destroy(string $subjectCode): Response
    {
        DB::transaction(function () use ($subjectCode): void {
            $subject = Subject::query()->lockForUpdate()->findOrFail($subjectCode);

            $isReferenced = $subject->pjs()->exists()
                || $subject->academicSchedules()->exists()
                || $subject->bookingRequests()->exists();

            abort_if($isReferenced, 409, 'Mata kuliah masih dipakai dan tidak bisa dihapus.');

            $subject->delete();
        });

        return response()->noContent();
    }
}
