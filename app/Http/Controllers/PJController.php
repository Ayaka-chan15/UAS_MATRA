<?php

namespace App\Http\Controllers;

use App\Models\Pj;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PJController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Pj::query()->orderBy('pj_code')->paginate(25));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'pj_code' => ['required', 'alpha_dash:ascii', 'max:255', Rule::unique('pj', 'pj_code')],
            'user_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', User::ROLE_PJ)],
            'subject_code' => ['required', 'string', 'exists:subjects,subject_code'],
            'effective_from' => ['required', 'date_format:Y-m-d'],
            'effective_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:effective_from'],
        ]);

        $assignment = DB::transaction(function () use ($data) {
            $user = User::query()->lockForUpdate()->find($data['user_id']);
            if (! $user?->isPj()) {
                throw ValidationException::withMessages(['user_id' => 'Pilih akun dengan role PJ.']);
            }

            return Pj::create($data);
        }, 3);

        return response()->json(['data' => $assignment], 201);
    }

    public function show(string $pjCode): JsonResponse
    {
        return response()->json(['data' => Pj::query()->findOrFail($pjCode)]);
    }

    public function update(Request $request, string $pjCode): JsonResponse
    {
        $data = $request->validate([
            'pj_code' => ['missing'],
            'user_id' => ['missing'],
            'subject_code' => ['missing'],
            'effective_from' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'effective_to' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $assignment = DB::transaction(function () use ($pjCode, $data) {
            $assignment = Pj::query()->lockForUpdate()->findOrFail($pjCode);
            $from = $data['effective_from'] ?? $assignment->effective_from->toDateString();
            $to = array_key_exists('effective_to', $data)
                ? $data['effective_to']
                : $assignment->effective_to?->toDateString();

            if ($to !== null && $to < $from) {
                throw ValidationException::withMessages([
                    'effective_to' => 'Tanggal akhir harus sama dengan atau setelah tanggal awal.',
                ]);
            }

            $assignment->update($data);

            return $assignment;
        }, 3);

        return response()->json(['data' => $assignment]);
    }

    public function destroy(string $pjCode): Response
    {
        Pj::query()->findOrFail($pjCode)->delete();

        return response()->noContent();
    }
}
