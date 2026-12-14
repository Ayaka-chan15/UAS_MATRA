<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Auth\Notifications\ResetPassword;
use App\Support\Audit;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        ResetPassword::createUrlUsing(fn ($user, $token) => rtrim(config('app.url'), '/').'/resetPassword.html#'.http_build_query(['token' => $token, 'email' => $user->email]));
        foreach ([\App\Models\Room::class, \App\Models\Subject::class, \App\Models\Lecturer::class,
            \App\Models\User::class, \App\Models\Pj::class, \App\Models\AcademicSchedule::class,
            \App\Models\ScheduleOccurrence::class, \App\Models\BookingRequest::class] as $model) {
            Audit::observe($model);
        }
    }
}
