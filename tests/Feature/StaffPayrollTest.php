<?php

namespace Tests\Feature;

use App\Models\Accountant;
use App\Models\Admin;
use App\Models\ParentAccount;
use App\Models\PayrollRecord;
use App\Models\SalaryComponent;
use App\Models\Staff;
use App\Models\StaffDepartment;
use App\Models\StaffDesignation;
use App\Models\StaffLeaveApplication;
use App\Models\StaffLeaveType;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StaffPayrollTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_department_designation_and_duplicate_employee_id_prevention(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'John Teacher', 'email' => 'jt@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $this->actingAs($admin, 'admin')->post('/admin/staff/departments', [
            'name' => 'Science',
            'code' => 'SCI',
            'status' => 'active',
        ])->assertRedirect();

        $this->actingAs($admin, 'admin')->post('/admin/staff/designations', [
            'name' => 'Senior Teacher',
            'code' => 'SR_TCH',
            'is_teaching' => true,
            'status' => 'active',
        ])->assertRedirect();

        $dept = StaffDepartment::firstOrFail();
        $desig = StaffDesignation::firstOrFail();

        // Create staff linked to teacher with explicit employee_id
        $this->actingAs($admin, 'admin')->post('/admin/staff', [
            'employee_id' => 'EMP-2026-0001',
            'teacher_id' => $teacher->id,
            'department_id' => $dept->id,
            'designation_id' => $desig->id,
            'staff_category' => 'teaching',
            'employment_type' => 'full_time',
            'status' => 'active',
            'full_name' => 'John Teacher',
            'email' => 'jt@sp.edu',
            'mobile_number' => '9876543210',
            'joining_date' => '2026-04-01',
            'basic_salary' => 5000,
        ])->assertRedirect();

        $this->assertDatabaseHas('staff', ['employee_id' => 'EMP-2026-0001', 'teacher_id' => $teacher->id]);

        // Duplicate employee_id rejected
        $this->actingAs($admin, 'admin')->post('/admin/staff', [
            'employee_id' => 'EMP-2026-0001',
            'staff_category' => 'non_teaching',
            'employment_type' => 'full_time',
            'status' => 'active',
            'full_name' => 'Duplicate ID Staff',
            'email' => 'dup@sp.edu',
            'mobile_number' => '9876543211',
            'joining_date' => '2026-04-01',
            'basic_salary' => 3000,
        ])->assertSessionHasErrors('employee_id');

        // Safe delete of department blocked while staff assigned
        $this->actingAs($admin, 'admin')->delete("/admin/staff/departments/{$dept->id}")
            ->assertSessionHas('error');
        $this->assertDatabaseHas('staff_departments', ['id' => $dept->id]);
    }

    public function test_staff_attendance_and_leave_approval_integration(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin2@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $staff = Staff::create([
            'employee_id' => 'EMP-2026-0010',
            'staff_category' => 'non_teaching',
            'employment_type' => 'full_time',
            'status' => 'active',
            'full_name' => 'Staff Member',
            'email' => 'sm@sp.edu',
            'mobile_number' => '9999999999',
            'joining_date' => '2026-01-01',
            'basic_salary' => 3000,
        ]);

        $paidLeave = StaffLeaveType::create(['name' => 'Casual Leave', 'code' => 'CL', 'max_days_per_year' => 12, 'is_paid' => true, 'status' => 'active']);

        // Attendance marking
        $this->actingAs($admin, 'admin')->post('/admin/staff/attendance', [
            'attendance_date' => '2026-10-01',
            'records' => [
                ['staff_id' => $staff->id, 'status' => 'present', 'check_in_time' => '08:30'],
            ],
        ])->assertRedirect();

        $this->assertDatabaseHas('staff_attendances', ['staff_id' => $staff->id, 'attendance_date' => '2026-10-01', 'status' => 'present']);

        // Apply leave
        $this->actingAs($admin, 'admin')->post('/admin/staff/leaves', [
            'staff_id' => $staff->id,
            'leave_type_id' => $paidLeave->id,
            'start_date' => '2026-10-05',
            'end_date' => '2026-10-06',
            'reason' => 'Family function',
        ])->assertRedirect();

        $app = StaffLeaveApplication::firstOrFail();

        // Overlapping leave rejected
        $this->actingAs($admin, 'admin')->post('/admin/staff/leaves', [
            'staff_id' => $staff->id,
            'leave_type_id' => $paidLeave->id,
            'start_date' => '2026-10-06',
            'end_date' => '2026-10-07',
            'reason' => 'Overlap',
        ])->assertSessionHasErrors('start_date');

        // Approve leave -> reflects in staff_attendances for 2026-10-05 & 2026-10-06
        $this->actingAs($admin, 'admin')->post("/admin/staff/leaves/{$app->id}/approve")->assertRedirect();
        $this->assertDatabaseHas('staff_attendances', ['staff_id' => $staff->id, 'attendance_date' => '2026-10-05', 'status' => 'leave']);
        $this->assertDatabaseHas('staff_attendances', ['staff_id' => $staff->id, 'attendance_date' => '2026-10-06', 'status' => 'leave']);
    }

    public function test_payroll_calculation_duplicate_prevention_payment_expense_sync_and_privacy(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin3@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $accountant = Accountant::create(['name' => 'Accountant', 'email' => 'acc3@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher1 = Teacher::create(['name' => 'Teacher One', 'email' => 't1@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher2 = Teacher::create(['name' => 'Teacher Two', 'email' => 't2@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student', 'email' => 'st3@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'pa3@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $staff1 = Staff::create([
            'employee_id' => 'EMP-2026-0101',
            'teacher_id' => $teacher1->id,
            'staff_category' => 'teaching',
            'employment_type' => 'full_time',
            'status' => 'active',
            'full_name' => 'Teacher One',
            'email' => 't1@sp.edu',
            'mobile_number' => '9111111111',
            'joining_date' => '2026-01-01',
            'basic_salary' => 3000,
        ]);
        $staff2 = Staff::create([
            'employee_id' => 'EMP-2026-0102',
            'teacher_id' => $teacher2->id,
            'staff_category' => 'teaching',
            'employment_type' => 'full_time',
            'status' => 'active',
            'full_name' => 'Teacher Two',
            'email' => 't2@sp.edu',
            'mobile_number' => '9222222222',
            'joining_date' => '2026-01-01',
            'basic_salary' => 4000,
        ]);

        $hra = SalaryComponent::create(['name' => 'HRA', 'code' => 'HRA', 'type' => 'earning', 'calculation_type' => 'fixed', 'default_amount' => 500, 'status' => 'active']);
        $pf = SalaryComponent::create(['name' => 'PF', 'code' => 'PF', 'type' => 'deduction', 'calculation_type' => 'fixed', 'default_amount' => 200, 'is_statutory' => true, 'status' => 'active']);

        // Configure salary structure for staff1: 3000 basic + 500 HRA - 200 PF = 3300 net
        $this->actingAs($admin, 'admin')->post("/admin/payroll/structures/{$staff1->id}", [
            'basic_salary' => 3000,
            'items' => [
                ['salary_component_id' => $hra->id, 'amount' => 500],
                ['salary_component_id' => $pf->id, 'amount' => 200],
            ],
        ])->assertRedirect();

        // Generate payroll for month 11, year 2026
        $this->actingAs($admin, 'admin')->post('/admin/payroll/generate', [
            'payroll_month' => 11,
            'payroll_year' => 2026,
            'staff_ids' => [$staff1->id, $staff2->id],
        ])->assertRedirect();

        $payroll1 = PayrollRecord::where('staff_id', $staff1->id)->firstOrFail();
        $payroll2 = PayrollRecord::where('staff_id', $staff2->id)->firstOrFail();

        $this->assertEquals(3500.00, (float) $payroll1->gross_salary);
        $this->assertEquals(3300.00, (float) $payroll1->net_salary);

        // Duplicate payroll generation blocked
        $this->actingAs($admin, 'admin')->post('/admin/payroll/generate', [
            'payroll_month' => 11,
            'payroll_year' => 2026,
            'staff_ids' => [$staff1->id],
        ])->assertSessionHasErrors('staff_ids');

        // Approve payroll1
        $this->actingAs($admin, 'admin')->post("/admin/payroll/{$payroll1->id}/approve")->assertRedirect();
        $this->assertSame('approved', $payroll1->fresh()->status);

        // Accountant records payment -> creates SalaryPayment + Expense
        $this->actingAs($accountant, 'accountant')->post("/accountant/payroll/{$payroll1->id}/pay", [
            'payment_date' => '2026-11-30',
            'payment_method' => 'bank_transfer',
            'transaction_reference' => 'TXN-9988',
        ])->assertRedirect();

        $this->assertSame('paid', $payroll1->fresh()->status);
        $this->assertDatabaseHas('salary_payments', ['payroll_record_id' => $payroll1->id, 'amount' => 3300]);
        $this->assertDatabaseHas('expenses', ['amount' => 3300, 'reference_no' => 'TXN-9988']);

        // Teacher 1 can view own approved/paid salary slip
        $this->actingAs($teacher1, 'teacher')->get("/teacher/my-hr/payroll/{$payroll1->id}/slip")->assertOk();

        // Teacher 1 CANNOT view Teacher 2's salary slip (403)
        $this->actingAs($teacher1, 'teacher')->get("/teacher/my-hr/payroll/{$payroll2->id}/slip")->assertForbidden();
    }

    public function test_unauthorized_roles_cannot_access_staff_or_payroll_routes(): void
    {
        $student = Student::create(['name' => 'Student', 'email' => 'st4@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'pa4@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher', 'email' => 'tc4@sp.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $this->actingAs($student, 'student')->get('/admin/staff')->assertRedirect('/admin/login');
        $this->actingAs($parent, 'parent')->get('/admin/payroll')->assertRedirect('/admin/login');
        $this->actingAs($teacher, 'teacher')->get('/admin/staff/dashboard')->assertRedirect('/admin/login');
    }
}
