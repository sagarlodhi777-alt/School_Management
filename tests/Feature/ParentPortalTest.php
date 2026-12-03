<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Admin;
use App\Models\ClassTeacher;
use App\Models\ExamCategory;
use App\Models\Examination;
use App\Models\ExamMark;
use App\Models\ExamSchedule;
use App\Models\FeeCategory;
use App\Models\FeePayment;
use App\Models\GradeScale;
use App\Models\Homework;
use App\Models\ParentAccount;
use App\Models\SchoolClass;
use App\Models\SchoolNotification;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentEnrollment;
use App\Models\StudentFee;
use App\Models\StudentLeaveRequest;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ParentPortalTest extends TestCase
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
        $class10 = SchoolClass::create(['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active']);
        $sectionA = Section::create(['school_class_id' => $class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $math = Subject::create(['name' => 'Mathematics', 'code' => 'MATH10', 'type' => 'theory', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Class Teacher', 'email' => 'ct@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $otherTeacher = Teacher::create(['name' => 'Other Teacher', 'email' => 'ot@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $admin = Admin::create(['name' => 'School Admin', 'email' => 'admin@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        ClassTeacher::create([
            'academic_year_id' => $year->id,
            'teacher_id' => $teacher->id,
            'school_class_id' => $class10->id,
            'section_id' => $sectionA->id,
            'status' => 'active',
        ]);

        return compact('year', 'class10', 'sectionA', 'math', 'teacher', 'otherTeacher', 'admin');
    }

    public function test_parent_authentication_and_cross_role_route_protection(): void
    {
        $parent = ParentAccount::create([
            'name' => 'Active Parent',
            'email' => 'parent@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);
        $inactive = ParentAccount::create([
            'name' => 'Inactive Parent',
            'email' => 'inactive@school.edu',
            'password' => 'Secret@123',
            'status' => 'inactive',
        ]);

        // Unauthenticated parent redirected to parent login
        $this->get('/parent/dashboard')->assertRedirect('/parent/login');

        // Inactive parent cannot log in
        $this->post('/parent/login', [
            'email' => $inactive->email,
            'password' => 'Secret@123',
        ])->assertSessionHasErrors('email');

        // Active parent logs in
        $this->post('/parent/login', [
            'email' => $parent->email,
            'password' => 'Secret@123',
        ])->assertRedirect('/parent/dashboard');

        $this->assertAuthenticatedAs($parent, 'parent');

        // Parent cannot access admin, teacher, student, or accountant routes
        $this->actingAs($parent, 'parent')->get('/admin/dashboard')->assertRedirect('/admin/login');
        $this->actingAs($parent, 'parent')->get('/teacher/dashboard')->assertRedirect('/teacher/login');
        $this->actingAs($parent, 'parent')->get('/student/dashboard')->assertRedirect('/student/login');
        $this->actingAs($parent, 'parent')->get('/accountant/dashboard')->assertRedirect('/accountant/login');

        // Parent logout
        $this->actingAs($parent, 'parent')->post('/parent/logout')->assertRedirect('/parent/login');
        $this->assertGuest('parent');
    }

    public function test_parent_relationships_multiple_children_multiple_guardians_and_cross_parent_isolation(): void
    {
        $ctx = $this->seedAcademicContext();

        $father = ParentAccount::create(['name' => 'Father', 'email' => 'father@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $mother = ParentAccount::create(['name' => 'Mother', 'email' => 'mother@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $otherParent = ParentAccount::create(['name' => 'Other Parent', 'email' => 'other@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $childOne = Student::create(['name' => 'Alice', 'email' => 'alice@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-001']);
        $childTwo = Student::create(['name' => 'Bob', 'email' => 'bob@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-002']);
        $otherChild = Student::create(['name' => 'Charlie', 'email' => 'charlie@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-003']);

        StudentEnrollment::create(['student_id' => $childOne->id, 'academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'status' => 'enrolled', 'roll_number' => '1']);
        StudentEnrollment::create(['student_id' => $childTwo->id, 'academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'status' => 'enrolled', 'roll_number' => '2']);
        StudentEnrollment::create(['student_id' => $otherChild->id, 'academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'status' => 'enrolled', 'roll_number' => '3']);

        $father->children()->attach($childOne->id, ['relation' => 'father', 'is_primary' => true]);
        $father->children()->attach($childTwo->id, ['relation' => 'father', 'is_primary' => false]);
        $mother->children()->attach($childOne->id, ['relation' => 'mother', 'is_primary' => false]);
        $otherParent->children()->attach($otherChild->id, ['relation' => 'guardian', 'is_primary' => true]);

        // Father can see both children and switch between them
        $this->actingAs($father, 'parent')
            ->get('/parent/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/ParentDashboard')
                ->has('children', 2)
                ->where('activeChild.id', $childOne->id)
            );

        $this->actingAs($father, 'parent')
            ->get("/parent/dashboard?student_id={$childTwo->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('activeChild.id', $childTwo->id));

        // Mother (second authorized guardian) can also access childOne
        $this->actingAs($mother, 'parent')
            ->get("/parent/profile/{$childOne->id}")
            ->assertOk();

        // Cross-parent ID manipulation is blocked (403)
        $this->actingAs($father, 'parent')
            ->get("/parent/dashboard?student_id={$otherChild->id}")
            ->assertForbidden();

        $this->actingAs($father, 'parent')
            ->get("/parent/profile/{$otherChild->id}")
            ->assertForbidden();

        $this->actingAs($father, 'parent')
            ->get("/parent/attendance?student_id={$otherChild->id}")
            ->assertForbidden();
    }

    public function test_parent_attendance_calculations_and_month_filter(): void
    {
        $ctx = $this->seedAcademicContext();
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'p@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student', 'email' => 's@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-10']);
        $parent->children()->attach($student->id, ['relation' => 'mother', 'is_primary' => true]);

        // 4 recorded school days: 2 present, 1 late, 1 absent => (2+1)/4 = 75%
        StudentAttendance::create(['academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'student_id' => $student->id, 'attendance_date' => '2026-10-01', 'status' => 'present']);
        StudentAttendance::create(['academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'student_id' => $student->id, 'attendance_date' => '2026-10-02', 'status' => 'late']);
        StudentAttendance::create(['academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'student_id' => $student->id, 'attendance_date' => '2026-10-03', 'status' => 'absent']);
        StudentAttendance::create(['academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'student_id' => $student->id, 'attendance_date' => '2026-11-01', 'status' => 'present']);

        $this->actingAs($parent, 'parent')
            ->get('/parent/attendance?month=2026-10')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Parent/Attendance')
                ->where('summary.total', 4)
                ->where('summary.present', 2)
                ->where('summary.late', 1)
                ->where('summary.absent', 1)
                ->where('summary.percentage', 75)
                ->has('records', 3)
            );
    }

    public function test_parent_exams_only_show_published_results_and_protect_report_cards(): void
    {
        $ctx = $this->seedAcademicContext();
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'p2@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student', 'email' => 's2@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-20']);
        $otherStudent = Student::create(['name' => 'Other', 'email' => 'o2@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-21']);
        $parent->children()->attach($student->id, ['relation' => 'father', 'is_primary' => true]);

        StudentEnrollment::create(['student_id' => $student->id, 'academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'status' => 'enrolled']);
        GradeScale::create(['name' => 'A', 'min_percentage' => 80, 'max_percentage' => 100, 'grade_point' => 4.0, 'status' => 'active']);

        $cat = ExamCategory::create(['name' => 'Term', 'code' => 'TERM', 'status' => 'active']);
        $publishedExam = Examination::create(['academic_year_id' => $ctx['year']->id, 'exam_category_id' => $cat->id, 'name' => 'Midterm', 'start_date' => '2026-09-01', 'end_date' => '2026-09-10', 'status' => 'completed', 'results_published' => true]);
        $draftExam = Examination::create(['academic_year_id' => $ctx['year']->id, 'exam_category_id' => $cat->id, 'name' => 'Final Draft', 'start_date' => '2026-12-01', 'end_date' => '2026-12-10', 'status' => 'scheduled', 'results_published' => false]);

        $pubSchedule = ExamSchedule::create(['examination_id' => $publishedExam->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'subject_id' => $ctx['math']->id, 'exam_date' => '2026-09-02', 'full_marks' => 100, 'pass_marks' => 35, 'marks_status' => 'approved']);
        ExamMark::create(['exam_schedule_id' => $pubSchedule->id, 'student_id' => $student->id, 'marks_obtained' => 88, 'is_absent' => false]);

        $draftSchedule = ExamSchedule::create(['examination_id' => $draftExam->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'subject_id' => $ctx['math']->id, 'exam_date' => '2026-12-02', 'full_marks' => 100, 'pass_marks' => 35, 'marks_status' => 'draft']);
        ExamMark::create(['exam_schedule_id' => $draftSchedule->id, 'student_id' => $student->id, 'marks_obtained' => 95, 'is_absent' => false]);

        $this->actingAs($parent, 'parent')
            ->get('/parent/exams')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('publishedResults', 1)
                ->where('publishedResults.0.name', 'Midterm')
                ->where('publishedResults.0.obtained_marks', 88)
                ->where('publishedResults.0.grade', 'A')
            );

        // Published report card works for own child
        $this->actingAs($parent, 'parent')
            ->get("/parent/report-cards/{$publishedExam->id}?student_id={$student->id}")
            ->assertOk();

        // Unpublished report card is blocked (403)
        $this->actingAs($parent, 'parent')
            ->get("/parent/report-cards/{$draftExam->id}?student_id={$student->id}")
            ->assertForbidden();

        // Another student's report card is blocked (403)
        $this->actingAs($parent, 'parent')
            ->get("/parent/report-cards/{$publishedExam->id}?student_id={$otherStudent->id}")
            ->assertForbidden();
    }

    public function test_parent_fees_and_receipt_authorization(): void
    {
        $ctx = $this->seedAcademicContext();
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'p3@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student', 'email' => 's3@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-30']);
        $otherStudent = Student::create(['name' => 'Other', 'email' => 'o3@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-31']);
        $parent->children()->attach($student->id, ['relation' => 'father', 'is_primary' => true]);

        $cat = FeeCategory::create(['name' => 'Tuition', 'code' => 'TUI', 'status' => 'active']);
        $fee = StudentFee::create([
            'student_id' => $student->id,
            'academic_year_id' => $ctx['year']->id,
            'fee_category_id' => $cat->id,
            'title' => 'Annual Tuition',
            'total_amount' => 1000,
            'discount_amount' => 100,
            'paid_amount' => 400,
            'status' => 'partial',
        ]);
        $payment = FeePayment::create([
            'student_fee_id' => $fee->id,
            'student_id' => $student->id,
            'receipt_number' => 'RCPT-001',
            'amount' => 400,
            'payment_date' => '2026-05-01',
            'payment_method' => 'cash',
        ]);

        $otherFee = StudentFee::create([
            'student_id' => $otherStudent->id,
            'academic_year_id' => $ctx['year']->id,
            'fee_category_id' => $cat->id,
            'title' => 'Other Tuition',
            'total_amount' => 500,
            'discount_amount' => 0,
            'paid_amount' => 500,
            'status' => 'paid',
        ]);
        $otherPayment = FeePayment::create([
            'student_fee_id' => $otherFee->id,
            'student_id' => $otherStudent->id,
            'receipt_number' => 'RCPT-002',
            'amount' => 500,
            'payment_date' => '2026-05-02',
            'payment_method' => 'cash',
        ]);

        $this->actingAs($parent, 'parent')
            ->get('/parent/fees')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('summary.totalApplicable', 900)
                ->where('summary.totalPaid', 400)
                ->where('summary.outstanding', 500)
            );

        // Own child receipt accessible
        $this->actingAs($parent, 'parent')->get("/parent/fees/receipts/{$payment->id}")->assertOk();

        // Other student receipt blocked (403)
        $this->actingAs($parent, 'parent')->get("/parent/fees/receipts/{$otherPayment->id}")->assertForbidden();
    }

    public function test_leave_request_workflow_and_security(): void
    {
        $ctx = $this->seedAcademicContext();
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'p4@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $otherParent = ParentAccount::create(['name' => 'Other Parent', 'email' => 'op4@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student', 'email' => 's4@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-40']);
        $parent->children()->attach($student->id, ['relation' => 'mother', 'is_primary' => true]);

        // Submit leave request
        $this->actingAs($parent, 'parent')
            ->post('/parent/leave-requests', [
                'student_id' => $student->id,
                'leave_type' => 'sick',
                'start_date' => '2026-10-10',
                'end_date' => '2026-10-11',
                'reason' => 'High fever and doctor rest advised.',
            ])
            ->assertRedirect();

        $leave = StudentLeaveRequest::firstOrFail();
        $this->assertSame('pending', $leave->status);

        // Must NOT auto-mark attendance
        $this->assertDatabaseCount('student_attendances', 0);

        // Other parent cannot cancel
        $this->actingAs($otherParent, 'parent')
            ->post("/parent/leave-requests/{$leave->id}/cancel")
            ->assertForbidden();

        // Admin approves leave request
        $this->actingAs($ctx['admin'], 'admin')
            ->post("/admin/leave-requests/{$leave->id}/review", [
                'status' => 'approved',
                'reviewer_remarks' => 'Approved by principal.',
            ])
            ->assertRedirect();

        $this->assertSame('approved', $leave->fresh()->status);

        // Parent cannot cancel an already-approved request
        $this->actingAs($parent, 'parent')
            ->post("/parent/leave-requests/{$leave->id}/cancel")
            ->assertSessionHas('error');
        $this->assertSame('approved', $leave->fresh()->status);
    }

    public function test_notifications_and_controlled_teacher_messaging(): void
    {
        $ctx = $this->seedAcademicContext();
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'p5@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student', 'email' => 's5@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-50']);
        $parent->children()->attach($student->id, ['relation' => 'father', 'is_primary' => true]);
        StudentEnrollment::create(['student_id' => $student->id, 'academic_year_id' => $ctx['year']->id, 'school_class_id' => $ctx['class10']->id, 'section_id' => $ctx['sectionA']->id, 'status' => 'enrolled']);

        $notif = SchoolNotification::create([
            'title' => 'PTM Notice',
            'message' => 'Parent Teacher Meeting on Friday.',
            'category' => 'event',
            'target_audience' => 'parents',
            'sent_by_admin_id' => $ctx['admin']->id,
            'published_at' => now(),
            'status' => 'active',
        ]);

        $this->actingAs($parent, 'parent')
            ->post("/parent/notifications/{$notif->id}/read")
            ->assertRedirect();

        $this->assertDatabaseHas('parent_notification_reads', [
            'parent_id' => $parent->id,
            'school_notification_id' => $notif->id,
        ]);

        // Authorized class teacher message succeeds
        $this->actingAs($parent, 'parent')
            ->post('/parent/messages', [
                'student_id' => $student->id,
                'teacher_id' => $ctx['teacher']->id,
                'subject' => 'Attendance question',
                'message' => 'Could you share feedback on Alice?',
            ])
            ->assertRedirect();

        // Unassigned teacher message is blocked (403)
        $this->actingAs($parent, 'parent')
            ->post('/parent/messages', [
                'student_id' => $student->id,
                'teacher_id' => $ctx['otherTeacher']->id,
                'subject' => 'Unauthorized',
                'message' => 'Should be blocked.',
            ])
            ->assertForbidden();
    }
}
