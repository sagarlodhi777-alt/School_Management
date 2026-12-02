<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\ClassSubject;
use App\Models\ClassTeacher;
use App\Models\FeeCategory;
use App\Models\FeePayment;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentDocument;
use App\Models\StudentEnrollment;
use App\Models\StudentFee;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherSubjectAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase8StudentPortalTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_portal_profile_academics_fees_and_authorization(): void
    {
        Storage::fake('local');

        $student = Student::create(['name' => 'Student One', 'email' => 's1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $otherStudent = Student::create(['name' => 'Student Two', 'email' => 's2@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher One', 'email' => 't1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $year = AcademicYear::create(['name' => '2026-2027', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);
        $class10 = SchoolClass::create(['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active']);
        $secA = Section::create(['school_class_id' => $class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $math = Subject::create(['name' => 'Math', 'code' => 'MATH', 'type' => 'theory', 'status' => 'active']);

        ClassSubject::create(['academic_year_id' => $year->id, 'school_class_id' => $class10->id, 'subject_id' => $math->id, 'is_compulsory' => true, 'weekly_periods' => 5, 'full_marks' => 100, 'pass_marks' => 33, 'status' => 'active']);
        TeacherSubjectAssignment::create(['academic_year_id' => $year->id, 'teacher_id' => $teacher->id, 'school_class_id' => $class10->id, 'section_id' => $secA->id, 'subject_id' => $math->id, 'status' => 'active']);
        ClassTeacher::create(['academic_year_id' => $year->id, 'teacher_id' => $teacher->id, 'school_class_id' => $class10->id, 'section_id' => $secA->id, 'status' => 'active']);
        StudentEnrollment::create(['student_id' => $student->id, 'academic_year_id' => $year->id, 'school_class_id' => $class10->id, 'section_id' => $secA->id, 'status' => 'enrolled']);

        Storage::disk('local')->put('student-documents/1/doc.pdf', 'pdf-content');
        $doc = StudentDocument::create([
            'student_id' => $student->id,
            'title' => 'ID Card',
            'document_type' => 'id_proof',
            'file_path' => 'student-documents/1/doc.pdf',
            'original_name' => 'doc.pdf',
        ]);

        $feeCat = FeeCategory::create(['name' => 'Tuition', 'code' => 'TUI', 'status' => 'active']);
        $studentFee = StudentFee::create([
            'student_id' => $student->id,
            'academic_year_id' => $year->id,
            'fee_category_id' => $feeCat->id,
            'title' => 'Tuition 2026',
            'total_amount' => 500,
            'discount_amount' => 0,
            'paid_amount' => 200,
            'status' => 'partial',
        ]);
        $payment = FeePayment::create([
            'receipt_number' => 'RCP-2026-00001',
            'student_fee_id' => $studentFee->id,
            'student_id' => $student->id,
            'amount' => 200,
            'payment_date' => '2026-04-10',
            'payment_method' => 'cash',
        ]);

        $this->actingAs($student, 'student');
        $this->get('/student/profile')->assertOk();
        $this->get("/student/documents/{$doc->id}/download")->assertOk();
        $this->get('/student/academics')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Student/Academics')->has('subjects', 1)->has('teachers', 1));
        $this->get('/student/fees')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Student/Fees')
                ->where('summary.totalFee', 500)
                ->where('summary.paidFee', 200)
                ->where('summary.pendingFee', 300));
        $this->get("/student/fees/receipts/{$payment->id}")->assertOk();

        // Another student cannot access first student's document or receipt
        $this->actingAs($otherStudent, 'student');
        $this->get("/student/documents/{$doc->id}/download")->assertForbidden();
        $this->get("/student/fees/receipts/{$payment->id}")->assertForbidden();
    }
}

