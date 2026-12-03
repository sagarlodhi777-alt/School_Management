<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parents', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->string('phone', 30)->nullable();
            $table->string('occupation', 120)->nullable();
            $table->string('address', 500)->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->rememberToken();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('parent_password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('parent_student', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->constrained('parents')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('relation', 30)->default('guardian'); // father, mother, guardian, other
            $table->boolean('is_primary')->default(false);
            $table->boolean('can_view_academics')->default(true);
            $table->boolean('can_view_fees')->default(true);
            $table->boolean('can_apply_leave')->default(true);
            $table->timestamps();

            $table->unique(['parent_id', 'student_id']);
        });

        Schema::create('student_leave_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('parent_id')->constrained('parents')->cascadeOnDelete();
            $table->string('leave_type', 30)->default('casual'); // sick, casual, family, other
            $table->date('start_date');
            $table->date('end_date');
            $table->text('reason');
            $table->string('attachment_path')->nullable();
            $table->string('attachment_name')->nullable();
            $table->string('status', 20)->default('pending')->index(); // pending, approved, rejected, cancelled
            $table->foreignId('reviewed_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->foreignId('reviewed_by_teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
            $table->text('reviewer_remarks')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['student_id', 'status']);
            $table->index(['parent_id', 'status']);
        });

        Schema::create('parent_notification_reads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->constrained('parents')->cascadeOnDelete();
            $table->foreignId('school_notification_id')->constrained('school_notifications')->cascadeOnDelete();
            $table->timestamp('read_at');
            $table->timestamps();

            $table->unique(['parent_id', 'school_notification_id'], 'parent_notif_reads_unique');
        });

        Schema::create('parent_teacher_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->constrained('parents')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained('teachers')->cascadeOnDelete();
            $table->string('subject', 160);
            $table->text('message');
            $table->text('reply')->nullable();
            $table->timestamp('replied_at')->nullable();
            $table->string('status', 20)->default('open')->index(); // open, replied, closed
            $table->timestamps();

            $table->index(['parent_id', 'student_id']);
            $table->index(['teacher_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parent_teacher_messages');
        Schema::dropIfExists('parent_notification_reads');
        Schema::dropIfExists('student_leave_requests');
        Schema::dropIfExists('parent_student');
        Schema::dropIfExists('parent_password_reset_tokens');
        Schema::dropIfExists('parents');
    }
};
