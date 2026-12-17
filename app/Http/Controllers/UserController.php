<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        $visibleRoles = $actor->isSuperAdmin()
            ? [User::ROLE_ADMIN, User::ROLE_PJ]
            : [User::ROLE_PJ];

        $users = User::query()
            ->whereIn('role', $visibleRoles)
            ->select(['id', 'name', 'email', 'role'])
            ->orderBy('id')
            ->paginate(25);

        return response()->json($users)->header('Cache-Control', 'no-store');
    }

    public function store(Request $request): JsonResponse
    {
        $actor = $request->user();
        $requestedRole = $request->input('role');

        if ($requestedRole === User::ROLE_SUPER_ADMIN) {
            abort(403, 'Akun Super Admin tidak dapat dibuat melalui endpoint ini.');
        }

        if ($requestedRole === User::ROLE_ADMIN && ! $actor->isSuperAdmin()) {
            abort(403, 'Hanya Super Admin yang dapat membuat akun Admin.');
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8', 'max:72', 'regex:/\A[^\x00]{1,72}\z/'],
            'phone' => ['nullable', 'string', 'max:255'],
            'role' => ['required', Rule::in([User::ROLE_ADMIN, User::ROLE_PJ])],
        ]);

        $user = DB::transaction(fn () => User::create($data));

        return response()->json([
            'data' => $user->only(['id', 'name', 'email', 'phone', 'role']),
        ], 201)->header('Cache-Control', 'no-store');
    }

    public function show(Request $request, string $userId): JsonResponse
    {
        $user = User::query()->findOrFail($userId);
        $this->authorizeTarget($request->user(), $user);

        return response()->json([
            'data' => $user->only(['id', 'name', 'email', 'phone', 'role']),
        ])->header('Cache-Control', 'no-store');
    }

    public function update(Request $request, string $userId): JsonResponse
    {
        $actor = $request->user();

        $user = User::query()->findOrFail($userId);
        $this->authorizeTarget($actor, $user);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user),
            ],
            'phone' => ['sometimes', 'nullable', 'string', 'max:255'],
            'role' => ['missing'],
            'password' => ['missing'],
        ]);

        DB::transaction(function () use ($actor, $userId, $data): void {
            $locked = User::query()->lockForUpdate()->findOrFail($userId);
            $this->authorizeTarget($actor, $locked);
            $locked->update($data);
        });

        $user->refresh();

        return response()->json([
            'data' => $user->only(['id', 'name', 'email', 'phone', 'role']),
        ])->header('Cache-Control', 'no-store');
    }

    public function destroy(Request $request, string $userId): Response
    {
        $actor = $request->user();

        DB::transaction(function () use ($actor, $userId): void {
            $user = User::query()->lockForUpdate()->findOrFail($userId);
            $this->authorizeTarget($actor, $user);

            if ($user->isPj()) {
                $isReferenced = $user->pjs()->exists()
                    || $user->confirmedOccurrences()->exists()
                    || $user->bookingRequests()->exists()
                    || $user->reviewedBookings()->exists();

                abort_if($isReferenced, 409, 'Akun masih dipakai dan tidak bisa dihapus.');

                $this->revokeAccessArtifacts($user);
                $user->forceDelete();

                return;
            }

            // Target adalah ADMIN dan aktor sudah terverifikasi SUPER_ADMIN.
            $hasHistory = $user->reviewedBookings()->exists()
                || $user->cancelledSchedules()->exists()
                || $user->pjs()->exists()
                || $user->confirmedOccurrences()->exists()
                || $user->bookingRequests()->exists()
                || AuditLog::query()->where('actor_id', $user->id)->exists();

            $this->revokeAccessArtifacts($user);

            if ($hasHistory) {
                $user->delete();
            } else {
                $user->forceDelete();
            }
        });

        return response()->noContent();
    }

    private function authorizeTarget(User $actor, User $target): void
    {
        if ($target->isSuperAdmin()) {
            abort(403, 'Akun Super Admin tidak dapat dikelola melalui endpoint ini.');
        }

        if ((int) $target->id === (int) $actor->id) {
            abort(403, 'Akun sendiri tidak dapat diubah atau dihapus melalui endpoint ini.');
        }

        if ($target->isExactAdmin() && ! $actor->isSuperAdmin()) {
            abort(403, 'Hanya Super Admin yang dapat mengelola akun Admin.');
        }

        abort_unless($actor->canManageAccount($target), 403, 'Anda tidak memiliki hak mengelola akun ini.');
    }

    private function revokeAccessArtifacts(User $user): void
    {
        DB::table('sessions')->where('user_id', $user->id)->delete();
        DB::table('password_reset_tokens')->where('email', $user->email)->delete();
        DB::table('users')->where('id', $user->id)->update(['remember_token' => null]);
    }
}
