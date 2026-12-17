<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\BookingRequest;
use App\Models\Lecturer;
use App\Models\Pj;
use App\Models\Room;
use App\Models\ScheduleOccurrence;
use App\Models\Subject;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class SuperAdminAndUiRevisionTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_login_session_dashboard_and_role_isolation(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();
        $admin = User::factory()->admin()->create();
        $pj = User::factory()->create();

        // Cross-role login rejections
        $this->postJson('/api/login', [
            'email' => $superAdmin->email, 'password' => 'password', 'role' => 'PJ',
        ])->assertUnauthorized();
        $this->getJson('/api/me')->assertUnauthorized();

        $this->postJson('/api/login', [
            'email' => $admin->email, 'password' => 'password', 'role' => 'PJ',
        ])->assertUnauthorized();

        $this->postJson('/api/login', [
            'email' => $pj->email, 'password' => 'password', 'role' => 'ADMIN',
        ])->assertUnauthorized();

        // Client cannot spoof SUPER_ADMIN login role value
        $this->postJson('/api/login', [
            'email' => $admin->email, 'password' => 'password', 'role' => 'SUPER_ADMIN',
        ])->assertUnprocessable();

        // Super Admin logs in via Login Admin (role: ADMIN) and retains real SUPER_ADMIN role
        $this->postJson('/api/login', [
            'email' => $superAdmin->email, 'password' => 'password', 'role' => 'ADMIN',
        ])->assertOk()->assertExactJson([
            'data' => ['id' => $superAdmin->id, 'name' => $superAdmin->name, 'role' => 'SUPER_ADMIN'],
        ]);

        $this->getJson('/api/me')->assertOk()->assertJsonPath('data.role', 'SUPER_ADMIN');
        $this->get('/dashboardAdmin.html')->assertOk()->assertViewIs('frontend.pages.dashboard-admin');
        $this->get('/dashboardPJ.html')->assertForbidden();
        $this->getJson('/api/dashboard')->assertOk()->assertJsonPath('data.role', 'SUPER_ADMIN');

        // PJ-only endpoints remain forbidden for SUPER_ADMIN
        $this->getJson('/api/my-assignments')->assertForbidden();
        $this->postJson('/api/booking-requests', [])->assertForbidden();

        // Logout revokes session and redirects Admin dashboard back to /loginAdmin.html
        $this->postJson('/api/logout')->assertNoContent();
        $this->getJson('/api/me')->assertUnauthorized();
        $this->get('/dashboardAdmin.html')->assertRedirect('/loginAdmin.html');
    }

    public function test_account_management_authorization_matrix_for_super_admin_admin_pj_and_guest(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();
        $otherSuperAdmin = User::factory()->superAdmin()->create();
        $admin = User::factory()->admin()->create();
        $otherAdmin = User::factory()->admin()->create();
        $pj = User::factory()->create();

        // Unauthenticated -> 401
        $this->getJson('/api/users')->assertUnauthorized();
        $this->postJson('/api/users', [])->assertUnauthorized();

        // PJ -> 403
        $this->actingAs($pj)->getJson('/api/users')->assertForbidden();
        $this->actingAs($pj)->postJson('/api/users', [
            'name' => 'Nope', 'email' => 'nope@matra.test', 'password' => 'Password123', 'role' => 'PJ',
        ])->assertForbidden();

        // ADMIN: sees only PJ accounts, cannot create/view/edit/delete ADMIN or SUPER_ADMIN or self
        $adminList = $this->actingAs($admin)->getJson('/api/users')->assertOk()->json('data');
        $this->assertEquals([$pj->id], array_column($adminList, 'id'));

        $this->actingAs($admin)->getJson('/api/users/'.$otherAdmin->id)->assertForbidden();
        $this->actingAs($admin)->getJson('/api/users/'.$superAdmin->id)->assertForbidden();
        $this->actingAs($admin)->getJson('/api/users/'.$admin->id)->assertForbidden();
        $this->actingAs($admin)->getJson('/api/users/'.$pj->id)->assertOk()->assertJsonPath('data.role', 'PJ');

        $this->actingAs($admin)->postJson('/api/users', [
            'name' => 'Illegal Admin', 'email' => 'illegal-admin@matra.test', 'password' => 'Password123', 'role' => 'ADMIN',
        ])->assertForbidden();
        $this->actingAs($admin)->postJson('/api/users', [
            'name' => 'Illegal SA', 'email' => 'illegal-sa@matra.test', 'password' => 'Password123', 'role' => 'SUPER_ADMIN',
        ])->assertForbidden();
        $this->actingAs($admin)->postJson('/api/users', [
            'name' => 'Bad Role', 'email' => 'bad-role@matra.test', 'password' => 'Password123', 'role' => 'UNKNOWN',
        ])->assertUnprocessable();

        $this->actingAs($admin)->patchJson('/api/users/'.$otherAdmin->id, ['name' => 'Hacked'])->assertForbidden();
        $this->actingAs($admin)->patchJson('/api/users/'.$superAdmin->id, ['name' => 'Hacked'])->assertForbidden();
        $this->actingAs($admin)->patchJson('/api/users/'.$admin->id, ['name' => 'Self'])->assertForbidden();
        $this->actingAs($admin)->deleteJson('/api/users/'.$otherAdmin->id)->assertForbidden();
        $this->actingAs($admin)->deleteJson('/api/users/'.$superAdmin->id)->assertForbidden();

        // ADMIN can create & edit PJ (but not change role/password via PATCH)
        $createdPjId = $this->actingAs($admin)->postJson('/api/users', [
            'name' => 'PJ Baru', 'email' => 'pj-baru@matra.test', 'password' => 'Password123', 'phone' => '08123', 'role' => 'PJ',
        ])->assertCreated()->json('data.id');
        $this->actingAs($admin)->patchJson('/api/users/'.$createdPjId, ['role' => 'ADMIN'])->assertUnprocessable();
        $this->actingAs($admin)->patchJson('/api/users/'.$createdPjId, ['password' => 'NewPass123'])->assertUnprocessable();
        $this->actingAs($admin)->patchJson('/api/users/'.$createdPjId, ['name' => 'PJ Diedit', 'phone' => '08999'])
            ->assertOk()->assertJsonPath('data.name', 'PJ Diedit');

        // SUPER_ADMIN: sees ADMIN + PJ (never SUPER_ADMIN), can create/edit ADMIN, cannot create/edit/delete SUPER_ADMIN
        $saListIds = array_column($this->actingAs($superAdmin)->getJson('/api/users')->assertOk()->json('data'), 'id');
        $this->assertContains($admin->id, $saListIds);
        $this->assertContains($otherAdmin->id, $saListIds);
        $this->assertContains($pj->id, $saListIds);
        $this->assertNotContains($superAdmin->id, $saListIds);
        $this->assertNotContains($otherSuperAdmin->id, $saListIds);

        $this->actingAs($superAdmin)->postJson('/api/users', [
            'name' => 'Forbidden SA', 'email' => 'sa-via-api@matra.test', 'password' => 'Password123', 'role' => 'SUPER_ADMIN',
        ])->assertForbidden();
        $this->actingAs($superAdmin)->getJson('/api/users/'.$otherSuperAdmin->id)->assertForbidden();
        $this->actingAs($superAdmin)->patchJson('/api/users/'.$otherSuperAdmin->id, ['name' => 'Nope'])->assertForbidden();
        $this->actingAs($superAdmin)->deleteJson('/api/users/'.$otherSuperAdmin->id)->assertForbidden();
        $this->actingAs($superAdmin)->deleteJson('/api/users/'.$superAdmin->id)->assertForbidden();

        // SUPER_ADMIN creates & updates an ADMIN account
        $newAdminRes = $this->actingAs($superAdmin)->postJson('/api/users', [
            'name' => 'Admin Baru', 'email' => 'admin-baru@matra.test', 'password' => 'SecretAdmin123', 'phone' => '08111', 'role' => 'ADMIN',
        ])->assertCreated();
        $newAdminId = $newAdminRes->json('data.id');
        $newAdmin = User::findOrFail($newAdminId);
        $this->assertTrue(Hash::check('SecretAdmin123', $newAdmin->password));

        $this->actingAs($superAdmin)->patchJson('/api/users/'.$newAdminId, [
            'name' => 'Admin Diperbarui', 'email' => 'admin-updated@matra.test', 'phone' => '08222',
        ])->assertOk()->assertJsonPath('data.name', 'Admin Diperbarui');
        $this->actingAs($superAdmin)->patchJson('/api/users/'.$newAdminId, ['role' => 'SUPER_ADMIN'])->assertUnprocessable();
        $this->actingAs($superAdmin)->patchJson('/api/users/'.$newAdminId, ['password' => 'OtherPass123'])->assertUnprocessable();

        // Deleting unreferenced brand-new admin succeeds with single DELETE audit entry
        $this->actingAs($superAdmin)->deleteJson('/api/users/'.$newAdminId)->assertNoContent();
        $this->assertSame(1, AuditLog::where('action', 'DELETE')->where('object_type', 'User')->where('object_id', (string) $newAdminId)->count());
    }

    public function test_deleting_admin_with_history_uses_logical_delete_revokes_access_and_preserves_reviewed_by_and_audit(): void
    {
        Notification::fake();

        $superAdmin = User::factory()->superAdmin()->create();
        $reviewerAdmin = User::factory()->admin()->create(['name' => 'Admin Peninjau']);
        $pj1 = User::factory()->create();
        $pj2 = User::factory()->create();

        $subject = Subject::create(['subject_code' => 'MAT201', 'name' => 'Aljabar']);
        $lecturer = Lecturer::create(['lecturer_code' => 'DSN01', 'name' => 'Dr. Dosen']);
        $room = Room::create(['room_code' => 'R101', 'type' => 'Ruang Kelas', 'capacity' => 40]);

        $date = CarbonImmutable::now(config('app.timezone'))->addDays(3)->toDateString();
        Pj::create(['pj_code' => 'PJ-A', 'user_id' => $pj1->id, 'subject_code' => $subject->subject_code, 'effective_from' => now()->subDay()->toDateString()]);
        Pj::create(['pj_code' => 'PJ-B', 'user_id' => $pj2->id, 'subject_code' => $subject->subject_code, 'effective_from' => now()->subDay()->toDateString()]);

        $schedule = $room->academicSchedules()->create([
            'subject_code' => $subject->subject_code,
            'lecturer_code' => $lecturer->lecturer_code,
            'day_of_week' => CarbonImmutable::parse($date)->dayOfWeekIso,
            'start_time' => '09:00:00',
            'end_time' => '11:00:00',
            'effective_from' => $date,
            'effective_to' => $date,
        ]);
        $occurrence = ScheduleOccurrence::create([
            'academic_schedule_id' => $schedule->id,
            'room_code' => $room->room_code,
            'occurrence_date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '11:00:00',
            'status' => ScheduleOccurrence::STATUS_PENDING_CONFIRMATION,
            'confirmation_deadline' => CarbonImmutable::parse($date)->subDay()->endOfDay(),
        ]);

        // PJ 1 releases, PJ 2 requests, reviewerAdmin approves
        $this->actingAs($pj1)->patchJson('/api/occurrences/'.$occurrence->id.'/release')->assertOk();
        $bookingId = $this->actingAs($pj2)->postJson('/api/booking-requests', [
            'occurrence_id' => $occurrence->id,
            'subject_code' => $subject->subject_code,
            'purpose' => 'Kuliah pengganti',
        ])->assertCreated()->json('data.id');
        $this->actingAs($reviewerAdmin)->patchJson('/api/booking-requests/'.$bookingId.'/approve')->assertOk();

        // Simulate active DB session and reset token for reviewerAdmin
        DB::table('sessions')->insert([
            'id' => 'sess-admin-test-123',
            'user_id' => $reviewerAdmin->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'PHPUnit',
            'payload' => 'a:0:{}',
            'last_activity' => time(),
        ]);
        $resetToken = Password::createToken($reviewerAdmin);

        // Super Admin deletes reviewerAdmin
        $this->actingAs($superAdmin)->deleteJson('/api/users/'.$reviewerAdmin->id)->assertNoContent();

        // Soft deleted (preserved row), sessions & reset tokens revoked
        $this->assertSoftDeleted('users', ['id' => $reviewerAdmin->id]);
        $this->assertDatabaseMissing('sessions', ['user_id' => $reviewerAdmin->id]);
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $reviewerAdmin->email]);

        // Historical reviewed_by is NOT null and still resolves reviewer name
        $booking = BookingRequest::findOrFail($bookingId);
        $this->assertSame($reviewerAdmin->id, $booking->reviewed_by);
        $this->actingAs($superAdmin)->getJson('/api/booking-requests/'.$bookingId)
            ->assertOk()
            ->assertJsonPath('data.reviewer.id', $reviewerAdmin->id)
            ->assertJsonPath('data.reviewer.name', 'Admin Peninjau');

        // Hidden from active list & direct GET -> 404
        $saIds = array_column($this->actingAs($superAdmin)->getJson('/api/users')->assertOk()->json('data'), 'id');
        $this->assertNotContains($reviewerAdmin->id, $saIds);
        $this->actingAs($superAdmin)->getJson('/api/users/'.$reviewerAdmin->id)->assertNotFound();

        // Deleted admin cannot login or reset/recover password
        $this->postJson('/api/logout')->assertNoContent();
        $this->postJson('/api/login', [
            'email' => $reviewerAdmin->email, 'password' => 'password', 'role' => 'ADMIN',
        ])->assertUnauthorized();
        $this->postJson('/api/reset-password', [
            'email' => $reviewerAdmin->email,
            'token' => $resetToken,
            'password' => 'NewPassword123',
            'password_confirmation' => 'NewPassword123',
        ])->assertUnprocessable();
        $this->postJson('/api/forgot-password', ['email' => $reviewerAdmin->email])->assertOk();
        Notification::assertNothingSent();

        // Exactly one DELETE audit log without leaking email/phone/password/token
        $deleteLogs = AuditLog::where('action', 'DELETE')
            ->where('object_type', 'User')
            ->where('object_id', (string) $reviewerAdmin->id)
            ->get();
        $this->assertCount(1, $deleteLogs);
        $this->assertStringNotContainsString($reviewerAdmin->email, $deleteLogs->toJson());
        $this->assertStringNotContainsString($resetToken, $deleteLogs->toJson());
    }

    public function test_super_admin_can_approve_pj_booking_workflow_and_pj_protection_stays_intact(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();
        $pj1 = User::factory()->create();
        $pj2 = User::factory()->create();

        $subject = Subject::create(['subject_code' => 'IF301', 'name' => 'Basis Data']);
        $lecturer = Lecturer::create(['lecturer_code' => 'DSN02', 'name' => 'Dr. Basis']);
        $room = Room::create(['room_code' => 'LAB01', 'type' => 'Lab Komputer', 'capacity' => 30]);

        $date = CarbonImmutable::now(config('app.timezone'))->addDays(4)->toDateString();
        Pj::create(['pj_code' => 'PJ-1', 'user_id' => $pj1->id, 'subject_code' => $subject->subject_code, 'effective_from' => now()->subDay()->toDateString()]);
        Pj::create(['pj_code' => 'PJ-2', 'user_id' => $pj2->id, 'subject_code' => $subject->subject_code, 'effective_from' => now()->subDay()->toDateString()]);

        $schedule = $room->academicSchedules()->create([
            'subject_code' => $subject->subject_code,
            'lecturer_code' => $lecturer->lecturer_code,
            'day_of_week' => CarbonImmutable::parse($date)->dayOfWeekIso,
            'start_time' => '13:00:00',
            'end_time' => '15:00:00',
            'effective_from' => $date,
            'effective_to' => $date,
        ]);
        $occurrence = ScheduleOccurrence::create([
            'academic_schedule_id' => $schedule->id,
            'room_code' => $room->room_code,
            'occurrence_date' => $date,
            'start_time' => '13:00:00',
            'end_time' => '15:00:00',
            'status' => ScheduleOccurrence::STATUS_PENDING_CONFIRMATION,
            'confirmation_deadline' => CarbonImmutable::parse($date)->subDay()->endOfDay(),
        ]);

        // PJ 1 releases, PJ 2 requests, SUPER_ADMIN approves
        $this->actingAs($pj1)->patchJson('/api/occurrences/'.$occurrence->id.'/release')->assertOk();
        $bookingId = $this->actingAs($pj2)->postJson('/api/booking-requests', [
            'occurrence_id' => $occurrence->id,
            'subject_code' => $subject->subject_code,
            'purpose' => 'Praktikum tambahan',
        ])->assertCreated()->json('data.id');

        $this->actingAs($superAdmin)->patchJson('/api/booking-requests/'.$bookingId.'/approve')
            ->assertOk()
            ->assertJsonPath('data.status', 'APPROVED')
            ->assertJsonPath('data.reviewer.id', $superAdmin->id);

        // Referenced PJ still cannot be deleted (409)
        $this->actingAs($superAdmin)->deleteJson('/api/users/'.$pj1->id)->assertConflict();
    }

    public function test_super_admin_password_change_and_reset_work_properly(): void
    {
        Notification::fake();
        $superAdmin = User::factory()->superAdmin()->create(['password' => 'OldSuper123!']);

        $this->actingAs($superAdmin)->postJson('/api/change-password', [
            'current_password' => 'OldSuper123!',
            'password' => 'NewSuper456!',
            'password_confirmation' => 'NewSuper456!',
        ])->assertOk();

        $this->getJson('/api/me')->assertUnauthorized();
        $this->postJson('/api/login', [
            'email' => $superAdmin->email, 'password' => 'NewSuper456!', 'role' => 'ADMIN',
        ])->assertOk()->assertJsonPath('data.role', 'SUPER_ADMIN');

        $this->postJson('/api/forgot-password', ['email' => $superAdmin->email])->assertOk();
        $token = null;
        Notification::assertSentTo($superAdmin, ResetPassword::class, function ($n) use (&$token) {
            $token = $n->token;

            return true;
        });
        $this->postJson('/api/reset-password', [
            'email' => $superAdmin->email,
            'token' => $token,
            'password' => 'ResetSuper789!',
            'password_confirmation' => 'ResetSuper789!',
        ])->assertOk();
        $this->assertTrue(Hash::check('ResetSuper789!', $superAdmin->fresh()->password));
    }

    public function test_interactive_console_command_creates_super_admin_and_validates_input(): void
    {
        $this->artisan('matra:create-super-admin')
            ->expectsQuestion('Nama lengkap Super Admin', 'Super Admin Uji')
            ->expectsQuestion('Email Super Admin', 'super.uji@matra.test')
            ->expectsQuestion('Nomor telepon (opsional, tekan Enter untuk melewati)', '08123456789')
            ->expectsQuestion('Password (minimal 8 karakter, maksimal 72 karakter)', 'StrongPass!987')
            ->expectsQuestion('Konfirmasi password', 'StrongPass!987')
            ->assertExitCode(0);

        $created = User::where('email', 'super.uji@matra.test')->firstOrFail();
        $this->assertSame(User::ROLE_SUPER_ADMIN, $created->role);
        $this->assertTrue(Hash::check('StrongPass!987', $created->password));
        $this->assertDatabaseHas('audit_logs', ['action' => 'CREATE', 'object_type' => 'User', 'object_id' => (string) $created->id]);

        // Duplicate email rejected
        $this->artisan('matra:create-super-admin')
            ->expectsQuestion('Nama lengkap Super Admin', 'Duplikat')
            ->expectsQuestion('Email Super Admin', 'super.uji@matra.test')
            ->expectsQuestion('Nomor telepon (opsional, tekan Enter untuk melewati)', '')
            ->expectsQuestion('Password (minimal 8 karakter, maksimal 72 karakter)', 'StrongPass!987')
            ->expectsQuestion('Konfirmasi password', 'StrongPass!987')
            ->assertExitCode(1);

        // Password mismatch rejected
        $this->artisan('matra:create-super-admin')
            ->expectsQuestion('Nama lengkap Super Admin', 'Salah Konfirmasi')
            ->expectsQuestion('Email Super Admin', 'super2.uji@matra.test')
            ->expectsQuestion('Nomor telepon (opsional, tekan Enter untuk melewati)', '')
            ->expectsQuestion('Password (minimal 8 karakter, maksimal 72 karakter)', 'StrongPass!987')
            ->expectsQuestion('Konfirmasi password', 'DifferentPass!123')
            ->assertExitCode(1);
    }

    public function test_faq_renders_six_collapsed_cards_and_hero_keeps_distinct_links(): void
    {
        $faq = $this->get('/FAQ.html')->assertOk();
        $faq->assertSee('Pusat Pertanyaan / Kendala Peminjaman Ruang', false)
            ->assertSee('class="faq-list"', false)
            ->assertSee('Bagaimana mendapat akun PJ?', false)
            ->assertSee('Apakah ruang tanpa jadwal dapat diajukan?', false)
            ->assertSee('aria-hidden="true"', false)
            ->assertDontSee('<details class="faq-card" open', false);
        $this->assertSame(6, substr_count($faq->getContent(), '<details class="faq-card"'));

        $this->get('/')->assertOk()
            ->assertSee('class="tombol-utama-beranda"', false)
            ->assertSee('href="cariRuang&Lab.html"', false)
            ->assertSee('href="jadwalRuangan.html"', false);
    }
}
