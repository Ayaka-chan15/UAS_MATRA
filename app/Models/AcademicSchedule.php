<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AcademicSchedule extends Model
{
    protected $fillable = [
        'subject_code',
        'lecturer_code',
        'room_code',
        'day_of_week',
        'start_time',
        'end_time',
        'effective_from',
        'effective_to',
    ];

    protected function casts(): array
    {
        return [
            'day_of_week' => 'integer',
            'effective_from' => 'date',
            'effective_to' => 'date',
        ];
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_code', 'subject_code');
    }
    public function lecturer(): BelongsTo
    {
        return $this->belongsTo(Lecturer::class, 'lecturer_code', 'lecturer_code');
    }
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'room_code', 'room_code');
    }
    public function occurrences(): HasMany
    {
        return $this->hasMany(ScheduleOccurrence::class, 'academic_schedule_id', 'id');
    }
}
