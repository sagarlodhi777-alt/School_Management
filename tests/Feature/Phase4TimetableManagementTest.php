<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Admin;
use App\Models\Period;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentEnrollment;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase4TimetableManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_complete_timetable_workflow_and_conflict_prevention(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher One', 'email' => 't1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student One', 'email' => 's1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $year = AcademicYear::create([
            'name' => '2026-2027',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
            'status' => 'active',
        ]);

        $class10 = SchoolClass::create(['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active']);
        $secA = Section::create(['school_class_id' => $class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $secB = Section::create(['school_class_id' => $class10->id, 'name' => 'B', 'capacity' => 40, 'status' => 'active']);
        $math = Subject::create(['name' => 'Math', 'code' => 'MATH', 'type' => 'theory', 'status' => 'active']);

        StudentEnrollment::create([
            'student_id' => $student->id,
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'status' => 'enrolled',
        ]);

        $this->actingAs($admin, 'admin');

        // 1. Create Period & Break
        $this->post('/admin/timetables/periods', [
            'name' => 'Period 1',
            'start_time' => '09:00',
            'end_time' => '09:45',
            'is_break' => false,
            'sort_order' => 1,
            'status' => 'active',
        ])->assertRedirect();

        $period1 = Period::where('name', 'Period 1')->firstOrFail();

        // 2. Assign Period 1 on Monday for Grade 10 - A
        $this->post('/admin/timetables', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'period_id' => $period1->id,
            'day_of_week' => 'monday',
            'subject_id' => $math->id,
            'teacher_id' => $teacher->id,
            'room_number' => '101',
            'status' => 'active',
        ])->assertRedirect();

        // 3. Conflict prevention: Same teacher cannot be booked in Section B at same day & period
        $this->post('/admin/timetables', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secB->id,
            'period_id' => $period1->id,
            'day_of_week' => 'monday',
            'subject_id' => $math->id,
            'teacher_id' => $teacher->id,
            'status' => 'active',
        ])->assertSessionHasErrors('teacher_id');

        $this->get('/admin/timetables')->assertOk();
        $this->get('/admin/timetables/teacher')->assertOk();

        // 4. Teacher sees their timetable
        $this->actingAs($teacher, 'teacher');
        $this->get('/teacher/timetable')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Teacher/Timetable')->has('entries', 1));

        // 5. Student sees their class timetable
        $this->actingAs($student, 'student');
        $this->get('/student/timetable')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Student/Timetable')->has('entries', 1));
    }
}

