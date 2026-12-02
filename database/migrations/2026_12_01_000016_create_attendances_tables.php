<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('school_class_id')->constrained('school_classes')->cascadeOnDelete();
            $table->foreignId('section_id')->constrained('sections')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->date('attendance_date')->index();
            $table->string('status', 20)->default('present')->index();
            $table->string('remarks', 255)->nullable();
            $table->string('marked_by_type', 20)->nullable();
            $table->unsignedBigInteger('marked_by_id')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'attendance_date'], 'student_attendance_unique_day');
            $table->index(['school_class_id', 'section_id', 'attendance_date'], 'student_attendance_class_date_idx');
        });

        Schema::create('teacher_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('teachers')->cascadeOnDelete();
            $table->date('attendance_date')->index();
            $table->string('status', 20)->default('present')->index();
            $table->string('remarks', 255)->nullable();
            $table->foreignId('marked_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->timestamps();

            $table->unique(['teacher_id', 'attendance_date'], 'teacher_attendance_unique_day');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teacher_attendances');
        Schema::dropIfExists('student_attendances');
    }
};

