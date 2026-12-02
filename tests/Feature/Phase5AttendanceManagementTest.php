<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Admin;
use App\Models\ClassTeacher;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentEnrollment;
use App\Models\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase5AttendanceManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_complete_attendance_workflow_across_teacher_student_and_admin(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher One', 'email' => 't1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $otherTeacher = Teacher::create(['name' => 'Other Teacher', 'email' => 't2@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $student1 = Student::create(['name' => 'Student One', 'email' => 's1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student2 = Student::create(['name' => 'Student Two', 'email' => 's2@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $year = AcademicYear::create([
            'name' => '2026-2027',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
            'status' => 'active',
        ]);

        $class10 = SchoolClass::create(['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active']);
        $secA = Section::create(['school_class_id' => $class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);

        StudentEnrollment::create(['student_id' => $student1->id, 'academic_year_id' => $year->id, 'school_class_id' => $class10->id, 'section_id' => $secA->id, 'roll_number' => '1', 'status' => 'enrolled']);
        StudentEnrollment::create(['student_id' => $student2->id, 'academic_year_id' => $year->id, 'school_class_id' => $class10->id, 'section_id' => $secA->id, 'roll_number' => '2', 'status' => 'enrolled']);

        ClassTeacher::create(['academic_year_id' => $year->id, 'teacher_id' => $teacher->id, 'school_class_id' => $class10->id, 'section_id' => $secA->id, 'status' => 'active']);

        // 1. Unassigned teacher gets 403
        $this->actingAs($otherTeacher, 'teacher');
        $this->post('/teacher/attendance', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'attendance_date' => '2026-04-10',
            'records' => [
                ['student_id' => $student1->id, 'status' => 'present'],
            ],
        ])->assertForbidden();

        // 2. Assigned teacher marks attendance for 2 days
        $this->actingAs($teacher, 'teacher');
        $this->post('/teacher/attendance', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'attendance_date' => '2026-04-10',
            'records' => [
                ['student_id' => $student1->id, 'status' => 'present'],
                ['student_id' => $student2->id, 'status' => 'absent'],
            ],
        ])->assertRedirect();

        $this->post('/teacher/attendance', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'attendance_date' => '2026-04-11',
            'records' => [
                ['student_id' => $student1->id, 'status' => 'absent'],
                ['student_id' => $student2->id, 'status' => 'late'],
            ],
        ])->assertRedirect();

        // 3. Student sees updated attendance & automatic 50% calculation (1 present out of 2)
        $this->actingAs($student1, 'student');
        $this->get('/student/attendance')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Student/Attendance')
                ->where('summary.total', 2)
                ->where('summary.present', 1)
                ->where('summary.absent', 1)
                ->where('summary.percentage', 50));

        // 4. Admin marks teacher attendance & views reports
        $this->actingAs($admin, 'admin');
        $this->post('/admin/attendance/teachers', [
            'attendance_date' => '2026-04-10',
            'records' => [
                ['teacher_id' => $teacher->id, 'status' => 'present'],
            ],
        ])->assertRedirect();

        $this->assertDatabaseHas('teacher_attendances', [
            'teacher_id' => $teacher->id,
            'status' => 'present',
        ]);

        $this->get('/admin/attendance/students')->assertOk();
        $this->get('/admin/attendance/teachers')->assertOk();
        $this->get('/admin/attendance/reports')->assertOk();
    }
}

