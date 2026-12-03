<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /** @var list<string> */
    private array $tenantTables = [
        'admins',
        'teachers',
        'students',
        'accountants',
        'parents',
        'academic_years',
        'academic_sessions',
        'school_classes',
        'sections',
        'subjects',
        'student_enrollments',
        'fee_categories',
        'fee_structures',
        'student_fees',
        'fee_discounts',
        'fee_payments',
        'expenses',
        'expense_categories',
        'student_attendances',
        'teacher_attendances',
        'homeworks',
        'examinations',
        'exam_schedules',
        'exam_marks',
        'school_notifications',
        'school_settings',
        'transport_vehicles',
        'transport_drivers',
        'transport_routes',
        'student_transport_allocations',
        'staff',
        'payroll_records',
        'salary_payments',
        'library_books',
        'library_memberships',
        'library_issues',
        'library_fines',
        'user_notifications',
        'notification_templates',
        'notification_preferences',
        'notification_provider_settings',
        'notification_delivery_logs',
        'scheduled_notifications',
        'generated_reports',
        'scheduled_reports',
        'system_backups',
        'login_activities',
    ];

    public function up(): void
    {
        // 1. Seed default subscription plans
        $now = now();
        $plans = [
            [
                'name' => 'Starter',
                'code' => 'STARTER',
                'description' => 'Essential school management for growing campuses.',
                'monthly_price' => 1999.00,
                'annual_price' => 19990.00,
                'trial_days' => 14,
                'student_limit' => 250,
                'staff_limit' => 35,
                'storage_limit_mb' => 1024,
                'features' => json_encode(['academics', 'attendance', 'basic_reports']),
                'status' => 'active',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'name' => 'Professional',
                'code' => 'PRO',
                'description' => 'Complete ERP with Parent Portal, Finance, Staff Payroll, Transport & Library.',
                'monthly_price' => 4999.00,
                'annual_price' => 49990.00,
                'trial_days' => 14,
                'student_limit' => 1500,
                'staff_limit' => 150,
                'storage_limit_mb' => 5120,
                'features' => json_encode(['academics', 'attendance', 'parent_portal', 'finance', 'payroll', 'transport', 'library', 'advanced_reports']),
                'status' => 'active',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'name' => 'Enterprise',
                'code' => 'ENTERPRISE',
                'description' => 'High-capacity multi-module platform with priority support and custom branding.',
                'monthly_price' => 9999.00,
                'annual_price' => 99990.00,
                'trial_days' => 30,
                'student_limit' => 10000,
                'staff_limit' => 1000,
                'storage_limit_mb' => 25600,
                'features' => json_encode(['all']),
                'status' => 'active',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ];

        foreach ($plans as $plan) {
            if (! DB::table('subscription_plans')->where('code', $plan['code'])->exists()) {
                DB::table('subscription_plans')->insert($plan);
            }
        }

        // 2. Create initial Tenant #1 from existing school_settings if present
        $schoolName = DB::table('school_settings')->where('key', 'school_name')->value('value') ?: 'SchoolOS Default Campus';
        $schoolEmail = DB::table('school_settings')->where('key', 'school_email')->value('value') ?: 'admin@schoolos.local';
        $schoolAddress = DB::table('school_settings')->where('key', 'school_address')->value('value') ?: 'Main Campus';
        $schoolPhone = DB::table('school_settings')->where('key', 'school_phone')->value('value');

        $defaultTenantId = DB::table('tenants')->where('code', 'DEFAULT')->value('id');
        if (! $defaultTenantId) {
            $defaultTenantId = DB::table('tenants')->insertGetId([
                'uuid' => (string) Str::uuid(),
                'name' => $schoolName,
                'code' => 'DEFAULT',
                'subdomain' => 'default',
                'email' => $schoolEmail,
                'phone' => $schoolPhone,
                'address' => $schoolAddress,
                'status' => 'active',
                'onboarding_completed_at' => $now,
                'approved_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            $proPlanId = DB::table('subscription_plans')->where('code', 'PRO')->value('id');
            if ($proPlanId) {
                DB::table('subscriptions')->insert([
                    'tenant_id' => $defaultTenantId,
                    'subscription_plan_id' => $proPlanId,
                    'billing_cycle' => 'annual',
                    'status' => 'active',
                    'starts_at' => $now,
                    'ends_at' => $now->copy()->addYear(),
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        // 3. Relax global unique constraint on school_settings.key -> unique per (tenant_id, key)
        if (Schema::hasTable('school_settings')) {
            Schema::table('school_settings', function (Blueprint $table) {
                $table->dropUnique('school_settings_key_unique');
            });
        }

        // 4. Add tenant_id to all tenant-owned tables and backfill existing records to Tenant #1
        foreach ($this->tenantTables as $tableName) {
            if (! Schema::hasTable($tableName) || Schema::hasColumn($tableName, 'tenant_id')) {
                continue;
            }

            Schema::table($tableName, function (Blueprint $table) {
                $table->unsignedBigInteger('tenant_id')->nullable()->index();
            });

            DB::table($tableName)->whereNull('tenant_id')->update(['tenant_id' => $defaultTenantId]);
        }

        if (Schema::hasTable('school_settings')) {
            Schema::table('school_settings', function (Blueprint $table) {
                $table->unique(['tenant_id', 'key'], 'school_settings_tenant_key_unique');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('school_settings')) {
            Schema::table('school_settings', function (Blueprint $table) {
                $table->dropUnique('school_settings_tenant_key_unique');
            });
        }

        foreach (array_reverse($this->tenantTables) as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'tenant_id')) {
                Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                    $table->dropIndex("{$tableName}_tenant_id_index");
                    $table->dropColumn('tenant_id');
                });
            }
        }
    }
};
