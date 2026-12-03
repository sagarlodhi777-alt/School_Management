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
use App\Models\FeePayment;
use App\Models\GeneratedReport;
use App\Models\ParentAccount;
use App\Models\ScheduledReport;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentEnrollment;
use App\Models\StudentFee;
use App\Models\Subject;
use App\Services\Reporting\ReportExportService;
use App\Services\Reporting\ReportService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReportingSystemTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_access_report_center_and_preview_student_report_with_filters(): void
    {
        $admin = Admin::create([
            'name' => 'Report Admin',
            'email' => 'repadmin@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        Student::create([
            'name' => 'Aarav Sharma',
            'email' => 'aarav@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'gender' => 'male',
            'admission_no' => 'REP-S1',
        ]);

        Student::create([
            'name' => 'Priya Verma',
            'email' => 'priya@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'gender' => 'female',
            'admission_no' => 'REP-S2',
        ]);

        $this->actingAs($admin, 'admin')
            ->get('/reports/center?report_key=students.complete_list&gender=female')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Reports/Center')
                ->where('panel', 'admin')
                ->where('preview.report_key', 'students.complete_list')
                ->has('preview.rows', 1)
                ->where('preview.rows.0.name', 'Priya Verma')
            );
    }

    public function test_attendance_percentage_calculations_follow_present_plus_late_rule(): void
    {
        $year = AcademicYear::create([
            'name' => '2026-27',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
        ]);
        $class = SchoolClass::create(['name' => 'Grade 5', 'code' => 'G5', 'numeric_level' => 5, 'status' => 'active']);
        $section = Section::create(['school_class_id' => $class->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $student = Student::create([
            'name' => 'Att Student',
            'email' => 'att.rep@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'REP-ATT1',
        ]);

        StudentAttendance::create(['academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'student_id' => $student->id, 'attendance_date' => '2026-05-01', 'status' => 'present']);
        StudentAttendance::create(['academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'student_id' => $student->id, 'attendance_date' => '2026-05-02', 'status' => 'late']);
        StudentAttendance::create(['academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'student_id' => $student->id, 'attendance_date' => '2026-05-03', 'status' => 'absent']);
        StudentAttendance::create(['academic_year_id' => $year->id, 'school_class_id' => $class->id, 'section_id' => $section->id, 'student_id' => $student->id, 'attendance_date' => '2026-05-04', 'status' => 'leave']);

        $result = app(ReportService::class)->run('attendance.percentage', 'admin', 1);

        $this->assertCount(1, $result['rows']);
        $this->assertSame(1, $result['rows'][0]['present_days']);
        $this->assertSame(1, $result['rows'][0]['late_days']);
        $this->assertSame(4, $result['rows'][0]['total_days']);
        $this->assertSame('50.0%', $result['rows'][0]['attendance_pct']);
    }

    public function test_accountant_financial_reports_are_decimal_accurate_and_restricted(): void
    {
        $accountant = Accountant::create([
            'name' => 'Acc User',
            'email' => 'acc.rep@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $student = Student::create([
            'name' => 'Fee Student',
            'email' => 'fee.rep@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'REP-FEE1',
        ]);

        $year = AcademicYear::create([
            'name' => '2026-27',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
        ]);

        $cat = FeeCategory::create(['name' => 'Tuition', 'code' => 'TUI', 'status' => 'active']);
        $fee = StudentFee::create([
            'student_id' => $student->id,
            'academic_year_id' => $year->id,
            'fee_category_id' => $cat->id,
            'title' => 'Term 1 Tuition',
            'total_amount' => 1000.50,
            'discount_amount' => 100.00,
            'paid_amount' => 400.25,
            'status' => 'partial',
        ]);

        FeePayment::create([
            'receipt_number' => 'RCPT-REP-01',
            'student_fee_id' => $fee->id,
            'student_id' => $student->id,
            'amount' => 400.25,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
            'collected_by_accountant_id' => $accountant->id,
        ]);

        $pending = app(ReportService::class)->run('finance.pending_outstanding', 'accountant', $accountant->id);
        $this->assertSame('900.50', $pending['rows'][0]['net_amount']);
        $this->assertSame('400.25', $pending['rows'][0]['paid_amount']);
        $this->assertSame('500.25', $pending['rows'][0]['balance_amount']);

        // Student cannot access finance.fee_collection
        $this->actingAs($student, 'student')
            ->post('/reports/generate', [
                'report_key' => 'finance.fee_collection',
                'format' => 'pdf',
            ])
            ->assertForbidden();
    }

    public function test_examination_results_respect_publication_rules_for_students(): void
    {
        $year = AcademicYear::create([
            'name' => '2026-27',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
        ]);
        $class = SchoolClass::create(['name' => 'Class 8', 'code' => 'C8', 'numeric_level' => 8, 'status' => 'active']);
        $section = Section::create(['school_class_id' => $class->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);
        $subject = Subject::create(['name' => 'Mathematics', 'code' => 'MATH', 'status' => 'active']);
        $cat = ExamCategory::create(['name' => 'Mid Term', 'code' => 'MID', 'weightage' => 50]);

        $unpublishedExam = Examination::create([
            'academic_year_id' => $year->id,
            'exam_category_id' => $cat->id,
            'name' => 'Unpublished Exam',
            'start_date' => '2026-06-01',
            'end_date' => '2026-06-10',
            'status' => 'completed',
            'results_published' => false,
        ]);

        $schedule = ExamSchedule::create([
            'examination_id' => $unpublishedExam->id,
            'school_class_id' => $class->id,
            'section_id' => $section->id,
            'subject_id' => $subject->id,
            'exam_date' => '2026-06-02',
            'full_marks' => 100,
            'pass_marks' => 35,
        ]);

        $student = Student::create([
            'name' => 'Exam Student',
            'email' => 'exam.rep@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'REP-EX1',
        ]);

        ExamMark::create([
            'exam_schedule_id' => $schedule->id,
            'student_id' => $student->id,
            'marks_obtained' => 88,
            'is_absent' => false,
            'grade' => 'A',
        ]);

        // Unpublished marks must NOT be visible to student
        $studentView = app(ReportService::class)->run('examinations.results', 'student', $student->id);
        $this->assertCount(0, $studentView['rows']);

        // Publish exam -> now visible
        $unpublishedExam->update(['results_published' => true]);
        $studentViewAfter = app(ReportService::class)->run('examinations.results', 'student', $student->id);
        $this->assertCount(1, $studentViewAfter['rows']);
        $this->assertSame('88.00', $studentViewAfter['rows'][0]['marks_obtained']);
    }

    public function test_parent_and_student_idor_protection_and_unauthorized_download_blocked(): void
    {
        $studentA = Student::create([
            'name' => 'Child A',
            'email' => 'childa@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'REP-CA',
        ]);
        $studentB = Student::create([
            'name' => 'Child B',
            'email' => 'childb@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'REP-CB',
        ]);
        $parent = ParentAccount::create([
            'name' => 'Parent One',
            'email' => 'parent.rep@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);
        $parent->children()->attach($studentA->id, ['relation' => 'father', 'is_primary' => true]);

        // Parent requesting unlinked Child B is forbidden
        $this->actingAs($parent, 'parent')
            ->post('/reports/generate', [
                'report_key' => 'attendance.daily',
                'format' => 'pdf',
                'filters' => ['student_id' => $studentB->id],
            ])
            ->assertForbidden();

        // Parent generating report for linked Child A succeeds
        $this->actingAs($parent, 'parent')
            ->post('/reports/generate', [
                'report_key' => 'attendance.daily',
                'format' => 'pdf',
                'filters' => ['student_id' => $studentA->id],
            ])
            ->assertRedirect();

        $report = GeneratedReport::latest()->firstOrFail();

        // Student B cannot download Parent's generated report
        $otherStudent = Student::create([
            'name' => 'Intruder',
            'email' => 'intruder@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'REP-INT',
        ]);
        $this->actingAs($otherStudent, 'student')
            ->get("/reports/history/{$report->id}/download")
            ->assertForbidden();
    }

    public function test_pdf_excel_csv_generation_and_formula_injection_protection(): void
    {
        Storage::fake('local');

        $admin = Admin::create([
            'name' => 'Export Admin',
            'email' => 'expadmin@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        // Create student with malicious formula payload and Hindi UTF-8 characters
        Student::create([
            'name' => '=CMD("calc")',
            'email' => 'formula@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'guardian_name' => 'राजेश शर्मा',
            'admission_no' => 'REP-EXP1',
        ]);

        $exportService = app(ReportExportService::class);

        // Formula sanitization check
        $this->assertSame("'=CMD(\"calc\")", $exportService->sanitizeSpreadsheetCell('=CMD("calc")'));
        $this->assertSame("'+1234", $exportService->sanitizeSpreadsheetCell('+1234'));
        $this->assertSame("'@SUM(A1:A2)", $exportService->sanitizeSpreadsheetCell('@SUM(A1:A2)'));
        $this->assertSame(500.25, $exportService->sanitizeSpreadsheetCell('500.25'));

        // PDF generation (Landscape)
        $pdfRecord = $exportService->exportToStorage('students.complete_list', 'pdf', 'admin', $admin->id, [], null, 'landscape');
        $this->assertSame('completed', $pdfRecord->status);
        $this->assertGreaterThan(500, $pdfRecord->file_size);
        Storage::disk('local')->assertExists($pdfRecord->file_path);

        // XLSX generation
        $xlsxRecord = $exportService->exportToStorage('students.complete_list', 'xlsx', 'admin', $admin->id);
        $this->assertSame('completed', $xlsxRecord->status);
        $this->assertGreaterThan(100, $xlsxRecord->file_size);
        Storage::disk('local')->assertExists($xlsxRecord->file_path);

        // CSV generation + formula escaping check in actual file contents
        $csvRecord = $exportService->exportToStorage('students.complete_list', 'csv', 'admin', $admin->id);
        $this->assertSame('completed', $csvRecord->status);
        $csvContent = Storage::disk('local')->get($csvRecord->file_path);
        $this->assertStringContainsString("'=CMD", $csvContent);

        // Download increments download_count
        $this->actingAs($admin, 'admin')
            ->get("/reports/history/{$csvRecord->id}/download")
            ->assertOk();
        $this->assertSame(1, $csvRecord->fresh()->download_count);
    }

    public function test_scheduled_reports_execution_and_expired_cleanup(): void
    {
        Storage::fake('local');

        $admin = Admin::create([
            'name' => 'Sched Admin',
            'email' => 'schedrep@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        // Expired report file should be cleaned up
        Storage::disk('local')->put('reports/admin/1/old.pdf', 'dummy');
        $expired = GeneratedReport::create([
            'report_key' => 'students.complete_list',
            'report_name' => 'Old Report',
            'category' => 'students',
            'format' => 'pdf',
            'generated_by_type' => 'admin',
            'generated_by_id' => $admin->id,
            'status' => 'completed',
            'disk' => 'local',
            'file_path' => 'reports/admin/1/old.pdf',
            'file_name' => 'old.pdf',
            'expires_at' => now()->subDay(),
        ]);

        $this->actingAs($admin, 'admin')
            ->post('/admin/reports/schedules', [
                'report_key' => 'students.complete_list',
                'format' => 'csv',
                'frequency' => 'daily',
                'recipient_type' => 'admin',
                'recipient_ids' => [$admin->id],
            ])
            ->assertRedirect();

        $this->artisan('reports:process-scheduled')->assertSuccessful();

        $this->assertSame('expired', $expired->fresh()->status);
        Storage::disk('local')->assertMissing('reports/admin/1/old.pdf');

        $schedule = ScheduledReport::firstOrFail();
        $this->assertSame('completed', $schedule->last_status);
        $this->assertNotNull($schedule->last_run_at);
    }
}
