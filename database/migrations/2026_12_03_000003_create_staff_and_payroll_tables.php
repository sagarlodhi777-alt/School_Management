<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('staff_departments', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('code', 30)->unique();
            $table->text('description')->nullable();
            $table->unsignedBigInteger('head_staff_id')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('staff_designations', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('code', 30)->unique();
            $table->text('description')->nullable();
            $table->boolean('is_teaching')->default(false);
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('staff', function (Blueprint $table) {
            $table->id();
            $table->string('employee_id', 40)->unique();
            $table->foreignId('teacher_id')->nullable()->unique()->constrained('teachers')->nullOnDelete();
            $table->foreignId('accountant_id')->nullable()->unique()->constrained('accountants')->nullOnDelete();
            $table->foreignId('department_id')->nullable()->constrained('staff_departments')->nullOnDelete();
            $table->foreignId('designation_id')->nullable()->constrained('staff_designations')->nullOnDelete();
            $table->string('staff_category', 20)->default('non_teaching')->index(); // teaching, non_teaching
            $table->string('employment_type', 20)->default('full_time'); // full_time, part_time, contract, temporary
            $table->string('status', 20)->default('active')->index(); // active, inactive, resigned, terminated, retired
            $table->string('full_name', 150);
            $table->string('photo_path')->nullable();
            $table->string('gender', 20)->nullable();
            $table->date('date_of_birth')->nullable();
            $table->string('email', 150)->unique();
            $table->string('mobile_number', 30);
            $table->string('emergency_contact', 60)->nullable();
            $table->string('address', 500)->nullable();
            $table->string('city', 80)->nullable();
            $table->string('state', 80)->nullable();
            $table->string('pin_code', 20)->nullable();
            $table->date('joining_date');
            $table->string('qualification', 180)->nullable();
            $table->unsignedSmallInteger('experience_years')->default(0);
            $table->string('previous_organization', 180)->nullable();
            $table->decimal('basic_salary', 12, 2)->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('staff_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->date('attendance_date');
            $table->string('status', 20)->default('present')->index(); // present, absent, half_day, late, leave, holiday
            $table->string('check_in_time', 10)->nullable();
            $table->string('check_out_time', 10)->nullable();
            $table->text('remarks')->nullable();
            $table->foreignId('marked_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->timestamps();

            $table->unique(['staff_id', 'attendance_date']);
        });

        Schema::create('staff_leave_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('code', 30)->unique();
            $table->unsignedSmallInteger('max_days_per_year')->default(12);
            $table->boolean('is_paid')->default(true);
            $table->text('description')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('staff_leave_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->foreignId('leave_type_id')->constrained('staff_leave_types');
            $table->date('start_date');
            $table->date('end_date');
            $table->unsignedSmallInteger('total_days')->default(1);
            $table->text('reason');
            $table->string('attachment_path')->nullable();
            $table->string('attachment_name')->nullable();
            $table->string('status', 20)->default('pending')->index(); // pending, approved, rejected, cancelled
            $table->foreignId('reviewed_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->text('reviewer_remarks')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['staff_id', 'status']);
        });

        Schema::create('salary_components', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('code', 40)->unique();
            $table->string('type', 20)->index(); // earning, deduction
            $table->string('calculation_type', 30)->default('fixed'); // fixed, percentage_of_basic
            $table->decimal('default_amount', 12, 2)->default(0);
            $table->boolean('is_statutory')->default(false);
            $table->boolean('requires_manual_verification')->default(false);
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('staff_salary_structures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->unique()->constrained('staff')->cascadeOnDelete();
            $table->decimal('basic_salary', 12, 2)->default(0);
            $table->date('effective_from')->nullable();
            $table->text('notes')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('staff_salary_structure_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('salary_structure_id')->constrained('staff_salary_structures')->cascadeOnDelete();
            $table->foreignId('salary_component_id')->constrained('salary_components')->cascadeOnDelete();
            $table->decimal('amount', 12, 2)->default(0);
            $table->timestamps();

            $table->unique(['salary_structure_id', 'salary_component_id'], 'salary_structure_component_unique');
        });

        Schema::create('payroll_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->unsignedTinyInteger('payroll_month');
            $table->unsignedSmallInteger('payroll_year');
            $table->decimal('basic_salary', 12, 2)->default(0);
            $table->decimal('total_earnings', 12, 2)->default(0);
            $table->decimal('total_deductions', 12, 2)->default(0);
            $table->unsignedSmallInteger('unpaid_leave_days')->default(0);
            $table->decimal('unpaid_leave_deduction', 12, 2)->default(0);
            $table->decimal('gross_salary', 12, 2)->default(0);
            $table->decimal('net_salary', 12, 2)->default(0);
            $table->string('status', 20)->default('draft')->index(); // draft, pending_approval, approved, paid, cancelled
            $table->boolean('requires_manual_verification')->default(false);
            $table->foreignId('generated_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->foreignId('approved_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->unique(['staff_id', 'payroll_month', 'payroll_year'], 'payroll_staff_period_unique');
        });

        Schema::create('payroll_record_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payroll_record_id')->constrained('payroll_records')->cascadeOnDelete();
            $table->string('component_name', 120);
            $table->string('component_type', 20); // earning, deduction
            $table->decimal('amount', 12, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('salary_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payroll_record_id')->constrained('payroll_records')->cascadeOnDelete();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->foreignId('expense_id')->nullable()->constrained('expenses')->nullOnDelete();
            $table->decimal('amount', 12, 2);
            $table->date('payment_date');
            $table->string('payment_method', 30)->default('bank_transfer'); // cash, bank_transfer, upi, cheque, other
            $table->string('transaction_reference', 120)->nullable();
            $table->text('remarks')->nullable();
            $table->string('status', 20)->default('paid');
            $table->foreignId('recorded_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->foreignId('recorded_by_accountant_id')->nullable()->constrained('accountants')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('staff_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->string('document_type', 40); // identity_proof, qualification, experience, appointment_letter, agreement, other
            $table->string('title', 140);
            $table->string('file_path');
            $table->string('original_name');
            $table->string('mime_type', 100)->nullable();
            $table->unsignedBigInteger('file_size')->default(0);
            $table->foreignId('uploaded_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('staff_activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->string('action', 80);
            $table->text('description');
            $table->string('actor_type', 40)->nullable();
            $table->unsignedBigInteger('actor_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('staff_activity_logs');
        Schema::dropIfExists('staff_documents');
        Schema::dropIfExists('salary_payments');
        Schema::dropIfExists('payroll_record_items');
        Schema::dropIfExists('payroll_records');
        Schema::dropIfExists('staff_salary_structure_items');
        Schema::dropIfExists('staff_salary_structures');
        Schema::dropIfExists('salary_components');
        Schema::dropIfExists('staff_leave_applications');
        Schema::dropIfExists('staff_leave_types');
        Schema::dropIfExists('staff_attendances');
        Schema::dropIfExists('staff');
        Schema::dropIfExists('staff_designations');
        Schema::dropIfExists('staff_departments');
    }
};
