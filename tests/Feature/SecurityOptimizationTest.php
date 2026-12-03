<?php

namespace Tests\Feature;

use App\Models\Admin;
use App\Models\LoginActivity;
use App\Models\Student;
use App\Models\SystemBackup;
use App\Services\SystemHealthService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SecurityOptimizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_security_headers_and_request_correlation_id_are_attached_to_responses(): void
    {
        $response = $this->get('/admin/login');

        $response->assertOk();
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        $this->assertNotEmpty($response->headers->get('X-Request-Id'));
    }

    public function test_login_activity_records_success_failed_and_inactive_attempts(): void
    {
        $activeAdmin = Admin::create([
            'name' => 'Sec Admin',
            'email' => 'secadmin@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $inactiveStudent = Student::create([
            'name' => 'Inactive Student',
            'email' => 'inactive.sec@school.edu',
            'password' => 'Secret@123',
            'status' => 'inactive',
            'admission_no' => 'SEC-IN1',
        ]);

        // Failed password
        $this->post('/admin/login', [
            'email' => 'secadmin@school.edu',
            'password' => 'WrongPassword!',
        ])->assertSessionHasErrors('email');

        $this->assertDatabaseHas('login_activities', [
            'guard' => 'admin',
            'email' => 'secadmin@school.edu',
            'status' => 'failed',
        ]);

        // Inactive student
        $this->post('/student/login', [
            'email' => 'inactive.sec@school.edu',
            'password' => 'Secret@123',
        ])->assertSessionHasErrors('email');

        $this->assertDatabaseHas('login_activities', [
            'guard' => 'student',
            'email' => 'inactive.sec@school.edu',
            'status' => 'inactive',
        ]);

        // Successful admin login
        $this->post('/admin/login', [
            'email' => 'secadmin@school.edu',
            'password' => 'Secret@123',
        ])->assertRedirect();

        $this->assertDatabaseHas('login_activities', [
            'guard' => 'admin',
            'user_id' => $activeAdmin->id,
            'email' => 'secadmin@school.edu',
            'status' => 'success',
        ]);
    }

    public function test_non_admin_cannot_access_system_health_or_backups(): void
    {
        $student = Student::create([
            'name' => 'Unauth Student',
            'email' => 'unauth.sec@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'SEC-UA1',
        ]);

        $this->actingAs($student, 'student')
            ->get('/admin/system-health')
            ->assertRedirect('/admin/login');

        $this->actingAs($student, 'student')
            ->post('/admin/system-health/backup')
            ->assertRedirect('/admin/login');
    }

    public function test_admin_can_view_system_health_create_verified_backup_and_detect_tampering(): void
    {
        Storage::fake('local');

        $admin = Admin::create([
            'name' => 'Health Admin',
            'email' => 'healthadmin@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->actingAs($admin, 'admin')
            ->get('/admin/system-health')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/SystemHealth')
                ->where('metrics.db_connected', true)
                ->where('metrics.cache_working', true)
            );

        $this->actingAs($admin, 'admin')
            ->post('/admin/system-health/backup')
            ->assertRedirect();

        $backup = SystemBackup::firstOrFail();
        $this->assertSame('completed', $backup->status);
        $this->assertNotEmpty($backup->checksum_sha256);
        Storage::disk('local')->assertExists($backup->file_path);

        // Integrity passes before tampering, and download succeeds
        $healthService = app(SystemHealthService::class);
        $this->assertTrue($healthService->verifyBackupIntegrity($backup));

        $this->actingAs($admin, 'admin')
            ->get("/admin/system-health/backups/{$backup->id}/download")
            ->assertOk();

        // Tamper with backup file -> integrity check must fail & download must abort 422
        Storage::disk('local')->put($backup->file_path, 'tampered-content');
        $this->assertFalse($healthService->verifyBackupIntegrity($backup));

        $this->actingAs($admin, 'admin')
            ->get("/admin/system-health/backups/{$backup->id}/download")
            ->assertStatus(422);
    }

    public function test_schoolos_backup_command_runs_successfully(): void
    {
        Storage::fake('local');

        $this->artisan('schoolos:backup')->assertSuccessful();
        $this->assertEquals(1, SystemBackup::count());
    }
}
