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
use App\Models\Period;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentFee;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase10CompleteFlowIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_six_interconnected_workflows_and_four_real_data_dashboards(): void
    {
        $admin = Admin::create(['name' => 'Super Admin', 'email' => 'admin@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $accountant = Accountant::create(['name' => 'Chief Accountant', 'email' => 'acc@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        // ============================================================
        // WORKFLOW 1: Academic Setup + Teacher + Student Admission
        // ============================================================
        $this->actingAs($admin, 'admin');
        $this->post('/admin/academic/years', ['name' => '2026-2027', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active'])->assertRedirect();
        $year = AcademicYear::firstOrFail();

        $this->post('/admin/academic/classes', ['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active'])->assertRedirect();
        $class10 = SchoolClass::firstOrFail();

        $this->post('/admin/academic/sections', ['school_class_id' => $class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active'])->assertRedirect();
        $secA = Section::firstOrFail();

        $this->post('/admin/academic/subjects', ['name' => 'Science', 'code' => 'SCI10', 'type' => 'theory', 'status' => 'active'])->assertRedirect();
        $science = Subject::firstOrFail();

        $this->post('/admin/academic/class-subjects', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'subject_id' => $science->id,
            'is_compulsory' => true,
            'weekly_periods' => 5,
            'full_marks' => 100,
            'pass_marks' => 33,
            'status' => 'active',
        ])->assertRedirect();

        $this->post('/admin/teachers', ['name' => 'Dr. Meera', 'email' => 'meera@school.edu', 'password' => 'Secret@123', 'status' => 'active'])->assertRedirect();
        $teacher = Teacher::where('email', 'meera@school.edu')->firstOrFail();

        $this->post("/admin/teachers/{$teacher->id}/subjects", [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'subject_id' => $science->id,
            'status' => 'active',
        ])->assertRedirect();

        $this->post('/admin/students', [
            'name' => 'Vivaan Patel',
            'email' => 'vivaan@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'roll_number' => '10',
        ])->assertRedirect();
        $student = Student::where('email', 'vivaan@school.edu')->firstOrFail();

        // ============================================================
        // WORKFLOW 2: Fee Management (Admin -> Accountant -> Student)
        // ============================================================
        $this->post('/admin/fees/categories', ['name' => 'Tuition Fee', 'code' => 'TUI', 'status' => 'active'])->assertRedirect();
        $feeCat = FeeCategory::firstOrFail();

        $this->actingAs($accountant, 'accountant');
        $this->post('/accountant/fee-structures', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'fee_category_id' => $feeCat->id,
            'name' => 'Term 1 Tuition',
            'amount' => 1200,
            'frequency' => 'one_time',
            'status' => 'active',
        ])->assertRedirect();
        $structure = FeeStructure::firstOrFail();

        $this->post('/accountant/student-fees/assign', ['fee_structure_id' => $structure->id, 'student_ids' => [$student->id]])->assertRedirect();
        $studentFee = StudentFee::firstOrFail();

        $this->post('/accountant/student-fees/collect', [
            'student_fee_id' => $studentFee->id,
            'amount' => 700,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'card',
        ])->assertRedirect();

        // ============================================================
        // WORKFLOW 3: Timetable
        // ============================================================
        $this->actingAs($admin, 'admin');
        $this->post('/admin/timetables/periods', [
            'name' => 'Period 1',
            'start_time' => '09:00',
            'end_time' => '09:45',
            'is_break' => false,
            'sort_order' => 1,
            'status' => 'active',
        ])->assertRedirect();
        $period = Period::firstOrFail();

        $this->post('/admin/timetables', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'period_id' => $period->id,
            'day_of_week' => 'monday',
            'subject_id' => $science->id,
            'teacher_id' => $teacher->id,
            'status' => 'active',
        ])->assertRedirect();

        // ============================================================
        // WORKFLOW 4: Attendance (Teacher -> Student & Admin)
        // ============================================================
        $this->actingAs($teacher, 'teacher');
        $this->post('/teacher/attendance', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'attendance_date' => now()->toDateString(),
            'records' => [['student_id' => $student->id, 'status' => 'present']],
        ])->assertRedirect();

        // ============================================================
        // WORKFLOW 5: Homework (Teacher -> Student -> Teacher Review)
        // ============================================================
        $this->post('/teacher/homework', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'subject_id' => $science->id,
            'title' => 'Lab Report 1',
            'description' => 'Write lab report.',
            'assigned_date' => now()->toDateString(),
            'submission_date' => now()->addDays(2)->toDateString(),
            'status' => 'published',
        ])->assertRedirect();
        $hw = Homework::firstOrFail();

        $this->actingAs($student, 'student');
        $this->post("/student/homework/{$hw->id}/submit", ['submission_text' => 'My lab report.'])->assertRedirect();

        // ============================================================
        // WORKFLOW 6: Examination & Results (Admin -> Teacher -> Admin -> Student)
        // ============================================================
        $this->actingAs($admin, 'admin');
        $this->post('/admin/exams/categories', ['name' => 'Unit Test', 'code' => 'UT', 'status' => 'active'])->assertRedirect();
        $examCat = ExamCategory::firstOrFail();

        $this->post('/admin/exams', [
            'academic_year_id' => $year->id,
            'exam_category_id' => $examCat->id,
            'name' => 'Unit Test 1',
            'start_date' => now()->addDays(5)->toDateString(),
            'end_date' => now()->addDays(10)->toDateString(),
            'status' => 'scheduled',
        ])->assertRedirect();
        $exam = Examination::firstOrFail();

        $this->post("/admin/exams/{$exam->id}/schedules", [
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'subject_id' => $science->id,
            'teacher_id' => $teacher->id,
            'exam_date' => now()->addDays(6)->toDateString(),
            'full_marks' => 100,
            'pass_marks' => 33,
        ])->assertRedirect();
        $schedule = ExamSchedule::firstOrFail();

        $this->actingAs($teacher, 'teacher');
        $this->post("/teacher/exams/{$schedule->id}/marks", [
            'submit_for_approval' => true,
            'marks' => [['student_id' => $student->id, 'marks_obtained' => 88, 'is_absent' => false]],
        ])->assertRedirect();

        $this->actingAs($admin, 'admin');
        $this->post("/admin/exams/{$exam->id}/schedules/{$schedule->id}/approve")->assertRedirect();
        $this->post("/admin/exams/{$exam->id}/publish")->assertRedirect();

        // ============================================================
        // VERIFY ALL 4 REAL-DATA DASHBOARDS
        // ============================================================
        $this->actingAs($admin, 'admin');
        $this->get('/admin/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Dashboard/AdminDashboard')
                ->where('stats.totalStudents', 1)
                ->where('stats.totalTeachers', 1)
                ->where('stats.totalClasses', 1)
                ->where('stats.totalCollected', 700)
                ->where('stats.totalPending', 500)
                ->where('stats.todayPresent', 1));

        $this->actingAs($teacher, 'teacher');
        $this->get('/teacher/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Dashboard/TeacherDashboard')
                ->where('stats.assignedClasses', 1)
                ->where('stats.totalStudents', 1)
                ->where('stats.activeHomework', 1));

        $this->actingAs($student, 'student');
        $this->get('/student/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Dashboard/StudentDashboard')
                ->where('stats.attendancePercentage', 100)
                ->where('stats.pendingHomework', 0)
                ->where('stats.upcomingExams', 1)
                ->where('stats.paidFee', 700)
                ->where('stats.pendingFee', 500));

        $this->actingAs($accountant, 'accountant');
        $this->get('/accountant/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Dashboard/AccountantDashboard')
                ->where('stats.totalFees', 1200)
                ->where('stats.totalCollected', 700)
                ->where('stats.pendingFees', 500));
    }
}

