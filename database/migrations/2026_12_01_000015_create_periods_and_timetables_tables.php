<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('periods', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80)->unique();
            $table->time('start_time');
            $table->time('end_time');
            $table->boolean('is_break')->default(false);
            $table->unsignedSmallInteger('sort_order')->default(1);
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('timetables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('school_class_id')->constrained('school_classes')->cascadeOnDelete();
            $table->foreignId('section_id')->constrained('sections')->cascadeOnDelete();
            $table->foreignId('period_id')->constrained('periods')->cascadeOnDelete();
            $table->string('day_of_week', 15)->index();
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->nullOnDelete();
            $table->foreignId('teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
            $table->string('room_number', 50)->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();

            $table->unique(
                ['academic_year_id', 'school_class_id', 'section_id', 'day_of_week', 'period_id'],
                'timetable_class_slot_unique',
            );

            $table->unique(
                ['academic_year_id', 'teacher_id', 'day_of_week', 'period_id'],
                'timetable_teacher_slot_unique',
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('timetables');
        Schema::dropIfExists('periods');
    }
};

