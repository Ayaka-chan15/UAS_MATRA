<?php

use App\Http\Controllers\AcademicScheduleController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookingRequestController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LecturerController;
use App\Http\Controllers\PJController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\ScheduleOccurrenceController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('csrf-token', [AuthController::class, 'csrfToken'])
    ->middleware('web');

Route::post('login', [AuthController::class, 'login'])
    ->middleware(['web', 'throttle:10,1']);

Route::prefix('public')->group(function () {
    Route::get('rooms', [PublicController::class, 'rooms']);
    Route::get('occurrences', [PublicController::class, 'occurrences']);
});

Route::middleware(['web', 'auth:web', 'role:ADMIN,PJ'])->group(function () {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('dashboard', DashboardController::class);
    Route::get('booking-requests', [BookingRequestController::class, 'index']);
});

Route::middleware(['web', 'auth:web', 'role:ADMIN'])->group(function () {
    Route::get('users', [UserController::class, 'index']);
    Route::post('users', [UserController::class, 'store']);
    Route::get('users/{userId}', [UserController::class, 'show'])
        ->whereNumber('userId');

    Route::patch('users/{userId}', [UserController::class, 'update'])
        ->whereNumber('userId');
    Route::delete('users/{userId}', [UserController::class, 'destroy'])
        ->whereNumber('userId');

    Route::post('subjects', [SubjectController::class, 'store']);

    Route::get('subjects/{subjectCode}', [SubjectController::class, 'show']);

    Route::get('subjects', [SubjectController::class, 'index']);

    Route::patch('subjects/{subjectCode}', [SubjectController::class, 'update']);

    Route::delete('subjects/{subjectCode}', [SubjectController::class, 'destroy']);

    Route::post('lecturers', [LecturerController::class, 'store']);

    Route::get('lecturers', [LecturerController::class, 'index']);
    Route::get('lecturers/{lecturerCode}', [LecturerController::class, 'show']);
    Route::patch('lecturers/{lecturerCode}', [LecturerController::class, 'update']);
    Route::delete('lecturers/{lecturerCode}', [LecturerController::class, 'destroy']);

    Route::get('rooms', [RoomController::class, 'index']);
    Route::post('rooms', [RoomController::class, 'store']);
    Route::get('rooms/{roomCode}', [RoomController::class, 'show']);
    Route::patch('rooms/{roomCode}', [RoomController::class, 'update']);
    Route::delete('rooms/{roomCode}', [RoomController::class, 'destroy']);

    Route::get('pjs', [PJController::class, 'index']);
    Route::post('pjs', [PJController::class, 'store']);
    Route::get('pjs/{pjCode}', [PJController::class, 'show']);
    Route::patch('pjs/{pjCode}', [PJController::class, 'update']);
    Route::delete('pjs/{pjCode}', [PJController::class, 'destroy']);

    Route::get('academic-schedules', [AcademicScheduleController::class, 'index']);
    Route::post('academic-schedules', [AcademicScheduleController::class, 'store']);

    Route::patch('booking-requests/{booking}/approve', [BookingRequestController::class, 'approve'])
        ->whereNumber('booking');
    Route::patch('booking-requests/{booking}/reject', [BookingRequestController::class, 'reject'])
        ->whereNumber('booking');
});

Route::middleware(['web', 'auth:web', 'role:PJ'])->group(function () {
    Route::patch('occurrences/{occurrence}/confirm', [ScheduleOccurrenceController::class, 'confirm'])
        ->whereNumber('occurrence');
    Route::patch('occurrences/{occurrence}/release', [ScheduleOccurrenceController::class, 'release'])
        ->whereNumber('occurrence');
    Route::post('booking-requests', [BookingRequestController::class, 'store']);
});
