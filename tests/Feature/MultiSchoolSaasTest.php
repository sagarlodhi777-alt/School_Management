<?php

namespace Tests\Feature;

use App\Models\Admin;
use App\Models\GeneratedReport;
use App\Models\Student;
use App\Models\StudentFee;
use App\Models\SubscriptionInvoice;
use App\Models\SubscriptionPayment;
use App\Models\SubscriptionPlan;
use App\Models\SuperAdmin;
use App\Models\SupportTicket;
use App\Models\Tenant;
use App\Services\Tenancy\TenantContext;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MultiSchoolSaasTest extends TestCase
{
    use RefreshDatabase;

    public function test_school_registration_onboarding_creates_tenant_admin_settings_and_trial_subscription(): void
    {
        $response = $this->post('/register-school', [
            'school_name' => 'Sunrise Public School',
            'school_code' => 'SUNRISE01',
            'school_email' => 'info@sunrise.edu',
            'admin_name' => 'Sunrise Principal',
            'admin_email' => 'principal@sunrise.edu',
            'password' => 'Secret@123',
            'password_confirmation' => 'Secret@123',
        ]);

        $response->assertRedirect('/admin/dashboard');

        $tenant = Tenant::where('code', 'SUNRISE01')->firstOrFail();
        $this->assertSame('trial', $tenant->status);
        $this->assertDatabaseHas('admins', [
            'email' => 'principal@sunrise.edu',
            'tenant_id' => $tenant->id,
        ]);
        $this->assertDatabaseHas('subscriptions', [
            'tenant_id' => $tenant->id,
            'status' => 'trial',
        ]);
        $this->assertDatabaseHas('school_settings', [
            'tenant_id' => $tenant->id,
            'key' => 'school_name',
            'value' => 'Sunrise Public School',
        ]);

        // Duplicate school code rejected
        $this->post('/register-school', [
            'school_name' => 'Duplicate School',
            'school_code' => 'SUNRISE01',
            'school_email' => 'dup@sunrise.edu',
            'admin_name' => 'Dup Admin',
            'admin_email' => 'dup@sunrise.edu',
            'password' => 'Secret@123',
            'password_confirmation' => 'Secret@123',
        ])->assertSessionHasErrors('school_code');
    }

    public function test_strict_cross_tenant_isolation_across_students_reports_and_queries(): void
    {
        $tenantA = Tenant::create([
            'name' => 'Alpha Academy',
            'code' => 'ALPHA',
            'email' => 'alpha@edu.test',
            'status' => 'active',
        ]);
        $tenantB = Tenant::create([
            'name' => 'Beta Academy',
            'code' => 'BETA',
            'email' => 'beta@edu.test',
            'status' => 'active',
        ]);

        $adminA = Admin::create([
            'tenant_id' => $tenantA->id,
            'name' => 'Admin A',
            'email' => 'admina@alpha.test',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);
        $adminB = Admin::create([
            'tenant_id' => $tenantB->id,
            'name' => 'Admin B',
            'email' => 'adminb@beta.test',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $studentA = Student::create([
            'tenant_id' => $tenantA->id,
            'name' => 'Alpha Student',
            'email' => 'sa@alpha.test',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'ALP-1',
        ]);
        $studentB = Student::create([
            'tenant_id' => $tenantB->id,
            'name' => 'Beta Student',
            'email' => 'sb@beta.test',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'BET-1',
        ]);

        $reportB = GeneratedReport::create([
            'tenant_id' => $tenantB->id,
            'report_key' => 'students.complete_list',
            'report_name' => 'Beta Secret Report',
            'category' => 'students',
            'format' => 'pdf',
            'generated_by_type' => 'admin',
            'generated_by_id' => $adminB->id,
            'status' => 'completed',
        ]);

        // TenantContext::runForTenant isolates direct Eloquent queries
        $alphaCount = TenantContext::runForTenant($tenantA->id, fn () => Student::count());
        $this->assertSame(1, $alphaCount);
        $alphaNames = TenantContext::runForTenant($tenantA->id, fn () => Student::pluck('name')->all());
        $this->assertSame(['Alpha Student'], $alphaNames);

        // HTTP: Admin A only sees Alpha Student in /reports/center and cannot access Beta Student or Beta Report
        $this->actingAs($adminA, 'admin')
            ->get('/reports/center?report_key=students.complete_list')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('preview.rows', 1)
                ->where('preview.rows.0.name', 'Alpha Student')
            );

        // Cross-tenant IDOR attempt on Beta's student & Beta's report
        $this->actingAs($adminA, 'admin')->get("/admin/students/{$studentB->id}/edit")->assertNotFound();
        $this->actingAs($adminA, 'admin')->get("/reports/history/{$reportB->id}/download")->assertNotFound();
    }

    public function test_suspended_tenant_is_blocked_from_mutating_operations_and_resource_limits_enforced(): void
    {
        $plan = SubscriptionPlan::create([
            'name' => 'Micro Plan',
            'code' => 'MICRO',
            'monthly_price' => 999,
            'annual_price' => 9990,
            'trial_days' => 7,
            'student_limit' => 1,
            'staff_limit' => 5,
            'storage_limit_mb' => 500,
            'status' => 'active',
        ]);

        $tenant = Tenant::create([
            'name' => 'Limit School',
            'code' => 'LIMIT1',
            'email' => 'limit@edu.test',
            'status' => 'active',
        ]);
        $tenant->subscriptions()->create([
            'subscription_plan_id' => $plan->id,
            'billing_cycle' => 'monthly',
            'status' => 'active',
            'starts_at' => now(),
            'ends_at' => now()->addMonth(),
        ]);

        $admin = Admin::create([
            'tenant_id' => $tenant->id,
            'name' => 'Limit Admin',
            'email' => 'limitadmin@edu.test',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        // 1st student allowed
        Student::create([
            'tenant_id' => $tenant->id,
            'name' => 'First Student',
            'email' => 's1@limit.test',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'LIM-1',
        ]);

        // 2nd student blocked by TenantLimitService
        $this->actingAs($admin, 'admin')
            ->post('/admin/students', [
                'name' => 'Second Student',
                'email' => 's2@limit.test',
                'password' => 'Secret@123',
                'status' => 'active',
            ])
            ->assertSessionHasErrors('limit');

        // Suspend tenant -> mutating POST blocked by ResolveTenantContext
        $tenant->update(['status' => 'suspended']);

        $this->actingAs($admin, 'admin')
            ->post('/admin/tenant-settings/branding', [
                'name' => 'Hacked Name',
                'email' => 'limit@edu.test',
                'primary_color' => '#000000',
                'secondary_color' => '#ffffff',
            ])
            ->assertSessionHas('error');

        $this->assertSame('Limit School', $tenant->fresh()->name);
    }

    public function test_super_admin_panel_separation_and_billing_webhook_verification_and_idempotency(): void
    {
        $superAdmin = SuperAdmin::create([
            'name' => 'Platform Owner',
            'email' => 'owner@schoolos.saas',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $tenant = Tenant::create([
            'name' => 'Webhook School',
            'code' => 'HOOK1',
            'email' => 'hook@edu.test',
            'status' => 'trial',
        ]);

        $plan = SubscriptionPlan::where('code', 'PRO')->firstOrFail();

        $this->actingAs($superAdmin, 'super_admin')
            ->get('/super-admin/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('SuperAdmin/Dashboard'));

        $this->actingAs($superAdmin, 'super_admin')
            ->post("/super-admin/tenants/{$tenant->id}/subscription", [
                'subscription_plan_id' => $plan->id,
                'billing_cycle' => 'monthly',
                'status' => 'trial',
            ])
            ->assertRedirect();

        $invoice = SubscriptionInvoice::where('tenant_id', $tenant->id)->firstOrFail();
        $this->assertSame('pending', $invoice->status);

        // Webhook with invalid signature -> 401
        config(['services.razorpay.webhook_secret' => 'test_webhook_secret_123']);
        $payload = json_encode([
            'event_id' => 'evt_unique_001',
            'event' => 'payment.captured',
            'invoice_number' => $invoice->invoice_number,
            'payment_id' => 'pay_12345',
            'order_id' => 'order_12345',
        ]);

        $this->postJson('/webhooks/razorpay', json_decode($payload, true), [
            'X-Razorpay-Signature' => 'invalid_sig',
        ])->assertStatus(401);

        // Valid HMAC-SHA256 signature -> marks invoice paid & activates tenant
        $validSig = hash_hmac('sha256', $payload, 'test_webhook_secret_123');
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $validSig,
            'CONTENT_TYPE' => 'application/json',
        ], $payload)->assertOk()->assertJson(['status' => 'processed']);

        $this->assertSame('paid', $invoice->fresh()->status);
        $this->assertSame('active', $tenant->fresh()->status);
        $this->assertEquals(1, SubscriptionPayment::where('subscription_invoice_id', $invoice->id)->count());

        // Replay same event_id -> idempotent, no duplicate payment
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $validSig,
            'CONTENT_TYPE' => 'application/json',
        ], $payload)->assertOk()->assertJson(['status' => 'already_processed']);

        $this->assertEquals(1, SubscriptionPayment::where('subscription_invoice_id', $invoice->id)->count());
    }

    public function test_school_admin_cannot_access_super_admin_dashboard(): void
    {
        $tenant = Tenant::create([
            'name' => 'School X',
            'code' => 'SCHX',
            'email' => 'x@edu.test',
            'status' => 'active',
        ]);
        $admin = Admin::create([
            'tenant_id' => $tenant->id,
            'name' => 'School X Admin',
            'email' => 'admin@schoolx.test',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->actingAs($admin, 'admin')
            ->get('/super-admin/dashboard')
            ->assertRedirect('/super-admin/login');
    }
}
