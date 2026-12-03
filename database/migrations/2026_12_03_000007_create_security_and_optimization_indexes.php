<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('login_activities', function (Blueprint $table) {
            $table->id();
            $table->string('guard', 30);
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('email', 160);
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->string('status', 20); // success, failed, inactive
            $table->timestamp('created_at')->useCurrent();

            $table->index(['guard', 'user_id', 'created_at']);
            $table->index(['email', 'created_at']);
        });

        Schema::create('system_backups', function (Blueprint $table) {
            $table->id();
            $table->string('backup_name', 160);
            $table->string('backup_type', 30)->default('database');
            $table->string('disk', 30)->default('local');
            $table->string('file_path')->nullable();
            $table->unsignedBigInteger('file_size')->default(0);
            $table->string('checksum_sha256', 64)->nullable();
            $table->string('status', 20)->default('completed');
            $table->unsignedBigInteger('created_by_admin_id')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Targeted composite indexes for reporting & dashboard performance
        Schema::table('student_attendances', function (Blueprint $table) {
            $table->index(['academic_year_id', 'school_class_id', 'attendance_date'], 'idx_att_year_class_date');
        });

        Schema::table('student_fees', function (Blueprint $table) {
            $table->index(['student_id', 'status'], 'idx_sf_student_status');
        });

        Schema::table('fee_payments', function (Blueprint $table) {
            $table->index(['payment_date', 'payment_method'], 'idx_fp_date_method');
        });

        Schema::table('exam_marks', function (Blueprint $table) {
            $table->index(['student_id', 'exam_schedule_id'], 'idx_em_student_schedule');
        });
    }

    public function down(): void
    {
        Schema::table('exam_marks', fn (Blueprint $table) => $table->dropIndex('idx_em_student_schedule'));
        Schema::table('fee_payments', fn (Blueprint $table) => $table->dropIndex('idx_fp_date_method'));
        Schema::table('student_fees', fn (Blueprint $table) => $table->dropIndex('idx_sf_student_status'));
        Schema::table('student_attendances', fn (Blueprint $table) => $table->dropIndex('idx_att_year_class_date'));
        Schema::dropIfExists('system_backups');
        Schema::dropIfExists('login_activities');
    }
};
