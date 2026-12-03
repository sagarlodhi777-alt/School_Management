<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Accountant;
use App\Models\Admin;
use App\Models\ExamCategory;
use App\Models\Examination;
use App\Models\ExamSchedule;
use App\Models\FeeCategory;
use App\Models\FeeStructure;
use App\Models\Homework;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentEnrollment;
use App\Models\StudentFee;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherSubjectAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase11StabilizationSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function seedAcademicContext(): array
    {
        $year = AcademicYear::create([
            'name' => '2026-2027',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
            'status' => 'active',
        ]);

        $classA = SchoolClass::create(['name' => 'Class 1', 'code' => 'C1', 'numeric_level' => 1, 'status' => 'active']);
        $classB = SchoolClass::create(['name' => 'Class 2', 'code' => 'C2', 'numeric_level' => 2, 'status' => 'active']);

        $secA = Section::create(['school_class_id' => $classA->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $secB = Section::create(['school_class_id' => $classB->id, 'name' => 'B', 'capacity' => 40, 'status' => 'active']);

        $subject = Subject::create(['name' => 'Mathematics', 'code' => 'MATH', 'type' => 'theory', 'status' => 'active']);

        $teacher = Teacher::create([
            'name' => 'Teacher One',
            'email' => 't1@school.test',
            'password' => '123456',
            'status' => 'active',
        ]);

        TeacherSubjectAssignment::create([
            'academic_year_id' => $year->id,
            'teacher_id' => $teacher->id,
            'school_class_id' => $classA->id,
            'section_id' => $secA->id,
            'subject_id' => $subject->id,
            'status' => 'active',
        ]);

        $studentA = Student::create([
            'name' => 'Student A',
            'email' => 'sa@school.test',
            'password' => '123456',
            'admission_no' => 'ADM-101',
            'status' => 'active',
        ]);

        $studentB = Student::create([
            'name' => 'Student B',
            'email' => 'sb@school.test',
            'password' => '123456',
            'admission_no' => 'ADM-102',
            'status' => 'active',
        ]);

        StudentEnrollment::create([
            'student_id' => $studentA->id,
            'academic_year_id' => $year->id,
            'school_class_id' => $classA->id,
            'section_id' => $secA->id,
            'roll_number' => 1,
            'status' => 'enrolled',
        ]);

        StudentEnrollment::create([
            'student_id' => $studentB->id,
            'academic_year_id' => $year->id,
            'school_class_id' => $classB->id,
            'section_id' => $secB->id,
            'roll_number' => 1,
            'status' => 'enrolled',
        ]);

        return compact('year', 'classA', 'classB', 'secA', 'secB', 'subject', 'teacher', 'studentA', 'studentB');
    }

    public function test_teacher_cannot_mark_attendance_for_unenrolled_student_idor(): void
    {
        $ctx = $this->seedAcademicContext();

        $this->actingAs($ctx['teacher'], 'teacher')
            ->post('/teacher/attendance', [
                'academic_year_id' => $ctx['year']->id,
                'school_class_id' => $ctx['classA']->id,
                'section_id' => $ctx['secA']->id,
                'attendance_date' => '2026-05-10',
                'records' => [
                    ['student_id' => $ctx['studentB']->id, 'status' => 'absent', 'remarks' => 'IDOR test'],
                ],
            ])
            ->assertStatus(403);

        $this->assertDatabaseMissing('student_attendances', [
            'student_id' => $ctx['studentB']->id,
            'attendance_date' => '2026-05-10',
        ]);
    }

    public function test_teacher_cannot_save_marks_for_unenrolled_student_or_after_approval(): void
    {
        $ctx = $this->seedAcademicContext();

        $cat = ExamCategory::create(['name' => 'Final', 'code' => 'FIN', 'status' => 'active']);
        $exam = Examination::create([
            'academic_year_id' => $ctx['year']->id,
            'exam_category_id' => $cat->id,
            'name' => 'Final Exam',
            'start_date' => '2026-06-01',
            'end_date' => '2026-06-10',
            'status' => 'scheduled',
        ]);
        $schedule = ExamSchedule::create([
            'examination_id' => $exam->id,
            'school_class_id' => $ctx['classA']->id,
            'section_id' => $ctx['secA']->id,
            'subject_id' => $ctx['subject']->id,
            'teacher_id' => $ctx['teacher']->id,
            'exam_date' => '2026-06-02',
            'full_marks' => 100,
            'pass_marks' => 35,
            'marks_status' => 'draft',
        ]);

        // IDOR student_id outside classA/secA
        $this->actingAs($ctx['teacher'], 'teacher')
            ->post("/teacher/exams/{$schedule->id}/marks", [
                'marks' => [
                    ['student_id' => $ctx['studentB']->id, 'marks_obtained' => 90, 'is_absent' => false],
                ],
            ])
            ->assertStatus(403);

        // Approve schedule and verify teacher can no longer edit marks
        $schedule->update(['marks_status' => 'approved']);

        $this->actingAs($ctx['teacher'], 'teacher')
            ->post("/teacher/exams/{$schedule->id}/marks", [
                'marks' => [
                    ['student_id' => $ctx['studentA']->id, 'marks_obtained' => 99, 'is_absent' => false],
                ],
            ])
            ->assertStatus(403);
    }

    public function test_student_cannot_download_draft_homework_attachment(): void
    {
        Storage::fake('local');
        $ctx = $this->seedAcademicContext();

        $file = UploadedFile::fake()->create('secret.pdf', 50, 'application/pdf');
        $path = $file->store('homework-attachments', 'local');

        $hw = Homework::create([
            'academic_year_id' => $ctx['year']->id,
            'school_class_id' => $ctx['classA']->id,
            'section_id' => $ctx['secA']->id,
            'subject_id' => $ctx['subject']->id,
            'teacher_id' => $ctx['teacher']->id,
            'title' => 'Draft HW',
            'description' => 'Not published yet',
            'assigned_date' => '2026-05-01',
            'submission_date' => '2026-05-05',
            'attachment_path' => $path,
            'attachment_name' => 'secret.pdf',
            'status' => 'draft',
        ]);

        $this->actingAs($ctx['studentA'], 'student')
            ->get("/student/homework/{$hw->id}/attachment")
            ->assertStatus(403);
    }

    public function test_accountant_financial_validations_duplicate_assignment_and_installment_precision(): void
    {
        $ctx = $this->seedAcademicContext();
        $accountant = Accountant::create([
            'name' => 'Acc One',
            'email' => 'acc1@school.test',
            'password' => '123456',
            'status' => 'active',
        ]);

        $cat = FeeCategory::create(['name' => 'Tuition', 'code' => 'TUI', 'status' => 'active']);
        $structure = FeeStructure::create([
            'academic_year_id' => $ctx['year']->id,
            'school_class_id' => $ctx['classA']->id,
            'fee_category_id' => $cat->id,
            'name' => 'Term 1 Fee',
            'amount' => '100.10',
            'frequency' => 'one_time',
            'status' => 'active',
        ]);

        // Assign once
        $this->actingAs($accountant, 'accountant')
            ->post('/accountant/student-fees/assign', [
                'fee_structure_id' => $structure->id,
                'student_ids' => [$ctx['studentA']->id],
            ])
            ->assertSessionHas('status');

        // Duplicate assign rejected
        $this->actingAs($accountant, 'accountant')
            ->post('/accountant/student-fees/assign', [
                'fee_structure_id' => $structure->id,
                'student_ids' => [$ctx['studentA']->id],
            ])
            ->assertSessionHasErrors('student_ids');

        $fee = StudentFee::firstOrFail();

        // Percentage discount > 100 rejected
        $this->actingAs($accountant, 'accountant')
            ->post('/accountant/student-fees/discount', [
                'student_fee_id' => $fee->id,
                'title' => 'Invalid Discount',
                'discount_type' => 'percentage',
                'value' => 150,
            ])
            ->assertSessionHasErrors('value');

        // Negative payment rejected
        $this->actingAs($accountant, 'accountant')
            ->post('/accountant/student-fees/collect', [
                'student_fee_id' => $fee->id,
                'amount' => -10,
                'payment_date' => '2026-05-01',
                'payment_method' => 'cash',
            ])
            ->assertSessionHasErrors('amount');

        // Two decimal-exact installments (50.05 + 50.05 = 100.10)
        $this->actingAs($accountant, 'accountant')
            ->post('/accountant/student-fees/collect', [
                'student_fee_id' => $fee->id,
                'amount' => 50.05,
                'payment_date' => '2026-05-01',
                'payment_method' => 'cash',
            ])
            ->assertSessionHas('status');

        $this->actingAs($accountant, 'accountant')
            ->post('/accountant/student-fees/collect', [
                'student_fee_id' => $fee->id,
                'amount' => 50.05,
                'payment_date' => '2026-05-02',
                'payment_method' => 'bank_transfer',
            ])
            ->assertSessionHas('status');

        $fee->refresh();
        $this->assertEquals('paid', $fee->status);
        $this->assertEquals('100.10', number_format((float) $fee->paid_amount, 2, '.', ''));
    }

    public function test_admin_notification_rejects_mismatched_class_section(): void
    {
        $ctx = $this->seedAcademicContext();
        $admin = Admin::create([
            'name' => 'Admin One',
            'email' => 'admin1@school.test',
            'password' => '123456',
            'status' => 'active',
        ]);

        $this->actingAs($admin, 'admin')
            ->post('/admin/notifications', [
                'title' => 'Test Notice',
                'message' => 'Body',
                'category' => 'general',
                'target_audience' => 'class',
                'school_class_id' => $ctx['classA']->id,
                'section_id' => $ctx['secB']->id, // belongs to classB!
            ])
            ->assertSessionHasErrors('section_id');
    }
}
