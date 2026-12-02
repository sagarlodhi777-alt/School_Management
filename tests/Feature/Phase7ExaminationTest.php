<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Admin;
use App\Models\ExamCategory;
use App\Models\Examination;
use App\Models\ExamMark;
use App\Models\ExamSchedule;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentEnrollment;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase7ExaminationTest extends TestCase
{
    use RefreshDatabase;

    public function test_complete_examination_and_result_publishing_workflow(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher One', 'email' => 't1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student One', 'email' => 's1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $year = AcademicYear::create(['name' => '2026-2027', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);
        $class10 = SchoolClass::create(['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active']);
        $secA = Section::create(['school_class_id' => $class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $math = Subject::create(['name' => 'Math', 'code' => 'MATH', 'type' => 'theory', 'status' => 'active']);

        StudentEnrollment::create([
            'student_id' => $student->id,
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'status' => 'enrolled',
        ]);

        // 1. Admin creates Exam Category, Grade Scale, Examination, and Schedule
        $this->actingAs($admin, 'admin');
        $this->post('/admin/exams/categories', ['name' => 'Final Term', 'code' => 'FIN', 'status' => 'active'])->assertRedirect();
        $category = ExamCategory::firstOrFail();

        $this->post('/admin/exams/grades', [
            'name' => 'A+',
            'min_percentage' => 90,
            'max_percentage' => 100,
            'grade_point' => 4.0,
            'status' => 'active',
        ])->assertRedirect();

        $this->post('/admin/exams', [
            'academic_year_id' => $year->id,
            'exam_category_id' => $category->id,
            'name' => 'Annual Exam 2026',
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-15',
            'status' => 'scheduled',
        ])->assertRedirect();

        $exam = Examination::firstOrFail();

        $this->post("/admin/exams/{$exam->id}/schedules", [
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'subject_id' => $math->id,
            'teacher_id' => $teacher->id,
            'exam_date' => '2026-10-02',
            'full_marks' => 100,
            'pass_marks' => 33,
        ])->assertRedirect();

        $schedule = ExamSchedule::firstOrFail();

        // 2. Teacher enters & submits marks
        $this->actingAs($teacher, 'teacher');
        $this->get("/teacher/exams/{$schedule->id}/marks")->assertOk();
        $this->post("/teacher/exams/{$schedule->id}/marks", [
            'submit_for_approval' => true,
            'marks' => [
                ['student_id' => $student->id, 'marks_obtained' => 95, 'is_absent' => false],
            ],
        ])->assertRedirect();

        $schedule->refresh();
        $this->assertSame('submitted', $schedule->marks_status);
        $mark = ExamMark::firstOrFail();
        $this->assertSame('A+', $mark->grade);

        // 3. Before publishing, student sees schedule but NO published results
        $this->actingAs($student, 'student');
        $this->get('/student/exams')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Student/Exams')->has('schedules', 1)->has('publishedResults', 0));

        // 4. Admin approves marks & publishes results
        $this->actingAs($admin, 'admin');
        $this->post("/admin/exams/{$exam->id}/schedules/{$schedule->id}/approve")->assertRedirect();
        $schedule->refresh();
        $this->assertSame('approved', $schedule->marks_status);

        $this->post("/admin/exams/{$exam->id}/publish")->assertRedirect();
        $exam->refresh();
        $this->assertTrue($exam->results_published);

        // 5. After publishing, student sees published result
        $this->actingAs($student, 'student');
        $this->get('/student/exams')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Student/Exams')->has('publishedResults', 1));
    }
}

