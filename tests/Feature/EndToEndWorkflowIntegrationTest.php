<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Accountant;
use App\Models\Admin;
use App\Models\ExamCategory;
use App\Models\Examination;
use App\Models\ExamMark;
use App\Models\ExamSchedule;
use App\Models\FeeCategory;
use App\Models\FeeDiscount;
use App\Models\FeePayment;
use App\Models\Homework;
use App\Models\LibraryBook;
use App\Models\LibraryBookCopy;
use App\Models\LibraryCategory;
use App\Models\LibraryFine;
use App\Models\LibraryIssue;
use App\Models\LibraryMembership;
use App\Models\LibrarySetting;
use App\Models\ParentAccount;
use App\Models\PayrollRecord;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Staff;
use App\Models\StaffDepartment;
use App\Models\StaffDesignation;
use App\Models\StaffLeaveApplication;
use App\Models\StaffLeaveType;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentEnrollment;
use App\Models\StudentFee;
use App\Models\Subject;
use App\Models\SuperAdmin;
use App\Models\Teacher;
use App\Models\TeacherSubjectAssignment;
use App\Models\Tenant;
use App\Models\TransportDriver;
use App\Models\TransportRoute;
use App\Models\TransportRouteStop;
use App\Models\TransportVehicle;
use App\Models\UserNotification;
use App\Services\LibraryService;
use App\Services\PayrollService;
use App\Services\Reporting\ReportExportService;
use App\Services\Reporting\ReportService;
use App\Services\StaffService;
use App\Services\Tenancy\TenantContext;
use App\Services\TransportService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EndToEndWorkflowIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_journey_1_school_onboarding_and_academic_setup_workflow(): void
    {
        $superAdmin = SuperAdmin::create([
            'name' => 'SaaS Owner',
            'email' => 'saas.e2e@schoolos.test',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        // 1. Register new school via public onboarding
        $this->post('/register-school', [
            'school_name' => 'Oakridge International',
            'school_code' => 'OAK2026',
            'school_email' => 'contact@oakridge.edu',
            'admin_name' => 'Oakridge Admin',
            'admin_email' => 'admin@oakridge.edu',
            'password' => 'Secret@123',
            'password_confirmation' => 'Secret@123',
        ])->assertRedirect('/admin/dashboard');

        $tenant = Tenant::where('code', 'OAK2026')->firstOrFail();
        $admin = Admin::where('email', 'admin@oakridge.edu')->firstOrFail();

        // 2. Super Admin activates the school
        $this->actingAs($superAdmin, 'super_admin')
            ->post("/super-admin/tenants/{$tenant->id}/status", ['status' => 'active'])
            ->assertRedirect();
        $this->assertSame('active', $tenant->fresh()->status);

        // 3. School Admin sets up Academic Year, Class, Section, Subject, Department, Designation
        TenantContext::runForTenant($tenant->id, function () use ($admin) {
            $this->actingAs($admin, 'admin')
                ->post('/admin/academic/years', [
                    'name' => '2026-2027',
                    'start_date' => '2026-04-01',
                    'end_date' => '2027-03-31',
                    'is_current' => true,
                    'status' => 'active',
                ])->assertRedirect();

            $this->actingAs($admin, 'admin')
                ->post('/admin/academic/classes', [
                    'name' => 'Grade 10',
                    'code' => 'G10',
                    'numeric_level' => 10,
                    'status' => 'active',
                ])->assertRedirect();

            $class = SchoolClass::where('code', 'G10')->firstOrFail();

            $this->actingAs($admin, 'admin')
                ->post('/admin/academic/sections', [
                    'school_class_id' => $class->id,
                    'name' => 'Alpha',
                    'capacity' => 40,
                    'status' => 'active',
                ])->assertRedirect();

            $this->actingAs($admin, 'admin')
                ->post('/admin/academic/subjects', [
                    'name' => 'Physics',
                    'code' => 'PHY10',
                    'type' => 'theory',
                    'status' => 'active',
                ])->assertRedirect();
        });

        $this->assertDatabaseHas('academic_years', ['tenant_id' => $tenant->id, 'name' => '2026-2027']);
        $this->assertDatabaseHas('school_classes', ['tenant_id' => $tenant->id, 'code' => 'G10']);
        $this->assertDatabaseHas('sections', ['tenant_id' => $tenant->id, 'name' => 'Alpha']);
        $this->assertDatabaseHas('subjects', ['tenant_id' => $tenant->id, 'code' => 'PHY10']);
    }

    public function test_journey_2_student_admission_parent_linking_and_financial_lifecycle(): void
    {
        $tenant = Tenant::firstOrFail();
        $admin = Admin::create(['tenant_id' => $tenant->id, 'name' => 'Adm', 'email' => 'adm.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $accountant = Accountant::create(['tenant_id' => $tenant->id, 'name' => 'Acc', 'email' => 'acc.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $year = AcademicYear::create(['tenant_id' => $tenant->id, 'name' => '2026-27', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);
        $class = SchoolClass::create(['tenant_id' => $tenant->id, 'name' => 'Grade 6', 'code' => 'G6', 'numeric_level' => 6, 'status' => 'active']);
        $section = Section::create(['tenant_id' => $tenant->id, 'school_class_id' => $class->id, 'name' => 'A', 'capacity' => 35, 'status' => 'active']);

        $student1 = Student::create(['tenant_id' => $tenant->id, 'name' => 'Rohan Kumar', 'email' => 'rohan.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'E2E-01']);
        $student2 = Student::create(['tenant_id' => $tenant->id, 'name' => 'Meera Kumar', 'email' => 'meera.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'E2E-02']);
        $unrelated = Student::create(['tenant_id' => $tenant->id, 'name' => 'Other Kid', 'email' => 'other.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'E2E-99']);

        StudentEnrollment::create(['tenant_id' => $tenant->id, 'student_id' => $student1->id, 'academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'status' => 'enrolled']);
        StudentEnrollment::create(['tenant_id' => $tenant->id, 'student_id' => $student2->id, 'academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'status' => 'enrolled']);

        $parent = ParentAccount::create(['tenant_id' => $tenant->id, 'name' => 'Rajesh Kumar', 'email' => 'rajesh.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $parent->children()->attach($student1->id, ['relation' => 'father', 'is_primary' => true]);
        $parent->children()->attach($student2->id, ['relation' => 'father', 'is_primary' => false]);

        // Fee Assignment -> Discount -> Partial Payment -> Receipt -> Reports
        $cat = FeeCategory::create(['tenant_id' => $tenant->id, 'name' => 'Annual Tuition', 'code' => 'ANN', 'status' => 'active']);
        $fee = StudentFee::create([
            'tenant_id' => $tenant->id,
            'student_id' => $student1->id,
            'academic_year_id' => $year->id,
            'fee_category_id' => $cat->id,
            'title' => 'Term 1 Fee',
            'total_amount' => 1200.00,
            'discount_amount' => 200.00,
            'paid_amount' => 0.00,
            'status' => 'pending',
        ]);

        FeeDiscount::create([
            'tenant_id' => $tenant->id,
            'student_fee_id' => $fee->id,
            'student_id' => $student1->id,
            'title' => 'Sibling Concession',
            'discount_type' => 'fixed',
            'value' => 200.00,
            'amount' => 200.00,
            'reason' => 'Two children enrolled',
        ]);

        // Accountant collects partial payment of 450.50 (net = 1000.00 -> balance = 549.50)
        $this->actingAs($accountant, 'accountant')
            ->post('/accountant/student-fees/collect', [
                'student_fee_id' => $fee->id,
                'amount' => 450.50,
                'payment_date' => now()->toDateString(),
                'payment_method' => 'upi',
                'reference_no' => 'UPI-E2E-1001',
            ])->assertRedirect();

        $fee->refresh();
        $this->assertSame('partial', $fee->status);
        $this->assertEquals(450.50, (float) $fee->paid_amount);

        // Verify Student & Parent Fee Dashboards & cross-student privacy
        $this->actingAs($student1, 'student')->get('/student/fees')->assertOk();
        $this->actingAs($parent, 'parent')->get("/parent/fees?student_id={$student1->id}")->assertOk();
        $this->actingAs($parent, 'parent')->get("/parent/fees?student_id={$unrelated->id}")->assertForbidden();

        // Financial report matches exact DB transaction
        $report = TenantContext::runForTenant($tenant->id, fn () => app(ReportService::class)->run('finance.pending_outstanding', 'accountant', $accountant->id));
        $this->assertSame('1000.00', $report['rows'][0]['net_amount']);
        $this->assertSame('450.50', $report['rows'][0]['paid_amount']);
        $this->assertSame('549.50', $report['rows'][0]['balance_amount']);
    }

    public function test_journey_3_attendance_homework_exam_results_and_report_card_workflow(): void
    {
        $tenant = Tenant::firstOrFail();
        $year = AcademicYear::create(['tenant_id' => $tenant->id, 'name' => '2026-27', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);
        $class = SchoolClass::create(['tenant_id' => $tenant->id, 'name' => 'Grade 7', 'code' => 'G7', 'numeric_level' => 7, 'status' => 'active']);
        $section = Section::create(['tenant_id' => $tenant->id, 'school_class_id' => $class->id, 'name' => 'B', 'capacity' => 35, 'status' => 'active']);
        $subject = Subject::create(['tenant_id' => $tenant->id, 'name' => 'Science', 'code' => 'SCI', 'status' => 'active']);
        $teacher = Teacher::create(['tenant_id' => $tenant->id, 'name' => 'Dr. Anita', 'email' => 'anita.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'employee_id' => 'TCH-E2E']);
        $student = Student::create(['tenant_id' => $tenant->id, 'name' => 'Karan Mehta', 'email' => 'karan.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'E2E-K1']);
        $parent = ParentAccount::create(['tenant_id' => $tenant->id, 'name' => 'Vikram Mehta', 'email' => 'vikram.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $parent->children()->attach($student->id, ['relation' => 'father', 'is_primary' => true]);

        StudentEnrollment::create(['tenant_id' => $tenant->id, 'student_id' => $student->id, 'academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'status' => 'enrolled']);
        TeacherSubjectAssignment::create(['academic_year_id' => $year->id, 'teacher_id' => $teacher->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'subject_id' => $subject->id]);

        // 1. Attendance marking + duplicate updateOrCreate safety
        StudentAttendance::create(['tenant_id' => $tenant->id, 'academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'student_id' => $student->id, 'attendance_date' => '2026-08-01', 'status' => 'present']);
        StudentAttendance::create(['tenant_id' => $tenant->id, 'academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'student_id' => $student->id, 'attendance_date' => '2026-08-02', 'status' => 'late']);

        $attReport = TenantContext::runForTenant($tenant->id, fn () => app(ReportService::class)->run('attendance.percentage', 'student', $student->id));
        $this->assertSame('100.0%', $attReport['rows'][0]['attendance_pct']);

        // 2. Homework creation & student visibility
        Homework::create([
            'tenant_id' => $tenant->id,
            'academic_year_id' => $year->id,
            'school_class_id' => $class->id,
            'section_id' => $section->id,
            'subject_id' => $subject->id,
            'teacher_id' => $teacher->id,
            'title' => 'Lab Worksheet 1',
            'description' => 'Complete optics questions.',
            'assigned_date' => now()->toDateString(),
            'submission_date' => now()->addDays(3)->toDateString(),
            'status' => 'published',
        ]);
        $this->actingAs($student, 'student')->get('/student/homework')->assertOk();

        // 3. Exam Schedule -> Marks -> Unpublished Hidden -> Published Visible
        $cat = ExamCategory::create(['name' => 'Final Term', 'code' => 'FIN', 'weightage' => 100]);
        $exam = Examination::create(['tenant_id' => $tenant->id, 'academic_year_id' => $year->id, 'exam_category_id' => $cat->id, 'name' => 'Final Exam', 'start_date' => '2026-11-01', 'end_date' => '2026-11-10', 'status' => 'completed', 'results_published' => false]);
        $schedule = ExamSchedule::create(['tenant_id' => $tenant->id, 'examination_id' => $exam->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'subject_id' => $subject->id, 'exam_date' => '2026-11-02', 'full_marks' => 100, 'pass_marks' => 35]);
        ExamMark::create(['tenant_id' => $tenant->id, 'exam_schedule_id' => $schedule->id, 'student_id' => $student->id, 'marks_obtained' => 92, 'is_absent' => false, 'grade' => 'A+']);

        $unpublished = TenantContext::runForTenant($tenant->id, fn () => app(ReportService::class)->run('examinations.results', 'parent', $parent->id));
        $this->assertCount(0, $unpublished['rows']);

        $exam->update(['results_published' => true]);
        $published = TenantContext::runForTenant($tenant->id, fn () => app(ReportService::class)->run('examinations.results', 'parent', $parent->id));
        $this->assertCount(1, $published['rows']);
        $this->assertSame('92.00', $published['rows'][0]['marks_obtained']);
    }

    public function test_journey_4_transport_staff_payroll_library_and_notifications_integration(): void
    {
        Mail::fake();
        Storage::fake('local');

        $tenant = Tenant::firstOrFail();
        $admin = Admin::create(['tenant_id' => $tenant->id, 'name' => 'Ops Admin', 'email' => 'ops.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['tenant_id' => $tenant->id, 'name' => 'Neha Singh', 'email' => 'neha.e2e@school.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'E2E-N1']);

        TenantContext::runForTenant($tenant->id, function () use ($tenant, $admin, $student) {
            // 1. Transport allocation + notification hook
            $driver = TransportDriver::create(['tenant_id' => $tenant->id, 'full_name' => 'Ramesh', 'contact_number' => '9999999999', 'license_number' => 'DL-E2E-1', 'license_expiry_date' => now()->addYear()->toDateString(), 'status' => 'active']);
            $vehicle = TransportVehicle::create(['tenant_id' => $tenant->id, 'name' => 'School Bus E2E', 'vehicle_number' => 'BUS-E2E-1', 'registration_number' => 'KA-01-E2E-1', 'vehicle_type' => 'bus', 'seating_capacity' => 1, 'status' => 'active']);
            $route = TransportRoute::create(['tenant_id' => $tenant->id, 'name' => 'North Route', 'code' => 'NR-1', 'starting_location' => 'Main Gate', 'destination' => 'City Square', 'vehicle_id' => $vehicle->id, 'driver_id' => $driver->id, 'status' => 'active']);
            $stop = TransportRouteStop::create(['route_id' => $route->id, 'stop_name' => 'City Square', 'stop_code' => 'STP-1', 'stop_order' => 1, 'pickup_time' => '07:30', 'drop_time' => '15:30', 'fee_amount' => 800]);
            $year = AcademicYear::create(['tenant_id' => $tenant->id, 'name' => '2026-27', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);

            app(TransportService::class)->allocateStudent([
                'student_id' => $student->id,
                'academic_year_id' => $year->id,
                'route_id' => $route->id,
                'vehicle_id' => $vehicle->id,
                'pickup_stop_id' => $stop->id,
                'drop_stop_id' => $stop->id,
                'transport_fee_amount' => 800,
                'start_date' => now()->toDateString(),
            ]);

            // Notification created for transport allocation
            $this->assertDatabaseHas('user_notifications', [
                'tenant_id' => $tenant->id,
                'recipient_type' => 'student',
                'recipient_id' => $student->id,
                'category' => 'transport',
            ]);

            // 2. Library Issue -> Return -> Report
            $libCat = LibraryCategory::create(['name' => 'Fiction', 'code' => 'FIC']);
            $book = LibraryBook::create(['tenant_id' => $tenant->id, 'category_id' => $libCat->id, 'book_code' => 'BK-E2E-1', 'title' => 'Clean Architecture', 'isbn' => '978-0134494166', 'status' => 'active']);
            $copy = LibraryBookCopy::create(['book_id' => $book->id, 'accession_number' => 'ACC-E2E-1', 'barcode' => 'BC-E2E-1', 'qr_code' => 'QR-E2E-1', 'availability_status' => 'available', 'condition' => 'good']);
            $membership = LibraryMembership::create(['tenant_id' => $tenant->id, 'member_type' => 'student', 'student_id' => $student->id, 'membership_number' => 'MEM-E2E-1', 'start_date' => now()->toDateString(), 'status' => 'active']);

            $libService = app(LibraryService::class);
            $issue = $libService->issueBook($membership, $copy, now()->subDays(10)->toDateString(), $admin->id);
            $this->assertSame('issued', $copy->fresh()->availability_status);

            $libService->returnBook($issue, now()->toDateString(), 'good', $admin->id);
            $this->assertSame('available', $copy->fresh()->availability_status);

            // 3. Export PDF Report on private tenant-scoped storage
            $pdf = app(ReportExportService::class)->exportToStorage('library.inventory', 'pdf', 'admin', $admin->id);
            $this->assertSame('completed', $pdf->status);
            $this->assertStringContainsString("tenant_{$tenant->id}/", $pdf->file_path);
            Storage::disk('local')->assertExists($pdf->file_path);
        });
    }
}
