<?php

namespace Tests\Feature;

use App\Models\Accountant;
use App\Models\Admin;
use App\Models\Student;
use App\Models\Teacher;
use App\Notifications\PanelResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PanelAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, array{0: string, 1: class-string, 2: string, 3: string}>
     */
    public static function panelProvider(): array
    {
        return [
            'admin' => ['admin', Admin::class, 'admins', 'admin_password_reset_tokens'],
            'teacher' => ['teacher', Teacher::class, 'teachers', 'teacher_password_reset_tokens'],
            'student' => ['student', Student::class, 'students', 'student_password_reset_tokens'],
            'accountant' => ['accountant', Accountant::class, 'accountants', 'accountant_password_reset_tokens'],
        ];
    }

    public function test_common_users_table_does_not_exist(): void
    {
        $this->assertFalse(Schema::hasTable('users'));
        $this->assertFalse(Schema::hasTable('password_reset_tokens'));

        $this->assertTrue(Schema::hasTable('admins'));
        $this->assertTrue(Schema::hasTable('teachers'));
        $this->assertTrue(Schema::hasTable('students'));
        $this->assertTrue(Schema::hasTable('accountants'));
    }

    #[DataProvider('panelProvider')]
    public function test_login_page_renders(string $panel): void
    {
        $response = $this->get("/{$panel}/login");

        $response->assertOk();
        $studly = Str::studly($panel);
        $response->assertInertia(fn ($page) => $page->component("Auth/{$studly}Login"));
    }

    #[DataProvider('panelProvider')]
    public function test_user_can_login_with_valid_credentials(string $panel, string $modelClass): void
    {
        $user = $modelClass::create([
            'name' => 'Test User',
            'email' => "{$panel}@school.edu",
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $response = $this->post("/{$panel}/login", [
            'email' => "{$panel}@school.edu",
            'password' => 'Secret@123',
            'remember' => false,
        ]);

        $response->assertRedirect("/{$panel}/dashboard");
        $this->assertAuthenticatedAs($user, $panel);

        $dashboardResponse = $this->get("/{$panel}/dashboard");
        $dashboardResponse->assertOk();
    }

    #[DataProvider('panelProvider')]
    public function test_user_cannot_login_with_incorrect_password(string $panel, string $modelClass): void
    {
        $modelClass::create([
            'name' => 'Test User',
            'email' => "{$panel}@school.edu",
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $response = $this->from("/{$panel}/login")->post("/{$panel}/login", [
            'email' => "{$panel}@school.edu",
            'password' => 'WrongPassword!',
        ]);

        $response->assertRedirect("/{$panel}/login");
        $response->assertSessionHasErrors('email');
        $this->assertGuest($panel);
    }

    #[DataProvider('panelProvider')]
    public function test_inactive_account_is_rejected(string $panel, string $modelClass): void
    {
        $modelClass::create([
            'name' => 'Inactive User',
            'email' => "inactive-{$panel}@school.edu",
            'password' => 'Secret@123',
            'status' => 'inactive',
        ]);

        $response = $this->from("/{$panel}/login")->post("/{$panel}/login", [
            'email' => "inactive-{$panel}@school.edu",
            'password' => 'Secret@123',
        ]);

        $response->assertRedirect("/{$panel}/login");
        $response->assertSessionHasErrors('email');
        $this->assertGuest($panel);
    }

    #[DataProvider('panelProvider')]
    public function test_remember_me_sets_recaller_cookie(string $panel, string $modelClass): void
    {
        $user = $modelClass::create([
            'name' => 'Remember User',
            'email' => "remember-{$panel}@school.edu",
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $response = $this->post("/{$panel}/login", [
            'email' => "remember-{$panel}@school.edu",
            'password' => 'Secret@123',
            'remember' => true,
        ]);

        $response->assertRedirect("/{$panel}/dashboard");
        $this->assertAuthenticatedAs($user, $panel);

        $recallerName = Auth::guard($panel)->getRecallerName();
        $response->assertCookie($recallerName);
    }

    #[DataProvider('panelProvider')]
    public function test_login_is_rate_limited(string $panel, string $modelClass): void
    {
        $modelClass::create([
            'name' => 'Rate Limited User',
            'email' => "rate-{$panel}@school.edu",
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->post("/{$panel}/login", [
                'email' => "rate-{$panel}@school.edu",
                'password' => 'WrongPassword!',
            ]);
        }

        $response = $this->post("/{$panel}/login", [
            'email' => "rate-{$panel}@school.edu",
            'password' => 'Secret@123',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertStringContainsString(
            'Too many login attempts',
            session('errors')->first('email'),
        );
        $this->assertGuest($panel);
    }

    #[DataProvider('panelProvider')]
    public function test_user_can_logout_and_cannot_access_dashboard_afterwards(string $panel, string $modelClass): void
    {
        $user = $modelClass::create([
            'name' => 'Logout User',
            'email' => "logout-{$panel}@school.edu",
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->actingAs($user, $panel);

        $response = $this->post("/{$panel}/logout");

        $response->assertRedirect("/{$panel}/login");
        $this->assertGuest($panel);

        $this->get("/{$panel}/dashboard")->assertRedirect("/{$panel}/login");
    }

    #[DataProvider('panelProvider')]
    public function test_unauthorized_dashboard_access_redirects_to_login(string $panel): void
    {
        $this->get("/{$panel}/dashboard")->assertRedirect("/{$panel}/login");
    }

    #[DataProvider('panelProvider')]
    public function test_cross_panel_access_is_prevented(string $panel, string $modelClass): void
    {
        $user = $modelClass::create([
            'name' => 'Isolated User',
            'email' => "iso-{$panel}@school.edu",
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->actingAs($user, $panel);

        foreach (['admin', 'teacher', 'student', 'accountant'] as $otherPanel) {
            if ($otherPanel === $panel) {
                $this->get("/{$otherPanel}/dashboard")->assertOk();
            } else {
                $this->get("/{$otherPanel}/dashboard")->assertRedirect("/{$otherPanel}/login");
                $this->assertGuest($otherPanel);
            }
        }
    }

    #[DataProvider('panelProvider')]
    public function test_forgot_password_sends_notification_and_never_reveals_unknown_email(string $panel, string $modelClass): void
    {
        Notification::fake();

        $user = $modelClass::create([
            'name' => 'Reset User',
            'email' => "reset-{$panel}@school.edu",
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $knownResponse = $this->post("/{$panel}/forgot-password", [
            'email' => $user->email,
        ]);

        $knownResponse->assertSessionHas('status');
        Notification::assertSentTo($user, PanelResetPasswordNotification::class);

        $unknownResponse = $this->post("/{$panel}/forgot-password", [
            'email' => "nonexistent-{$panel}@school.edu",
        ]);

        $unknownResponse->assertSessionHas('status', $knownResponse->getSession()->get('status'));
        Notification::assertCount(1);
    }

    #[DataProvider('panelProvider')]
    public function test_valid_reset_token_resets_password_and_is_single_use(string $panel, string $modelClass, string $broker, string $tokenTable): void
    {
        $user = $modelClass::create([
            'name' => 'Reset User',
            'email' => "valid-reset-{$panel}@school.edu",
            'password' => 'OldSecret@123',
            'status' => 'active',
        ]);

        $token = Password::broker($broker)->createToken($user);

        $this->get("/{$panel}/reset-password/{$token}?email={$user->email}")
            ->assertOk();

        $response = $this->post("/{$panel}/reset-password", [
            'token' => $token,
            'email' => $user->email,
            'password' => 'NewSecret@456',
            'password_confirmation' => 'NewSecret@456',
        ]);

        $response->assertRedirect("/{$panel}/login");
        $response->assertSessionHas('status');

        $user->refresh();
        $this->assertTrue(Hash::check('NewSecret@456', $user->password));
        $this->assertDatabaseMissing($tokenTable, ['email' => $user->email]);

        // Token must be single-use
        $reuseResponse = $this->post("/{$panel}/reset-password", [
            'token' => $token,
            'email' => $user->email,
            'password' => 'AnotherSecret@789',
            'password_confirmation' => 'AnotherSecret@789',
        ]);

        $reuseResponse->assertSessionHasErrors('email');
    }

    #[DataProvider('panelProvider')]
    public function test_expired_reset_token_is_rejected(string $panel, string $modelClass, string $broker, string $tokenTable): void
    {
        $user = $modelClass::create([
            'name' => 'Expired Token User',
            'email' => "expired-{$panel}@school.edu",
            'password' => 'OldSecret@123',
            'status' => 'active',
        ]);

        $token = Password::broker($broker)->createToken($user);

        DB::table($tokenTable)
            ->where('email', $user->email)
            ->update(['created_at' => now()->subMinutes(120)]);

        $response = $this->post("/{$panel}/reset-password", [
            'token' => $token,
            'email' => $user->email,
            'password' => 'NewSecret@456',
            'password_confirmation' => 'NewSecret@456',
        ]);

        $response->assertSessionHasErrors('email');
        $user->refresh();
        $this->assertTrue(Hash::check('OldSecret@123', $user->password));
    }
}

