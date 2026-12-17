<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, SoftDeletes;

    public const ROLE_SUPER_ADMIN = 'SUPER_ADMIN';

    public const ROLE_ADMIN = 'ADMIN';

    public const ROLE_PJ = 'PJ';

    public const ADMIN_ROLES = [
        self::ROLE_SUPER_ADMIN,
        self::ROLE_ADMIN,
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'role',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function pjs(): HasMany
    {
        return $this->hasMany(Pj::class, 'user_id', 'id');
    }

    public function confirmedOccurrences(): HasMany
    {
        return $this->hasMany(ScheduleOccurrence::class, 'confirmed_by', 'id');
    }

    public function bookingRequests(): HasMany
    {
        return $this->hasMany(BookingRequest::class, 'requested_by', 'id');
    }

    public function reviewedBookings(): HasMany
    {
        return $this->hasMany(BookingRequest::class, 'reviewed_by', 'id');
    }

    public function cancelledSchedules(): HasMany
    {
        return $this->hasMany(AcademicSchedule::class, 'cancelled_by', 'id');
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === self::ROLE_SUPER_ADMIN;
    }

    public function isExactAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isAdmin(): bool
    {
        return in_array($this->role, self::ADMIN_ROLES, true);
    }

    public function isPj(): bool
    {
        return $this->role === self::ROLE_PJ;
    }

    public function canManageAccount(self $target): bool
    {
        if ($target->isSuperAdmin() || (int) $target->id === (int) $this->id) {
            return false;
        }

        if ($target->isExactAdmin()) {
            return $this->isSuperAdmin();
        }

        return $target->isPj() && $this->isAdmin();
    }
}
