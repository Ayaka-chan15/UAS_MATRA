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
        if (! app()->environment('local', 'testing')) {
            throw new \RuntimeException('Seeder demo hanya untuk lokal/pengujian.');
        }

        $today = CarbonImmutable::now(config('app.timezone'))->startOfDay();

        // --- Ruang & lab (kode memakai tanda hubung karena validasi alpha_dash) ---
        $rooms = [
            ['GDS-507', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 32],
            ['GDS-508', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 28],
            ['GDS-512', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 36],
            ['GDS-514', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 30],
            ['GDS-515', 'Lab Komputer', 'Gedung Dewi Sartika', 5, 30],
            ['GDS-517', 'Ruang Kelas', 'Gedung Dewi Sartika', 5, 45],
            ['GDS-607', 'Ruang Kelas', 'Gedung Dewi Sartika', 6, 45],
            ['GDS-608', 'Ruang Kelas', 'Gedung Dewi Sartika', 6, 45],
            ['GDS-613', 'Ruang Kelas', 'Gedung Dewi Sartika', 6, 40],
            ['GDM-215', 'Ruang Kelas', 'Gedung M', 2, 40],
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

        // --- Mata kuliah S1 Ilmu Komputer (Semester 125) ---
        $subjects = [
            '31453073' => 'Interaksi Manusia dan Komputer',
            '31453012' => 'Komputer dan Masyarakat',
            '31452113' => 'Desain dan Pemrograman Berorientasi Objek',
            '31452103' => 'Perancangan dan Pemrograman Web',
            '31451093' => 'Metode Numerik',
            '31452043' => 'Basis Data',
            '31452023' => 'Pengantar Kecerdasan Buatan',
            '31452072' => 'Etika Profesi',
        ];
        foreach ($subjects as $code => $name) {
            Subject::updateOrCreate(['subject_code' => $code], ['name' => $name]);
        }

        // --- Kode dosen pengampu utama (sesuai inisial di jadwal Semester 125) ---
        $lecturers = [
            'AR' => 'Ari Hendarno',
            'CA' => 'Carli Apriansyah Hutagalung',
            'DM' => 'Dinar Munggaran Akhmad',
            'MI' => 'Med Irzal',
            'MR' => 'Maimun Rizal',
            'MY' => 'Mulyono',
            'RA' => 'Ria Arafiyah',
            'RE' => 'Ersa Resita',
            'RW' => 'Ratna Widyati',
            'SA' => 'Samudra Adi Guna',
        ];
        foreach ($lecturers as $code => $name) {
            Lecturer::updateOrCreate(['lecturer_code' => $code], ['name' => $name]);
        }

        // --- Akun PJ & penugasan ---
        $pj1 = $this->pjUser('pj1@matra.test', 'PJ Demo Satu');
        $pj2 = $this->pjUser('pj2@matra.test', 'PJ Demo Dua');
        $assign = [
            ['PJ-001', $pj1, '31452103'], // Perancangan dan Pemrograman Web
            ['PJ-002', $pj1, '31453012'], // Komputer dan Masyarakat
            ['PJ-003', $pj2, '31452043'], // Basis Data
        ];
        foreach ($assign as [$code, $user, $subject]) {
            Pj::updateOrCreate(['pj_code' => $code], [
                'user_id' => $user->id,
                'subject_code' => $subject,
                'effective_from' => $today->subMonth()->toDateString(),
                'effective_to' => null,
            ]);
        }

        // --- Jadwal mingguan IK 25 B + Pengantar Kecerdasan Buatan (8 pekan ke depan) ---
        if (AcademicSchedule::query()->exists()) {
            return; // jadwal sudah pernah dibuat; hindari duplikasi pada seed ulang
        }

        $weekly = [
            // subject_code, lecturer_code, room_code, hari (1=Senin..5=Jumat), mulai, selesai

            // === Senin (1) ===
            ['31452113', 'SA', 'GDS-512', 1, '10:15', '12:45'], // Desain dan Pemrograman Berorientasi Objek - IK 25 B (4-6)
            ['31452043', 'RW', 'GDS-508', 1, '13:15', '15:45'], // Basis Data - IK 25 B (7-9)

            // === Selasa (2) ===
            ['31452023', 'RA', 'GDS-508', 2, '07:45', '10:15'], // Pengantar Kecerdasan Buatan (1-3)
            ['31451093', 'RW', 'GDS-512', 2, '10:15', '12:45'], // Metode Numerik - IK 25 B (4-6)

            // === Rabu (3) ===
            ['31452103', 'AR', 'GDS-514', 3, '07:45', '10:15'], // Perancangan dan Pemrograman Web - IK 25 B (1-3)
            ['31453012', 'RA', 'GDS-607', 3, '13:30', '15:10'], // Komputer dan Masyarakat - IK 25 B (7-8)

            // === Kamis (4) ===
            ['31453073', 'MI', 'GDS-514', 4, '07:45', '10:15'], // Interaksi Manusia dan Komputer - IK 25 B (1-3)
        ];

        $created = [];
        foreach ($weekly as [$subject, $lecturer, $room, $dow, $start, $end]) {
            $created[] = $this->schedule($subject, $lecturer, $room, $dow, $start.':00', $end.':00', $today);
        }

        // Contoh alur peminjaman: satu pertemuan 31453012 dilepas PJ 1 -> tersedia untuk diajukan,
        // lalu PJ 2 mengajukan peminjaman 31452043 (status PENDING untuk Admin).
        $kommas = collect($created)->firstWhere('subject_code', '31453012') ?? $created[0];
        $released = $kommas->occurrences()->orderBy('occurrence_date')
            ->where('occurrence_date', '>', $today->toDateString())->skip(1)->first();
        if ($released) {
            $released->update(['status' => ScheduleOccurrence::STATUS_AVAILABLE]);
            BookingRequest::create([
                'occurrence_id' => $released->id,
                'subject_code' => '31452043',
                'requested_by' => $pj2->id,
                'purpose' => 'Kelas pengganti Basis Data (data contoh).',
                'status' => BookingRequest::STATUS_PENDING,
            ]);
        }
    }

    private function pjUser(string $email, string $name): User
    {
        $user = User::firstOrNew(['email' => $email]);
        if ($user->exists) {
            if (! $user->isPj()) {
                throw new \RuntimeException('Email demo sudah digunakan oleh role lain.');
            }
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
