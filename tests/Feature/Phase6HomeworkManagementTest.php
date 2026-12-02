<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Admin;
use App\Models\Homework;
use App\Models\HomeworkSubmission;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentEnrollment;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherSubjectAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase6HomeworkManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_complete_homework_workflow_across_teacher_student_and_admin(): void
    {
        Storage::fake('local');

        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher One', 'email' => 't1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student One', 'email' => 's1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $otherStudent = Student::create(['name' => 'Other Student', 'email' => 's2@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $year = AcademicYear::create(['name' => '2026-2027', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);
        $class10 = SchoolClass::create(['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active']);
        $secA = Section::create(['school_class_id' => $class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $math = Subject::create(['name' => 'Math', 'code' => 'MATH', 'type' => 'theory', 'status' => 'active']);

        TeacherSubjectAssignment::create([
            'academic_year_id' => $year->id,
            'teacher_id' => $teacher->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'subject_id' => $math->id,
            'status' => 'active',
        ]);

        StudentEnrollment::create([
            'student_id' => $student->id,
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'status' => 'enrolled',
        ]);

        // 1. Teacher creates & publishes homework with attachment
        $this->actingAs($teacher, 'teacher');
        $this->post('/teacher/homework', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'subject_id' => $math->id,
            'title' => 'Algebra Worksheet 1',
            'description' => 'Complete problems 1-10.',
            'assigned_date' => now()->toDateString(),
            'submission_date' => now()->addDays(3)->toDateString(),
            'attachment' => UploadedFile::fake()->create('worksheet.pdf', 100, 'application/pdf'),
            'status' => 'published',
        ])->assertRedirect();

        $hw = Homework::firstOrFail();

        // 2. Unenrolled student cannot submit
        $this->actingAs($otherStudent, 'student');
        $this->post("/student/homework/{$hw->id}/submit", [
            'submission_text' => 'Trying to submit',
        ])->assertForbidden();

        // 3. Enrolled student sees homework, downloads attachment, and submits
        $this->actingAs($student, 'student');
        $this->get('/student/homework')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Student/Homework')->has('homeworks', 1));

        $this->get("/student/homework/{$hw->id}/attachment")->assertOk();

        $this->post("/student/homework/{$hw->id}/submit", [
            'submission_text' => 'Completed all 10 problems.',
            'attachment' => UploadedFile::fake()->create('answer.pdf', 120, 'application/pdf'),
        ])->assertRedirect();

        $sub = HomeworkSubmission::firstOrFail();
        $this->assertSame('submitted', $sub->status);

        // 4. Teacher reviews submission
        $this->actingAs($teacher, 'teacher');
        $this->get("/teacher/homework/{$hw->id}")->assertOk();
        $this->get("/teacher/homework/{$hw->id}/submissions/{$sub->id}/download")->assertOk();
        $this->post("/teacher/homework/{$hw->id}/submissions/{$sub->id}/review", [
            'teacher_remarks' => 'Great work!',
            'marks' => 9.5,
        ])->assertRedirect();

        $sub->refresh();
        $this->assertSame('reviewed', $sub->status);
        $this->assertEquals(9.5, (float) $sub->marks);

        // 5. Admin monitors homework
        $this->actingAs($admin, 'admin');
        $this->get('/admin/homework')->assertOk();
        $this->get("/admin/homework/{$hw->id}/attachment")->assertOk();
    }
}

