<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Admin;
use App\Models\ClassTeacher;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentDocument;
use App\Models\StudentEnrollment;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherDocument;
use App\Models\TeacherSubjectAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase2StudentTeacherManagementTest extends TestCase
{
    use RefreshDatabase;

    private Admin $admin;

    private AcademicYear $year2026;

    private AcademicYear $year2027;

    private SchoolClass $class10;

    private SchoolClass $class11;

    private Section $section10A;

    private Section $section11A;

    private Subject $math;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = Admin::create([
            'name' => 'Admin User',
            'email' => 'admin@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->year2026 = AcademicYear::create([
            'name' => '2026-2027',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
            'status' => 'active',
        ]);

        $this->year2027 = AcademicYear::create([
            'name' => '2027-2028',
            'start_date' => '2027-04-01',
            'end_date' => '2028-03-31',
            'is_current' => false,
            'status' => 'active',
        ]);

        $this->class10 = SchoolClass::create(['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active']);
        $this->class11 = SchoolClass::create(['name' => 'Grade 11', 'code' => 'G11', 'numeric_level' => 11, 'status' => 'active']);

        $this->section10A = Section::create(['school_class_id' => $this->class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $this->section11A = Section::create(['school_class_id' => $this->class11->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);

        $this->math = Subject::create(['name' => 'Mathematics', 'code' => 'MATH10', 'type' => 'theory', 'status' => 'active']);
    }

    public function test_student_admission_allocation_promotion_transfer_and_documents(): void
    {
        Storage::fake('local');
        $this->actingAs($this->admin, 'admin');

        // 1. Admit student with initial allocation
        $this->post('/admin/students', [
            'name' => 'Aarav Sharma',
            'email' => 'aarav@school.edu',
            'password' => 'Student@123',
            'status' => 'active',
            'academic_year_id' => $this->year2026->id,
            'school_class_id' => $this->class10->id,
            'section_id' => $this->section10A->id,
            'roll_number' => '101',
        ])->assertRedirect();

        $student = Student::where('email', 'aarav@school.edu')->firstOrFail();
        $this->assertNotNull($student->admission_no);
        $this->assertNotNull($student->registration_number);
        $this->assertDatabaseHas('student_enrollments', [
            'student_id' => $student->id,
            'academic_year_id' => $this->year2026->id,
            'school_class_id' => $this->class10->id,
            'section_id' => $this->section10A->id,
            'status' => 'enrolled',
        ]);

        // 2. Upload, download, and delete student document
        $this->post("/admin/students/{$student->id}/documents", [
            'title' => 'Birth Certificate',
            'document_type' => 'birth_certificate',
            'file' => UploadedFile::fake()->create('birth.pdf', 100, 'application/pdf'),
        ])->assertRedirect();

        $doc = StudentDocument::firstOrFail();
        $this->get("/admin/students/{$student->id}/documents/{$doc->id}/download")->assertOk();
        $this->delete("/admin/students/{$student->id}/documents/{$doc->id}")->assertRedirect();
        $this->assertDatabaseMissing('student_documents', ['id' => $doc->id]);

        // 3. Promote student to next academic year
        $this->post('/admin/students/promote', [
            'from_academic_year_id' => $this->year2026->id,
            'to_academic_year_id' => $this->year2027->id,
            'to_school_class_id' => $this->class11->id,
            'to_section_id' => $this->section11A->id,
            'student_ids' => [$student->id],
        ])->assertRedirect();

        $this->assertDatabaseHas('student_enrollments', [
            'student_id' => $student->id,
            'academic_year_id' => $this->year2026->id,
            'status' => 'promoted',
        ]);
        $this->assertDatabaseHas('student_enrollments', [
            'student_id' => $student->id,
            'academic_year_id' => $this->year2027->id,
            'school_class_id' => $this->class11->id,
            'status' => 'enrolled',
        ]);

        // 4. Transfer student
        $this->post("/admin/students/{$student->id}/transfer", [
            'academic_year_id' => $this->year2027->id,
            'transfer_date' => '2027-06-01',
            'transfer_reason' => 'Family relocation',
            'transfer_certificate_no' => 'TC-9001',
        ])->assertRedirect();

        $student->refresh();
        $this->assertSame('transferred', $student->status);
        $this->assertDatabaseHas('student_enrollments', [
            'student_id' => $student->id,
            'academic_year_id' => $this->year2027->id,
            'status' => 'transferred',
            'transfer_certificate_no' => 'TC-9001',
        ]);
    }

    public function test_teacher_management_assignments_documents_and_workflow_visibility(): void
    {
        Storage::fake('local');
        $this->actingAs($this->admin, 'admin');

        // 1. Add teacher
        $this->post('/admin/teachers', [
            'name' => 'Priya Verma',
            'email' => 'priya@school.edu',
            'password' => 'Teacher@123',
            'status' => 'active',
            'department' => 'Mathematics',
        ])->assertRedirect();

        $teacher = Teacher::where('email', 'priya@school.edu')->firstOrFail();
        $this->assertNotNull($teacher->employee_id);

        // Create second unassigned teacher for authorization check
        $otherTeacher = Teacher::create([
            'name' => 'Other Teacher',
            'email' => 'other@school.edu',
            'password' => 'Teacher@123',
            'status' => 'active',
        ]);

        // 2. Assign subject & class + class teacher
        $this->post("/admin/teachers/{$teacher->id}/subjects", [
            'academic_year_id' => $this->year2026->id,
            'school_class_id' => $this->class10->id,
            'section_id' => $this->section10A->id,
            'subject_id' => $this->math->id,
            'status' => 'active',
        ])->assertRedirect();

        $this->post('/admin/teachers/class-teacher', [
            'academic_year_id' => $this->year2026->id,
            'teacher_id' => $teacher->id,
            'school_class_id' => $this->class10->id,
            'section_id' => $this->section10A->id,
            'status' => 'active',
        ])->assertRedirect();

        $this->assertDatabaseCount('teacher_subject_assignments', 1);
        $this->assertDatabaseCount('class_teachers', 1);

        // 3. Teacher document upload & delete
        $this->post("/admin/teachers/{$teacher->id}/documents", [
            'title' => 'M.Sc Degree',
            'document_type' => 'degree_certificate',
            'file' => UploadedFile::fake()->create('degree.pdf', 120, 'application/pdf'),
        ])->assertRedirect();

        $doc = TeacherDocument::firstOrFail();
        $this->get("/admin/teachers/{$teacher->id}/documents/{$doc->id}/download")->assertOk();
        $this->delete("/admin/teachers/{$teacher->id}/documents/{$doc->id}")->assertRedirect();

        // 4. Admit a student into Grade 10 Section A
        $student = Student::create([
            'name' => 'Rohan Das',
            'email' => 'rohan@school.edu',
            'password' => 'Student@123',
            'status' => 'active',
            'admission_no' => 'ADM-2026-0099',
        ]);

        StudentEnrollment::create([
            'student_id' => $student->id,
            'academic_year_id' => $this->year2026->id,
            'school_class_id' => $this->class10->id,
            'section_id' => $this->section10A->id,
            'roll_number' => '12',
            'status' => 'enrolled',
        ]);

        // 5. Workflow 1 check: Assigned teacher sees student; unassigned teacher gets 403
        $this->actingAs($teacher, 'teacher');
        $this->get('/teacher/classes')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Teacher/MyClasses')
                ->has('enrollments', 1)
                ->has('subjectAssignments', 1)
                ->has('classTeacherAssignments', 1));

        $this->get("/teacher/students/{$student->id}")->assertOk();

        $this->actingAs($otherTeacher, 'teacher');
        $this->get("/teacher/students/{$student->id}")->assertForbidden();
    }
}

