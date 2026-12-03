<?php

namespace Tests\Feature;

use App\Jobs\SendExternalNotificationJob;
use App\Mail\SchoolNotificationMail;
use App\Models\Admin;
use App\Models\NotificationDeliveryLog;
use App\Models\NotificationPreference;
use App\Models\NotificationProviderSetting;
use App\Models\ScheduledNotification;
use App\Models\Student;
use App\Models\UserNotification;
use App\Services\NotificationCenterService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NotificationSystemTest extends TestCase
{
    use RefreshDatabase;

    public function test_in_app_notification_creation_read_unread_mark_all_delete_and_cross_user_isolation(): void
    {
        $studentA = Student::create([
            'name' => 'Alice Student',
            'email' => 'alice.notif@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'NOTIF-S1',
        ]);
        $studentB = Student::create([
            'name' => 'Bob Student',
            'email' => 'bob.notif@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'NOTIF-S2',
        ]);

        $service = app(NotificationCenterService::class);

        $n1 = $service->dispatchToRecipient('student', $studentA->id, [
            'title' => 'Fee Reminder',
            'message' => 'Your tuition fee is due soon.',
            'category' => 'fee',
            'priority' => 'high',
        ]);
        $n2 = $service->dispatchToRecipient('student', $studentA->id, [
            'title' => 'Exam Schedule',
            'message' => 'Mid-term exams start next Monday.',
            'category' => 'exam',
            'priority' => 'normal',
        ]);
        $otherNotif = $service->dispatchToRecipient('student', $studentB->id, [
            'title' => 'Private Notice',
            'message' => 'For Bob only.',
            'category' => 'general',
            'priority' => 'normal',
        ]);

        $this->assertNotNull($n1);
        $this->assertNotNull($n2);
        $this->assertNotNull($otherNotif);

        // Student A can view their inbox and shared unread count
        $this->actingAs($studentA, 'student')
            ->get('/notifications/inbox')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Notifications/Inbox')
                ->where('unreadNotificationsCount', 2)
                ->has('notifications.data', 2)
            );

        // Mark read & unread
        $this->actingAs($studentA, 'student')->post("/notifications/{$n1->id}/read")->assertRedirect();
        $this->assertTrue($n1->fresh()->is_read);
        $this->assertNotNull($n1->fresh()->read_at);

        $this->actingAs($studentA, 'student')->post("/notifications/{$n1->id}/unread")->assertRedirect();
        $this->assertFalse($n1->fresh()->is_read);

        // Cross-user isolation: Student A cannot read/unread/delete Student B's notification
        $this->actingAs($studentA, 'student')->post("/notifications/{$otherNotif->id}/read")->assertForbidden();
        $this->actingAs($studentA, 'student')->post("/notifications/{$otherNotif->id}/unread")->assertForbidden();
        $this->actingAs($studentA, 'student')->delete("/notifications/{$otherNotif->id}")->assertForbidden();

        // Mark all read & delete own notification
        $this->actingAs($studentA, 'student')->post('/notifications/read-all')->assertRedirect();
        $this->assertEquals(0, UserNotification::where('recipient_type', 'student')->where('recipient_id', $studentA->id)->where('is_read', false)->count());

        $this->actingAs($studentA, 'student')->delete("/notifications/{$n1->id}")->assertRedirect();
        $this->assertSoftDeleted('user_notifications', ['id' => $n1->id]);
    }

    public function test_template_rendering_escapes_html_and_rejects_unsupported_variables(): void
    {
        $service = app(NotificationCenterService::class);

        $rendered = $service->renderTemplate(
            'Hello {{student_name}}, your fee of {{fee_amount}} is due on {{due_date}}.',
            [
                'student_name' => '<script>alert(1)</script>',
                'fee_amount' => '$500',
                'due_date' => '2026-12-31',
            ]
        );

        $this->assertStringNotContainsString('<script>', $rendered);
        $this->assertStringContainsString('&lt;script&gt;alert(1)&lt;/script&gt;', $rendered);
        $this->assertStringContainsString('$500', $rendered);

        $this->expectException(ValidationException::class);
        $service->renderTemplate('Invalid {{unknown_placeholder}} here.', []);
    }

    public function test_provider_settings_encryption_and_masked_dashboard_response(): void
    {
        $admin = Admin::create([
            'name' => 'Notif Admin',
            'email' => 'notifadmin@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->actingAs($admin, 'admin')
            ->post('/admin/notification-center/providers/sms', [
                'provider_name' => 'twilio',
                'is_enabled' => true,
                'sender_id' => '+15551234567',
                'secret' => 'SUPER_SECRET_TWILIO_TOKEN_999',
            ])
            ->assertRedirect();

        $setting = NotificationProviderSetting::where('channel', 'sms')->firstOrFail();
        $this->assertTrue($setting->is_enabled);
        $this->assertSame('SUPER_SECRET_TWILIO_TOKEN_999', $setting->config['api_key']);

        // Dashboard inertia props must mask secrets and never expose raw token
        $this->actingAs($admin, 'admin')
            ->get('/admin/notification-center')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Notifications/Dashboard')
                ->where('providers.sms.has_secret', true)
                ->missing('providers.sms.config.api_key')
            );
    }

    public function test_email_delivery_succeeds_with_mail_fake_and_unconfigured_sms_logs_honest_failure(): void
    {
        Mail::fake();

        $student = Student::create([
            'name' => 'Mail Student',
            'email' => 'mail.student@school.edu',
            'phone' => '+15559876543',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'NOTIF-M1',
        ]);

        NotificationProviderSetting::create([
            'channel' => 'email',
            'provider_name' => 'laravel_mail',
            'is_enabled' => true,
            'config' => ['from_address' => 'noreply@school.edu'],
        ]);

        // SMS is enabled in UI, but missing credentials -> must fail honestly
        NotificationProviderSetting::create([
            'channel' => 'sms',
            'provider_name' => 'twilio',
            'is_enabled' => true,
            'config' => [],
        ]);

        NotificationPreference::create([
            'user_type' => 'student',
            'user_id' => $student->id,
            'category' => 'fee',
            'in_app_enabled' => true,
            'email_enabled' => true,
            'sms_enabled' => true,
            'whatsapp_enabled' => false,
        ]);

        $service = app(NotificationCenterService::class);
        $service->dispatchToRecipient('student', $student->id, [
            'title' => 'Tuition Invoice',
            'message' => 'Invoice #101 is ready.',
            'category' => 'fee',
            'priority' => 'normal',
        ]);

        Mail::assertSent(SchoolNotificationMail::class, function ($mail) {
            return $mail->hasTo('mail.student@school.edu');
        });

        $emailLog = NotificationDeliveryLog::where('channel', 'email')->firstOrFail();
        $this->assertSame('sent', $emailLog->status);

        // Unconfigured SMS must NOT fake success; it must record failed with honest error_message
        $smsLog = NotificationDeliveryLog::where('channel', 'sms')->firstOrFail();
        $this->assertSame('failed', $smsLog->status);
        $this->assertStringContainsString('not configured', strtolower((string) $smsLog->failure_reason));
    }

    public function test_user_preferences_opt_out_and_critical_priority_bypass(): void
    {
        $student = Student::create([
            'name' => 'Pref Student',
            'email' => 'pref.student@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'NOTIF-P1',
        ]);

        // Save opt-out for 'general' via controller
        $this->actingAs($student, 'student')
            ->post('/notifications/preferences', [
                'category' => 'general',
                'in_app_enabled' => false,
                'email_enabled' => false,
                'sms_enabled' => false,
                'whatsapp_enabled' => false,
            ])
            ->assertRedirect();

        $service = app(NotificationCenterService::class);

        // Normal priority respects opt-out
        $skipped = $service->dispatchToRecipient('student', $student->id, [
            'title' => 'General Update',
            'message' => 'Should be skipped.',
            'category' => 'general',
            'priority' => 'normal',
        ]);
        $this->assertNull($skipped);

        // Critical priority bypasses opt-out
        $critical = $service->dispatchToRecipient('student', $student->id, [
            'title' => 'Emergency Alert',
            'message' => 'School closed due to weather.',
            'category' => 'general',
            'priority' => 'critical',
        ]);
        $this->assertNotNull($critical);
    }

    public function test_scheduled_notification_execution_and_dedupe_key_prevents_duplicates(): void
    {
        $student = Student::create([
            'name' => 'Sched Student',
            'email' => 'sched.student@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'NOTIF-SC1',
        ]);

        $scheduled = ScheduledNotification::create([
            'title' => 'Scheduled Fee Notice',
            'message' => 'Please settle your balance.',
            'category' => 'fee',
            'priority' => 'normal',
            'channel' => 'in_app',
            'target_audience' => 'students',
            'scheduled_for' => now()->subMinutes(5),
            'status' => 'scheduled',
            'dedupe_key' => 'test-sched-1',
        ]);

        $this->artisan('notifications:process-scheduled')->assertSuccessful();

        $this->assertSame('executed', $scheduled->fresh()->status);
        $this->assertEquals(1, UserNotification::where('recipient_type', 'student')->where('recipient_id', $student->id)->where('title', 'Scheduled Fee Notice')->count());

        // Running again must not duplicate
        $this->artisan('notifications:process-scheduled')->assertSuccessful();
        $this->assertEquals(1, UserNotification::where('recipient_type', 'student')->where('recipient_id', $student->id)->where('title', 'Scheduled Fee Notice')->count());
    }

    public function test_non_admin_cannot_access_admin_notification_center(): void
    {
        $student = Student::create([
            'name' => 'NonAdmin Student',
            'email' => 'nonadmin.notif@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'NOTIF-NA1',
        ]);

        $this->actingAs($student, 'student')
            ->get('/admin/notification-center')
            ->assertRedirect('/admin/login');
    }
}
