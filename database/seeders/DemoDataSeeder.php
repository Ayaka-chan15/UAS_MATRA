<?php

namespace Database\Seeders;

use App\Models\AcademicSchedule;
use App\Models\BookingRequest;
use App\Models\Lecturer;
use App\Models\Pj;
use App\Models\Room;
use App\Models\ScheduleOccurrence;
use App\Models\Subject;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) throw new \RuntimeException('Seeder demo hanya untuk lokal/pengujian.');
        $today = CarbonImmutable::now(config('app.timezone'))->startOfDay();

        // --- Ruang & lab (kode memakai tanda hubung karena validasi alpha_dash) ---
        $rooms = [
            ['GDS-601', 'Ruang Kelas', 'Gedung Dewi Sartika', 6, 40],
            ['GDS-602', 'Ruang Kelas', 'Gedung Dewi Sartika', 6, 36],
            ['GDS-612', 'Ruang Kelas', 'Gedung Dewi Sartika', 6, 48],
            ['GDS-613', 'Ruang Kelas', 'Gedung Dewi Sartika', 6, 40],
            ['GHA-101', 'Ruang Kelas', 'Gedung Hasan Alwi', 1, 80],
            ['GHA-105', 'Ruang Kelas', 'Gedung Hasan Alwi', 1, 50],
            ['GHA-109', 'Ruang Kelas', 'Gedung Hasan Alwi', 1, 60],
            ['GHA-110', 'Ruang Kelas', 'Gedung Hasan Alwi', 1, 45],
            ['GDS-507', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 32],
            ['GDS-508', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 28],
            ['GDS-510', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 30],
            ['GDS-511', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 24],
            ['GHA-201', 'Lab Komputer', 'Gedung Hasan Alwi', 2, 36],
            ['GHA-202', 'Lab Komputer', 'Gedung Hasan Alwi', 2, 20],
        ];
        foreach ($rooms as [$code, $type, $building, $floor, $capacity]) {
            Room::updateOrCreate(['room_code' => $code], [
                'type' => $type,
                'building' => $building,
                'floor' => $floor,
                'capacity' => $capacity,
                'facilities' => $type === 'Lab Komputer'
                    ? ['Komputer', 'AC', 'Wi-Fi', 'Proyektor']
                    : ['Smart TV', 'AC', 'Wi-Fi'],
            ]);
        }

        // --- Mata kuliah & dosen ---
        $subjects = [
            'MK-KOMASY' => 'Komputer dan Masyarakat',
            'MK-BASDAT' => 'Basis Data',
            'MK-PWEB' => 'Perancangan dan Pemrograman Web',
            'MK-DDP' => 'Dasar-Dasar Pemrograman',
            'MK-ALIN' => 'Aljabar Linier',
        ];
        foreach ($subjects as $code => $name) {
            Subject::updateOrCreate(['subject_code' => $code], ['name' => $name]);
        }

        $lecturers = ['DSN-01' => 'Dosen Contoh 1', 'DSN-02' => 'Dosen Contoh 2', 'DSN-03' => 'Dosen Contoh 3'];
        foreach ($lecturers as $code => $name) {
            Lecturer::updateOrCreate(['lecturer_code' => $code], ['name' => $name]);
        }

        // --- Akun PJ & penugasan ---
        $pj1 = $this->pjUser('pj1@matra.test', 'PJ Demo Satu');
        $pj2 = $this->pjUser('pj2@matra.test', 'PJ Demo Dua');
        $assign = [
            ['PJ-001', $pj1, 'MK-KOMASY'],
            ['PJ-002', $pj1, 'MK-BASDAT'],
            ['PJ-003', $pj2, 'MK-PWEB'],
        ];
        foreach ($assign as [$code, $user, $subject]) {
            Pj::updateOrCreate(['pj_code' => $code], [
                'user_id' => $user->id,
                'subject_code' => $subject,
                'effective_from' => $today->subMonth()->toDateString(),
                'effective_to' => null,
            ]);
        }

        // --- Jadwal mingguan (8 pekan ke depan) + pertemuan ---
        if (AcademicSchedule::query()->exists()) {
            return; // jadwal sudah pernah dibuat; hindari duplikasi pada seed ulang
        }

        $weekly = [
            // subject, lecturer, room, hari (1=Senin..7=Minggu), mulai, selesai
            ['MK-KOMASY', 'DSN-01', 'GDS-613', 1, '13:00', '15:00'],
            ['MK-BASDAT', 'DSN-02', 'GDS-507', 2, '08:00', '10:30'],
            ['MK-PWEB', 'DSN-03', 'GDS-508', 3, '10:00', '12:30'],
            ['MK-DDP', 'DSN-01', 'GHA-201', 4, '07:30', '10:00'],
            ['MK-ALIN', 'DSN-02', 'GHA-101', 5, '09:00', '11:00'],
            ['MK-KOMASY', 'DSN-01', 'GHA-109', 3, '13:00', '15:00'],
        ];

        $created = [];
        foreach ($weekly as [$subject, $lecturer, $room, $dow, $start, $end]) {
            $created[] = $this->schedule($subject, $lecturer, $room, $dow, $start.':00', $end.':00', $today);
        }

        // Contoh alur peminjaman: satu pertemuan dilepas PJ -> tersedia untuk diajukan,
        // lalu PJ lain mengajukan peminjaman (status PENDING untuk Admin).
        $released = $created[0]->occurrences()->orderBy('occurrence_date')
            ->where('occurrence_date', '>', $today->toDateString())->skip(1)->first();
        if ($released) {
            $released->update(['status' => ScheduleOccurrence::STATUS_AVAILABLE]);
            BookingRequest::create([
                'occurrence_id' => $released->id,
                'subject_code' => 'MK-PWEB',
                'requested_by' => $pj2->id,
                'purpose' => 'Kelas pengganti Perancangan dan Pemrograman Web (data contoh).',
                'status' => BookingRequest::STATUS_PENDING,
            ]);
        }
    }

    private function pjUser(string $email, string $name): User
    {
        $user = User::firstOrNew(['email' => $email]);
        if ($user->exists) {
            if (! $user->isPj()) throw new \RuntimeException('Email demo sudah digunakan oleh role lain.');
            return $user;
        }
        $user->forceFill([
            'name' => $name,
            'role' => User::ROLE_PJ,
            'password' => env('SEED_PJ_PASSWORD', 'Pj#123456'),
        ])->save();

        return $user;
    }

    private function schedule(string $subject, string $lecturer, string $room, int $dow, string $start, string $end, CarbonImmutable $today): AcademicSchedule
    {
        $from = $today->addDay();
        $to = $from->addWeeks(8);
        $schedule = AcademicSchedule::create([
            'subject_code' => $subject,
            'lecturer_code' => $lecturer,
            'room_code' => $room,
            'day_of_week' => $dow,
            'start_time' => $start,
            'end_time' => $end,
            'effective_from' => $from->toDateString(),
            'effective_to' => $to->toDateString(),
        ]);

        $first = $from->addDays(($dow - $from->dayOfWeekIso + 7) % 7);
        $now = CarbonImmutable::now(config('app.timezone'));
        for ($date = $first; $date->lte($to); $date = $date->addWeek()) {
            $deadline = $date->subDay()->endOfDay()->startOfSecond();
            $schedule->occurrences()->create([
                'room_code' => $room,
                'occurrence_date' => $date->toDateString(),
                'start_time' => $start,
                'end_time' => $end,
                'confirmation_deadline' => $deadline,
                'status' => $deadline->lt($now)
                    ? ScheduleOccurrence::STATUS_AVAILABLE
                    : ScheduleOccurrence::STATUS_PENDING_CONFIRMATION,
            ]);
        }

        return $schedule;
    }
}
